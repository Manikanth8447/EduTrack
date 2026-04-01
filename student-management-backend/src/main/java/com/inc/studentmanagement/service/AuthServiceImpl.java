package com.inc.studentmanagement.service;

import java.util.LinkedHashMap;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.inc.studentmanagement.config.JwtUtil;
import com.inc.studentmanagement.exception.ValidationException;
import com.inc.studentmanagement.model.User;
import com.inc.studentmanagement.repository.TokenBlacklistDAO;
import com.inc.studentmanagement.repository.UserDAO;

// ─────────────────────────────────────────────────────────────
// AuthServiceImpl.java
// Purpose : Business logic for authentication.
//           Validates input, looks up user from MongoDB via UserDAO,
//           verifies BCrypt password, generates JWT via JwtUtil.
//           Follows the same pattern as StudentServiceImpl
//           and CourseServiceImpl — try-catch + logger on every method.
// ─────────────────────────────────────────────────────────────

@Service
public class AuthServiceImpl implements AuthService {

	private static final Logger logger = LoggerFactory.getLogger(AuthServiceImpl.class);

	@Autowired
	private UserDAO userDAO;

	@Autowired
	private JwtUtil jwtUtil;

	@Autowired
	private PasswordEncoder passwordEncoder;

	@Autowired
	private TokenBlacklistDAO tokenBlacklistDAO;

	// Add this autowired field alongside existing ones:
	@Autowired
	private EmailService emailService;

	// ── Password Validation ───────────────────────────────────────
	// Rules: 6–20 chars, uppercase, lowercase, digit, special char, no spaces.
	// Called in register() and changePassword() — NOT in login().
	private void validatePasswordStrength(String password) {
		if (password == null)
			throw new ValidationException("Password must not be empty.");
		if (password.length() < 6)
			throw new ValidationException("Password must be at least 6 characters.");
		if (password.length() > 20)
			throw new ValidationException("Password must not exceed 20 characters.");
		if (password.contains(" "))
			throw new ValidationException("Password must not contain spaces.");
		if (!password.matches(".*[A-Z].*"))
			throw new ValidationException("Password must contain at least one uppercase letter.");
		if (!password.matches(".*[a-z].*"))
			throw new ValidationException("Password must contain at least one lowercase letter.");
		if (!password.matches(".*[0-9].*"))
			throw new ValidationException("Password must contain at least one digit.");
		if (!password.matches(".*[@#$%^&+=!].*"))
			throw new ValidationException("Password must contain at least one special character (@#$%^&+=!).");
	}

	@Override
	public Map<String, String> login(String username, String password) {
		try {
			logger.info("[AuthService] Login attempt — username: {}", username);

			// Input validation
			if (username == null || username.trim().isEmpty())
				throw new ValidationException("Username must not be empty.");
			if (password == null || password.trim().isEmpty())
				throw new ValidationException("Password must not be empty.");

			String sanitized = username.trim().toLowerCase();

			// Look up user
			User user = userDAO.findByUsername(sanitized);
			if (user == null) {
				logger.warn("[AuthService] Login failed — username not found: {}", sanitized);
				// Generic message — do not reveal whether username exists
				throw new ValidationException("Invalid username or password.");
			}

			// ── Lockout check ─────────────────────────────────────────
			long now = System.currentTimeMillis();
			if (user.getLockedUntil() > now) {
				long remainingMs = user.getLockedUntil() - now;
				long remainingMinutes = (remainingMs / 1000) / 60;
				long remainingHours = remainingMinutes / 60;
				long mins = remainingMinutes % 60;

				String timeLeft = remainingHours > 0 ? remainingHours + "h " + mins + "m"
						: remainingMinutes + " minute(s)";

				logger.warn("[AuthService] Login blocked — account locked for: {}", timeLeft);
				throw new ValidationException("Account is locked. Try again in " + timeLeft + ".");
			}

			// ── BCrypt verification ───────────────────────────────────
			if (!passwordEncoder.matches(password, user.getPassword())) {
				int attempts = user.getFailedAttempts() + 1;
				user.setFailedAttempts(attempts);

				if (attempts >= 3) {
					// Lock for 12 hours
					long lockUntil = now + (12 * 60 * 60 * 1000L);
					user.setLockedUntil(lockUntil);
					userDAO.save(user);
					// Notify user their account was locked — async
					if (user.getEmail() != null)
						emailService.sendAccountLockedEmail(user.getEmail(), user.getUsername());
					logger.warn("[AuthService] Account locked after 3 failed attempts — username: {}", sanitized);
					throw new ValidationException("Too many failed attempts. Account locked for 12 hours.");
				}

				userDAO.save(user);
				int remaining = 3 - attempts;
				logger.warn("[AuthService] Wrong password — username: {}, attempts: {}, remaining: {}", sanitized,
						attempts, remaining);
				throw new ValidationException("Invalid username or password. " + remaining + " attempt(s) remaining.");
			}

			// ── Successful login — reset lockout fields ───────────────
			user.setFailedAttempts(0);
			user.setLockedUntil(0);

			// Generate token and save to user document
			String token = jwtUtil.generateToken(user.getUsername(), user.getRole());
			user.setCurrentToken(token);
			userDAO.save(user);

			Map<String, String> payload = new LinkedHashMap<>();
			payload.put("token", token);
			payload.put("role", user.getRole());
			payload.put("username", user.getUsername());

			logger.info("[AuthService] Login successful — username: {}, role: {}", user.getUsername(), user.getRole());

			return payload;

		} catch (ValidationException e) {
			throw e;
		} catch (Exception e) {
			logger.error("[AuthService] Unexpected error during login: {}", e.getMessage());
			throw new RuntimeException("Login failed: " + e.getMessage());
		}
	}

	@Override
	public Map<String, String> register(String username, String password, String email) {
		try {
			logger.info("[AuthService] Registration attempt — username: {}", username);

			if (username == null || username.trim().isEmpty())
				throw new ValidationException("Username must not be empty.");
			if (username.trim().length() < 3)
				throw new ValidationException("Username must be at least 3 characters.");
			if (email == null || email.trim().isEmpty())
				throw new ValidationException("Email must not be empty.");
			if (!email.contains("@") || !email.contains("."))
				throw new ValidationException("Email format is invalid.");

			validatePasswordStrength(password);

			String sanitizedUser = username.trim().toLowerCase();
			String sanitizedEmail = email.trim().toLowerCase();

			if (userDAO.existsByUsername(sanitizedUser))
				throw new ValidationException("This username is already taken.");

			User newUser = new User(sanitizedUser, passwordEncoder.encode(password), "VIEWER", sanitizedEmail);
			userDAO.save(newUser);

			logger.info("[AuthService] Registration successful — username: {}", sanitizedUser);

			String token = jwtUtil.generateToken(sanitizedUser, "VIEWER");
			newUser.setCurrentToken(token);
			userDAO.save(newUser);

			// Send welcome email — async, never blocks registration response
			emailService.sendWelcomeEmail(sanitizedEmail, sanitizedUser, "VIEWER");

			Map<String, String> payload = new LinkedHashMap<>();
			payload.put("token", token);
			payload.put("role", "VIEWER");
			payload.put("username", sanitizedUser);
			return payload;

		} catch (ValidationException e) {
			throw e;
		} catch (Exception e) {
			logger.error("[AuthService] Error during registration: {}", e.getMessage());
			throw new RuntimeException("Registration failed: " + e.getMessage());
		}
	}

	@Override
	public void logout(String username) {
		try {
			logger.info("[AuthService] Logout request — username: {}", username);

			User user = userDAO.findByUsername(username);
			if (user == null) {
				logger.warn("[AuthService] Logout — user not found: {}", username);
				return; // nothing to do, already gone
			}

			if (user.getCurrentToken() != null) {
				try {
					long expiry = jwtUtil.extractExpiry(user.getCurrentToken());
					tokenBlacklistDAO.blacklist(user.getCurrentToken(), expiry);
					logger.info("[AuthService] Token blacklisted on logout — username: {}", username);
				} catch (Exception e) {
					logger.warn("[AuthService] Token already expired on logout for '{}', skipping blacklist", username);
				}
				user.setCurrentToken(null);
				userDAO.save(user);
			}

			logger.info("[AuthService] Logout successful — username: {}", username);
		} catch (Exception e) {
			logger.error("[AuthService] Error during logout: {}", e.getMessage());
			throw new RuntimeException("Logout failed: " + e.getMessage());
		}
	}
}
package com.inc.studentmanagement.service;

import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.inc.studentmanagement.config.JwtUtil;
import com.inc.studentmanagement.exception.StudentNotFoundException;
import com.inc.studentmanagement.exception.ValidationException;
import com.inc.studentmanagement.model.User;
import com.inc.studentmanagement.repository.TokenBlacklistDAO;
import com.inc.studentmanagement.repository.UserDAO;

@Service
public class UserServiceImpl implements UserService {

	private static final Logger logger = LoggerFactory.getLogger(UserServiceImpl.class);

	@Autowired
	private UserDAO userDAO;

	@Autowired
	private PasswordEncoder passwordEncoder;

	@Autowired
	private TokenBlacklistDAO tokenBlacklistDAO;

	@Autowired
	private JwtUtil jwtUtil;

	@Autowired
	private EmailService emailService;

	// ── Password Validation ───────────────────────────────────────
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

	// ── Safe blacklist helper ─────────────────────────────────────
	// Change 2: wraps the blacklist call in try-catch.
	// If the token is already expired, JJWT throws on parse —
	// we catch it, log a warning, and move on.
	// An expired token is already useless so skipping blacklist is safe.
	private void safeBlacklist(User user) {
		if (user.getCurrentToken() == null)
			return;
		try {
			long expiry = jwtUtil.extractExpiry(user.getCurrentToken());
			tokenBlacklistDAO.blacklist(user.getCurrentToken(), expiry);
			logger.info("[UserService] Token blacklisted for user: {}", user.getUsername());
		} catch (Exception e) {
			logger.warn("[UserService] Token already expired for '{}', skipping blacklist — {}", user.getUsername(),
					e.getMessage());
		}
	}

	@Override
	public List<User> getAllUsers() {
		try {
			logger.info("[UserService] Request to fetch all users.");
			List<User> users = userDAO.findAll();
			logger.info("[UserService] Returning {} users.", users.size());
			return users;
		} catch (Exception e) {
			logger.error("[UserService] Error fetching all users: {}", e.getMessage());
			throw new RuntimeException("Failed to fetch users: " + e.getMessage());
		}
	}

	@Override
	public User promoteUser(String id) {
		try {
			logger.info("[UserService] Request to promote user — ID: {}", id);

			User existing = userDAO.findById(id);
			if (existing == null)
				throw new StudentNotFoundException(id);
			if ("ADMIN".equals(existing.getRole()))
				throw new ValidationException("User is already an ADMIN.");

			safeBlacklist(existing); // ← fixed

			existing.setRole("ADMIN");
			existing.setCurrentToken(null);
			User saved = userDAO.save(existing);
			// Notify user of role change — async
			if (existing.getEmail() != null)
				emailService.sendRoleChangedEmail(existing.getEmail(), existing.getUsername(), "ADMIN");
			logger.info("[UserService] User promoted to ADMIN — ID: {}", id);
			return saved;

		} catch (StudentNotFoundException | ValidationException e) {
			throw e;
		} catch (Exception e) {
			logger.error("[UserService] Error promoting user ID {}: {}", id, e.getMessage());
			throw new RuntimeException("Failed to promote user: " + e.getMessage());
		}
	}

	@Override
	public User demoteUser(String id) {
		try {
			logger.info("[UserService] Request to demote user — ID: {}", id);

			User existing = userDAO.findById(id);
			if (existing == null)
				throw new StudentNotFoundException(id);
			if ("VIEWER".equals(existing.getRole()))
				throw new ValidationException("User is already a VIEWER.");

			safeBlacklist(existing); // ← fixed

			existing.setRole("VIEWER");
			existing.setCurrentToken(null);
			User saved = userDAO.save(existing);
			if (existing.getEmail() != null)
				emailService.sendRoleChangedEmail(existing.getEmail(), existing.getUsername(), "VIEWER");
			logger.info("[UserService] User demoted to VIEWER — ID: {}", id);
			return saved;

		} catch (StudentNotFoundException | ValidationException e) {
			throw e;
		} catch (Exception e) {
			logger.error("[UserService] Error demoting user ID {}: {}", id, e.getMessage());
			throw new RuntimeException("Failed to demote user: " + e.getMessage());
		}
	}

	@Override
	public void deleteUser(String id) {
		try {
			logger.info("[UserService] Request to delete user — ID: {}", id);

			User existing = userDAO.findById(id);
			if (existing == null)
				throw new StudentNotFoundException(id);

			safeBlacklist(existing); // ← fixed

			userDAO.deleteById(id);
			logger.info("[UserService] User deleted — ID: {}", id);

		} catch (StudentNotFoundException e) {
			throw e;
		} catch (Exception e) {
			logger.error("[UserService] Error deleting user ID {}: {}", id, e.getMessage());
			throw new RuntimeException("Failed to delete user: " + e.getMessage());
		}
	}

	@Override
	public void changePassword(String id, String newPassword) {
		try {
			logger.info("[UserService] Request to change password — ID: {}", id);

			validatePasswordStrength(newPassword);

			User existing = userDAO.findById(id);
			if (existing == null) {
				logger.warn("[UserService] Change password failed — user not found, ID: {}", id);
				throw new StudentNotFoundException(id);
			}

			existing.setPassword(passwordEncoder.encode(newPassword));
			existing.setFailedAttempts(0);
			existing.setLockedUntil(0);

			userDAO.save(existing);
			if (existing.getEmail() != null)
				emailService.sendPasswordChangedEmail(existing.getEmail(), existing.getUsername());
			logger.info("[UserService] Password changed and lockout reset — ID: {}", id);

		} catch (StudentNotFoundException | ValidationException e) {
			throw e;
		} catch (Exception e) {
			logger.error("[UserService] Error changing password for ID {}: {}", id, e.getMessage());
			throw new RuntimeException("Failed to change password: " + e.getMessage());
		}
	}

	@Override
	public User unlockUser(String id) {
		try {
			logger.info("[UserService] Request to unlock user — ID: {}", id);

			User existing = userDAO.findById(id);
			if (existing == null)
				throw new StudentNotFoundException(id);

			existing.setFailedAttempts(0);
			existing.setLockedUntil(0);
			User saved = userDAO.save(existing);
			if (existing.getEmail() != null)
				emailService.sendAccountUnlockedEmail(existing.getEmail(), existing.getUsername());
			logger.info("[UserService] User unlocked — ID: {}, Username: {}", id, existing.getUsername());
			return saved;

		} catch (StudentNotFoundException e) {
			throw e;
		} catch (Exception e) {
			logger.error("[UserService] Error unlocking user ID {}: {}", id, e.getMessage());
			throw new RuntimeException("Failed to unlock user: " + e.getMessage());
		}
	}

	@Override
	public User getMyProfile(String username) {
		try {
			logger.info("[UserService] Profile request — username: {}", username);
			User user = userDAO.findByUsername(username);
			if (user == null)
				throw new StudentNotFoundException(username);
			return user;
		} catch (StudentNotFoundException e) {
			throw e;
		} catch (Exception e) {
			logger.error("[UserService] Error fetching profile: {}", e.getMessage());
			throw new RuntimeException("Failed to fetch profile: " + e.getMessage());
		}
	}

	@Override
	public void changeMyPassword(String username, String newPassword) {
		try {
			logger.info("[UserService] Self password change — usernam: {}", username);
			validatePasswordStrength(newPassword);
			User user = userDAO.findByUsername(username);
			if (user == null)
				throw new StudentNotFoundException(username);
			user.setPassword(passwordEncoder.encode(newPassword));
			user.setFailedAttempts(0);
			user.setLockedUntil(0);
			userDAO.save(user);
			if (user.getEmail() != null)
				emailService.sendPasswordChangedEmail(user.getEmail(), user.getUsername());
			logger.info("[UserService] Self password changed — username: {}", username);
		} catch (StudentNotFoundException e) {
			throw e;
		} catch (Exception e) {
			logger.error("[UserService] Error in self password change: {}", e.getMessage());
			throw new RuntimeException("Failed to change password: " + e.getMessage());
		}
	}

	@Override
	public void updateMyEmail(String username, String email) {
		try {
			logger.info("[UserService] Email update request — username: {}", username);

			if (email == null || email.trim().isEmpty())
				throw new ValidationException("Email must not be empty.");
			if (!email.contains("@") || !email.contains("."))
				throw new ValidationException("Invalid email format.");

			User user = userDAO.findByUsername(username);
			if (user == null)
				throw new StudentNotFoundException(username);

			user.setEmail(email.trim().toLowerCase());
			userDAO.save(user);

			logger.info("[UserService] Email updated — username: {}, email: {}", username, email);
		} catch (StudentNotFoundException | ValidationException e) {
			throw e;
		} catch (Exception e) {
			logger.error("[UserService] Error updating email: {}", e.getMessage());
			throw new RuntimeException("Failed to update email: " + e.getMessage());
		}
	}
}
//```
//
//---
//
//## What changed and why
//
//The key improvement is the **`safeBlacklist()` helper method** — instead of copy-pasting the try-catch in all 3 places, the logic is written once and called from `promoteUser`, `demoteUser`, and `deleteUser`. Clean and no repetition.
//```
//BEFORE — in each method:
//    long expiry = jwtUtil.extractExpiry(token);  ← crashes on expired token
//    tokenBlacklistDAO.blacklist(token, expiry);
//
//AFTER — one helper handles all 3:
//    safeBlacklist(user)  ← never crashes, logs warning if token was already expired
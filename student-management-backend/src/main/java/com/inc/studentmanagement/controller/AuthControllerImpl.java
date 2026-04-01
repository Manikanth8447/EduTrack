package com.inc.studentmanagement.controller;

import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.RestController;

import com.inc.studentmanagement.dto.ApiResponse;
import com.inc.studentmanagement.service.AuthService;

// ─────────────────────────────────────────────────────────────
// AuthControllerImpl.java
// Purpose : Controller implementation for authentication.
//           Only responsibility — call AuthService and return ResponseEntity.
//           All business logic lives in AuthServiceImpl.
//           Follows the same pattern as StudentControllerImpl
//           and CourseControllerImpl.
// ─────────────────────────────────────────────────────────────

@RestController
@CrossOrigin(origins = "*")
public class AuthControllerImpl implements AuthController {

	@Autowired
	private AuthService authService;

	@Override
	public ResponseEntity<?> login(Map<String, String> request) {
		String username = request.get("username");
		String password = request.get("password");

		Map<String, String> payload = authService.login(username, password);
		return ResponseEntity.ok(ApiResponse.success("Login successful.", payload));

	}

	@Override
	public ResponseEntity<?> register(Map<String, String> request) {
		String username = request.get("username");
		String password = request.get("password");
		String email = request.get("email");
		Map<String, String> payload = authService.register(username, password, email);
		return ResponseEntity.ok(ApiResponse.success("Account created successfully.", payload));
	}

	@Override
	public ResponseEntity<?> logout() {
		// JwtFilter already validated the token and set SecurityContext
		// so we can safely read the username from there
		String username = SecurityContextHolder.getContext().getAuthentication().getName();

		authService.logout(username);
		return ResponseEntity.ok(ApiResponse.success("Logged out successfully.", null));
	}
}
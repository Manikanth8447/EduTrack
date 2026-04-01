package com.inc.studentmanagement.service;

import java.util.Map;

// ─────────────────────────────────────────────────────────────
// AuthService.java
// Purpose : Interface declaring the login operation.
//           Follows the same Interface+Impl pattern as
//           StudentService and CourseService.
// ─────────────────────────────────────────────────────────────

public interface AuthService {

	// Validates credentials and returns token + role + username payload.
	// Throws ValidationException on bad input.
	// Throws RuntimeException with 401-equivalent message on wrong credentials.
	Map<String, String> login(String username, String password);

	Map<String, String> register(String username, String password, String email);

	void logout(String username);
}
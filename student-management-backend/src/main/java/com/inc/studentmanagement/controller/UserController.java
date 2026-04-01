package com.inc.studentmanagement.controller;

import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;

// ─────────────────────────────────────────────────────────────
// UserController.java
// Purpose : Interface declaring all user management endpoints.
//           All endpoints restricted to ADMIN role via
//           Spring Security in SecurityConfig.
//           Follows the same Interface+Impl pattern as
//           StudentController and CourseController.
// ─────────────────────────────────────────────────────────────

@RequestMapping("/api/users")
public interface UserController {

	// GET /api/users — fetch all users
	@GetMapping
	ResponseEntity<?> getAllUsers();

	// DELETE /api/users/{id} — delete a user
	@DeleteMapping("/{id}")
	ResponseEntity<?> deleteUser(@PathVariable String id);

	// PUT /api/users/{id}/promote — promote VIEWER to ADMIN
	@PutMapping("/{id}/promote")
	ResponseEntity<?> promoteUser(@PathVariable String id);

	// Add this method to UserController.java interface
	@PutMapping("/{id}/demote")
	ResponseEntity<?> demoteUser(@PathVariable String id);

	// PUT /api/users/{id}/change-password — change user password
	@PutMapping("/{id}/change-password")
	ResponseEntity<?> changePassword(@PathVariable String id, @RequestBody Map<String, String> request);

	@PutMapping("/{id}/unlock")
	ResponseEntity<?> unlockUser(@PathVariable String id);

	@GetMapping("/me")
	ResponseEntity<?> getMyProfile();

	@PutMapping("/me/password")
	ResponseEntity<?> changeMyPassword(@RequestBody Map<String, String> request);

	// PUT /api/users/me/email — update own email
	@PutMapping("/me/email")
	ResponseEntity<?> updateMyEmail(@RequestBody Map<String, String> request);
}
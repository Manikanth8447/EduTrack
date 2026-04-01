package com.inc.studentmanagement.controller;

import java.util.LinkedHashMap;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import com.inc.studentmanagement.dto.ApiResponse;
import com.inc.studentmanagement.model.User;
import com.inc.studentmanagement.service.UserService;

// ─────────────────────────────────────────────────────────────
// UserControllerImpl.java
// Purpose : Controller implementation for user management.
//           Only responsibility — call UserService and return
//           ResponseEntity wrapped in ApiResponse.
//           No business logic here.
//           Follows the same pattern as StudentControllerImpl.
// ─────────────────────────────────────────────────────────────

@RestController
@CrossOrigin(origins = "*")
public class UserControllerImpl implements UserController {

	@Autowired
	private UserService userService;

	@Override
	public ResponseEntity<?> getAllUsers() {
		return ResponseEntity.ok(ApiResponse.success("Users fetched successfully.", userService.getAllUsers()));
	}

	@Override
	public ResponseEntity<?> deleteUser(@PathVariable String id) {
		userService.deleteUser(id);
		return ResponseEntity.ok(ApiResponse.success("User deleted successfully."));
	}

	@Override
	public ResponseEntity<?> promoteUser(@PathVariable String id) {
		return ResponseEntity.ok(ApiResponse.success("User promoted to ADMIN.", userService.promoteUser(id)));
	}

	// Add this method to UserControllerImpl.java
	@Override
	public ResponseEntity<?> demoteUser(@PathVariable String id) {
		return ResponseEntity.ok(ApiResponse.success("User demoted to VIEWER.", userService.demoteUser(id)));
	}

	@Override
	public ResponseEntity<?> changePassword(@PathVariable String id, @RequestBody Map<String, String> request) {
		String newPassword = request.get("newPassword");
		userService.changePassword(id, newPassword);
		return ResponseEntity.ok(ApiResponse.success("Password changed successfully."));
	}

	@Override
	public ResponseEntity<?> unlockUser(@PathVariable String id) {
		return ResponseEntity.ok(ApiResponse.success("User unlocked successfully.", userService.unlockUser(id)));
	}

	@Override
	public ResponseEntity<?> getMyProfile() {
		String username = SecurityContextHolder.getContext().getAuthentication().getName();
		User user = userService.getMyProfile(username);

		Map<String, Object> profile = new LinkedHashMap<>();
		profile.put("username", user.getUsername());
		profile.put("role", user.getRole());
		profile.put("email", user.getEmail()); // ← ADD THIS
		profile.put("failedAttempts", user.getFailedAttempts());
		profile.put("isLocked", user.getLockedUntil() > System.currentTimeMillis());
		return ResponseEntity.ok(ApiResponse.success("Profile fetched.", profile));
	}

	@Override
	public ResponseEntity<?> changeMyPassword(Map<String, String> request) {
		String username = SecurityContextHolder.getContext().getAuthentication().getName();

		userService.changeMyPassword(username, request.get("newPassword"));
		return ResponseEntity.ok(ApiResponse.success("Password changed successfully.", null));
	}

	@Override
	public ResponseEntity<?> updateMyEmail(@RequestBody Map<String, String> request) {
		String username = SecurityContextHolder.getContext().getAuthentication().getName();
		String email = request.get("email");
		userService.updateMyEmail(username, email);
		return ResponseEntity.ok(ApiResponse.success("Email updated successfully.", null));
	}

}
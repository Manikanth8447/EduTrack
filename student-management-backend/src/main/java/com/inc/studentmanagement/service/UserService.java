package com.inc.studentmanagement.service;

import java.util.List;

import com.inc.studentmanagement.model.User;

// ─────────────────────────────────────────────────────────────
// UserService.java
// Purpose : Interface declaring all user management operations.
//           Follows the same Interface+Impl pattern as
//           StudentService and CourseService.
// ─────────────────────────────────────────────────────────────

public interface UserService {

	// Get all registered users — admin dashboard
	List<User> getAllUsers();

	// Delete a user by ID
	void deleteUser(String id);

	// Promote a VIEWER to ADMIN
	User promoteUser(String id);

	// Add this method to UserService.java interface
	User demoteUser(String id);

	// Change password for a user
	void changePassword(String id, String newPassword);

	User unlockUser(String id);

	User getMyProfile(String username);

	void changeMyPassword(String username, String newPassword);

	void updateMyEmail(String username, String email);
}
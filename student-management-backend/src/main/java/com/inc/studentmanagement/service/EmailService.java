package com.inc.studentmanagement.service;

// ─────────────────────────────────────────────────────────────
// EmailService.java
// Purpose : Interface declaring all email notification contracts.
//           Implemented by EmailServiceImpl using Spring Mail + Gmail SMTP.
//           All methods are fire-and-forget — email failures never
//           break the main operation (register, login, etc).
//           Called from AuthServiceImpl and UserServiceImpl.
// ─────────────────────────────────────────────────────────────

public interface EmailService {

	// ── User notifications ────────────────────────────────────
	// Sent to the user's registered email address.

	// Triggered on successful registration.
	// Contains: username, login URL, role assigned.
	void sendWelcomeEmail(String toEmail, String username, String role);

	// Triggered when user changes their own password via ProfileModal.
	// Triggered when admin changes a user's password via UsersPage.
	void sendPasswordChangedEmail(String toEmail, String username);

	// Triggered automatically when failedAttempts reaches 3.
	// Contains: lockout duration, support contact.
	void sendAccountLockedEmail(String toEmail, String username);

	// Triggered when admin clicks Unlock in UsersPage.
	void sendAccountUnlockedEmail(String toEmail, String username);

	// Triggered when admin promotes a VIEWER to ADMIN.
	void sendRoleChangedEmail(String toEmail, String username, String newRole);

	// ── Admin report email ────────────────────────────────────
	// Sent to the admin's own email on demand from ReportsPage.
	// reportTitle : e.g. "Top Performers", "Course Rankings"
	// htmlTable : pre-built HTML table string of the report data
	// excelBytes : Excel file as byte array — attached to the email
	// filename : attachment filename without extension
	void sendReportEmail(String toEmail, String adminUsername, String reportTitle, String htmlTable, byte[] excelBytes,
			String filename);

	// Sends a personalized academic performance report to a student.
	// Called when admin clicks "Email Student" in StudentDetailModal.
	// Contains: percentage, class average comparison, course, year,
	// and a motivational message based on performance level.
	void sendStudentPerformanceEmail(String toEmail, String studentName, double percentage, double classAverage,
			String courseName, int enrollmentYear);
}
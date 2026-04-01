package com.inc.studentmanagement.controller;

import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.inc.studentmanagement.dto.ApiResponse;
import com.inc.studentmanagement.model.Student;
import com.inc.studentmanagement.repository.UserDAO;
import com.inc.studentmanagement.service.EmailService;
import com.inc.studentmanagement.service.StudentService;

// ─────────────────────────────────────────────────────────────
// StudentControllerImpl.java
// Purpose  : Controller implementation — implements StudentController interface.
//            Single responsibility: call the service, wrap in ApiResponse,
//            return ResponseEntity.
//            No business logic. No validation. No Swagger docs.
//            All Swagger docs  → StudentController interface.
//            All business logic → StudentServiceImpl.
//            All DB operations  → StudentDAOImpl.
//
// Soft Delete : delete()          → service.deleteStudent()  (soft delete)
//              restore()         → service.restoreStudent()
//              getDeletedStudents() → service.getDeletedStudents()
//
// Added    : 3 chart endpoint implementations —
//            getChartByCourse()      → service.getStudentsCountByCourse()
//            getChartByYear()        → service.getStudentsCountByYear()
//            getChartAvgPercentage() → service.getAveragePercentageByCourse()
// Added    : 3 report endpoint implementations —
//            getTopPerformers()   → service.getTopPerformers()
//            getWeakPerformers()  → service.getWeakPerformers()
//            getCourseRankings()  → service.getCourseRankings()
// Added    : restore(), getDeletedStudents()
// ─────────────────────────────────────────────────────────────

@RestController
@CrossOrigin(origins = "*")
public class StudentControllerImpl implements StudentController {

	@Autowired
	private StudentService studentService;

	@Autowired
	private EmailService emailService;

	@Autowired
	private UserDAO userDAO;

	// ── CRUD ─────────────────────────────────────────────────

	@Override
	public ResponseEntity<?> getAllStudents() {
		return ResponseEntity
				.ok(ApiResponse.success("Students fetched successfully.", studentService.getAllStudents()));
	}

	@Override
	public ResponseEntity<?> getById(@PathVariable String id) {
		return ResponseEntity
				.ok(ApiResponse.success("Student fetched successfully.", studentService.getStudentById(id)));
	}

	@Override
	public ResponseEntity<?> create(@RequestBody Student student) {
		return ResponseEntity
				.ok(ApiResponse.success("Student created successfully.", studentService.createStudent(student)));
	}

	@Override
	public ResponseEntity<?> update(@PathVariable String id, @RequestBody Student student) {
		return ResponseEntity
				.ok(ApiResponse.success("Student updated successfully.", studentService.updateStudent(id, student)));
	}

	// delete — triggers a SOFT DELETE via the service layer.
	// The document is NOT removed from MongoDB — deleted=true is set.
	// The student appears in GET /deleted and can be restored via PUT
	// /{id}/restore.
	@Override
	public ResponseEntity<?> delete(@PathVariable String id) {
		studentService.deleteStudent(id);
		return ResponseEntity.ok(ApiResponse.success("Student deleted successfully."));
	}

	// ── Soft Delete & Restore ─────────────────────────────────

	@Override
	public ResponseEntity<?> restore(@PathVariable String id) {
		studentService.restoreStudent(id);
		return ResponseEntity.ok(ApiResponse.success("Student restored successfully."));
	}

	@Override
	public ResponseEntity<?> getDeletedStudents() {
		return ResponseEntity.ok(ApiResponse.success("Deleted students fetched.", studentService.getDeletedStudents()));
	}

	// ── Custom Queries ────────────────────────────────────────

	@Override
	public ResponseEntity<?> getByCourse(@PathVariable String course) {
		return ResponseEntity
				.ok(ApiResponse.success("Students fetched by course.", studentService.getStudentsByCourse(course)));
	}

	@Override
	public ResponseEntity<?> getByYear(@PathVariable int year) {
		return ResponseEntity
				.ok(ApiResponse.success("Students fetched by year.", studentService.getStudentsByEnrollmentYear(year)));
	}

	@Override
	public ResponseEntity<?> getAbovePercentage(@PathVariable double value) {
		return ResponseEntity.ok(ApiResponse.success("Students fetched above percentage.",
				studentService.getStudentsAbovePercentage(value)));
	}

	// ── Analytics ─────────────────────────────────────────────

	@Override
	public ResponseEntity<?> getStudentSummary() {
		return ResponseEntity.ok(ApiResponse.success("Student summary fetched.", studentService.getStudentSummary()));
	}

	@Override
	public ResponseEntity<?> getStudentSummaryList() {
		return ResponseEntity
				.ok(ApiResponse.success("Student summary list fetched.", studentService.getStudentSummaryList()));
	}

	@Override
	public ResponseEntity<?> getGroupedByCourse() {
		return ResponseEntity
				.ok(ApiResponse.success("Students grouped by course.", studentService.getStudentsGroupedByCourse()));
	}

	@Override
	public ResponseEntity<?> getGroupedByCourseAndYear() {
		return ResponseEntity.ok(ApiResponse.success("Students grouped by course and year.",
				studentService.getStudentsGroupedByCourseAndYear()));
	}

	// ── Pagination ────────────────────────────────────────────

	@Override
	public ResponseEntity<?> getStudentsPaginated(@RequestParam(defaultValue = "0") int page,
			@RequestParam(defaultValue = "5") int size, @RequestParam(defaultValue = "name") String sortBy,
			@RequestParam(defaultValue = "asc") String order) {
		return ResponseEntity.ok(ApiResponse.success("Students fetched with pagination.",
				studentService.getStudentsPaginated(page, size, sortBy, order)));
	}

	// ── Chart Aggregations ────────────────────────────────────

	@Override
	public ResponseEntity<?> getChartByCourse() {
		return ResponseEntity
				.ok(ApiResponse.success("Chart — students per course.", studentService.getStudentsCountByCourse()));
	}

	@Override
	public ResponseEntity<?> getChartByYear() {
		return ResponseEntity
				.ok(ApiResponse.success("Chart — students per year.", studentService.getStudentsCountByYear()));
	}

	@Override
	public ResponseEntity<?> getChartAvgPercentage() {
		return ResponseEntity.ok(ApiResponse.success("Chart — avg percentage per course.",
				studentService.getAveragePercentageByCourse()));
	}

	// ── Report Aggregations ───────────────────────────────────

	@Override
	public ResponseEntity<?> getTopPerformers(@PathVariable int limit) {
		return ResponseEntity
				.ok(ApiResponse.success("Top performers fetched.", studentService.getTopPerformers(limit)));
	}

	@Override
	public ResponseEntity<?> getWeakPerformers(@PathVariable int limit) {
		return ResponseEntity
				.ok(ApiResponse.success("Weak performers fetched.", studentService.getWeakPerformers(limit)));
	}

	@Override
	public ResponseEntity<?> getCourseRankings() {
		return ResponseEntity.ok(ApiResponse.success("Course rankings fetched.", studentService.getCourseRankings()));
	}

	// permanentDelete — hard deletes the document from MongoDB.
	// Only reachable by ADMIN (enforced at frontend + can add @PreAuthorize if
	// needed).
	@Override
	public ResponseEntity<?> permanentDelete(@PathVariable String id) {
		studentService.permanentDeleteStudent(id);
		return ResponseEntity.ok(ApiResponse.success("Student permanently deleted."));
	}

	@Override
	public ResponseEntity<?> emailReport(@RequestBody Map<String, Object> request) {
		try {
			String adminUsername = SecurityContextHolder.getContext().getAuthentication().getName();

			// Get admin's email from DB
			com.inc.studentmanagement.model.User admin = userDAO.findByUsername(adminUsername);
			if (admin == null || admin.getEmail() == null)
				return ResponseEntity.badRequest()
						.body(ApiResponse.error("No email address found for your account. Update your profile first."));

			String reportTitle = (String) request.get("reportTitle");
			String htmlTable = (String) request.get("htmlTable");
			String filename = (String) request.get("filename");

			// excelBytes sent as base64 from frontend
			String base64Excel = (String) request.get("excelBase64");
			byte[] excelBytes = base64Excel != null ? java.util.Base64.getDecoder().decode(base64Excel) : new byte[0];

			emailService.sendReportEmail(admin.getEmail(), adminUsername, reportTitle, htmlTable, excelBytes, filename);

			return ResponseEntity
					.ok(ApiResponse.success("Report emailed to " + admin.getEmail() + " successfully.", null));
		} catch (Exception e) {
			return ResponseEntity.internalServerError()
					.body(ApiResponse.error("Failed to send report email: " + e.getMessage()));
		}
	}

	@Override
	public ResponseEntity<?> emailStudentReport(@PathVariable String id) {
		studentService.emailStudentReport(id);
		return ResponseEntity.ok(ApiResponse.success("Performance report emailed to student successfully."));
	}
}
package com.inc.studentmanagement.controller;

import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;

import com.inc.studentmanagement.model.Student;

import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;
import io.swagger.annotations.ApiParam;
import io.swagger.annotations.ApiResponse;
import io.swagger.annotations.ApiResponses;

// ─────────────────────────────────────────────────────────────
// StudentController.java
// Purpose  : Controller interface — defines all API endpoint contracts.
//            Contains Swagger documentation for every endpoint.
//            No implementation here — only method signatures + docs.
//            Implemented by StudentControllerImpl.
//            Follows the same Interface + Impl pattern as Service and DAO layers.
//
// Soft Delete : DELETE /{id}         → soft delete (sets deleted=true)
//              PUT    /{id}/restore  → restore a soft-deleted student
//              GET    /deleted       → fetch the full deleted archive
//
// Added    : 3 chart aggregation endpoints —
//            GET /api/students/charts/by-course
//            GET /api/students/charts/by-year
//            GET /api/students/charts/avg-percentage
// Added    : 3 report aggregation endpoints —
//            GET /api/students/report/top/{limit}
//            GET /api/students/report/weak/{limit}
//            GET /api/students/report/course-rankings
// Added    : softDelete, restore, getDeletedStudents
// ─────────────────────────────────────────────────────────────

@Api(tags = "Student Management")
@RequestMapping("/api/students")
public interface StudentController {

	// ── CRUD Endpoints ───────────────────────────────────────

	@ApiOperation(value = "Get all students", notes = "Returns all active (non-deleted) students.", tags = {
			"Student Management" })
	@ApiResponses({ @ApiResponse(code = 200, message = "Successful"),
			@ApiResponse(code = 500, message = "Internal Server Error") })
	@GetMapping
	ResponseEntity<?> getAllStudents();

	@ApiOperation(value = "Get student by ID", tags = { "Student Management" })
	@ApiResponses({ @ApiResponse(code = 200, message = "Successful"),
			@ApiResponse(code = 404, message = "Student Not Found"),
			@ApiResponse(code = 500, message = "Internal Server Error") })
	@GetMapping("/{id}")
	ResponseEntity<?> getById(@PathVariable String id);

	@ApiOperation(value = "Create a new student", tags = { "Student Management" })
	@ApiResponses({ @ApiResponse(code = 200, message = "Student Created"),
			@ApiResponse(code = 400, message = "Validation Failed"),
			@ApiResponse(code = 500, message = "Internal Server Error") })
	@PostMapping
	ResponseEntity<?> create(@ApiParam(value = "Student object", required = true) @RequestBody Student student);

	@ApiOperation(value = "Update an existing student", tags = { "Student Management" })
	@ApiResponses({ @ApiResponse(code = 200, message = "Student Updated"),
			@ApiResponse(code = 400, message = "Validation Failed"),
			@ApiResponse(code = 404, message = "Student Not Found"),
			@ApiResponse(code = 500, message = "Internal Server Error") })
	@PutMapping("/{id}")
	ResponseEntity<?> update(@PathVariable String id,
			@ApiParam(value = "Updated student", required = true) @RequestBody Student student);

	@ApiOperation(value = "Soft delete a student", notes = "Sets deleted=true. Record is preserved and can be restored.", tags = {
			"Student Management" })
	@ApiResponses({ @ApiResponse(code = 200, message = "Student Deleted"),
			@ApiResponse(code = 404, message = "Student Not Found"),
			@ApiResponse(code = 500, message = "Internal Server Error") })
	@DeleteMapping("/{id}")
	ResponseEntity<?> delete(@PathVariable String id);

	// ── Soft Delete & Restore Endpoints ──────────────────────

	@ApiOperation(value = "Restore a soft-deleted student", notes = "Clears deleted=true and deletedAt. Student becomes active again.", tags = {
			"Student Management" })
	@ApiResponses({ @ApiResponse(code = 200, message = "Student Restored"),
			@ApiResponse(code = 404, message = "Student Not Found"),
			@ApiResponse(code = 400, message = "Student Not Deleted"),
			@ApiResponse(code = 500, message = "Internal Server Error") })
	@PutMapping("/{id}/restore")
	ResponseEntity<?> restore(@PathVariable String id);

	@ApiOperation(value = "Get deleted students archive", notes = "Returns all students where deleted=true.", tags = {
			"Student Management" })
	@ApiResponses({ @ApiResponse(code = 200, message = "Successful"),
			@ApiResponse(code = 500, message = "Internal Server Error") })
	@GetMapping("/deleted")
	ResponseEntity<?> getDeletedStudents();

	// ── Custom Query Endpoints ────────────────────────────────

	@ApiOperation(value = "Get students by course", tags = { "Student Management" })
	@GetMapping("/course/{course}")
	ResponseEntity<?> getByCourse(@PathVariable String course);

	@ApiOperation(value = "Get students by enrollment year", tags = { "Student Management" })
	@GetMapping("/year/{year}")
	ResponseEntity<?> getByYear(@PathVariable int year);

	@ApiOperation(value = "Get students above percentage", tags = { "Student Management" })
	@GetMapping("/percentage/{value}")
	ResponseEntity<?> getAbovePercentage(@PathVariable double value);

	// ── Analytics Endpoints ───────────────────────────────────

	@ApiOperation(value = "Get student summary stats", tags = { "Student Management" })
	@GetMapping("/summary")
	ResponseEntity<?> getStudentSummary();

	@ApiOperation(value = "Get student summary list", tags = { "Student Management" })
	@GetMapping("/summary-list")
	ResponseEntity<?> getStudentSummaryList();

	@ApiOperation(value = "Get students grouped by course", tags = { "Student Management" })
	@GetMapping("/grouped/course")
	ResponseEntity<?> getGroupedByCourse();

	@ApiOperation(value = "Get students grouped by course and year", tags = { "Student Management" })
	@GetMapping("/grouped/course-year")
	ResponseEntity<?> getGroupedByCourseAndYear();

	// ── Pagination Endpoint ───────────────────────────────────

	@ApiOperation(value = "Get students paginated", notes = "Params: page (0-based), size, sortBy, order (asc/desc).", tags = {
			"Student Management" })
	@GetMapping("/page")
	ResponseEntity<?> getStudentsPaginated(@ApiParam(defaultValue = "0") @RequestParam(defaultValue = "0") int page,
			@ApiParam(defaultValue = "5") @RequestParam(defaultValue = "5") int size,
			@ApiParam(defaultValue = "name") @RequestParam(defaultValue = "name") String sortBy,
			@ApiParam(defaultValue = "asc") @RequestParam(defaultValue = "asc") String order);

	// ── Chart Aggregation Endpoints ───────────────────────────

	@ApiOperation(value = "Chart — Students per course", notes = "$group by courseId → $sum 1.", tags = {
			"Student Management" })
	@GetMapping("/charts/by-course")
	ResponseEntity<?> getChartByCourse();

	@ApiOperation(value = "Chart — Students per enrollment year", notes = "$group by enrollmentYear → $sum 1.", tags = {
			"Student Management" })
	@GetMapping("/charts/by-year")
	ResponseEntity<?> getChartByYear();

	@ApiOperation(value = "Chart — Average percentage per course", notes = "$group by courseId → $avg percentage.", tags = {
			"Student Management" })
	@GetMapping("/charts/avg-percentage")
	ResponseEntity<?> getChartAvgPercentage();

	// ── Report Aggregation Endpoints ──────────────────────────

	@ApiOperation(value = "Report — Top N performers", notes = "$sort DESC + $limit N. Rank and courseName resolved in service.", tags = {
			"Student Management" })
	@GetMapping("/report/top/{limit}")
	ResponseEntity<?> getTopPerformers(@PathVariable int limit);

	@ApiOperation(value = "Report — Bottom N performers", notes = "$sort ASC + $limit N.", tags = {
			"Student Management" })
	@GetMapping("/report/weak/{limit}")
	ResponseEntity<?> getWeakPerformers(@PathVariable int limit);

	@ApiOperation(value = "Report — Course rankings", notes = "$group with $avg/$max/$min, sorted by avgPercentage DESC.", tags = {
			"Student Management" })
	@GetMapping("/report/course-rankings")
	ResponseEntity<?> getCourseRankings();

	// ── Permanent Delete ──────────────────────────────────────────
	// Physically removes the document from MongoDB. Cannot be undone.
	// Should only be called on already soft-deleted records.
	@ApiOperation(value = "Permanently delete a student", notes = "Hard deletes the document from MongoDB. Irreversible. Admin only.", tags = {
			"Student Management" })
	@ApiResponses({ @ApiResponse(code = 200, message = "Permanently Deleted"),
			@ApiResponse(code = 404, message = "Student Not Found"),
			@ApiResponse(code = 500, message = "Internal Server Error") })
	@DeleteMapping("/{id}/permanent")
	ResponseEntity<?> permanentDelete(@PathVariable String id);

	// ── Email Report ──────────────────────────────────────────────
	@PostMapping("/report/email")
	ResponseEntity<?> emailReport(@RequestBody Map<String, Object> request);

	// ── Email Student Performance Report ─────────────────────────
	// Sends a personalized performance email to the student's
	// registered email address. ADMIN only.
	@ApiOperation(value = "Email student performance report", notes = "Sends a performance summary to the student's email. Admin only.", tags = {
			"Student Management" })
	@PostMapping("/{id}/email-report")
	ResponseEntity<?> emailStudentReport(@PathVariable String id);
}
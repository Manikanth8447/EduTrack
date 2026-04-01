package com.inc.studentmanagement.service;

import java.util.List;
import java.util.Map;

import com.inc.studentmanagement.dto.CourseAvgDTO;
import com.inc.studentmanagement.dto.CourseCountDTO;
import com.inc.studentmanagement.dto.CourseRankDTO;
import com.inc.studentmanagement.dto.StudentWithCourse;
import com.inc.studentmanagement.dto.TopStudentDTO;
import com.inc.studentmanagement.dto.YearCountDTO;
import com.inc.studentmanagement.model.Student;

// ─────────────────────────────────────────────────────────────
// StudentService.java
// Purpose  : Service interface — defines all business logic contracts.
//            No implementation here — only method signatures.
//            Implemented by StudentServiceImpl.
//            Follows the same Interface + Impl pattern as DAO and Controller.
//
// Soft Delete : deleteStudent now performs a soft delete (sets deleted=true).
//              restoreStudent reverses a soft delete.
//              getDeletedStudents returns the full deleted archive.
//              Hard deletion is no longer exposed at the service layer.
//
// Change   : Added getStudentsWithCourse() — aggregation method that
//            joins students with courses via $lookup pipeline.
// Added    : 3 chart aggregation method signatures —
//            getStudentsCountByCourse()     → $group by courseId,       $sum 1
//            getStudentsCountByYear()       → $group by enrollmentYear, $sum 1
//            getAveragePercentageByCourse() → $group by courseId,       $avg percentage
// Added    : 3 report aggregation method signatures —
//            getTopPerformers()  → $sort DESC + $limit
//            getWeakPerformers() → $sort ASC  + $limit
//            getCourseRankings() → $group with $avg/$max/$min + $sort
// Added    : restoreStudent, getDeletedStudents
// ─────────────────────────────────────────────────────────────

public interface StudentService {

	// ── CRUD ──────────────────────────────────────────────────
	// deleteStudent performs a soft delete — sets deleted=true.
	// The document is never physically removed from MongoDB.
	List<Student> getAllStudents();

	Student getStudentById(String id);

	Student createStudent(Student student);

	Student updateStudent(String id, Student student);

	void deleteStudent(String id);

	// ── Soft Delete ───────────────────────────────────────────
	// restoreStudent — reverses a soft delete, clears deletedAt.
	// getDeletedStudents — returns all deleted=true records for the archive.
	void restoreStudent(String id);

	List<Student> getDeletedStudents();

	// ── Custom Queries ─────────────────────────────────────────
	// All three exclude soft-deleted students at the DAO layer.
	List<Student> getStudentsByCourse(String courseId);

	List<Student> getStudentsByEnrollmentYear(int year);

	List<Student> getStudentsAbovePercentage(double percentage);

	// ── Analytics ─────────────────────────────────────────────
	Map<String, Object> getStudentSummary();

	List<Map<String, Object>> getStudentSummaryList();

	Map<String, List<Student>> getStudentsGroupedByCourse();

	Map<String, Map<String, List<Student>>> getStudentsGroupedByCourseAndYear();

	// ── Pagination ─────────────────────────────────────────────
	Map<String, Object> getStudentsPaginated(int page, int size, String sortBy, String order);

	// ── Aggregation ────────────────────────────────────────────
	// $lookup join — returns each active student with full course details embedded.
	List<StudentWithCourse> getStudentsWithCourse();

	// ── Chart Aggregations ─────────────────────────────────────
	// All exclude deleted students before grouping.
	List<CourseCountDTO> getStudentsCountByCourse();

	List<YearCountDTO> getStudentsCountByYear();

	List<CourseAvgDTO> getAveragePercentageByCourse();

	// ── Report Aggregations ────────────────────────────────────
	// All exclude deleted students before sorting/grouping.
	List<TopStudentDTO> getTopPerformers(int limit);

	List<TopStudentDTO> getWeakPerformers(int limit);

	List<CourseRankDTO> getCourseRankings();

	// permanentDeleteStudent — hard deletes the document from MongoDB.
	// Should only be called on soft-deleted records (enforced in service).
	void permanentDeleteStudent(String id);

	// Sends a personalized performance report to the student's email.
	// Compares student's percentage against the class average.
	void emailStudentReport(String id);
}
package com.inc.studentmanagement.repository;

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
// StudentDAO.java
// Purpose  : DAO interface — defines all database operation contracts.
//            No implementation here — only method signatures.
//            Implemented by StudentDAOImpl using MongoTemplate.
//            Follows the same Interface + Impl pattern as Service layer.
//
// Soft Delete : softDeleteById sets deleted=true + deletedAt timestamp.
//              restoreById clears both fields.
//              findAllDeleted returns only deleted=true records.
//              All other find/count methods exclude deleted records.
//
// Change   : Added getStudentsWithCourse() — $lookup aggregation method
//            that joins students with courses collection.
// Added    : 3 chart aggregation methods —
//            countByCourse()         → $group by courseId,       $sum 1
//            countByEnrollmentYear() → $group by enrollmentYear, $sum 1
//            avgPercentageByCourse() → $group by courseId,       $avg percentage
// Added    : 3 report aggregation methods —
//            getTopPerformers()   → $sort DESC + $limit
//            getWeakPerformers()  → $sort ASC  + $limit
//            getCourseRankings()  → $group with $avg/$max/$min + $sort
// Added    : softDeleteById, restoreById, findAllDeleted
// ─────────────────────────────────────────────────────────────

public interface StudentDAO {

	// ── CRUD Operations ───────────────────────────────────────
	// findAll and all query methods below exclude deleted=true records.
	// deleteById is a hard delete kept for internal/admin use only.
	List<Student> findAll();

	Student findById(String id);

	Student save(Student student);

	void deleteById(String id);

	// ── Soft Delete Operations ────────────────────────────────
	// softDeleteById — sets deleted=true and records deletedAt timestamp.
	// Does NOT remove the document from MongoDB.
	// restoreById — sets deleted=false and clears deletedAt.
	// findAllDeleted — returns only records where deleted=true.
	// Used to populate the "Deleted Archive" tab.
	void softDeleteById(String id, String deletedAt);

	void restoreById(String id);

	List<Student> findAllDeleted();

	// ── Flexible Map-Based Save Operations ───────────────────
	// Used when saving raw Map data (e.g. bulk import, dynamic fields).
	// Bypasses the typed Student model — saves directly as a document.
	void saveAsDocument(Map<String, Object> data);

	void saveAllDocuments(List<Map<String, Object>> dataList);

	// ── Custom Query Operations ───────────────────────────────
	// All three filter by their respective fields AND exclude deleted records.
	List<Student> findByCourse(String courseId);

	List<Student> findByEnrollmentYear(int year);

	List<Student> findByPercentageGreaterThan(double percentage);

	// ── Duplicate Check Operations ────────────────────────────
	// Both checks exclude soft-deleted records.
	// A deleted student's email/aadhar can be reused for new registrations.
	boolean existsByEmail(String email);

	boolean existsByAadharNumber(String aadharNumber);

	// ── Pagination + Sorting ──────────────────────────────────
	// findWithPagination excludes deleted records.
	// countAll counts only active (non-deleted) students.
	List<Student> findWithPagination(int page, int size, String sortBy, String order);

	long countAll();

	// ── Aggregation — $lookup ─────────────────────────────────
	// $lookup join — returns each active student with full course details embedded.
	// Deleted students are excluded via $match before the $lookup stage.
	List<StudentWithCourse> getStudentsWithCourse();

	// ── Chart Aggregations ────────────────────────────────────
	// All three pipelines start with $match to exclude deleted records
	// before grouping — ensuring chart data reflects only active students.
	List<CourseCountDTO> countByCourse();

	List<YearCountDTO> countByEnrollmentYear();

	List<CourseAvgDTO> avgPercentageByCourse();

	// ── Report Aggregations ───────────────────────────────────
	// All three pipelines start with $match to exclude deleted records.
	List<TopStudentDTO> getTopPerformers(int limit);

	List<TopStudentDTO> getWeakPerformers(int limit);

	List<CourseRankDTO> getCourseRankings();

	// Returns all students enrolled in a given course
	List<Student> findByCourseId(String courseId);
}
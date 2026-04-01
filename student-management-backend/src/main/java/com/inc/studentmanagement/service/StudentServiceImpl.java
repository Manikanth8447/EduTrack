package com.inc.studentmanagement.service;

import java.util.ArrayList;
import java.util.Calendar;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.inc.studentmanagement.dto.CourseAvgDTO;
import com.inc.studentmanagement.dto.CourseCountDTO;
import com.inc.studentmanagement.dto.CourseRankDTO;
import com.inc.studentmanagement.dto.StudentWithCourse;
import com.inc.studentmanagement.dto.TopStudentDTO;
import com.inc.studentmanagement.dto.YearCountDTO;
import com.inc.studentmanagement.exception.StudentNotFoundException;
import com.inc.studentmanagement.exception.ValidationException;
import com.inc.studentmanagement.model.Student;
import com.inc.studentmanagement.repository.CourseDAO;
import com.inc.studentmanagement.repository.StudentDAO;

// ─────────────────────────────────────────────────────────────
// StudentServiceImpl.java
// Purpose  : Business logic layer.
//            Uses StudentDAO for all DB operations.
//            Every method has try-catch for explicit error handling.
//            Custom exceptions used for validation and not-found cases.
//            GlobalExceptionHandler acts as safety net for uncaught exceptions.
//            Logging added — every business event is logged properly.
//            System.out.println replaced with logger throughout.
//            forEach loops replaced with lambda/stream equivalents.
//
// Soft Delete : deleteStudent now calls studentDAO.softDeleteById()
//              instead of deleteById() — document stays in MongoDB.
//              restoreStudent validates the record is actually deleted
//              before calling restoreById() — prevents redundant updates.
//              getDeletedStudents delegates directly to DAO.
//
// Change   : All references to `course` (String) replaced with `courseId`.
//            Analytics methods now group/summarize by courseId reference.
//            getStudentsWithCourse() added — delegates $lookup to DAO layer.
// Added    : 3 chart aggregation methods — delegate directly to DAO.
//            getStudentsCountByCourse()     → countByCourse()
//            getStudentsCountByYear()       → countByEnrollmentYear()
//            getAveragePercentageByCourse() → avgPercentageByCourse()
// Added    : 3 report aggregation methods — resolve courseId → courseName
//            via CourseDAO before returning to controller.
// Added    : restoreStudent, getDeletedStudents
// ─────────────────────────────────────────────────────────────

@Service
public class StudentServiceImpl implements StudentService {

	private static final Logger logger = LoggerFactory.getLogger(StudentServiceImpl.class);

	@Autowired
	private StudentDAO studentDAO;

	// CourseDAO is needed here — not in the DAO layer — because resolving
	// courseId → courseName is a business concern, not a DB query concern.
	// The Service layer has access to multiple DAOs and can combine them.
	@Autowired
	private CourseDAO courseDAO;

	@Autowired
	private EmailService emailService;

	// ── Validation ────────────────────────────────────────────
	// Called before createStudent and updateStudent.
	// Throws ValidationException on the first failing rule.
	// GlobalExceptionHandler maps ValidationException → HTTP 400.
	private void validateStudent(Student s) {

		if (s.getName() == null || s.getName().trim().isEmpty())
			throw new ValidationException("Name must not be empty.");
		if (s.getName().trim().length() < 3)
			throw new ValidationException("Name must be at least 3 characters.");

		if (s.getEmail() == null || s.getEmail().trim().isEmpty())
			throw new ValidationException("Email must not be empty.");
		if (!s.getEmail().contains("@") || !s.getEmail().contains("."))
			throw new ValidationException("Email format is invalid.");

		if (s.getPhone() == null || s.getPhone().trim().isEmpty())
			throw new ValidationException("Phone must not be empty.");
		if (!s.getPhone().matches("\\d{10}"))
			throw new ValidationException("Phone must be exactly 10 digits.");

		if (s.getAddress() == null || s.getAddress().trim().isEmpty())
			throw new ValidationException("Address must not be empty.");

		if (s.getDateOfBirth() == null || s.getDateOfBirth().trim().isEmpty())
			throw new ValidationException("Date of birth must not be empty.");
		if (!s.getDateOfBirth().matches("\\d{2}-\\d{2}-\\d{4}"))
			throw new ValidationException("Date of birth must be in DD-MM-YYYY format.");

		if (s.getGender() == null || s.getGender().trim().isEmpty())
			throw new ValidationException("Gender must not be empty.");
		String g = s.getGender().trim().toLowerCase();
		if (!g.equals("male") && !g.equals("female") && !g.equals("other"))
			throw new ValidationException("Gender must be Male, Female, or Other.");

		if (s.getCourseId() == null || s.getCourseId().trim().isEmpty())
			throw new ValidationException("Course must not be empty.");

		if (s.getEnrollmentYear() == null)
			throw new ValidationException("Enrollment year must not be empty.");
		int currentYear = Calendar.getInstance().get(Calendar.YEAR);
		if (s.getEnrollmentYear() < 2000 || s.getEnrollmentYear() > currentYear)
			throw new ValidationException("Enrollment year must be between 2000 and " + currentYear + ".");

		if (s.getPercentage() == null)
			throw new ValidationException("Percentage must not be empty.");
		if (s.getPercentage() < 0.0 || s.getPercentage() > 100.0)
			throw new ValidationException("Percentage must be between 0 and 100.");

		if (s.getParentName() == null || s.getParentName().trim().isEmpty())
			throw new ValidationException("Parent Name must not be empty.");
		if (s.getParentName().trim().length() < 3)
			throw new ValidationException("Parent Name must be at least 3 characters.");

		if (s.getBloodGroup() == null || s.getBloodGroup().trim().isEmpty())
			throw new ValidationException("Blood Group must not be empty.");

		if (s.getNationality() == null || s.getNationality().trim().isEmpty())
			throw new ValidationException("Nationality must not be empty.");

		if (s.getAadharNumber() == null || s.getAadharNumber().trim().isEmpty())
			throw new ValidationException("Aadhar Number must not be empty.");
		if (!s.getAadharNumber().matches("\\d{12}"))
			throw new ValidationException("Aadhar Number must be exactly 12 digits.");
	}

	// ── CRUD Operations ──────────────────────────────────────

	@Override
	public List<Student> getAllStudents() {
		try {
			logger.info("[Service] Fetching all active students.");
			List<Student> students = studentDAO.findAll();
			logger.info("[Service] Returning {} active students.", students.size());
			return students;
		} catch (Exception e) {
			logger.error("[Service] Error fetching all students: {}", e.getMessage());
			throw new RuntimeException("Failed to fetch all students: " + e.getMessage());
		}
	}

	@Override
	public Student getStudentById(String id) {
		try {
			logger.info("[Service] Fetching student by ID: {}", id);
			Student student = studentDAO.findById(id);
			if (student == null) {
				logger.warn("[Service] Student not found — ID: {}", id);
				throw new StudentNotFoundException(id);
			}
			return student;
		} catch (StudentNotFoundException e) {
			throw e;
		} catch (Exception e) {
			logger.error("[Service] Error fetching student ID {}: {}", id, e.getMessage());
			throw new RuntimeException("Failed to fetch student: " + e.getMessage());
		}
	}

	@Override
	public Student createStudent(Student student) {
		try {
			logger.info("[Service] Creating student — Name: {}", student.getName());

			sanitize(student);
			validateStudent(student);

			// Duplicate checks exclude soft-deleted students —
			// a deleted student's email/aadhar is treated as available.
			if (studentDAO.existsByEmail(student.getEmail())) {
				logger.warn("[Service] Duplicate email: {}", student.getEmail());
				throw new ValidationException("A student with this email already exists.");
			}
			if (studentDAO.existsByAadharNumber(student.getAadharNumber())) {
				logger.warn("[Service] Duplicate Aadhar: {}", student.getAadharNumber());
				throw new ValidationException("A student with this Aadhar number already exists.");
			}

			Student saved = studentDAO.save(student);
			logger.info("[Service] Student created — ID: {}, Name: {}", saved.getId(), saved.getName());
			return saved;

		} catch (ValidationException e) {
			throw e;
		} catch (Exception e) {
			logger.error("[Service] Error creating student: {}", e.getMessage());
			throw new RuntimeException("Failed to create student: " + e.getMessage());
		}
	}

	@Override
	public Student updateStudent(String id, Student updatedStudent) {
		try {
			logger.info("[Service] Updating student — ID: {}", id);

			Student existing = getStudentById(id);

			sanitize(updatedStudent);
			validateStudent(updatedStudent);

			// Only check for email/aadhar duplicates if the value actually changed.
			// Checking against the student's own current value would incorrectly
			// block an update that doesn't change the email or aadhar.
			if (!existing.getEmail().equals(updatedStudent.getEmail())) {
				if (studentDAO.existsByEmail(updatedStudent.getEmail())) {
					logger.warn("[Service] Duplicate email on update: {}", updatedStudent.getEmail());
					throw new ValidationException("A student with this email already exists.");
				}
			}
			if (!existing.getAadharNumber().equals(updatedStudent.getAadharNumber())) {
				if (studentDAO.existsByAadharNumber(updatedStudent.getAadharNumber())) {
					logger.warn("[Service] Duplicate Aadhar on update: {}", updatedStudent.getAadharNumber());
					throw new ValidationException("A student with this Aadhar number already exists.");
				}
			}

			existing.setName(updatedStudent.getName());
			existing.setEmail(updatedStudent.getEmail());
			existing.setPhone(updatedStudent.getPhone());
			existing.setAddress(updatedStudent.getAddress());
			existing.setDateOfBirth(updatedStudent.getDateOfBirth());
			existing.setGender(updatedStudent.getGender());
			existing.setCourseId(updatedStudent.getCourseId());
			existing.setEnrollmentYear(updatedStudent.getEnrollmentYear());
			existing.setPercentage(updatedStudent.getPercentage());
			existing.setParentName(updatedStudent.getParentName());
			existing.setBloodGroup(updatedStudent.getBloodGroup());
			existing.setNationality(updatedStudent.getNationality());
			existing.setAadharNumber(updatedStudent.getAadharNumber());

			// Merge extraFields — if new extraFields are sent, they overwrite old ones.
			// If null is sent, existing extraFields are preserved as-is.
			if (updatedStudent.getExtraFields() != null)
				existing.setExtraFields(updatedStudent.getExtraFields());

			Student saved = studentDAO.save(existing);
			logger.info("[Service] Student updated — ID: {}, Name: {}", saved.getId(), saved.getName());
			return saved;

		} catch (StudentNotFoundException | ValidationException e) {
			logger.warn("[Service] Update failed for ID {}: {}", id, e.getMessage());
			throw e;
		} catch (Exception e) {
			logger.error("[Service] Error updating student ID {}: {}", id, e.getMessage());
			throw new RuntimeException("Failed to update student: " + e.getMessage());
		}
	}

	// deleteStudent — SOFT DELETE
	// Sets deleted=true and records a deletedAt timestamp.
	// The document is never removed from MongoDB.
	// The student can be restored via restoreStudent().
	@Override
	public void deleteStudent(String id) {
		try {
			logger.info("[Service] Soft-delete request — ID: {}", id);

			// getStudentById confirms the student exists AND is not already deleted.
			// findById (in DAO) returns deleted records too — getStudentById
			// wraps it and throws StudentNotFoundException for missing records.
			// We additionally check isDeleted() to prevent double-deletes.
			Student student = getStudentById(id);
			if (student.isDeleted())
				throw new ValidationException("Student is already deleted.");

			// Format: "18-03-2026 16:30:00" — human-readable, stored as String
			String deletedAt = java.time.LocalDateTime.now()
					.format(java.time.format.DateTimeFormatter.ofPattern("dd-MM-yyyy HH:mm:ss"));

			studentDAO.softDeleteById(id, deletedAt);
			logger.info("[Service] Student soft-deleted — ID: {}, At: {}", id, deletedAt);

		} catch (StudentNotFoundException | ValidationException e) {
			logger.warn("[Service] Soft-delete failed — ID: {}: {}", id, e.getMessage());
			throw e;
		} catch (Exception e) {
			logger.error("[Service] Error soft-deleting student ID {}: {}", id, e.getMessage());
			throw new RuntimeException("Failed to delete student: " + e.getMessage());
		}
	}

	// restoreStudent — reverses a soft delete.
	// Validates that the student exists AND is currently deleted.
	// Prevents restoring a student who was never deleted.
	@Override
	public void restoreStudent(String id) {
		try {
			logger.info("[Service] Restore request — ID: {}", id);

			// Use findById directly (not getStudentById) because getStudentById
			// only returns active students — deleted students would throw not-found.
			Student student = studentDAO.findById(id);
			if (student == null)
				throw new StudentNotFoundException(id);
			if (!student.isDeleted())
				throw new ValidationException("Student is not deleted — nothing to restore.");

			studentDAO.restoreById(id);
			logger.info("[Service] Student restored — ID: {}", id);

		} catch (StudentNotFoundException | ValidationException e) {
			throw e;
		} catch (Exception e) {
			logger.error("[Service] Error restoring student ID {}: {}", id, e.getMessage());
			throw new RuntimeException("Failed to restore student: " + e.getMessage());
		}
	}

	// getDeletedStudents — returns the full deleted archive.
	// Delegates directly to DAO — no business transformation needed.
	@Override
	public List<Student> getDeletedStudents() {
		try {
			logger.info("[Service] Fetching all deleted students.");
			List<Student> result = studentDAO.findAllDeleted();
			logger.info("[Service] Returning {} deleted students.", result.size());
			return result;
		} catch (Exception e) {
			logger.error("[Service] Error fetching deleted students: {}", e.getMessage());
			throw new RuntimeException("Failed to fetch deleted students: " + e.getMessage());
		}
	}

	// ── Custom Queries via MongoTemplate ──────────────────────

	// 1. List — fetch by course, sorted by percentage descending.
	@Override
	public List<Student> getStudentsByCourse(String course) {
		try {
			logger.info("[Service] Fetching active students by course: {}", course);
			List<Student> students = studentDAO.findByCourse(course);

			// Comparator.comparingDouble extracts the sort key cleanly.
			// reversed() gives descending order without manual negation.
			students.sort(Comparator.comparingDouble(Student::getPercentage).reversed());

			logger.info("[Service] Returning {} active students for course '{}'.", students.size(), course);
			return students;
		} catch (Exception e) {
			logger.error("[Service] Error fetching students by course '{}': {}", course, e.getMessage());
			throw new RuntimeException("Failed to fetch students by course: " + e.getMessage());
		}
	}

	// 2. Map — group students by courseId.
	// Returns: { "courseId1": [student, student], "courseId2": [...] }
	@Override
	public Map<String, List<Student>> getStudentsGroupedByCourse() {
		try {
			logger.info("[Service] Grouping active students by course.");
			List<Student> all = studentDAO.findAll();

			// groupingBy handles null-check and list creation internally.
			// Groups by courseId — the reference field replacing the plain course String.
			Map<String, List<Student>> grouped = all.stream().collect(Collectors.groupingBy(Student::getCourseId));

			logger.info("[Service] Grouped into {} courses.", grouped.size());
			return grouped;
		} catch (Exception e) {
			logger.error("[Service] Error grouping students by course: {}", e.getMessage());
			throw new RuntimeException("Failed to group students by course: " + e.getMessage());
		}
	}

	// 3. Nested Map — group by courseId then by year.
	// Returns: Map<CourseId, Map<Year, List<Students>>>
	@Override
	public Map<String, Map<String, List<Student>>> getStudentsGroupedByCourseAndYear() {
		try {
			logger.info("[Service] Grouping active students by course and year.");
			List<Student> all = studentDAO.findAll();

			// Outer groupingBy groups by courseId.
			// Inner groupingBy groups by enrollmentYear converted to String.
			// LinkedHashMap::new preserves insertion order in both levels.
			Map<String, Map<String, List<Student>>> result = all.stream()
					.collect(Collectors.groupingBy(Student::getCourseId, LinkedHashMap::new, Collectors.groupingBy(
							s -> String.valueOf(s.getEnrollmentYear()), LinkedHashMap::new, Collectors.toList())));

			logger.info("[Service] Grouped by course and year — {} courses.", result.size());
			return result;
		} catch (Exception e) {
			logger.error("[Service] Error grouping by course and year: {}", e.getMessage());
			throw new RuntimeException("Failed to group students by course and year: " + e.getMessage());
		}
	}

	// 4. Summary statistics map.
	// Returns total, average/highest/lowest percentage, total courses, course list.
	@Override
	public Map<String, Object> getStudentSummary() {
		try {
			logger.info("[Service] Generating student summary.");
			List<Student> all = studentDAO.findAll();
			int total = all.size();

			// DoubleSummaryStatistics gives sum, min, max, average in one stream pass.
			// toSet() replaces the manual HashSet + add loop.
			java.util.DoubleSummaryStatistics stats = all.stream().mapToDouble(Student::getPercentage)
					.summaryStatistics();

			Set<String> uniqueCourses = all.stream().map(Student::getCourseId).collect(Collectors.toSet());

			double average = total > 0 ? stats.getSum() / total : 0.0;

			Map<String, Object> summary = new LinkedHashMap<>();
			summary.put("totalStudents", total);
			summary.put("averagePercentage", Math.round(average * 100.0) / 100.0);
			summary.put("highestPercentage", stats.getMax());
			summary.put("lowestPercentage", stats.getMin());
			summary.put("totalCourses", uniqueCourses.size());
			summary.put("courses", new ArrayList<>(uniqueCourses));

			logger.info("[Service] Summary — Total: {}, Highest: {}%, Lowest: {}%", total, stats.getMax(),
					stats.getMin());
			return summary;
		} catch (Exception e) {
			logger.error("[Service] Error generating summary: {}", e.getMessage());
			throw new RuntimeException("Failed to generate student summary: " + e.getMessage());
		}
	}

	// 5. Lightweight list — name, courseId, percentage, year only.
	@Override
	public List<Map<String, Object>> getStudentSummaryList() {
		try {
			logger.info("[Service] Generating student summary list.");
			List<Student> all = studentDAO.findAll();

			// Each student is transformed into a small Map.
			// stream().map() is the natural fit — each element independently transformed.
			List<Map<String, Object>> result = all.stream().map(s -> {
				Map<String, Object> row = new LinkedHashMap<>();
				row.put("name", s.getName());
				row.put("courseId", s.getCourseId());
				row.put("percentage", s.getPercentage());
				row.put("year", s.getEnrollmentYear());
				return row;
			}).collect(Collectors.toList());

			logger.info("[Service] Summary list — {} records.", result.size());
			return result;
		} catch (Exception e) {
			logger.error("[Service] Error generating summary list: {}", e.getMessage());
			throw new RuntimeException("Failed to generate student summary list: " + e.getMessage());
		}
	}

	@Override
	public List<Student> getStudentsByEnrollmentYear(int year) {
		try {
			logger.info("[Service] Fetching active students by year: {}", year);
			List<Student> students = studentDAO.findByEnrollmentYear(year);
			logger.info("[Service] Returning {} students for year {}.", students.size(), year);
			return students;
		} catch (Exception e) {
			logger.error("[Service] Error fetching students by year {}: {}", year, e.getMessage());
			throw new RuntimeException("Failed to fetch students by year: " + e.getMessage());
		}
	}

	@Override
	public List<Student> getStudentsAbovePercentage(double percentage) {
		try {
			logger.info("[Service] Fetching active students above {}%.", percentage);
			List<Student> students = studentDAO.findByPercentageGreaterThan(percentage);
			logger.info("[Service] Returning {} students above {}%.", students.size(), percentage);
			return students;
		} catch (Exception e) {
			logger.error("[Service] Error fetching students above {}%: {}", percentage, e.getMessage());
			throw new RuntimeException("Failed to fetch students above percentage: " + e.getMessage());
		}
	}

	// ── Pagination + Sorting ──────────────────────────────────
	//
	// Returns paginated + sorted active students wrapped in a metadata Map.
	// Map structure:
	// {
	// "students" : [ list of students for this page ],
	// "currentPage" : 0,
	// "totalStudents" : 24, ← active students only
	// "totalPages" : 5,
	// "pageSize" : 5
	// }
	@Override
	public Map<String, Object> getStudentsPaginated(int page, int size, String sortBy, String order) {
		try {
			logger.info("[Service] Pagination — page: {}, size: {}, sortBy: {}, order: {}", page, size, sortBy, order);

			List<Student> students = studentDAO.findWithPagination(page, size, sortBy, order);
			long total = studentDAO.countAll();
			int totalPages = (int) Math.ceil((double) total / size);

			Map<String, Object> response = new LinkedHashMap<>();
			response.put("students", students);
			response.put("currentPage", page);
			response.put("totalStudents", total);
			response.put("totalPages", totalPages);
			response.put("pageSize", size);

			logger.info("[Service] Page {} of {} — {} students.", page + 1, totalPages, students.size());
			return response;
		} catch (Exception e) {
			logger.error("[Service] Error fetching paginated students: {}", e.getMessage());
			throw new RuntimeException("Failed to fetch paginated students: " + e.getMessage());
		}
	}

	// ── Aggregation — $lookup ─────────────────────────────────
	// Delegates to DAO — $lookup pipeline runs at DB level.
	// No in-memory processing needed here — MongoDB does the join.
	@Override
	public List<StudentWithCourse> getStudentsWithCourse() {
		try {
			logger.info("[Service] Fetching active students with course details ($lookup).");
			List<StudentWithCourse> result = studentDAO.getStudentsWithCourse();
			logger.info("[Service] Returning {} students with course details.", result.size());
			return result;
		} catch (Exception e) {
			logger.error("[Service] Error fetching students with course details: {}", e.getMessage());
			throw new RuntimeException("Failed to fetch students with course details: " + e.getMessage());
		}
	}

	// ── Chart Aggregations ────────────────────────────────────
	// All three delegate directly to DAO.
	// No in-memory processing — MongoDB handles the aggregation.
	// Deleted students are excluded at the DAO/pipeline level.

	@Override
	public List<CourseCountDTO> getStudentsCountByCourse() {
		try {
			logger.info("[Service] Chart — student count by course.");
			List<CourseCountDTO> result = studentDAO.countByCourse();
			logger.info("[Service] Chart ready — {} courses.", result.size());
			return result;
		} catch (Exception e) {
			logger.error("[Service] Error fetching student count by course: {}", e.getMessage());
			throw new RuntimeException("Failed to fetch student count by course: " + e.getMessage());
		}
	}

	@Override
	public List<YearCountDTO> getStudentsCountByYear() {
		try {
			logger.info("[Service] Chart — student count by enrollment year.");
			List<YearCountDTO> result = studentDAO.countByEnrollmentYear();
			logger.info("[Service] Chart ready — {} years.", result.size());
			return result;
		} catch (Exception e) {
			logger.error("[Service] Error fetching student count by year: {}", e.getMessage());
			throw new RuntimeException("Failed to fetch student count by year: " + e.getMessage());
		}
	}

	@Override
	public List<CourseAvgDTO> getAveragePercentageByCourse() {
		try {
			logger.info("[Service] Chart — average percentage by course.");
			List<CourseAvgDTO> result = studentDAO.avgPercentageByCourse();
			logger.info("[Service] Chart ready — {} courses with avg percentage.", result.size());
			return result;
		} catch (Exception e) {
			logger.error("[Service] Error fetching average percentage by course: {}", e.getMessage());
			throw new RuntimeException("Failed to fetch average percentage by course: " + e.getMessage());
		}
	}

	// ── Input Sanitization ────────────────────────────────────
	// Called before validation in both createStudent and updateStudent.
	// Cleans all string fields to ensure consistent data in MongoDB.
	//
	// Rules:
	// name, parentName → trim + capitalize each word (e.g. "kogur ajay" → "Kogur
	// Ajay")
	// email → trim + lowercase
	// phone, aadhar,
	// address, gender,
	// courseId,
	// bloodGroup,
	// nationality → trim only
	//
	// NOTE: The for loop inside capitalizeName is intentionally kept as-is.
	// It processes individual characters/words — a stream would add
	// complexity without any readability gain here.
	private void sanitize(Student student) {

		// capitalizeName — trims and capitalizes first letter of each word
		java.util.function.Function<String, String> capitalizeName = raw -> {
			if (raw == null)
				return null;
			String[] words = raw.trim().split("\\s+");
			StringBuilder result = new StringBuilder();
			for (String word : words) {
				if (word.isEmpty())
					continue;
				result.append(Character.toUpperCase(word.charAt(0))).append(word.substring(1).toLowerCase())
						.append(" ");
			}
			return result.toString().trim();
		};

		student.setName(capitalizeName.apply(student.getName()));
		student.setParentName(capitalizeName.apply(student.getParentName()));

		if (student.getEmail() != null)
			student.setEmail(student.getEmail().trim().toLowerCase());
		if (student.getPhone() != null)
			student.setPhone(student.getPhone().trim());
		if (student.getAadharNumber() != null)
			student.setAadharNumber(student.getAadharNumber().trim());
		if (student.getAddress() != null)
			student.setAddress(student.getAddress().trim());
		if (student.getGender() != null)
			student.setGender(student.getGender().trim());
		if (student.getCourseId() != null)
			student.setCourseId(student.getCourseId().trim());
		if (student.getBloodGroup() != null)
			student.setBloodGroup(student.getBloodGroup().trim());
		if (student.getNationality() != null)
			student.setNationality(student.getNationality().trim());

		logger.info("[Service] Sanitized — Name: {}, Email: {}", student.getName(), student.getEmail());
	}

	// ── Report Aggregations ───────────────────────────────────
	//
	// courseMap is built here in the Service layer — not in the DAO layer —
	// because resolving courseId → courseName is a business concern.
	// The DAO only handles raw DB operations. The Service has access to
	// both StudentDAO and CourseDAO and combines them here.
	//
	// Pattern for all three: build courseMap → get raw DAO results →
	// loop to set rank (1-based) + resolve courseName → return.

	// Top N performers — $sort DESC + $limit
	@Override
	public List<TopStudentDTO> getTopPerformers(int limit) {
		try {
			logger.info("[Service] Report — top {} performers.", limit);

			// Build courseId → courseName lookup map from all courses
			Map<String, String> courseMap = new LinkedHashMap<>();
			courseDAO.findAll().forEach(c -> courseMap.put(c.getId(), c.getCourseName()));

			List<TopStudentDTO> result = studentDAO.getTopPerformers(limit);

			// Assign 1-based rank and resolve courseId → display name
			for (int i = 0; i < result.size(); i++) {
				result.get(i).setRank(i + 1);
				result.get(i).setCourseName(
						courseMap.getOrDefault(result.get(i).getCourseId(), result.get(i).getCourseId()));
			}

			logger.info("[Service] Top performers ready — {} students.", result.size());
			return result;
		} catch (Exception e) {
			logger.error("[Service] Error fetching top performers: {}", e.getMessage());
			throw new RuntimeException("Failed to fetch top performers: " + e.getMessage());
		}
	}

	// Bottom N performers — $sort ASC + $limit
	@Override
	public List<TopStudentDTO> getWeakPerformers(int limit) {
		try {
			logger.info("[Service] Report — bottom {} performers.", limit);

			Map<String, String> courseMap = new LinkedHashMap<>();
			courseDAO.findAll().forEach(c -> courseMap.put(c.getId(), c.getCourseName()));

			List<TopStudentDTO> result = studentDAO.getWeakPerformers(limit);

			for (int i = 0; i < result.size(); i++) {
				result.get(i).setRank(i + 1);
				result.get(i).setCourseName(
						courseMap.getOrDefault(result.get(i).getCourseId(), result.get(i).getCourseId()));
			}

			logger.info("[Service] Weak performers ready — {} students.", result.size());
			return result;
		} catch (Exception e) {
			logger.error("[Service] Error fetching weak performers: {}", e.getMessage());
			throw new RuntimeException("Failed to fetch weak performers: " + e.getMessage());
		}
	}

	// Course rankings — $group + $avg + $max + $min + $sort
	@Override
	public List<CourseRankDTO> getCourseRankings() {
		try {
			logger.info("[Service] Report — course rankings.");

			Map<String, String> courseMap = new LinkedHashMap<>();
			courseDAO.findAll().forEach(c -> courseMap.put(c.getId(), c.getCourseName()));

			List<CourseRankDTO> result = studentDAO.getCourseRankings();

			for (int i = 0; i < result.size(); i++) {
				result.get(i).setRank(i + 1);
				result.get(i).setCourseName(
						courseMap.getOrDefault(result.get(i).getCourseId(), result.get(i).getCourseId()));
			}

			logger.info("[Service] Course rankings ready — {} courses.", result.size());
			return result;
		} catch (Exception e) {
			logger.error("[Service] Error fetching course rankings: {}", e.getMessage());
			throw new RuntimeException("Failed to fetch course rankings: " + e.getMessage());
		}
	}

	// permanentDeleteStudent — physically removes the document from MongoDB.
	// Validates that the student exists before deleting.
	// This is irreversible — no restore possible after this.
	@Override
	public void permanentDeleteStudent(String id) {
		try {
			logger.info("[Service] Permanent delete request — ID: {}", id);
			Student student = studentDAO.findById(id);
			if (student == null)
				throw new StudentNotFoundException(id);
			studentDAO.deleteById(id);
			logger.info("[Service] Student permanently deleted — ID: {}", id);
		} catch (StudentNotFoundException e) {
			throw e;
		} catch (Exception e) {
			logger.error("[Service] Error permanently deleting student ID {}: {}", id, e.getMessage());
			throw new RuntimeException("Failed to permanently delete student: " + e.getMessage());
		}
	}

	@Override
	public void emailStudentReport(String id) {
		try {
			logger.info("[Service] Email student report request — ID: {}", id);

			Student student = studentDAO.findById(id);
			if (student == null)
				throw new StudentNotFoundException(id);

			if (student.getEmail() == null || student.getEmail().trim().isEmpty()) {
				logger.warn("[Service] Student {} has no email address.", id);
				throw new ValidationException("This student does not have an email address on record.");
			}

			// Calculate class average for context
			List<Student> all = studentDAO.findAll();
			double classAvg = all.stream().mapToDouble(Student::getPercentage).average().orElse(0.0);
			classAvg = Math.round(classAvg * 10.0) / 10.0;

			// Resolve course name
			String courseName = student.getCourseId();
			try {
				com.inc.studentmanagement.model.Course course = courseDAO.findById(student.getCourseId());
				if (course != null)
					courseName = course.getCourseName();
			} catch (Exception ignored) {
			}

			emailService.sendStudentPerformanceEmail(student.getEmail(), student.getName(), student.getPercentage(),
					classAvg, courseName, student.getEnrollmentYear());

			logger.info("[Service] Student performance email sent — ID: {}, Email: {}", id, student.getEmail());
		} catch (StudentNotFoundException | ValidationException e) {
			throw e;
		} catch (Exception e) {
			logger.error("[Service] Error emailing student report ID {}: {}", id, e.getMessage());
			throw new RuntimeException("Failed to email student report: " + e.getMessage());
		}
	}
}
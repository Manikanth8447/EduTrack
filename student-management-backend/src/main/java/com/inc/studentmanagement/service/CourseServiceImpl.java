package com.inc.studentmanagement.service;

import java.util.List;
import java.util.function.Function;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.inc.studentmanagement.exception.StudentNotFoundException;
import com.inc.studentmanagement.exception.ValidationException;
import com.inc.studentmanagement.model.Course;
import com.inc.studentmanagement.model.Student;
import com.inc.studentmanagement.repository.CourseDAO;
import com.inc.studentmanagement.repository.StudentDAO;

// ─────────────────────────────────────────────────────────────
// CourseServiceImpl.java
// Purpose : Business logic layer for Course operations.
//           Uses CourseDAO for all DB operations.
//           Every method has try-catch for explicit error handling.
//           Custom exceptions used for validation and not-found cases.
//           Follows the same pattern as StudentServiceImpl.
// ─────────────────────────────────────────────────────────────

@Service
public class CourseServiceImpl implements CourseService {

	private static final Logger logger = LoggerFactory.getLogger(CourseServiceImpl.class);

	@Autowired
	private CourseDAO courseDAO;

	@Autowired
	private StudentDAO studentDAO;

	// ── Manual Validation ─────────────────────────────────────

	private void validateCourse(Course c) {

		// Course Name
		if (c.getCourseName() == null || c.getCourseName().trim().isEmpty())
			throw new ValidationException("Course name must not be empty.");
		if (c.getCourseName().trim().length() < 2)
			throw new ValidationException("Course name must be at least 2 characters.");

		// Duration
		if (c.getDuration() == null || c.getDuration().trim().isEmpty())
			throw new ValidationException("Duration must not be empty.");

		// Description
		if (c.getDescription() == null || c.getDescription().trim().isEmpty())
			throw new ValidationException("Description must not be empty.");
		if (c.getDescription().trim().length() < 10)
			throw new ValidationException("Description must be at least 10 characters.");
	}

	// ── Input Sanitization ────────────────────────────────────
	// Trims all string fields before validation.
	// courseName → trim + capitalize first letter of each word
	// duration, description → trim only

	private void sanitize(Course course) {

		// Helper — trims and capitalizes first letter of each word
		Function<String, String> capitalizeName = raw -> {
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

		course.setCourseName(capitalizeName.apply(course.getCourseName()));

		if (course.getDuration() != null)
			course.setDuration(course.getDuration().trim());
		if (course.getDescription() != null)
			course.setDescription(course.getDescription().trim());
	}

	// ── CRUD Operations ───────────────────────────────────────

	@Override
	public List<Course> getAllCourses() {
		try {
			logger.info("[CourseService] Request to fetch all courses.");
			List<Course> courses = courseDAO.findAll();
			logger.info("[CourseService] Returning {} courses.", courses.size());
			return courses;
		} catch (Exception e) {
			logger.error("[CourseService] Error fetching all courses: {}", e.getMessage());
			throw new RuntimeException("Failed to fetch all courses: " + e.getMessage());
		}
	}

	@Override
	public Course getCourseById(String id) {
		try {
			logger.info("[CourseService] Request to fetch course by ID: {}", id);
			Course course = courseDAO.findById(id);
			if (course == null) {
				logger.warn("[CourseService] Course not found — ID: {}", id);
				throw new StudentNotFoundException(id); // reusing existing custom exception
			}
			return course;
		} catch (StudentNotFoundException e) {
			throw e;
		} catch (Exception e) {
			logger.error("[CourseService] Error fetching course by ID {}: {}", id, e.getMessage());
			throw new RuntimeException("Failed to fetch course: " + e.getMessage());
		}
	}

	@Override
	public Course createCourse(String courseName) {
		try {
			logger.info("[CourseService] Create course request — name: {}", courseName);

			if (courseName == null || courseName.trim().isEmpty())
				throw new ValidationException("Course name must not be empty.");
			if (courseName.trim().length() < 2)
				throw new ValidationException("Course name must be at least 2 characters.");

			String sanitized = courseName.trim();

			if (courseDAO.existsByCourseName(sanitized))
				throw new ValidationException("A course with this name already exists.");

			Course course = new Course();
			course.setCourseName(sanitized);
			Course saved = courseDAO.save(course);

			logger.info("[CourseService] Course created — ID: {}, Name: {}", saved.getId(), saved.getCourseName());
			return saved;

		} catch (ValidationException e) {
			throw e;
		} catch (Exception e) {
			logger.error("[CourseService] Error creating course: {}", e.getMessage());
			throw new RuntimeException("Failed to create course: " + e.getMessage());
		}
	}

	@Override
	public Course updateCourse(String id, String courseName) {
		try {
			logger.info("[CourseService] Update course request — ID: {}, name: {}", id, courseName);

			if (courseName == null || courseName.trim().isEmpty())
				throw new ValidationException("Course name must not be empty.");

			String sanitized = courseName.trim();

			Course existing = courseDAO.findById(id);
			if (existing == null)
				throw new ValidationException("Course not found with ID: " + id);

			// Allow same course to keep its own name — only block if ANOTHER course has
			// this name
			if (courseDAO.existsByCourseNameAndIdNot(sanitized, id))
				throw new ValidationException("Another course with this name already exists.");

			existing.setCourseName(sanitized);
			Course saved = courseDAO.save(existing);

			logger.info("[CourseService] Course updated — ID: {}, Name: {}", saved.getId(), saved.getCourseName());
			return saved;

		} catch (ValidationException e) {
			throw e;
		} catch (Exception e) {
			logger.error("[CourseService] Error updating course ID {}: {}", id, e.getMessage());
			throw new RuntimeException("Failed to update course: " + e.getMessage());
		}
	}

	@Override
	public void deleteCourse(String id) {
		try {
			logger.info("[CourseService] Delete course request — ID: {}", id);

			Course existing = courseDAO.findById(id);
			if (existing == null)
				throw new ValidationException("Course not found with ID: " + id);

			// Safety check — do not delete if students are enrolled
			List<Student> enrolled = studentDAO.findByCourseId(id);
			if (enrolled != null && !enrolled.isEmpty())
				throw new ValidationException(
						"Cannot delete — " + enrolled.size() + " student(s) are enrolled in this course.");

			courseDAO.deleteById(id);
			logger.info("[CourseService] Course deleted — ID: {}", id);

		} catch (ValidationException e) {
			throw e;
		} catch (Exception e) {
			logger.error("[CourseService] Error deleting course ID {}: {}", id, e.getMessage());
			throw new RuntimeException("Failed to delete course: " + e.getMessage());
		}
	}
}
package com.inc.studentmanagement.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import com.inc.studentmanagement.dto.ApiResponse;
import com.inc.studentmanagement.model.Course;
import com.inc.studentmanagement.service.CourseService;
import com.inc.studentmanagement.service.StudentService;

// ─────────────────────────────────────────────────────────────
// CourseControllerImpl.java
// Purpose : Controller implementation — implements CourseController interface.
//           Only responsibility — call the service and return ResponseEntity.
//           All responses wrapped in ApiResponse for consistency.
//           No business logic here. No validation here. No Swagger docs here.
//           All docs are in CourseController interface.
//           All logic is in CourseServiceImpl.
//           Follows the same pattern as StudentControllerImpl.
// ─────────────────────────────────────────────────────────────

@RestController
@CrossOrigin(origins = "*")
public class CourseControllerImpl implements CourseController {

	@Autowired
	private CourseService courseService; // interface, not impl

	@Autowired
	private StudentService studentService; // needed for aggregation endpoint

	// ── CRUD ──────────────────────────────────────────────────

	@Override
	public ResponseEntity<?> getAllCourses() {
		return ResponseEntity.ok(ApiResponse.success("Courses fetched successfully.", courseService.getAllCourses()));
	}

	@Override
	public ResponseEntity<?> getById(@PathVariable String id) {
		return ResponseEntity.ok(ApiResponse.success("Course fetched successfully.", courseService.getCourseById(id)));
	}

	@Override
	public ResponseEntity<?> create(@RequestBody Course course) {
		Course created = courseService.createCourse(course.getCourseName());
		return ResponseEntity
				.ok(com.inc.studentmanagement.dto.ApiResponse.success("Course created successfully.", created));
	}

	@Override
	public ResponseEntity<?> update(@PathVariable String id, @RequestBody Course course) {
		Course updated = courseService.updateCourse(id, course.getCourseName());
		return ResponseEntity
				.ok(com.inc.studentmanagement.dto.ApiResponse.success("Course updated successfully.", updated));
	}

	@Override
	public ResponseEntity<?> delete(@PathVariable String id) {
		courseService.deleteCourse(id);
		return ResponseEntity
				.ok(com.inc.studentmanagement.dto.ApiResponse.success("Course deleted successfully.", null));
	}

	// ── Aggregation ───────────────────────────────────────────

	@Override
	public ResponseEntity<?> getStudentsWithCourse() {
		return ResponseEntity.ok(
				ApiResponse.success("Students with course details fetched.", studentService.getStudentsWithCourse()));
	}

}
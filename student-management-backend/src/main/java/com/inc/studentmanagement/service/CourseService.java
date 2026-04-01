package com.inc.studentmanagement.service;

import java.util.List;

import com.inc.studentmanagement.model.Course;

// ─────────────────────────────────────────────────────────────
// CourseService.java
// Purpose : Service interface for course business logic.
//           Defines the contract — CourseServiceImpl provides
//           the actual implementation.
//           Follows the same Interface + Impl pattern as StudentService.
// ─────────────────────────────────────────────────────────────

public interface CourseService {

	// ── CRUD ─────────────────────────────────────────────────
//    List<Course> getAllCourses();
//    Course getCourseById(String id);
//    Course createCourse(Course course);
//    Course updateCourse(String id, Course course);
//    void deleteCourse(String id);
	
	List<Course> getAllCourses();

	Course getCourseById(String id);

	Course createCourse(String courseName);

	Course updateCourse(String id, String courseName);

	void deleteCourse(String id);
}
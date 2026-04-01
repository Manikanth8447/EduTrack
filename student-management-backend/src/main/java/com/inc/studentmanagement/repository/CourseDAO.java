package com.inc.studentmanagement.repository;

import java.util.List;

import com.inc.studentmanagement.model.Course;

// ─────────────────────────────────────────────────────────────
// CourseDAO.java
// Purpose : DAO interface — defines all database operation contracts
//           for the "courses" collection.
//           No implementation here — only method signatures.
//           Implemented by CourseDAOImpl using MongoTemplate.
//           Follows the same Interface + Impl pattern as StudentDAO.
// ─────────────────────────────────────────────────────────────

public interface CourseDAO {

    // ── CRUD Operations ──────────────────────────────────────
    List<Course> findAll();
    Course findById(String id);
    Course save(Course course);
    void deleteById(String id);

    // ── Duplicate Check Operations ────────────────────────────
    // Returns true if a course with this name already exists
    boolean existsByCourseName(String courseName);

    // Returns true if a DIFFERENT course already has this name
    // Used in update — allows same course to keep its own name
    boolean existsByCourseNameAndIdNot(String courseName, String id);
}
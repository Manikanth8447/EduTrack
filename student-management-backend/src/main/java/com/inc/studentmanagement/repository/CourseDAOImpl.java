package com.inc.studentmanagement.repository;

import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.stereotype.Repository;

import com.inc.studentmanagement.model.Course;

// ─────────────────────────────────────────────────────────────
// CourseDAOImpl.java
// Purpose : DAO implementation — all database operations written
//           manually using MongoTemplate.
//           Implements CourseDAO interface.
//           No business logic here — only DB queries.
//           Follows the same Interface + Impl pattern as StudentDAOImpl.
// ─────────────────────────────────────────────────────────────

@Repository
public class CourseDAOImpl implements CourseDAO {

    // ── Logger ────────────────────────────────────────────────
    private static final Logger logger = LoggerFactory.getLogger(CourseDAOImpl.class);

    @Autowired
    private MongoTemplate mongoTemplate;

    // ── CRUD Operations ───────────────────────────────────────

    @Override
    public List<Course> findAll() {
        logger.info("[CourseDAO] Fetching all courses from DB.");
        List<Course> result = mongoTemplate.findAll(Course.class);
        logger.info("[CourseDAO] Total courses fetched: {}", result.size());
        return result;
    }

    @Override
    public Course findById(String id) {
        logger.debug("[CourseDAO] Fetching course by ID: {}", id);
        Query query = new Query();
        query.addCriteria(Criteria.where("_id").is(id));
        Course course = mongoTemplate.findOne(query, Course.class);
        if (course == null) {
            logger.warn("[CourseDAO] No course found with ID: {}", id);
        } else {
            logger.info("[CourseDAO] Course found — ID: {}, Name: {}", id, course.getCourseName());
        }
        return course;
    }

    @Override
    public Course save(Course course) {
        logger.info("[CourseDAO] Saving course — Name: {}", course.getCourseName());
        Course saved = mongoTemplate.save(course);
        logger.info("[CourseDAO] Course saved successfully — ID: {}", saved.getId());
        return saved;
    }

    @Override
    public void deleteById(String id) {
        logger.info("[CourseDAO] Deleting course with ID: {}", id);
        Query query = new Query();
        query.addCriteria(Criteria.where("_id").is(id));
        mongoTemplate.remove(query, Course.class);
        logger.info("[CourseDAO] Course deleted successfully — ID: {}", id);
    }

    // ── Duplicate Check Operations ────────────────────────────

    // Check if a course with the given name already exists in DB
    // Returns true if found, false if not
    // Used in createCourse to prevent duplicate course names
    @Override
    public boolean existsByCourseName(String courseName) {
        logger.debug("[CourseDAO] Checking if course name exists: {}", courseName);
        Query query = new Query();
        query.addCriteria(Criteria.where("courseName").is(courseName));
        boolean exists = mongoTemplate.exists(query, Course.class);
        logger.info("[CourseDAO] Course name '{}' exists: {}", courseName, exists);
        return exists;
    }

    // Check if a DIFFERENT course already has this name
    // Used in updateCourse — allows same course to keep its own name
    // Only returns true if another course (different _id) has this name
    @Override
    public boolean existsByCourseNameAndIdNot(String courseName, String id) {
        logger.debug("[CourseDAO] Checking duplicate course name '{}' excluding ID: {}", courseName, id);
        Query query = new Query();
        query.addCriteria(
            Criteria.where("courseName").is(courseName)
                    .and("_id").ne(id)
        );
        boolean exists = mongoTemplate.exists(query, Course.class);
        logger.info("[CourseDAO] Duplicate course name '{}' (excluding ID {}) exists: {}", courseName, id, exists);
        return exists;
    }
}
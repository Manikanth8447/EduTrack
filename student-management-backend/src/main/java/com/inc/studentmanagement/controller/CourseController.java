package com.inc.studentmanagement.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;

import com.inc.studentmanagement.model.Course;

import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;
import io.swagger.annotations.ApiParam;
import io.swagger.annotations.ApiResponse;
import io.swagger.annotations.ApiResponses;

// ─────────────────────────────────────────────────────────────
// CourseController.java
// Purpose : Controller interface — defines all Course API endpoint contracts.
//           Contains Swagger documentation for every endpoint.
//           No implementation here — only method signatures + docs.
//           Implemented by CourseControllerImpl.
//           Follows the same Interface + Impl pattern as StudentController.
// ─────────────────────────────────────────────────────────────

@Api(tags = "Course Management")
@RequestMapping("/api/courses")
public interface CourseController {

    // ── CRUD Endpoints ────────────────────────────────────────

    @ApiOperation(value = "Get all courses", notes = "Returns a list of all courses in the database.", response = List.class, tags = {"Course Management"})
    @ApiResponses(value = {
        @ApiResponse(code = 200, message = "Successful Operation"),
        @ApiResponse(code = 500, message = "Internal Server Error")
    })
    @GetMapping
    ResponseEntity<?> getAllCourses();

    @ApiOperation(value = "Get course by ID", notes = "Returns a single course by its MongoDB ID.", tags = {"Course Management"})
    @ApiResponses(value = {
        @ApiResponse(code = 200, message = "Successful Operation"),
        @ApiResponse(code = 404, message = "Course Not Found"),
        @ApiResponse(code = 500, message = "Internal Server Error")
    })
    @GetMapping("/{id}")
    ResponseEntity<?> getById(@PathVariable String id);

    @ApiOperation(value = "Create a new course", notes = "Validates and saves a new course record.", tags = {"Course Management"})
    @ApiResponses(value = {
        @ApiResponse(code = 200, message = "Course Created Successfully"),
        @ApiResponse(code = 400, message = "Validation Failed"),
        @ApiResponse(code = 500, message = "Internal Server Error")
    })
    @PostMapping
    ResponseEntity<?> create(
        @ApiParam(value = "Course object to create", required = true)
        @RequestBody Course course
    );

    @ApiOperation(value = "Update an existing course", notes = "Updates course details by ID. Validates all fields.", tags = {"Course Management"})
    @ApiResponses(value = {
        @ApiResponse(code = 200, message = "Course Updated Successfully"),
        @ApiResponse(code = 400, message = "Validation Failed"),
        @ApiResponse(code = 404, message = "Course Not Found"),
        @ApiResponse(code = 500, message = "Internal Server Error")
    })
    @PutMapping("/{id}")
    ResponseEntity<?> update(
        @PathVariable String id,
        @ApiParam(value = "Updated course object", required = true)
        @RequestBody Course course
    );

    @ApiOperation(value = "Delete a course", notes = "Deletes a course record by ID.", tags = {"Course Management"})
    @ApiResponses(value = {
        @ApiResponse(code = 200, message = "Course Deleted Successfully"),
        @ApiResponse(code = 404, message = "Course Not Found"),
        @ApiResponse(code = 500, message = "Internal Server Error")
    })
    @DeleteMapping("/{id}")
    ResponseEntity<?> delete(@PathVariable String id);

    // ── Aggregation Endpoint ──────────────────────────────────

    @ApiOperation(value = "Get students with course details", notes = "Returns all students with their full course details joined using MongoDB $lookup aggregation pipeline.", tags = {"Course Management"})
    @ApiResponses(value = {
        @ApiResponse(code = 200, message = "Successful Operation"),
        @ApiResponse(code = 500, message = "Internal Server Error")
    })
    @GetMapping("/students-with-course")
    ResponseEntity<?> getStudentsWithCourse();
}
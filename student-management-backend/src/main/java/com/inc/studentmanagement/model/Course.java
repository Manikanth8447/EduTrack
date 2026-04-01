package com.inc.studentmanagement.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

// ─────────────────────────────────────────────────────────────
// Course.java
// Purpose : Model class representing a course document in MongoDB.
//           Maps to the "courses" collection.
//           Each Course document holds details about a course offering.
//           Students reference a course via courseId (stored in Student).
// ─────────────────────────────────────────────────────────────

@Document(collection = "courses")
public class Course {

    @Id
    private String id;           // MongoDB ObjectId — auto-generated

    private String courseName;   // e.g. "Java", "Python", "DevOps"
    private String duration;     // e.g. "6 months", "1 year"
    private String description;  // e.g. "Core and Advanced Java programming"

    // ── Constructors ──────────────────────────────────────────

    public Course() {
    }

    public Course(String courseName, String duration, String description) {
        this.courseName  = courseName;
        this.duration    = duration;
        this.description = description;
    }

    // ── Getters and Setters ───────────────────────────────────

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getCourseName() {
        return courseName;
    }

    public void setCourseName(String courseName) {
        this.courseName = courseName;
    }

    public String getDuration() {
        return duration;
    }

    public void setDuration(String duration) {
        this.duration = duration;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    // ── toString ──────────────────────────────────────────────

    @Override
    public String toString() {
        return "Course{" +
                "id='"           + id          + '\'' +
                ", courseName='" + courseName  + '\'' +
                ", duration='"   + duration    + '\'' +
                ", description='" + description + '\'' +
                '}';
    }
}
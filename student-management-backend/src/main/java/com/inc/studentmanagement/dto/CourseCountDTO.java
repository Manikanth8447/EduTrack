package com.inc.studentmanagement.dto;

// ─────────────────────────────────────────────────────────────
// CourseCountDTO.java
// Purpose : DTO for chart aggregation result —
//           student count grouped by courseId.
//           Maps the result of: $group by courseId → $sum 1
// ─────────────────────────────────────────────────────────────

public class CourseCountDTO {

    private String courseId;
    private int count;

    public CourseCountDTO() {}

    public CourseCountDTO(String courseId, int count) {
        this.courseId = courseId;
        this.count = count;
    }

    public String getCourseId() { return courseId; }
    public void setCourseId(String courseId) { this.courseId = courseId; }

    public int getCount() { return count; }
    public void setCount(int count) { this.count = count; }
}
package com.inc.studentmanagement.dto;

// ─────────────────────────────────────────────────────────────
// CourseAvgDTO.java
// Purpose : DTO for chart aggregation result —
//           average percentage grouped by courseId.
//           Maps the result of: $group by courseId → $avg percentage
// ─────────────────────────────────────────────────────────────

public class CourseAvgDTO {

    private String courseId;
    private double avgPercentage;

    public CourseAvgDTO() {}

    public CourseAvgDTO(String courseId, double avgPercentage) {
        this.courseId = courseId;
        this.avgPercentage = avgPercentage;
    }

    public String getCourseId() { return courseId; }
    public void setCourseId(String courseId) { this.courseId = courseId; }

    public double getAvgPercentage() { return avgPercentage; }
    public void setAvgPercentage(double avgPercentage) { this.avgPercentage = avgPercentage; }
}
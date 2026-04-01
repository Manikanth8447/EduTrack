package com.inc.studentmanagement.dto;

// ─────────────────────────────────────────────────────────────
// YearCountDTO.java
// Purpose : DTO for chart aggregation result —
//           student count grouped by enrollment year.
//           Maps the result of: $group by enrollmentYear → $sum 1
// ─────────────────────────────────────────────────────────────

public class YearCountDTO {

    private int year;
    private int count;

    public YearCountDTO() {}

    public YearCountDTO(int year, int count) {
        this.year = year;
        this.count = count;
    }

    public int getYear() { return year; }
    public void setYear(int year) { this.year = year; }

    public int getCount() { return count; }
    public void setCount(int count) { this.count = count; }
}
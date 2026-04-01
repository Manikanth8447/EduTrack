package com.inc.studentmanagement.dto;

import java.util.Map;

// ─────────────────────────────────────────────────────────────
// StudentWithCourse.java
// Purpose : DTO (Data Transfer Object) — holds the result of the
//           MongoDB $lookup aggregation between students and courses.
//           Not a @Document — never saved to MongoDB directly.
//           Only used to carry aggregation result data to the frontend.
//
// Structure:
//   All student fields (same as Student model) +
//   courseDetails — the joined Course document embedded as an object
//
// Example output:
// {
//   "id": "...",
//   "name": "Ajay",
//   "email": "ajay@gmail.com",
//   "courseId": "abc123",
//   "courseDetails": {
//     "id": "abc123",
//     "courseName": "Java",
//     "duration": "6 months",
//     "description": "Core and Advanced Java"
//   },
//   ...other student fields
// }
// ─────────────────────────────────────────────────────────────

public class StudentWithCourse {

    // ── Student fields ────────────────────────────────────────
    private String id;
    private String name;
    private String email;
    private String phone;
    private String address;
    private String dateOfBirth;
    private String gender;
    private String courseId;
    private String parentName;
    private String bloodGroup;
    private String nationality;
    private String aadharNumber;
    private Integer enrollmentYear;
    private Double percentage;
    private Map<String, Object> extraFields;

    // ── Joined field ──────────────────────────────────────────
    // Populated by $lookup — contains full Course document details
    private Map<String, Object> courseDetails;

    // ── Getters & Setters ─────────────────────────────────────

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }

    public String getDateOfBirth() { return dateOfBirth; }
    public void setDateOfBirth(String dateOfBirth) { this.dateOfBirth = dateOfBirth; }

    public String getGender() { return gender; }
    public void setGender(String gender) { this.gender = gender; }

    public String getCourseId() { return courseId; }
    public void setCourseId(String courseId) { this.courseId = courseId; }

    public String getParentName() { return parentName; }
    public void setParentName(String parentName) { this.parentName = parentName; }

    public String getBloodGroup() { return bloodGroup; }
    public void setBloodGroup(String bloodGroup) { this.bloodGroup = bloodGroup; }

    public String getNationality() { return nationality; }
    public void setNationality(String nationality) { this.nationality = nationality; }

    public String getAadharNumber() { return aadharNumber; }
    public void setAadharNumber(String aadharNumber) { this.aadharNumber = aadharNumber; }

    public Integer getEnrollmentYear() { return enrollmentYear; }
    public void setEnrollmentYear(Integer enrollmentYear) { this.enrollmentYear = enrollmentYear; }

    public Double getPercentage() { return percentage; }
    public void setPercentage(Double percentage) { this.percentage = percentage; }

    public Map<String, Object> getExtraFields() { return extraFields; }
    public void setExtraFields(Map<String, Object> extraFields) { this.extraFields = extraFields; }

    public Map<String, Object> getCourseDetails() { return courseDetails; }
    public void setCourseDetails(Map<String, Object> courseDetails) { this.courseDetails = courseDetails; }
}
package com.inc.studentmanagement.model;

import java.util.Map;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

// ─────────────────────────────────────────────────────────────
// Student.java
// Purpose  : Model class mapped to the "students" MongoDB collection.
//            Each instance of this class represents one student document.
//
// Design   : Core fields are typed and validated at service layer.
//            extraFields — Map<String, Object> — stores any dynamic
//            data without requiring schema changes. Reflects MongoDB's
//            document flexibility in Java.
//
// Soft Delete : Two fields added — deleted (boolean) + deletedAt (String).
//            Deleted students are never physically removed from MongoDB.
//            All normal queries filter deleted=true at the DAO layer.
//            Records are recoverable via the restore endpoint.
//
// Change   : Removed `course` (plain String).
//            Added `courseId` (String) — stores the ObjectId of the
//            corresponding Course document in the "courses" collection.
//            Enables $lookup aggregation (JOIN) between students
//            and courses at the MongoDB aggregation pipeline level.
// ─────────────────────────────────────────────────────────────

@Document(collection = "students")
public class Student {

    @Id
    private String id;

    // ── Identity Fields ───────────────────────────────────────
    // All stored as String — arithmetic is never performed on these.
    // phone and aadharNumber must preserve leading zeros → always String.
    private String name;
    private String email;
    private String phone;           // exactly 10 digits — stored as String
    private String address;
    private String dateOfBirth;     // stored as DD-MM-YYYY format
    private String gender;          // "Male" / "Female" / "Other"
    private String parentName;
    private String bloodGroup;      // "A+", "B-", "O+" etc.
    private String nationality;
    private String aadharNumber;    // 12 digits — leading zeros preserved as String

    // ── Course Reference ──────────────────────────────────────
    // courseId stores the MongoDB ObjectId of the related Course document.
    // This is the "foreign key" equivalent in MongoDB.
    // Used in $lookup aggregation to join with the "courses" collection.
    private String courseId;

    // ── Numeric Fields ────────────────────────────────────────
    // Wrapper types (Integer, Double) used instead of primitives.
    // Reason: primitives default to 0 when absent — wrappers default to null.
    // Null check in validation catches missing fields correctly.
    private Integer enrollmentYear;
    private Double  percentage;

    // ── Dynamic Fields ────────────────────────────────────────
    // Stores any additional key-value data that doesn't fit fixed fields.
    // Examples: hostelStatus, scholarshipHolder, fatherOccupation
    // MongoDB stores this as a nested sub-document.
    // No model change needed when new fields are required in future.
    private Map<String, Object> extraFields;

    // ── Soft Delete Fields ────────────────────────────────────
    // deleted   : false by default — set to true on soft delete.
    //             All DAO queries filter out documents where deleted=true.
    //             This field is always present after first save.
    // deletedAt : null by default — set to "DD-MM-YYYY HH:mm:ss" string
    //             at the moment of soft deletion. Cleared on restore.
    private boolean deleted   = false;
    private String  deletedAt = null;

    // ── Getters & Setters ─────────────────────────────────────

    public String getId()                        { return id; }
    public void   setId(String id)               { this.id = id; }

    public String getName()                      { return name; }
    public void   setName(String name)           { this.name = name; }

    public String getEmail()                     { return email; }
    public void   setEmail(String email)         { this.email = email; }

    public String getPhone()                     { return phone; }
    public void   setPhone(String phone)         { this.phone = phone; }

    public String getAddress()                   { return address; }
    public void   setAddress(String address)     { this.address = address; }

    public String getDateOfBirth()                         { return dateOfBirth; }
    public void   setDateOfBirth(String dateOfBirth)       { this.dateOfBirth = dateOfBirth; }

    public String getGender()                    { return gender; }
    public void   setGender(String gender)       { this.gender = gender; }

    public String getCourseId()                  { return courseId; }
    public void   setCourseId(String courseId)   { this.courseId = courseId; }

    public Integer getEnrollmentYear()                           { return enrollmentYear; }
    public void    setEnrollmentYear(Integer enrollmentYear)     { this.enrollmentYear = enrollmentYear; }

    public Double getPercentage()                      { return percentage; }
    public void   setPercentage(Double percentage)     { this.percentage = percentage; }

    public String getParentName()                      { return parentName; }
    public void   setParentName(String parentName)     { this.parentName = parentName; }

    public String getBloodGroup()                      { return bloodGroup; }
    public void   setBloodGroup(String bloodGroup)     { this.bloodGroup = bloodGroup; }

    public String getNationality()                     { return nationality; }
    public void   setNationality(String nationality)   { this.nationality = nationality; }

    public String getAadharNumber()                        { return aadharNumber; }
    public void   setAadharNumber(String aadharNumber)     { this.aadharNumber = aadharNumber; }

    public Map<String, Object> getExtraFields()                          { return extraFields; }
    public void                setExtraFields(Map<String, Object> extra) { this.extraFields = extra; }

    public boolean isDeleted()                   { return deleted; }
    public void    setDeleted(boolean deleted)   { this.deleted = deleted; }

    public String getDeletedAt()                     { return deletedAt; }
    public void   setDeletedAt(String deletedAt)     { this.deletedAt = deletedAt; }
}
package com.inc.studentmanagement.dto;

public class TopStudentDTO {

    private String id;
    private String name;
    private String email;
    private String courseId;
    private String courseName;
    private Integer enrollmentYear;
    private Double percentage;
    private int rank;

    public TopStudentDTO() {}

    public String getId()                       { return id; }
    public void   setId(String id)              { this.id = id; }

    public String getName()                     { return name; }
    public void   setName(String name)          { this.name = name; }

    public String getEmail()                    { return email; }
    public void   setEmail(String email)        { this.email = email; }

    public String getCourseId()                 { return courseId; }
    public void   setCourseId(String courseId)  { this.courseId = courseId; }

    public String getCourseName()               { return courseName; }
    public void   setCourseName(String n)       { this.courseName = n; }

    public Integer getEnrollmentYear()          { return enrollmentYear; }
    public void    setEnrollmentYear(Integer y) { this.enrollmentYear = y; }

    public Double getPercentage()               { return percentage; }
    public void   setPercentage(Double p)       { this.percentage = p; }

    public int  getRank()                       { return rank; }
    public void setRank(int rank)               { this.rank = rank; }
}
package com.inc.studentmanagement.dto;

public class CourseRankDTO {

	private String courseId;
	private String courseName;
	private int studentCount;
	private double avgPercentage;
	private double highestPercentage;
	private double lowestPercentage;
	private int rank;

	public CourseRankDTO() {
	}

	public String getCourseId() {
		return courseId;
	}

	public void setCourseId(String courseId) {
		this.courseId = courseId;
	}

	public String getCourseName() {
		return courseName;
	}

	public void setCourseName(String n) {
		this.courseName = n;
	}

	public int getStudentCount() {
		return studentCount;
	}

	public void setStudentCount(int studentCount) {
		this.studentCount = studentCount;
	}

	public double getAvgPercentage() {
		return avgPercentage;
	}

	public void setAvgPercentage(double avg) {
		this.avgPercentage = avg;
	}

	public double getHighestPercentage() {
		return highestPercentage;
	}

	public void setHighestPercentage(double h) {
		this.highestPercentage = h;
	}

	public double getLowestPercentage() {
		return lowestPercentage;
	}

	public void setLowestPercentage(double l) {
		this.lowestPercentage = l;
	}

	public int getRank() {
		return rank;
	}

	public void setRank(int rank) {
		this.rank = rank;
	}
}
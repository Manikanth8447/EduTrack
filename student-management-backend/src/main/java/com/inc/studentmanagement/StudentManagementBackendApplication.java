package com.inc.studentmanagement;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;

@EnableAsync
@SpringBootApplication
public class StudentManagementBackendApplication {

	public static void main(String[] args) {
		SpringApplication.run(StudentManagementBackendApplication.class, args);
	}

}

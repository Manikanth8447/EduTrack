package com.inc.studentmanagement.controller;

import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;

// ─────────────────────────────────────────────────────────────
// AuthController.java
// Purpose : Interface declaring the login endpoint.
//           Follows the same Interface+Impl pattern as
//           StudentController and CourseController.
//           @RequestMapping here so the Impl only needs @RestController.
// ─────────────────────────────────────────────────────────────

@RequestMapping("/api/auth")
public interface AuthController {

	@PostMapping("/login")
	ResponseEntity<?> login(@RequestBody Map<String, String> request);

	@PostMapping("/register")
	ResponseEntity<?> register(@RequestBody Map<String, String> request);

	@PostMapping("/logout")
	ResponseEntity<?> logout(); // no body needed — username comes from token
}
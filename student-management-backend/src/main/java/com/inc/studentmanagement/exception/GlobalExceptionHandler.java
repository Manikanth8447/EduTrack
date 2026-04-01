package com.inc.studentmanagement.exception;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import com.inc.studentmanagement.dto.ApiResponse;

// ─────────────────────────────────────────────────────────────
// GlobalExceptionHandler.java
// Purpose : Centralized exception handling for all controllers.
//           Catches exceptions thrown anywhere in the service layer
//           and returns a clean ApiResponse error wrapper.
//           @RestControllerAdvice = @ControllerAdvice + @ResponseBody
// ─────────────────────────────────────────────────────────────

@RestControllerAdvice
public class GlobalExceptionHandler {

    // ── Handle StudentNotFoundException → 404 ────────────────
    @ExceptionHandler(StudentNotFoundException.class)
    public ResponseEntity<?> handleStudentNotFound(StudentNotFoundException ex) {
        return ResponseEntity
                .status(HttpStatus.NOT_FOUND)
                .body(ApiResponse.error(ex.getMessage()));
    }

    // ── Handle ValidationException → 400 ─────────────────────
    @ExceptionHandler(ValidationException.class)
    public ResponseEntity<?> handleValidation(ValidationException ex) {
        return ResponseEntity
                .status(HttpStatus.BAD_REQUEST)
                .body(ApiResponse.error(ex.getMessage()));
    }

    // ── Handle any other unexpected exception → 500 ───────────
    @ExceptionHandler(Exception.class)
    public ResponseEntity<?> handleGeneral(Exception ex) {
        return ResponseEntity
                .status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(ApiResponse.error("Internal server error: " + ex.getMessage()));
    }
}
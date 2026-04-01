package com.inc.studentmanagement.exception;

// ─────────────────────────────────────────────────────────────
// StudentNotFoundException.java
// Purpose : Thrown when a student is not found by ID.
//           Extends RuntimeException — no need to declare in
//           method signatures (unchecked exception).
// ─────────────────────────────────────────────────────────────

public class StudentNotFoundException extends RuntimeException {

    public StudentNotFoundException(String id) {
        super("Student not found with id: " + id);
    }
}
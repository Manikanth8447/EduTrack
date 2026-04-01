package com.inc.studentmanagement.exception;

// ─────────────────────────────────────────────────────────────
// ValidationException.java
// Purpose : Thrown when student field validation fails.
//           Replaces IllegalArgumentException in validateStudent().
//           Unchecked — extends RuntimeException.
// ─────────────────────────────────────────────────────────────

public class ValidationException extends RuntimeException {

    public ValidationException(String message) {
        super(message);
    }
}
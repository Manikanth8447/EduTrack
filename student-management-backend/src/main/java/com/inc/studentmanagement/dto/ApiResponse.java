package com.inc.studentmanagement.dto;

import java.time.LocalDate;

// ─────────────────────────────────────────────────────────────
// ApiResponse.java
// Purpose : Standard response wrapper for all API endpoints.
//           Every response — success or error — follows this shape.
//           Frontend always knows what to expect.
//
// Structure:
// {
//   "success"   : true / false,
//   "message"   : "Students fetched successfully.",
//   "data"      : [ ... ] / { ... } / null,
//   "timestamp" : "2026-03-12"
// }
// ─────────────────────────────────────────────────────────────

public class ApiResponse {

    private boolean success;
    private String message;
    private Object data;               // any type — List, Map, Student, String, null
    private String timestamp;

    // ── Constructor ───────────────────────────────────────────
    public ApiResponse(boolean success, String message, Object data) {
        this.success   = success;
        this.message   = message;
        this.data      = data;
        this.timestamp = LocalDate.now().toString();
    }

    // ── Static factory methods — clean and readable at call site ──

    // Success with data
    // Usage: ApiResponse.success("Students fetched.", studentList)
    public static ApiResponse success(String message, Object data) {
        return new ApiResponse(true, message, data);
    }

    // Success with no data (e.g. delete)
    // Usage: ApiResponse.success("Student deleted.")
    public static ApiResponse success(String message) {
        return new ApiResponse(true, message, null);
    }

    // Error with no data
    // Usage: ApiResponse.error("Student not found.")
    public static ApiResponse error(String message) {
        return new ApiResponse(false, message, null);
    }

    // ── Getters ───────────────────────────────────────────────
    public boolean isSuccess()   { return success;   }
    public String getMessage()   { return message;   }
    public Object getData()      { return data;       }
    public String getTimestamp() { return timestamp;  }
}
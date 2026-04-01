package com.inc.studentmanagement.repository;

// ─────────────────────────────────────────────────────────────
// TokenBlacklistDAO.java
// Purpose : Interface for token blacklist operations.
// ─────────────────────────────────────────────────────────────

public interface TokenBlacklistDAO {
    void blacklist(String token, long expiresAt);
    boolean isBlacklisted(String token);
}
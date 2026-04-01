package com.inc.studentmanagement.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

// ─────────────────────────────────────────────────────────────
// User.java
// Purpose : Model for the "users" collection in MongoDB.
//           Stores login credentials, role, and email.
//           Password is stored as a BCrypt hash — never plain text.
//           Role is a plain String: "ADMIN" or "VIEWER".
//
// Added   : email field — required at registration.
//           Used by EmailService to send notifications to users.
// ─────────────────────────────────────────────────────────────

@Document(collection = "users")
public class User {

    @Id
    private String id;

    private String username;      // unique login name
    private String password;      // BCrypt hashed — never plain text
    private String role;          // "ADMIN" or "VIEWER"
    private String email;         // used for all email notifications
    private String currentToken;  // last issued JWT — blacklisted on role change
    private int    failedAttempts; // increments on wrong password, resets on success
    private long   lockedUntil;   // epoch ms — 0 means not locked

    public User() {}

    public User(String username, String password, String role, String email) {
        this.username = username;
        this.password = password;
        this.role     = role;
        this.email    = email;
    }

    // Keep old constructor for compatibility
    public User(String username, String password, String role) {
        this.username = username;
        this.password = password;
        this.role     = role;
    }

    public String getId()                        { return id; }
    public void   setId(String id)               { this.id = id; }

    public String getUsername()                  { return username; }
    public void   setUsername(String u)          { this.username = u; }

    public String getPassword()                  { return password; }
    public void   setPassword(String p)          { this.password = p; }

    public String getRole()                      { return role; }
    public void   setRole(String role)           { this.role = role; }

    public String getEmail()                     { return email; }
    public void   setEmail(String email)         { this.email = email; }

    public String getCurrentToken()              { return currentToken; }
    public void   setCurrentToken(String token)  { this.currentToken = token; }

    public int  getFailedAttempts()                      { return failedAttempts; }
    public void setFailedAttempts(int attempts)          { this.failedAttempts = attempts; }

    public long getLockedUntil()                         { return lockedUntil; }
    public void setLockedUntil(long lockedUntil)         { this.lockedUntil = lockedUntil; }
}
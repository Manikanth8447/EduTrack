package com.inc.studentmanagement.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

// ─────────────────────────────────────────────────────────────
// InvalidatedToken.java
// Purpose : Stores JWTs that have been invalidated before expiry.
//           When a user is promoted/demoted/deleted, their current
//           token is added here. JwtFilter checks this list on
//           every request and rejects blacklisted tokens.
// ─────────────────────────────────────────────────────────────

@Document(collection = "invalidated_tokens")
public class InvalidatedToken {

	@Id
	private String id;
	private String token; // full JWT string
	private long expiresAt; // epoch ms — for cleanup later

	public InvalidatedToken() {
	}

	public InvalidatedToken(String token, long expiresAt) {
		this.token = token;
		this.expiresAt = expiresAt;
	}

	public String getId() {
		return id;
	}

	public String getToken() {
		return token;
	}

	public long getExpiresAt() {
		return expiresAt;
	}

	public void setId(String id) {
		this.id = id;
	}

	public void setToken(String token) {
		this.token = token;
	}

	public void setExpiresAt(long expiresAt) {
		this.expiresAt = expiresAt;
	}
}
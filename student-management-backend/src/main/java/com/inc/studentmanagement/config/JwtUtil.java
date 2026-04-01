package com.inc.studentmanagement.config;

import java.security.Key;
import java.util.Date;

import org.springframework.stereotype.Component;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;

// ─────────────────────────────────────────────────────────────
// JwtUtil.java
// Purpose : Handles JWT generation and validation.
//           generateToken()  — creates a signed JWT for a user.
//           extractUsername() — reads username claim from token.
//           extractRole()     — reads role claim from token.
//           isTokenValid()    — validates signature + expiry.
//
// Token expiry : 8 hours — suitable for a full working day.
// Algorithm    : HS256 (HMAC SHA-256) — standard for JWTs.
// Secret key   : Generated from a fixed string using Keys.hmacShaKeyFor.
//                In production this should be in application.properties.
// ─────────────────────────────────────────────────────────────

@Component
public class JwtUtil {

	// Secret key — must be at least 32 characters for HS256
	// In production: move to application.properties as jwt.secret
	private static final String SECRET_STRING = "EduTrackIncresolSecretKey2026!!@#";

	private static final long EXPIRY_MS = 8 * 60 * 60 * 1000L; // 8 hours

	// Build the signing key from the secret string
	private Key getSigningKey() {
		byte[] keyBytes = SECRET_STRING.getBytes();
		return Keys.hmacShaKeyFor(keyBytes);
	}

	// ── Generate a JWT token ──────────────────────────────────
	// Claims stored: subject (username), role, iat (issued at), exp (expiry)
	public String generateToken(String username, String role) {
		return Jwts.builder().setSubject(username).claim("role", role).setIssuedAt(new Date())
				.setExpiration(new Date(System.currentTimeMillis() + EXPIRY_MS))
				.signWith(getSigningKey(), SignatureAlgorithm.HS256).compact();
	}

	// ── Extract all claims from a token ──────────────────────
	private Claims extractAllClaims(String token) {
		return Jwts.parserBuilder().setSigningKey(getSigningKey()).build().parseClaimsJws(token).getBody();
	}

	// ── Extract username (subject) ────────────────────────────
	public String extractUsername(String token) {
		return extractAllClaims(token).getSubject();
	}

	// ── Extract role claim ────────────────────────────────────
	public String extractRole(String token) {
		return (String) extractAllClaims(token).get("role");
	}

	// ── Validate token ────────────────────────────────────────
	// Returns true if signature is valid AND token is not expired
	public boolean isTokenValid(String token) {
		try {
			Claims claims = extractAllClaims(token);
			return claims.getExpiration().after(new Date());
		} catch (Exception e) {
			return false;
		}
	}

//	// Add to JwtUtil.java — extracts expiry time as epoch milliseconds
//	public long extractExpiry(String token) {
//		return extractAllClaims(token).getExpiration().getTime();
//	}

	// AFTER — reads expiry time regardless of whether token is expired
	public long extractExpiry(String token) {
		Claims claims = Jwts.parserBuilder().setSigningKey(getSigningKey())
				.setAllowedClockSkewSeconds(Long.MAX_VALUE / 1000).build().parseClaimsJws(token).getBody();
		return claims.getExpiration().getTime();
	}
}
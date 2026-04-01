package com.inc.studentmanagement.config;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configuration.WebSecurityConfigurerAdapter;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

// ─────────────────────────────────────────────────────────────
// SecurityConfig.java
// Purpose : Spring Security configuration for the application.
//           JWT is stateless — sessions are disabled.
//           /api/auth/** is public — all other endpoints require auth.
//           JwtFilter runs before Spring's own auth filter.
//           CSRF disabled — standard for stateless REST APIs.
//           BCryptPasswordEncoder bean declared here for use
//           in AuthService (password hashing and comparison).
// ─────────────────────────────────────────────────────────────

@Configuration
@EnableWebSecurity
public class SecurityConfig extends WebSecurityConfigurerAdapter {

	@Autowired
	private JwtFilter jwtFilter;

	@Override
	protected void configure(HttpSecurity http) throws Exception {
		http
				// Disable CSRF — not needed for stateless JWT REST API
				.csrf().disable()

				// Disable CORS at security level — already handled via @CrossOrigin
				.cors().and()

				// All requests go through this rule set
				.authorizeRequests()
				// Public — login endpoint must be accessible without token
				.antMatchers("/api/auth/**").permitAll()
				// Swagger UI (if used) — permit
				.antMatchers("/v2/api-docs", "/swagger-ui/**", "/swagger-resources/**").permitAll()
				.antMatchers(HttpMethod.POST, "/api/courses/**").hasRole("ADMIN")
				.antMatchers(HttpMethod.PUT, "/api/courses/**").hasRole("ADMIN")
				.antMatchers(HttpMethod.DELETE, "/api/courses/**").hasRole("ADMIN")
				.antMatchers(HttpMethod.GET, "/api/courses/**").authenticated()
				// Everything else requires a valid JWT
				.anyRequest().authenticated().and()

				// Stateless — no HttpSession, no cookies
				.sessionManagement().sessionCreationPolicy(SessionCreationPolicy.STATELESS).and()

				// Register JwtFilter to run before Spring's
				// UsernamePasswordAuthenticationFilter
				.addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class);
	}

	// BCrypt password encoder — used in AuthService for hashing and verification
	@Bean
	public PasswordEncoder passwordEncoder() {
		return new BCryptPasswordEncoder();
	}
}
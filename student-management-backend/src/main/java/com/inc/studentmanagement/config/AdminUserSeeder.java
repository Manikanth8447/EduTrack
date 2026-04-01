package com.inc.studentmanagement.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import com.inc.studentmanagement.model.User;
import com.inc.studentmanagement.repository.UserDAO;

// ─────────────────────────────────────────────────────────────
// AdminUserSeeder.java
// Purpose : Runs once on application startup.
//           Inserts default admin and viewer accounts into MongoDB
//           if they do not already exist.
//           Passwords are BCrypt hashed before saving.
//           This ensures the app is usable immediately after first boot.
//
// Default credentials:
//   ADMIN  — username: admin   | password: admin123
//   VIEWER — username: viewer  | password: viewer123
// ─────────────────────────────────────────────────────────────

@Component
public class AdminUserSeeder implements CommandLineRunner {

    private static final Logger logger = LoggerFactory.getLogger(AdminUserSeeder.class);

    @Autowired
    private UserDAO userDAO;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {

        // Seed ADMIN user
        if (!userDAO.existsByUsername("admin")) {
            User admin = new User(
                "admin",
                passwordEncoder.encode("admin123"),
                "ADMIN"
            );
            userDAO.save(admin);
            logger.info("[Seeder] Default admin user created — username: admin");
        } else {
            logger.info("[Seeder] Admin user already exists — skipping.");
        }

        // Seed VIEWER user
        if (!userDAO.existsByUsername("viewer")) {
            User viewer = new User(
                "viewer",
                passwordEncoder.encode("viewer123"),
                "VIEWER"
            );
            userDAO.save(viewer);
            logger.info("[Seeder] Default viewer user created — username: viewer");
        } else {
            logger.info("[Seeder] Viewer user already exists — skipping.");
        }
    }
}
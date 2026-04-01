package com.inc.studentmanagement.repository;

import java.util.List;

import com.inc.studentmanagement.model.User;

// ─────────────────────────────────────────────────────────────
// UserDAO.java
// Purpose : Interface declaring all DB operations for User.
//           Follows the same Interface+Impl pattern as StudentDAO
//           and CourseDAO across the project.
// ─────────────────────────────────────────────────────────────

public interface UserDAO {

    User findByUsername(String username);
    boolean existsByUsername(String username);
    User save(User user);
    List<User> findAll();
    void deleteById(String id);
 // In UserDAO.java interface — add this method
    User findById(String id);
}
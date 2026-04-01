package com.inc.studentmanagement.repository;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.stereotype.Repository;

import com.inc.studentmanagement.model.User;

// ─────────────────────────────────────────────────────────────
// UserDAOImpl.java
// Purpose : MongoTemplate implementation of UserDAO interface.
//           Consistent with StudentDAOImpl and CourseDAOImpl.
//           No Spring Data repository interfaces — manager's requirement.
// ─────────────────────────────────────────────────────────────

@Repository
public class UserDAOImpl implements UserDAO {

	@Autowired
	private MongoTemplate mongoTemplate;

	@Override
	public User findByUsername(String username) {
		Query query = new Query(Criteria.where("username").is(username));
		return mongoTemplate.findOne(query, User.class);
	}

	@Override
	public boolean existsByUsername(String username) {
		Query query = new Query(Criteria.where("username").is(username));
		return mongoTemplate.exists(query, User.class);
	}

	@Override
	public User save(User user) {
		return mongoTemplate.save(user);
	}

	@Override
	public List<User> findAll() {
		return mongoTemplate.findAll(User.class);
	}

	@Override
	public void deleteById(String id) {
		Query query = new Query(Criteria.where("id").is(id));
		mongoTemplate.remove(query, User.class);
	}

	// In UserDAOImpl.java — add this method
	@Override
	public User findById(String id) {
		Query query = new Query(Criteria.where("id").is(id));
		return mongoTemplate.findOne(query, User.class);
	}
}
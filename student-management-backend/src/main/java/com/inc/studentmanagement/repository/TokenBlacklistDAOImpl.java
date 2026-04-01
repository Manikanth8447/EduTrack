package com.inc.studentmanagement.repository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.stereotype.Repository;

import com.inc.studentmanagement.model.InvalidatedToken;

// ─────────────────────────────────────────────────────────────
// TokenBlacklistDAOImpl.java
// Purpose : MongoTemplate implementation of TokenBlacklistDAO.
//           Saves invalidated tokens to MongoDB.
//           Checks if a given token has been blacklisted.
// ─────────────────────────────────────────────────────────────

@Repository
public class TokenBlacklistDAOImpl implements TokenBlacklistDAO {

    @Autowired
    private MongoTemplate mongoTemplate;

    @Override
    public void blacklist(String token, long expiresAt) {
        mongoTemplate.save(new InvalidatedToken(token, expiresAt));
    }

    @Override
    public boolean isBlacklisted(String token) {
        Query query = new Query(Criteria.where("token").is(token));
        return mongoTemplate.exists(query, InvalidatedToken.class);
    }
}
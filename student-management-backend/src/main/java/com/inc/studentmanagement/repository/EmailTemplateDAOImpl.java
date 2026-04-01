package com.inc.studentmanagement.repository;

import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.stereotype.Repository;

import com.inc.studentmanagement.model.EmailTemplate;

@Repository
public class EmailTemplateDAOImpl implements EmailTemplateDAO {

    @Autowired
    private MongoTemplate mongoTemplate;

    private static final Logger logger = LoggerFactory.getLogger(EmailTemplateDAOImpl.class);

    @Override
    public List<EmailTemplate> findAll() {
        logger.info("Fetching all email templates");
        List<EmailTemplate> templates = mongoTemplate.findAll(EmailTemplate.class);
        logger.debug("Total templates found: {}", templates.size());
        return templates;
    }

    @Override
    public EmailTemplate findByTemplateKey(String templateKey) {
        logger.info("Fetching email template by key: {}", templateKey);
        Query query = new Query(Criteria.where("templateKey").is(templateKey));
        EmailTemplate template = mongoTemplate.findOne(query, EmailTemplate.class);

        if (template != null) {
            logger.debug("Template found for key: {}", templateKey);
        } else {
            logger.warn("No template found for key: {}", templateKey);
        }

        return template;
    }

    @Override
    public EmailTemplate save(EmailTemplate template) {
        logger.info("Saving email template with key: {}", template.getTemplateKey());
        EmailTemplate savedTemplate = mongoTemplate.save(template);
        logger.debug("Template saved successfully with id: {}", savedTemplate.getId());
        return savedTemplate;
    }

    @Override
    public void deleteById(String id) {
        logger.info("Deleting email template with id: {}", id);
        Query query = new Query(Criteria.where("id").is(id));
        mongoTemplate.remove(query, EmailTemplate.class);
        logger.debug("Delete operation executed for id: {}", id);
    }

    @Override
    public boolean existsByTemplateKey(String templateKey) {
        logger.info("Checking existence for templateKey: {}", templateKey);
        Query query = new Query(Criteria.where("templateKey").is(templateKey));
        boolean exists = mongoTemplate.exists(query, EmailTemplate.class);
        logger.debug("Exists result for key {}: {}", templateKey, exists);
        return exists;
    }

    @Override
    public boolean existsByTemplateKeyAndIdNot(String templateKey, String id) {
        logger.info("Checking existence for templateKey: {} excluding id: {}", templateKey, id);
        Query query = new Query(Criteria.where("templateKey").is(templateKey).and("id").ne(id));
        boolean exists = mongoTemplate.exists(query, EmailTemplate.class);
        logger.debug("Exists result (excluding id) for key {}: {}", templateKey, exists);
        return exists;
    }
}
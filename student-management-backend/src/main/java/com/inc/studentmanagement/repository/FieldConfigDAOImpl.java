package com.inc.studentmanagement.repository;

import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.stereotype.Repository;

import com.inc.studentmanagement.model.FieldConfig;

@Repository
public class FieldConfigDAOImpl implements FieldConfigDAO {

    @Autowired
    private MongoTemplate mongoTemplate;

    private static final Logger logger = LoggerFactory.getLogger(FieldConfigDAOImpl.class);

    @Override
    public List<FieldConfig> findAll() {
        logger.info("Fetching all field configurations");
        Query query = new Query().with(Sort.by(Sort.Direction.ASC, "displayOrder"));
        List<FieldConfig> fields = mongoTemplate.find(query, FieldConfig.class);
        logger.debug("Total field configs found: {}", fields.size());
        return fields;
    }

    @Override
    public List<FieldConfig> findAllActive() {
        logger.info("Fetching all active field configurations");
        Query query = new Query(Criteria.where("active").is(true))
                .with(Sort.by(Sort.Direction.ASC, "displayOrder"));

        List<FieldConfig> fields = mongoTemplate.find(query, FieldConfig.class);
        logger.debug("Active field configs count: {}", fields.size());
        return fields;
    }

    @Override
    public List<FieldConfig> findByIncludeInEmail(boolean includeInEmail) {
        logger.info("Fetching fields with includeInEmail: {}", includeInEmail);
        Query query = new Query(Criteria.where("active").is(true)
                .and("includeInEmail").is(includeInEmail))
                .with(Sort.by(Sort.Direction.ASC, "displayOrder"));

        List<FieldConfig> fields = mongoTemplate.find(query, FieldConfig.class);
        logger.debug("Fields found for includeInEmail {}: {}", includeInEmail, fields.size());
        return fields;
    }

    @Override
    public List<FieldConfig> findByIncludeInExport(boolean includeInExport) {
        logger.info("Fetching fields with includeInExport: {}", includeInExport);
        Query query = new Query(Criteria.where("active").is(true)
                .and("includeInExport").is(includeInExport))
                .with(Sort.by(Sort.Direction.ASC, "displayOrder"));

        List<FieldConfig> fields = mongoTemplate.find(query, FieldConfig.class);
        logger.debug("Fields found for includeInExport {}: {}", includeInExport, fields.size());
        return fields;
    }

    @Override
    public List<FieldConfig> findByCategory(String category) {
        logger.info("Fetching fields by category: {}", category);
        Query query = new Query(Criteria.where("active").is(true)
                .and("category").is(category))
                .with(Sort.by(Sort.Direction.ASC, "displayOrder"));

        List<FieldConfig> fields = mongoTemplate.find(query, FieldConfig.class);
        logger.debug("Fields found for category {}: {}", category, fields.size());
        return fields;
    }

    @Override
    public FieldConfig findByFieldKey(String fieldKey) {
        logger.info("Fetching field config by key: {}", fieldKey);
        Query query = new Query(Criteria.where("fieldKey").is(fieldKey));

        FieldConfig field = mongoTemplate.findOne(query, FieldConfig.class);

        if (field != null) {
            logger.debug("Field config found for key: {}", fieldKey);
        } else {
            logger.warn("No field config found for key: {}", fieldKey);
        }

        return field;
    }

    @Override
    public FieldConfig save(FieldConfig fieldConfig) {
        logger.info("Saving field config with key: {}", fieldConfig.getFieldKey());
        FieldConfig saved = mongoTemplate.save(fieldConfig);
        logger.debug("Field config saved with id: {}", saved.getId());
        return saved;
    }

    @Override
    public void deleteById(String id) {
        logger.info("Deleting field config with id: {}", id);
        Query query = new Query(Criteria.where("id").is(id));
        mongoTemplate.remove(query, FieldConfig.class);
        logger.debug("Delete operation executed for id: {}", id);
    }

    @Override
    public boolean existsByFieldKey(String fieldKey) {
        logger.info("Checking existence for fieldKey: {}", fieldKey);
        Query query = new Query(Criteria.where("fieldKey").is(fieldKey));
        boolean exists = mongoTemplate.exists(query, FieldConfig.class);
        logger.debug("Exists result for key {}: {}", fieldKey, exists);
        return exists;
    }

    @Override
    public boolean existsByFieldKeyAndIdNot(String fieldKey, String id) {
        logger.info("Checking existence for fieldKey: {} excluding id: {}", fieldKey, id);
        Query query = new Query(Criteria.where("fieldKey").is(fieldKey).and("id").ne(id));
        boolean exists = mongoTemplate.exists(query, FieldConfig.class);
        logger.debug("Exists result (excluding id) for key {}: {}", fieldKey, exists);
        return exists;
    }
}
package com.inc.studentmanagement.service;

import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.inc.studentmanagement.exception.ValidationException;
import com.inc.studentmanagement.model.FieldConfig;
import com.inc.studentmanagement.repository.FieldConfigDAO;

// ─────────────────────────────────────────────────────────────
// FieldConfigServiceImpl.java
// Purpose  : Business logic layer for field configuration.
//            Uses FieldConfigDAO for all DB operations.
//            Every method has try-catch for explicit error handling.
//            Custom exceptions used for validation and not-found cases.
//            Logging added — every business event is logged properly.
// ─────────────────────────────────────────────────────────────

@Service
public class FieldConfigServiceImpl implements FieldConfigService {

    private static final Logger logger = LoggerFactory.getLogger(FieldConfigServiceImpl.class);

    @Autowired
    private FieldConfigDAO fieldConfigDAO;

    // ── Validation ────────────────────────────────────────────
    // Called before create and update.
    // Throws ValidationException on the first failing rule.
    private void validate(FieldConfig fc) {
        if (fc.getFieldKey() == null || fc.getFieldKey().trim().isEmpty())
            throw new ValidationException("Field key must not be empty.");
        if (!fc.getFieldKey().matches("[a-zA-Z][a-zA-Z0-9_]*"))
            throw new ValidationException("Field key must start with a letter and contain only letters, digits, or underscores.");

        if (fc.getLabel() == null || fc.getLabel().trim().isEmpty())
            throw new ValidationException("Label must not be empty.");

        if (fc.getDataType() == null || fc.getDataType().trim().isEmpty())
            throw new ValidationException("Data type must not be empty.");
        String dt = fc.getDataType().trim().toLowerCase();
        if (!dt.equals("string") && !dt.equals("number") && !dt.equals("date") && !dt.equals("select"))
            throw new ValidationException("Data type must be one of: string, number, date, select.");

        if (fc.getCategory() == null || fc.getCategory().trim().isEmpty())
            throw new ValidationException("Category must not be empty.");
        String cat = fc.getCategory().trim().toLowerCase();
        if (!cat.equals("personal") && !cat.equals("academic") && !cat.equals("contact") && !cat.equals("other"))
            throw new ValidationException("Category must be one of: personal, academic, contact, other.");

        if (fc.getDisplayOrder() < 0)
            throw new ValidationException("Display order must be 0 or greater.");
    }

    // ── Sanitize ──────────────────────────────────────────────
    private void sanitize(FieldConfig fc) {
        if (fc.getFieldKey() != null) fc.setFieldKey(fc.getFieldKey().trim());
        if (fc.getLabel()    != null) fc.setLabel(fc.getLabel().trim());
        if (fc.getDataType() != null) fc.setDataType(fc.getDataType().trim().toLowerCase());
        if (fc.getCategory() != null) fc.setCategory(fc.getCategory().trim().toLowerCase());
    }

    // ── Read ──────────────────────────────────────────────────

    @Override
    public List<FieldConfig> getAll() {
        try {
            logger.info("[FieldConfigService] Fetching all field configs.");
            List<FieldConfig> result = fieldConfigDAO.findAll();
            logger.info("[FieldConfigService] Returning {} configs.", result.size());
            return result;
        } catch (Exception e) {
            logger.error("[FieldConfigService] Error fetching all configs: {}", e.getMessage());
            throw new RuntimeException("Failed to fetch field configs: " + e.getMessage());
        }
    }

    @Override
    public List<FieldConfig> getAllActive() {
        try {
            logger.info("[FieldConfigService] Fetching all active field configs.");
            List<FieldConfig> result = fieldConfigDAO.findAllActive();
            logger.info("[FieldConfigService] Returning {} active configs.", result.size());
            return result;
        } catch (Exception e) {
            logger.error("[FieldConfigService] Error fetching active configs: {}", e.getMessage());
            throw new RuntimeException("Failed to fetch active field configs: " + e.getMessage());
        }
    }

    @Override
    public List<FieldConfig> getByIncludeInEmail() {
        try {
            logger.info("[FieldConfigService] Fetching configs with includeInEmail=true.");
            List<FieldConfig> result = fieldConfigDAO.findByIncludeInEmail(true);
            logger.info("[FieldConfigService] Returning {} email-included configs.", result.size());
            return result;
        } catch (Exception e) {
            logger.error("[FieldConfigService] Error fetching email configs: {}", e.getMessage());
            throw new RuntimeException("Failed to fetch email field configs: " + e.getMessage());
        }
    }

    @Override
    public List<FieldConfig> getByIncludeInExport() {
        try {
            logger.info("[FieldConfigService] Fetching configs with includeInExport=true.");
            List<FieldConfig> result = fieldConfigDAO.findByIncludeInExport(true);
            logger.info("[FieldConfigService] Returning {} export-included configs.", result.size());
            return result;
        } catch (Exception e) {
            logger.error("[FieldConfigService] Error fetching export configs: {}", e.getMessage());
            throw new RuntimeException("Failed to fetch export field configs: " + e.getMessage());
        }
    }

    @Override
    public List<FieldConfig> getByCategory(String category) {
        try {
            logger.info("[FieldConfigService] Fetching configs for category: {}", category);
            List<FieldConfig> result = fieldConfigDAO.findByCategory(category);
            logger.info("[FieldConfigService] Returning {} configs for category '{}'.", result.size(), category);
            return result;
        } catch (Exception e) {
            logger.error("[FieldConfigService] Error fetching configs by category '{}': {}", category, e.getMessage());
            throw new RuntimeException("Failed to fetch field configs by category: " + e.getMessage());
        }
    }

    @Override
    public FieldConfig getByFieldKey(String fieldKey) {
        try {
            logger.info("[FieldConfigService] Fetching config by fieldKey: {}", fieldKey);
            FieldConfig config = fieldConfigDAO.findByFieldKey(fieldKey);
            if (config == null)
                throw new ValidationException("No field config found for key: " + fieldKey);
            return config;
        } catch (ValidationException e) {
            throw e;
        } catch (Exception e) {
            logger.error("[FieldConfigService] Error fetching config by key '{}': {}", fieldKey, e.getMessage());
            throw new RuntimeException("Failed to fetch field config: " + e.getMessage());
        }
    }

    // ── Write ─────────────────────────────────────────────────

    @Override
    public FieldConfig create(FieldConfig fieldConfig) {
        try {
            logger.info("[FieldConfigService] Creating field config — key: {}", fieldConfig.getFieldKey());
            sanitize(fieldConfig);
            validate(fieldConfig);

            if (fieldConfigDAO.existsByFieldKey(fieldConfig.getFieldKey())) {
                logger.warn("[FieldConfigService] Duplicate fieldKey: {}", fieldConfig.getFieldKey());
                throw new ValidationException("A field config with this key already exists.");
            }

            fieldConfig.setActive(true);
            FieldConfig saved = fieldConfigDAO.save(fieldConfig);
            logger.info("[FieldConfigService] Field config created — ID: {}, key: {}", saved.getId(), saved.getFieldKey());
            return saved;
        } catch (ValidationException e) {
            throw e;
        } catch (Exception e) {
            logger.error("[FieldConfigService] Error creating field config: {}", e.getMessage());
            throw new RuntimeException("Failed to create field config: " + e.getMessage());
        }
    }

    @Override
    public FieldConfig update(String id, FieldConfig fieldConfig) {
        try {
            logger.info("[FieldConfigService] Updating field config — ID: {}", id);

            FieldConfig existing = fieldConfigDAO.findByFieldKey(fieldConfig.getFieldKey());
            // Allow update if no other config has this key
            if (fieldConfigDAO.existsByFieldKeyAndIdNot(fieldConfig.getFieldKey(), id)) {
                logger.warn("[FieldConfigService] Duplicate fieldKey on update: {}", fieldConfig.getFieldKey());
                throw new ValidationException("Another field config with this key already exists.");
            }

            // Re-fetch by id to get the actual existing record
            List<FieldConfig> all = fieldConfigDAO.findAll();
            FieldConfig record = all.stream()
                    .filter(fc -> fc.getId().equals(id))
                    .findFirst()
                    .orElseThrow(() -> new ValidationException("Field config not found — ID: " + id));

            sanitize(fieldConfig);
            validate(fieldConfig);

            record.setFieldKey(fieldConfig.getFieldKey());
            record.setLabel(fieldConfig.getLabel());
            record.setDataType(fieldConfig.getDataType());
            record.setCategory(fieldConfig.getCategory());
            record.setVisibleToViewer(fieldConfig.isVisibleToViewer());
            record.setIncludeInEmail(fieldConfig.isIncludeInEmail());
            record.setIncludeInExport(fieldConfig.isIncludeInExport());
            record.setRequired(fieldConfig.isRequired());
            record.setDisplayOrder(fieldConfig.getDisplayOrder());

            FieldConfig saved = fieldConfigDAO.save(record);
            logger.info("[FieldConfigService] Field config updated — ID: {}", saved.getId());
            return saved;
        } catch (ValidationException e) {
            throw e;
        } catch (Exception e) {
            logger.error("[FieldConfigService] Error updating field config ID {}: {}", id, e.getMessage());
            throw new RuntimeException("Failed to update field config: " + e.getMessage());
        }
    }

    // ── Toggle ────────────────────────────────────────────────

    @Override
    public FieldConfig toggleActive(String id) {
        try {
            logger.info("[FieldConfigService] Toggle active — ID: {}", id);

            List<FieldConfig> all = fieldConfigDAO.findAll();
            FieldConfig record = all.stream()
                    .filter(fc -> fc.getId().equals(id))
                    .findFirst()
                    .orElseThrow(() -> new ValidationException("Field config not found — ID: " + id));

            record.setActive(!record.isActive());
            FieldConfig saved = fieldConfigDAO.save(record);
            logger.info("[FieldConfigService] Field config active toggled — ID: {}, active: {}", saved.getId(), saved.isActive());
            return saved;
        } catch (ValidationException e) {
            throw e;
        } catch (Exception e) {
            logger.error("[FieldConfigService] Error toggling active for ID {}: {}", id, e.getMessage());
            throw new RuntimeException("Failed to toggle field config: " + e.getMessage());
        }
    }

    // ── Delete ────────────────────────────────────────────────

    @Override
    public void delete(String id) {
        try {
            logger.info("[FieldConfigService] Delete request — ID: {}", id);

            List<FieldConfig> all = fieldConfigDAO.findAll();
            boolean exists = all.stream().anyMatch(fc -> fc.getId().equals(id));
            if (!exists)
                throw new ValidationException("Field config not found — ID: " + id);

            fieldConfigDAO.deleteById(id);
            logger.info("[FieldConfigService] Field config deleted — ID: {}", id);
        } catch (ValidationException e) {
            throw e;
        } catch (Exception e) {
            logger.error("[FieldConfigService] Error deleting field config ID {}: {}", id, e.getMessage());
            throw new RuntimeException("Failed to delete field config: " + e.getMessage());
        }
    }
}
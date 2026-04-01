package com.inc.studentmanagement.service;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.inc.studentmanagement.exception.ValidationException;
import com.inc.studentmanagement.model.EmailTemplate;
import com.inc.studentmanagement.repository.EmailTemplateDAO;

// ─────────────────────────────────────────────────────────────
// EmailTemplateServiceImpl.java
// Purpose  : Business logic layer for email template management.
//            Uses EmailTemplateDAO for all DB operations.
//            Sets lastModified timestamp on every save.
//            Every method has try-catch for explicit error handling.
//            Logging added — every business event is logged properly.
// ─────────────────────────────────────────────────────────────

@Service
public class EmailTemplateServiceImpl implements EmailTemplateService {

    private static final Logger logger = LoggerFactory.getLogger(EmailTemplateServiceImpl.class);

    @Autowired
    private EmailTemplateDAO emailTemplateDAO;

    // ── Validation ────────────────────────────────────────────
    private void validate(EmailTemplate template) {
        if (template.getTemplateKey() == null || template.getTemplateKey().trim().isEmpty())
            throw new ValidationException("Template key must not be empty.");
        if (!template.getTemplateKey().matches("[a-zA-Z][a-zA-Z0-9_]*"))
            throw new ValidationException("Template key must start with a letter and contain only letters, digits, or underscores.");

        if (template.getName() == null || template.getName().trim().isEmpty())
            throw new ValidationException("Template name must not be empty.");

        if (template.getSubject() == null || template.getSubject().trim().isEmpty())
            throw new ValidationException("Subject must not be empty.");

        if (template.getBodyHtml() == null || template.getBodyHtml().trim().isEmpty())
            throw new ValidationException("Body HTML must not be empty.");
    }

    // ── Sanitize ──────────────────────────────────────────────
    private void sanitize(EmailTemplate template) {
        if (template.getTemplateKey() != null) template.setTemplateKey(template.getTemplateKey().trim());
        if (template.getName()        != null) template.setName(template.getName().trim());
        if (template.getSubject()     != null) template.setSubject(template.getSubject().trim());
        // bodyHtml is intentionally not trimmed — whitespace may be meaningful in HTML
    }

    // ── Timestamp helper ──────────────────────────────────────
    // Format: "18-03-2026 16:30:00" — matches the pattern used in StudentServiceImpl
    private String now() {
        return LocalDateTime.now().format(DateTimeFormatter.ofPattern("dd-MM-yyyy HH:mm:ss"));
    }

    // ── Read ──────────────────────────────────────────────────

    @Override
    public List<EmailTemplate> getAll() {
        try {
            logger.info("[EmailTemplateService] Fetching all email templates.");
            List<EmailTemplate> result = emailTemplateDAO.findAll();
            logger.info("[EmailTemplateService] Returning {} templates.", result.size());
            return result;
        } catch (Exception e) {
            logger.error("[EmailTemplateService] Error fetching templates: {}", e.getMessage());
            throw new RuntimeException("Failed to fetch email templates: " + e.getMessage());
        }
    }

    @Override
    public EmailTemplate getByTemplateKey(String templateKey) {
        try {
            logger.info("[EmailTemplateService] Fetching template by key: {}", templateKey);
            EmailTemplate template = emailTemplateDAO.findByTemplateKey(templateKey);
            if (template == null)
                throw new ValidationException("No email template found for key: " + templateKey);
            return template;
        } catch (ValidationException e) {
            throw e;
        } catch (Exception e) {
            logger.error("[EmailTemplateService] Error fetching template by key '{}': {}", templateKey, e.getMessage());
            throw new RuntimeException("Failed to fetch email template: " + e.getMessage());
        }
    }

    // ── Write ─────────────────────────────────────────────────

    @Override
    public EmailTemplate create(EmailTemplate template) {
        try {
            logger.info("[EmailTemplateService] Creating template — key: {}", template.getTemplateKey());
            sanitize(template);
            validate(template);

            if (emailTemplateDAO.existsByTemplateKey(template.getTemplateKey())) {
                logger.warn("[EmailTemplateService] Duplicate templateKey: {}", template.getTemplateKey());
                throw new ValidationException("An email template with this key already exists.");
            }

            template.setActive(true);
            template.setLastModified(now());
            EmailTemplate saved = emailTemplateDAO.save(template);
            logger.info("[EmailTemplateService] Template created — ID: {}, key: {}", saved.getId(), saved.getTemplateKey());
            return saved;
        } catch (ValidationException e) {
            throw e;
        } catch (Exception e) {
            logger.error("[EmailTemplateService] Error creating template: {}", e.getMessage());
            throw new RuntimeException("Failed to create email template: " + e.getMessage());
        }
    }

    @Override
    public EmailTemplate update(String id, EmailTemplate template) {
        try {
            logger.info("[EmailTemplateService] Updating template — ID: {}", id);

            if (emailTemplateDAO.existsByTemplateKeyAndIdNot(template.getTemplateKey(), id)) {
                logger.warn("[EmailTemplateService] Duplicate templateKey on update: {}", template.getTemplateKey());
                throw new ValidationException("Another email template with this key already exists.");
            }

            List<EmailTemplate> all = emailTemplateDAO.findAll();
            EmailTemplate record = all.stream()
                    .filter(t -> t.getId().equals(id))
                    .findFirst()
                    .orElseThrow(() -> new ValidationException("Email template not found — ID: " + id));

            sanitize(template);
            validate(template);

            record.setTemplateKey(template.getTemplateKey());
            record.setName(template.getName());
            record.setSubject(template.getSubject());
            record.setTitle(template.getTitle());
            record.setBodyHtml(template.getBodyHtml());
            record.setLastModified(now());

            EmailTemplate saved = emailTemplateDAO.save(record);
            logger.info("[EmailTemplateService] Template updated — ID: {}", saved.getId());
            return saved;
        } catch (ValidationException e) {
            throw e;
        } catch (Exception e) {
            logger.error("[EmailTemplateService] Error updating template ID {}: {}", id, e.getMessage());
            throw new RuntimeException("Failed to update email template: " + e.getMessage());
        }
    }

    // ── Toggle ────────────────────────────────────────────────

    @Override
    public EmailTemplate toggleActive(String id) {
        try {
            logger.info("[EmailTemplateService] Toggle active — ID: {}", id);

            List<EmailTemplate> all = emailTemplateDAO.findAll();
            EmailTemplate record = all.stream()
                    .filter(t -> t.getId().equals(id))
                    .findFirst()
                    .orElseThrow(() -> new ValidationException("Email template not found — ID: " + id));

            record.setActive(!record.isActive());
            record.setLastModified(now());
            EmailTemplate saved = emailTemplateDAO.save(record);
            logger.info("[EmailTemplateService] Template active toggled — ID: {}, active: {}", saved.getId(), saved.isActive());
            return saved;
        } catch (ValidationException e) {
            throw e;
        } catch (Exception e) {
            logger.error("[EmailTemplateService] Error toggling template ID {}: {}", id, e.getMessage());
            throw new RuntimeException("Failed to toggle email template: " + e.getMessage());
        }
    }

    // ── Delete ────────────────────────────────────────────────

    @Override
    public void delete(String id) {
        try {
            logger.info("[EmailTemplateService] Delete request — ID: {}", id);

            List<EmailTemplate> all = emailTemplateDAO.findAll();
            boolean exists = all.stream().anyMatch(t -> t.getId().equals(id));
            if (!exists)
                throw new ValidationException("Email template not found — ID: " + id);

            emailTemplateDAO.deleteById(id);
            logger.info("[EmailTemplateService] Template deleted — ID: {}", id);
        } catch (ValidationException e) {
            throw e;
        } catch (Exception e) {
            logger.error("[EmailTemplateService] Error deleting template ID {}: {}", id, e.getMessage());
            throw new RuntimeException("Failed to delete email template: " + e.getMessage());
        }
    }
}
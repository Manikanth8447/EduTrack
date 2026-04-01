package com.inc.studentmanagement.service;

import java.util.List;

import com.inc.studentmanagement.model.EmailTemplate;

// ─────────────────────────────────────────────────────────────
// EmailTemplateService.java
// Purpose  : Service interface — defines all business logic contracts
//            for the "email_templates" collection.
//            No implementation here — only method signatures.
//            Implemented by EmailTemplateServiceImpl.
//            Follows the same Interface + Impl pattern as StudentService.
// ─────────────────────────────────────────────────────────────

public interface EmailTemplateService {

    // ── Read ──────────────────────────────────────────────────
    List<EmailTemplate> getAll();
    EmailTemplate       getByTemplateKey(String templateKey);

    // ── Write ─────────────────────────────────────────────────
    EmailTemplate create(EmailTemplate template);
    EmailTemplate update(String id, EmailTemplate template);

    // ── Toggle ────────────────────────────────────────────────
    EmailTemplate toggleActive(String id);

    // ── Delete ────────────────────────────────────────────────
    void delete(String id);
}
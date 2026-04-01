package com.inc.studentmanagement.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import com.inc.studentmanagement.dto.ApiResponse;
import com.inc.studentmanagement.model.EmailTemplate;
import com.inc.studentmanagement.service.EmailTemplateService;

// ─────────────────────────────────────────────────────────────
// EmailTemplateControllerImpl.java
// Purpose  : Controller implementation — implements EmailTemplateController.
//            Single responsibility: call the service, wrap in ApiResponse,
//            return ResponseEntity.
//            No business logic. No validation. No Swagger docs.
//            All Swagger docs    → EmailTemplateController interface.
//            All business logic  → EmailTemplateServiceImpl.
//            All DB operations   → EmailTemplateDAOImpl.
// ─────────────────────────────────────────────────────────────

@RestController
@CrossOrigin(origins = "*")
public class EmailTemplateControllerImpl implements EmailTemplateController {

    @Autowired
    private EmailTemplateService emailTemplateService;

    @Override
    public ResponseEntity<?> getAll() {
        return ResponseEntity.ok(ApiResponse.success("Email templates fetched.", emailTemplateService.getAll()));
    }

    @Override
    public ResponseEntity<?> getByTemplateKey(@PathVariable String templateKey) {
        return ResponseEntity.ok(ApiResponse.success("Email template fetched.", emailTemplateService.getByTemplateKey(templateKey)));
    }

    @Override
    public ResponseEntity<?> create(@RequestBody EmailTemplate template) {
        return ResponseEntity.ok(ApiResponse.success("Email template created.", emailTemplateService.create(template)));
    }

    @Override
    public ResponseEntity<?> update(@PathVariable String id, @RequestBody EmailTemplate template) {
        return ResponseEntity.ok(ApiResponse.success("Email template updated.", emailTemplateService.update(id, template)));
    }

    @Override
    public ResponseEntity<?> toggleActive(@PathVariable String id) {
        return ResponseEntity.ok(ApiResponse.success("Email template status toggled.", emailTemplateService.toggleActive(id)));
    }

    @Override
    public ResponseEntity<?> delete(@PathVariable String id) {
        emailTemplateService.delete(id);
        return ResponseEntity.ok(ApiResponse.success("Email template deleted."));
    }
}
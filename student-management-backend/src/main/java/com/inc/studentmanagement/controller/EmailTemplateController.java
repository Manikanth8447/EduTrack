package com.inc.studentmanagement.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;

import com.inc.studentmanagement.model.EmailTemplate;

import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;
import io.swagger.annotations.ApiParam;

// ─────────────────────────────────────────────────────────────
// EmailTemplateController.java
// Purpose  : Controller interface — defines all API endpoint contracts
//            for /api/email-templates.
//            Contains Swagger documentation for every endpoint.
//            No implementation here — only method signatures + docs.
//            Implemented by EmailTemplateControllerImpl.
//            ADMIN only — enforced at the frontend.
// ─────────────────────────────────────────────────────────────

@Api(tags = "Email Templates")
@RequestMapping("/api/email-templates")
public interface EmailTemplateController {

    @ApiOperation(value = "Get all email templates", tags = {"Email Templates"})
    @GetMapping
    ResponseEntity<?> getAll();

    @ApiOperation(value = "Get email template by key", tags = {"Email Templates"})
    @GetMapping("/key/{templateKey}")
    ResponseEntity<?> getByTemplateKey(@PathVariable String templateKey);

    @ApiOperation(value = "Create a new email template", tags = {"Email Templates"})
    @PostMapping
    ResponseEntity<?> create(@ApiParam(value = "EmailTemplate object", required = true) @RequestBody EmailTemplate template);

    @ApiOperation(value = "Update an email template", tags = {"Email Templates"})
    @PutMapping("/{id}")
    ResponseEntity<?> update(@PathVariable String id,
                             @ApiParam(value = "Updated EmailTemplate", required = true) @RequestBody EmailTemplate template);

    @ApiOperation(value = "Toggle active status of an email template", tags = {"Email Templates"})
    @PutMapping("/{id}/toggle")
    ResponseEntity<?> toggleActive(@PathVariable String id);

    @ApiOperation(value = "Delete an email template", tags = {"Email Templates"})
    @DeleteMapping("/{id}")
    ResponseEntity<?> delete(@PathVariable String id);
}
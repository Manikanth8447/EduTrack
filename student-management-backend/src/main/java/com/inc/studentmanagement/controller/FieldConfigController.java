package com.inc.studentmanagement.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;

import com.inc.studentmanagement.model.FieldConfig;

import io.swagger.annotations.Api;
import io.swagger.annotations.ApiOperation;
import io.swagger.annotations.ApiParam;

// ─────────────────────────────────────────────────────────────
// FieldConfigController.java
// Purpose  : Controller interface — defines all API endpoint contracts
//            for /api/field-config.
//            Contains Swagger documentation for every endpoint.
//            No implementation here — only method signatures + docs.
//            Implemented by FieldConfigControllerImpl.
//            ADMIN only — enforced at the frontend; add @PreAuthorize
//            at the Impl level if backend enforcement is needed later.
// ─────────────────────────────────────────────────────────────

@Api(tags = "Field Config")
@RequestMapping("/api/field-config")
public interface FieldConfigController {

    @ApiOperation(value = "Get all field configs", notes = "Returns all configs sorted by displayOrder.", tags = {"Field Config"})
    @GetMapping
    ResponseEntity<?> getAll();

    @ApiOperation(value = "Get all active field configs", tags = {"Field Config"})
    @GetMapping("/active")
    ResponseEntity<?> getAllActive();

    @ApiOperation(value = "Get field configs included in email", tags = {"Field Config"})
    @GetMapping("/email")
    ResponseEntity<?> getByIncludeInEmail();

    @ApiOperation(value = "Get field configs included in export", tags = {"Field Config"})
    @GetMapping("/export")
    ResponseEntity<?> getByIncludeInExport();

    @ApiOperation(value = "Get field configs by category", tags = {"Field Config"})
    @GetMapping("/category/{category}")
    ResponseEntity<?> getByCategory(@PathVariable String category);

    @ApiOperation(value = "Get field config by fieldKey", tags = {"Field Config"})
    @GetMapping("/key/{fieldKey}")
    ResponseEntity<?> getByFieldKey(@PathVariable String fieldKey);

    @ApiOperation(value = "Create a new field config", tags = {"Field Config"})
    @PostMapping
    ResponseEntity<?> create(@ApiParam(value = "FieldConfig object", required = true) @RequestBody FieldConfig fieldConfig);

    @ApiOperation(value = "Update a field config", tags = {"Field Config"})
    @PutMapping("/{id}")
    ResponseEntity<?> update(@PathVariable String id,
                             @ApiParam(value = "Updated FieldConfig", required = true) @RequestBody FieldConfig fieldConfig);

    @ApiOperation(value = "Toggle active status of a field config", tags = {"Field Config"})
    @PutMapping("/{id}/toggle")
    ResponseEntity<?> toggleActive(@PathVariable String id);

    @ApiOperation(value = "Delete a field config", tags = {"Field Config"})
    @DeleteMapping("/{id}")
    ResponseEntity<?> delete(@PathVariable String id);
}
package com.inc.studentmanagement.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import com.inc.studentmanagement.dto.ApiResponse;
import com.inc.studentmanagement.model.FieldConfig;
import com.inc.studentmanagement.service.FieldConfigService;

// ─────────────────────────────────────────────────────────────
// FieldConfigControllerImpl.java
// Purpose  : Controller implementation — implements FieldConfigController.
//            Single responsibility: call the service, wrap in ApiResponse,
//            return ResponseEntity.
//            No business logic. No validation. No Swagger docs.
//            All Swagger docs    → FieldConfigController interface.
//            All business logic  → FieldConfigServiceImpl.
//            All DB operations   → FieldConfigDAOImpl.
// ─────────────────────────────────────────────────────────────

@RestController
@CrossOrigin(origins = "*")
public class FieldConfigControllerImpl implements FieldConfigController {

    @Autowired
    private FieldConfigService fieldConfigService;

    @Override
    public ResponseEntity<?> getAll() {
        return ResponseEntity.ok(ApiResponse.success("Field configs fetched.", fieldConfigService.getAll()));
    }

    @Override
    public ResponseEntity<?> getAllActive() {
        return ResponseEntity.ok(ApiResponse.success("Active field configs fetched.", fieldConfigService.getAllActive()));
    }

    @Override
    public ResponseEntity<?> getByIncludeInEmail() {
        return ResponseEntity.ok(ApiResponse.success("Email field configs fetched.", fieldConfigService.getByIncludeInEmail()));
    }

    @Override
    public ResponseEntity<?> getByIncludeInExport() {
        return ResponseEntity.ok(ApiResponse.success("Export field configs fetched.", fieldConfigService.getByIncludeInExport()));
    }

    @Override
    public ResponseEntity<?> getByCategory(@PathVariable String category) {
        return ResponseEntity.ok(ApiResponse.success("Field configs fetched for category: " + category, fieldConfigService.getByCategory(category)));
    }

    @Override
    public ResponseEntity<?> getByFieldKey(@PathVariable String fieldKey) {
        return ResponseEntity.ok(ApiResponse.success("Field config fetched.", fieldConfigService.getByFieldKey(fieldKey)));
    }

    @Override
    public ResponseEntity<?> create(@RequestBody FieldConfig fieldConfig) {
        return ResponseEntity.ok(ApiResponse.success("Field config created.", fieldConfigService.create(fieldConfig)));
    }

    @Override
    public ResponseEntity<?> update(@PathVariable String id, @RequestBody FieldConfig fieldConfig) {
        return ResponseEntity.ok(ApiResponse.success("Field config updated.", fieldConfigService.update(id, fieldConfig)));
    }

    @Override
    public ResponseEntity<?> toggleActive(@PathVariable String id) {
        return ResponseEntity.ok(ApiResponse.success("Field config status toggled.", fieldConfigService.toggleActive(id)));
    }

    @Override
    public ResponseEntity<?> delete(@PathVariable String id) {
        fieldConfigService.delete(id);
        return ResponseEntity.ok(ApiResponse.success("Field config deleted."));
    }
}
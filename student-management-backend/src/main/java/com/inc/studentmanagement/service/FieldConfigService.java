package com.inc.studentmanagement.service;

import java.util.List;

import com.inc.studentmanagement.model.FieldConfig;

// ─────────────────────────────────────────────────────────────
// FieldConfigService.java
// Purpose  : Service interface — defines all business logic contracts
//            for the "field_config" collection.
//            No implementation here — only method signatures.
//            Implemented by FieldConfigServiceImpl.
//            Follows the same Interface + Impl pattern as StudentService.
// ─────────────────────────────────────────────────────────────

public interface FieldConfigService {

    // ── Read ──────────────────────────────────────────────────
    List<FieldConfig> getAll();
    List<FieldConfig> getAllActive();
    List<FieldConfig> getByIncludeInEmail();
    List<FieldConfig> getByIncludeInExport();
    List<FieldConfig> getByCategory(String category);
    FieldConfig       getByFieldKey(String fieldKey);

    // ── Write ─────────────────────────────────────────────────
    FieldConfig create(FieldConfig fieldConfig);
    FieldConfig update(String id, FieldConfig fieldConfig);

    // ── Toggle ────────────────────────────────────────────────
    FieldConfig toggleActive(String id);

    // ── Delete ────────────────────────────────────────────────
    void delete(String id);
}
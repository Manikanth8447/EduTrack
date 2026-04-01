package com.inc.studentmanagement.repository;

import java.util.List;

import com.inc.studentmanagement.model.FieldConfig;

public interface FieldConfigDAO {
    List<FieldConfig> findAll();
    List<FieldConfig> findAllActive();
    List<FieldConfig> findByIncludeInEmail(boolean includeInEmail);
    List<FieldConfig> findByIncludeInExport(boolean includeInExport);
    List<FieldConfig> findByCategory(String category);
    FieldConfig       findByFieldKey(String fieldKey);
    FieldConfig       save(FieldConfig fieldConfig);
    void              deleteById(String id);
    boolean           existsByFieldKey(String fieldKey);
    boolean           existsByFieldKeyAndIdNot(String fieldKey, String id);
}
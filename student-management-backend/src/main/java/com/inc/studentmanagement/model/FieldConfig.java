package com.inc.studentmanagement.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

// ─────────────────────────────────────────────────────────────
// FieldConfig.java
// Purpose  : Defines the schema for student fields stored in
//            the "field_config" MongoDB collection.
//            Instead of hardcoding student fields in Java,
//            each field's metadata is stored as a document here.
//
// Design   : fieldKey maps to the key used in Student.extraFields
//            (or to a core field name like "percentage").
//            All display, export, email, and access rules live
//            here — no code change needed when fields are added.
// ─────────────────────────────────────────────────────────────

@Document(collection = "field_config")
public class FieldConfig {

    @Id
    private String id;

    // ── Identity ──────────────────────────────────────────────
    // fieldKey  : exact key used in Student.extraFields map
    //             OR a core field name e.g. "percentage", "name"
    // label     : human-readable name shown in UI and emails
    // dataType  : "string" | "number" | "date" | "select"
    // category  : "personal" | "academic" | "contact" | "other"
    private String fieldKey;
    private String label;
    private String dataType;
    private String category;

    // ── Visibility & Inclusion Flags ──────────────────────────
    // visibleToViewer : false = ADMIN only (like aadharNumber)
    // includeInEmail  : true = appears in student performance email
    // includeInExport : true = appears in Excel export
    // required        : true = frontend shows validation error if empty
    private boolean visibleToViewer;
    private boolean includeInEmail;
    private boolean includeInExport;
    private boolean required;

    // ── Display ───────────────────────────────────────────────
    // displayOrder : controls sort order in form, table, and email
    // active       : false = soft-disabled, hidden everywhere
    private int     displayOrder;
    private boolean active;

    // ── Constructors ──────────────────────────────────────────
    public FieldConfig() {}

    public FieldConfig(String fieldKey, String label, String dataType,
                       String category, boolean visibleToViewer,
                       boolean includeInEmail, boolean includeInExport,
                       boolean required, int displayOrder) {
        this.fieldKey        = fieldKey;
        this.label           = label;
        this.dataType        = dataType;
        this.category        = category;
        this.visibleToViewer = visibleToViewer;
        this.includeInEmail  = includeInEmail;
        this.includeInExport = includeInExport;
        this.required        = required;
        this.displayOrder    = displayOrder;
        this.active          = true;
    }

    // ── Getters & Setters ─────────────────────────────────────
    public String getId()                        { return id; }
    public void   setId(String id)               { this.id = id; }

    public String getFieldKey()                  { return fieldKey; }
    public void   setFieldKey(String fieldKey)   { this.fieldKey = fieldKey; }

    public String getLabel()                     { return label; }
    public void   setLabel(String label)         { this.label = label; }

    public String getDataType()                  { return dataType; }
    public void   setDataType(String dataType)   { this.dataType = dataType; }

    public String getCategory()                  { return category; }
    public void   setCategory(String category)   { this.category = category; }

    public boolean isVisibleToViewer()                           { return visibleToViewer; }
    public void    setVisibleToViewer(boolean visibleToViewer)   { this.visibleToViewer = visibleToViewer; }

    public boolean isIncludeInEmail()                        { return includeInEmail; }
    public void    setIncludeInEmail(boolean includeInEmail) { this.includeInEmail = includeInEmail; }

    public boolean isIncludeInExport()                         { return includeInExport; }
    public void    setIncludeInExport(boolean includeInExport) { this.includeInExport = includeInExport; }

    public boolean isRequired()                  { return required; }
    public void    setRequired(boolean required) { this.required = required; }

    public int  getDisplayOrder()                        { return displayOrder; }
    public void setDisplayOrder(int displayOrder)        { this.displayOrder = displayOrder; }

    public boolean isActive()                    { return active; }
    public void    setActive(boolean active)     { this.active = active; }
}
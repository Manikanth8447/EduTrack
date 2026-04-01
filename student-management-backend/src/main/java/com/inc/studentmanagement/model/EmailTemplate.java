package com.inc.studentmanagement.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

// ─────────────────────────────────────────────────────────────
// EmailTemplate.java
// Purpose  : Stores HTML email templates in the "email_templates"
//            MongoDB collection.
//
// Design   : templateKey is the unique lookup key used by
//            EmailServiceImpl (e.g. "welcome", "account_locked").
//            bodyHtml contains the full inner HTML with
//            {{placeholders}} for dynamic values.
//            subject also supports {{placeholders}}.
//
// Wrapper  : The shared outer layout (header, footer, brand)
//            is stored under templateKey = "email_wrapper".
//            It uses {{title}} and {{content}} as placeholders.
//            All other templates are injected into the wrapper
//            at send time — consistent look guaranteed from DB.
//
// Placeholders used across templates:
//   {{appName}}        — from application.properties
//   {{appUrl}}         — login button href
//   {{username}}       — target user's username
//   {{role}}           — new role string
//   {{timestamp}}      — formatted date/time of event
//   {{title}}          — email heading (used by wrapper)
//   {{content}}        — inner body (used by wrapper)
//   {{fields}}         — dynamically built field table
//                        (built by EmailServiceImpl from field_config)
// ─────────────────────────────────────────────────────────────

@Document(collection = "email_templates")
public class EmailTemplate {

    @Id
    private String id;

    // ── Identity ──────────────────────────────────────────────
    // templateKey : unique key — used to fetch template in code
    //               e.g. "welcome", "password_changed",
    //               "account_locked", "student_performance"
    // name        : human-readable name shown in admin UI
    private String templateKey;
    private String name;

    // ── Content ───────────────────────────────────────────────
    // subject  : email subject line — supports {{placeholders}}
    // title    : heading inside the email header banner
    // bodyHtml : full inner HTML body — supports {{placeholders}}
    private String subject;
    private String title;
    private String bodyHtml;

    // ── Control ───────────────────────────────────────────────
    // active       : false = skip sending this email type
    // lastModified : "DD-MM-YYYY HH:mm:ss" — set on every save
    private boolean active;
    private String  lastModified;

    // ── Constructors ──────────────────────────────────────────
    public EmailTemplate() {}

    public EmailTemplate(String templateKey, String name,
                         String subject, String title, String bodyHtml) {
        this.templateKey  = templateKey;
        this.name         = name;
        this.subject      = subject;
        this.title        = title;
        this.bodyHtml     = bodyHtml;
        this.active       = true;
    }

    // ── Getters & Setters ─────────────────────────────────────
    public String getId()                            { return id; }
    public void   setId(String id)                   { this.id = id; }

    public String getTemplateKey()                           { return templateKey; }
    public void   setTemplateKey(String templateKey)         { this.templateKey = templateKey; }

    public String getName()                          { return name; }
    public void   setName(String name)               { this.name = name; }

    public String getSubject()                       { return subject; }
    public void   setSubject(String subject)         { this.subject = subject; }

    public String getTitle()                         { return title; }
    public void   setTitle(String title)             { this.title = title; }

    public String getBodyHtml()                      { return bodyHtml; }
    public void   setBodyHtml(String bodyHtml)       { this.bodyHtml = bodyHtml; }

    public boolean isActive()                        { return active; }
    public void    setActive(boolean active)         { this.active = active; }

    public String getLastModified()                              { return lastModified; }
    public void   setLastModified(String lastModified)           { this.lastModified = lastModified; }
}
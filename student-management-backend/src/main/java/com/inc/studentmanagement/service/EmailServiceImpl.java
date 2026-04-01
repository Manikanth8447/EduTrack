package com.inc.studentmanagement.service;

import java.text.SimpleDateFormat;
import java.util.Date;

import javax.mail.internet.MimeMessage;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import com.inc.studentmanagement.model.EmailTemplate;
import com.inc.studentmanagement.repository.EmailTemplateDAO;

// ─────────────────────────────────────────────────────────────
// EmailServiceImpl.java
// Purpose  : Sends all system emails via Gmail SMTP.
//            Uses Spring's JavaMailSender with MimeMessageHelper
//            for HTML emails and file attachments.
//
// Refactor : HTML is no longer hardcoded in Java.
//            All templates are fetched from the "email_templates"
//            MongoDB collection via EmailTemplateDAO.
//            Dynamic values are injected by replacing {{placeholders}}
//            in the stored HTML at send time.
//            The shared wrapper layout is stored under key "email_wrapper"
//            and wraps every inner body the same way wrapHtml() used to.
//
// Fallback : If a template is missing or inactive in MongoDB,
//            the method logs a warning and returns silently —
//            same fire-and-forget behaviour as before.
//
// Java 8   : No text blocks, no String.formatted() —
//            replace() used for all placeholder substitutions.
//
// Async    : All methods are @Async — email sending never blocks
//            the HTTP request thread.
// ─────────────────────────────────────────────────────────────

@Service
public class EmailServiceImpl implements EmailService {

    private static final Logger logger = LoggerFactory.getLogger(EmailServiceImpl.class);

    @Autowired
    private JavaMailSender mailSender;

    @Autowired
    private EmailTemplateDAO emailTemplateDAO;

    @Value("${spring.mail.username}")
    private String fromEmail;

    @Value("${app.url}")
    private String appUrl;

    @Value("${app.name}")
    private String appName;

    // ── Template fetch helper ─────────────────────────────────
    // Returns the EmailTemplate for the given key.
    // Returns null (and logs a warning) if:
    //   - the template does not exist in MongoDB
    //   - the template exists but active=false
    // Callers check for null and return early — no email is sent.
    private EmailTemplate fetchTemplate(String key) {
        EmailTemplate template = emailTemplateDAO.findByTemplateKey(key);
        if (template == null) {
            logger.warn("[EmailService] Template not found — key: {}", key);
            return null;
        }
        if (!template.isActive()) {
            logger.warn("[EmailService] Template is inactive — key: {}", key);
            return null;
        }
        return template;
    }

    // ── Wrapper helper ────────────────────────────────────────
    // Fetches the "email_wrapper" template from MongoDB and injects
    // title + inner body content into it.
    // Returns null if the wrapper template is missing or inactive.
    private String applyWrapper(String title, String bodyContent) {
        EmailTemplate wrapper = fetchTemplate("email_wrapper");
        if (wrapper == null) return null;

        return wrapper.getBodyHtml()
                .replace("{{appName}}",    appName)
                .replace("{{title}}",      title)
                .replace("{{content}}",    bodyContent)
                .replace("{{footerText}}", "This is an automated message from " + appName
                        + ". Do not reply to this email.<br>&copy; 2026 EduTrack — Incresol. All rights reserved.");
    }

    // ── Safe send helper ──────────────────────────────────────
    // Catches and logs failures without re-throwing —
    // email issues never break the main API response.
    private void safeSend(MimeMessage message, String context) {
        try {
            mailSender.send(message);
            logger.info("[EmailService] Email sent — context: {}", context);
        } catch (Exception e) {
            logger.warn("[EmailService] Email failed — context: {}, error: {}", context, e.getMessage());
        }
    }

    // ── Welcome email ─────────────────────────────────────────
    // Triggered on successful registration.
    // Placeholders: {{username}}, {{role}}, {{appUrl}}, {{appName}}
    @Override
    @Async
    public void sendWelcomeEmail(String toEmail, String username, String role) {
        if (toEmail == null || toEmail.trim().isEmpty()) return;
        try {
            EmailTemplate template = fetchTemplate("welcome");
            if (template == null) return;

            String body = template.getBodyHtml()
                    .replace("{{username}}", username)
                    .replace("{{role}}",     role)
                    .replace("{{appUrl}}",   appUrl)
                    .replace("{{appName}}",  appName);

            String subject = template.getSubject()
                    .replace("{{appName}}", appName);
            
         // ✅ FIX HERE
            String title = template.getTitle()
                    .replace("{{appName}}", appName);

            String html = applyWrapper(title, body);
            if (html == null) return;

            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(fromEmail);
            helper.setTo(toEmail);
            helper.setSubject(subject);
            helper.setText(html, true);
            safeSend(message, "welcome/" + username);
        } catch (Exception e) {
            logger.warn("[EmailService] Failed to build welcome email for {}: {}", username, e.getMessage());
        }
    }

    // ── Password changed email ────────────────────────────────
    // Triggered when user or admin changes a password.
    // Placeholders: {{username}}, {{timestamp}}, {{appUrl}}, {{appName}}
    @Override
    @Async
    public void sendPasswordChangedEmail(String toEmail, String username) {
        if (toEmail == null || toEmail.trim().isEmpty()) return;
        try {
            EmailTemplate template = fetchTemplate("password_changed");
            if (template == null) return;

            String timestamp = new SimpleDateFormat("dd MMM yyyy, hh:mm a").format(new Date());

            String body = template.getBodyHtml()
                    .replace("{{username}}",  username)
                    .replace("{{timestamp}}", timestamp)
                    .replace("{{appUrl}}",    appUrl)
                    .replace("{{appName}}",   appName);

            String subject = template.getSubject()
                    .replace("{{appName}}", appName);

            String html = applyWrapper(template.getTitle(), body);
            if (html == null) return;

            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(fromEmail);
            helper.setTo(toEmail);
            helper.setSubject(subject);
            helper.setText(html, true);
            safeSend(message, "password-changed/" + username);
        } catch (Exception e) {
            logger.warn("[EmailService] Failed to build password changed email for {}: {}", username, e.getMessage());
        }
    }

    // ── Account locked email ──────────────────────────────────
    // Triggered when failedAttempts reaches 3 in AuthServiceImpl.
    // Placeholders: {{username}}, {{appName}}
    @Override
    @Async
    public void sendAccountLockedEmail(String toEmail, String username) {
        if (toEmail == null || toEmail.trim().isEmpty()) return;
        try {
            EmailTemplate template = fetchTemplate("account_locked");
            if (template == null) return;

            String body = template.getBodyHtml()
                    .replace("{{username}}", username)
                    .replace("{{appName}}",  appName);

            String subject = template.getSubject()
                    .replace("{{appName}}", appName);

            String html = applyWrapper(template.getTitle(), body);
            if (html == null) return;

            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(fromEmail);
            helper.setTo(toEmail);
            helper.setSubject(subject);
            helper.setText(html, true);
            safeSend(message, "account-locked/" + username);
        } catch (Exception e) {
            logger.warn("[EmailService] Failed to build locked email for {}: {}", username, e.getMessage());
        }
    }

    // ── Account unlocked email ────────────────────────────────
    // Triggered when admin clicks Unlock in UsersPage.
    // Placeholders: {{username}}, {{appUrl}}, {{appName}}
    @Override
    @Async
    public void sendAccountUnlockedEmail(String toEmail, String username) {
        if (toEmail == null || toEmail.trim().isEmpty()) return;
        try {
            EmailTemplate template = fetchTemplate("account_unlocked");
            if (template == null) return;

            String body = template.getBodyHtml()
                    .replace("{{username}}", username)
                    .replace("{{appUrl}}",   appUrl)
                    .replace("{{appName}}",  appName);

            String subject = template.getSubject()
                    .replace("{{appName}}", appName);

            String html = applyWrapper(template.getTitle(), body);
            if (html == null) return;

            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(fromEmail);
            helper.setTo(toEmail);
            helper.setSubject(subject);
            helper.setText(html, true);
            safeSend(message, "account-unlocked/" + username);
        } catch (Exception e) {
            logger.warn("[EmailService] Failed to build unlocked email for {}: {}", username, e.getMessage());
        }
    }

    // ── Role changed email ────────────────────────────────────
    // Triggered when admin promotes or demotes a user.
    // Placeholders: {{username}}, {{role}}, {{roleColor}}, {{appUrl}}, {{appName}}
    @Override
    @Async
    public void sendRoleChangedEmail(String toEmail, String username, String newRole) {
        if (toEmail == null || toEmail.trim().isEmpty()) return;
        try {
            EmailTemplate template = fetchTemplate("role_changed");
            if (template == null) return;

            // roleColor is computed here — it is a display concern derived from
            // the role value. The template stores {{roleColor}} as a placeholder
            // so the colour logic stays in Java, not hardcoded in the HTML.
            String roleColor = "ADMIN".equals(newRole) ? "#16a34a" : "#a16207";

            String body = template.getBodyHtml()
                    .replace("{{username}}",  username)
                    .replace("{{role}}",      newRole)
                    .replace("{{roleColor}}", roleColor)
                    .replace("{{appUrl}}",    appUrl)
                    .replace("{{appName}}",   appName);

            String subject = template.getSubject()
                    .replace("{{appName}}", appName)
                    .replace("{{role}}",    newRole);

            String html = applyWrapper(template.getTitle(), body);
            if (html == null) return;

            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(fromEmail);
            helper.setTo(toEmail);
            helper.setSubject(subject);
            helper.setText(html, true);
            safeSend(message, "role-changed/" + username + "/" + newRole);
        } catch (Exception e) {
            logger.warn("[EmailService] Failed to build role changed email for {}: {}", username, e.getMessage());
        }
    }

    // ── Report email ──────────────────────────────────────────
    // Sends report as inline HTML table + Excel attachment.
    // Triggered when admin clicks "Email Report" in ReportsPage.
    // Placeholders: {{adminUsername}}, {{reportTitle}}, {{timestamp}},
    //               {{htmlTable}}, {{filename}}, {{appName}}
    @Override
    @Async
    public void sendReportEmail(String toEmail, String adminUsername, String reportTitle,
                                String htmlTable, byte[] excelBytes, String filename) {
        if (toEmail == null || toEmail.trim().isEmpty()) return;
        try {
            EmailTemplate template = fetchTemplate("report");
            if (template == null) return;

            String timestamp = new SimpleDateFormat("dd MMM yyyy, hh:mm a").format(new Date());

            String body = template.getBodyHtml()
                    .replace("{{adminUsername}}", adminUsername)
                    .replace("{{reportTitle}}",   reportTitle)
                    .replace("{{timestamp}}",      timestamp)
                    .replace("{{htmlTable}}",      htmlTable)
                    .replace("{{filename}}",       filename)
                    .replace("{{appName}}",        appName);

            String subject = template.getSubject()
                    .replace("{{appName}}",     appName)
                    .replace("{{reportTitle}}", reportTitle);

            // Wrapper title also uses reportTitle for the report email header
            String html = applyWrapper(reportTitle + " Report", body);
            if (html == null) return;

            MimeMessage message = mailSender.createMimeMessage();
            // multipart=true enables file attachments
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(fromEmail);
            helper.setTo(toEmail);
            helper.setSubject(subject);
            helper.setText(html, true);

            // Attach Excel file if provided
            if (excelBytes != null && excelBytes.length > 0) {
                helper.addAttachment(filename + ".xlsx",
                        new ByteArrayResource(excelBytes),
                        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
            }

            safeSend(message, "report/" + adminUsername + "/" + reportTitle);
        } catch (Exception e) {
            logger.warn("[EmailService] Failed to build report email for {}: {}", adminUsername, e.getMessage());
        }
    }

    // ── Student performance email ─────────────────────────────
    // Sent to the student by admin from StudentDetailModal.
    // Placeholders: {{studentName}}, {{percentage}}, {{classAverage}},
    //               {{courseName}}, {{enrollmentYear}},
    //               {{performanceColor}}, {{performanceBg}}, {{performanceBdr}},
    //               {{comparisonText}}, {{motivation}}, {{appName}}
    @Override
    @Async
    public void sendStudentPerformanceEmail(String toEmail, String studentName, double percentage,
                                            double classAverage, String courseName, int enrollmentYear) {
        if (toEmail == null || toEmail.trim().isEmpty()) return;
        try {
            EmailTemplate template = fetchTemplate("student_performance");
            if (template == null) return;

            // ── Derived display values ────────────────────────
            // These are computed here in Java — the template stores
            // {{placeholders}} for them so the logic stays in code,
            // not hardcoded into the stored HTML.
            boolean isAboveAverage  = percentage >= classAverage;
            boolean isExcellent     = percentage >= 85;
            boolean needsAttention  = percentage < 60;

            String performanceColor = isExcellent ? "#16a34a" : needsAttention ? "#dc2626" : "#f59e0b";
            String performanceBg    = isExcellent ? "#f0fdf4" : needsAttention ? "#fef2f2" : "#fff7ed";
            String performanceBdr   = isExcellent ? "#bbf7d0" : needsAttention ? "#fecaca" : "#fed7aa";

            String motivation;
            if (isExcellent) {
                motivation = "Excellent work! You are performing at a high level. Keep up the great effort and maintain this momentum.";
            } else if (needsAttention) {
                motivation = "We noticed you may need some extra support. Don't be discouraged — reach out to your instructor for guidance and keep pushing forward.";
            } else {
                motivation = "You are making good progress. A little more effort can take you from good to great. Keep going!";
            }

            String comparisonText = isAboveAverage
                    ? "You are performing <strong>above the class average</strong> (" + classAverage + "%). Well done!"
                    : "You are currently <strong>below the class average</strong> (" + classAverage + "%). We believe you can improve!";

            String body = template.getBodyHtml()
                    .replace("{{studentName}}",     studentName)
                    .replace("{{percentage}}",       String.valueOf(percentage))
                    .replace("{{classAverage}}",     String.valueOf(classAverage))
                    .replace("{{courseName}}",       courseName)
                    .replace("{{enrollmentYear}}",   String.valueOf(enrollmentYear))
                    .replace("{{performanceColor}}", performanceColor)
                    .replace("{{performanceBg}}",    performanceBg)
                    .replace("{{performanceBdr}}",   performanceBdr)
                    .replace("{{comparisonText}}",   comparisonText)
                    .replace("{{motivation}}",       motivation)
                    .replace("{{appName}}",          appName);

            String subject = template.getSubject()
                    .replace("{{appName}}", appName);

            String html = applyWrapper(template.getTitle(), body);
            if (html == null) return;

            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(fromEmail);
            helper.setTo(toEmail);
            helper.setSubject(subject);
            helper.setText(html, true);
            safeSend(message, "student-performance/" + studentName);
        } catch (Exception e) {
            logger.warn("[EmailService] Failed to build student performance email for {}: {}", studentName, e.getMessage());
        }
    }
}
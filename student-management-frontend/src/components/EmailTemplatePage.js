import { useState, useEffect } from "react";

// ─────────────────────────────────────────────────────────────
// EmailTemplatePage.js
// Purpose  : Admin UI for managing email templates stored in
//            the "email_templates" MongoDB collection.
//            Lists all templates, allows editing subject/title/bodyHtml,
//            toggling active status, and a live HTML preview.
//            Uses native fetch — no external libraries.
//            Follows the same patterns as CoursesPage and UsersPage.
// ─────────────────────────────────────────────────────────────

// const BASE_URL = "http://localhost:8080/api/email-templates";
const BASE_URL = "http://192.168.1.138:8080/api/email-templates";

const authHeader = () => ({
  "Content-Type": "application/json",
  Authorization: "Bearer " + (sessionStorage.getItem("edutrack_token") || ""),
});

export default function EmailTemplatePage({ onToast }) {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [showPreview, setShowPreview] = useState(false);
  const [previewHtml, setPreviewHtml] = useState("");

  // ── Form state ────────────────────────────────────────────
  const [form, setForm] = useState({
    templateKey: "",
    name: "",
    subject: "",
    title: "",
    bodyHtml: "",
  });

  // ── Fetch all templates ───────────────────────────────────
  const fetchTemplates = async () => {
    setLoading(true);
    try {
      const res = await fetch(BASE_URL, { headers: authHeader() });
      const json = await res.json();
      if (json.success) setTemplates(json.data || []);
      else onToast(json.message || "Failed to fetch templates.", "error");
    } catch {
      onToast("Could not connect to backend.", "error");
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchTemplates();
  }, []); // eslint-disable-line

  // ── Open edit form ────────────────────────────────────────
  const handleEdit = (template) => {
    setEditingId(template.id);
    setForm({
      templateKey: template.templateKey,
      name: template.name,
      subject: template.subject || "",
      title: template.title || "",
      bodyHtml: template.bodyHtml || "",
    });
    setShowPreview(false);
  };

  // ── Cancel edit ───────────────────────────────────────────
  const handleCancel = () => {
    setEditingId(null);
    setShowPreview(false);
    setForm({
      templateKey: "",
      name: "",
      subject: "",
      title: "",
      bodyHtml: "",
    });
  };

  // ── Save (update only — template keys are fixed) ──────────
  const handleSave = async () => {
    if (!form.name.trim()) return onToast("Name must not be empty.", "error");
    if (!form.subject.trim() && form.templateKey !== "email_wrapper")
      return onToast("Subject must not be empty.", "error");
    if (!form.bodyHtml.trim())
      return onToast("Body HTML must not be empty.", "error");

    try {
      const res = await fetch(`${BASE_URL}/${editingId}`, {
        method: "PUT",
        headers: authHeader(),
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (json.success) {
        onToast("Template updated successfully.", "success");
        handleCancel();
        fetchTemplates();
      } else {
        onToast(json.message || "Update failed.", "error");
      }
    } catch {
      onToast("Could not connect to backend.", "error");
    }
  };

  // ── Toggle active ─────────────────────────────────────────
  const handleToggle = async (id, currentActive, key) => {
    if (key === "email_wrapper" && currentActive) {
      return onToast(
        "The wrapper template cannot be deactivated — all emails depend on it.",
        "error",
      );
    }
    try {
      const res = await fetch(`${BASE_URL}/${id}/toggle`, {
        method: "PUT",
        headers: authHeader(),
      });
      const json = await res.json();
      if (json.success) {
        onToast(
          `Template ${currentActive ? "deactivated" : "activated"}.`,
          "success",
        );
        fetchTemplates();
      } else {
        onToast(json.message || "Toggle failed.", "error");
      }
    } catch {
      onToast("Could not connect to backend.", "error");
    }
  };

  // ── Live preview ──────────────────────────────────────────
  // Renders the current bodyHtml directly — placeholders will show
  // as-is so the admin can see their layout while editing.
  const handlePreview = () => {
    setPreviewHtml(form.bodyHtml);
    setShowPreview(true);
  };

  // ── Render ────────────────────────────────────────────────
  if (loading) return <div className="loading-text">Loading templates...</div>;

  return (
    <div className="et-page">
      {/* ── Template list ─────────────────────────────────── */}
      {!editingId && (
        <div className="et-list">
          {templates.length === 0 && (
            <div className="et-empty">
              No templates found. Seed the database first.
            </div>
          )}
          {templates.map((t) => (
            <div
              key={t.id}
              className={`et-card ${!t.active ? "et-card--inactive" : ""}`}
            >
              <div className="et-card-left">
                <div className="et-card-key">{t.templateKey}</div>
                <div className="et-card-name">{t.name}</div>
                {t.subject && (
                  <div className="et-card-subject">
                    Subject: {t.subject.replace(/\{\{appName\}\}/g, "EduTrack")}
                  </div>
                )}
                <div className="et-card-modified">
                  Last modified: {t.lastModified || "—"}
                </div>
              </div>
              <div className="et-card-actions">
                <span
                  className={`et-badge ${t.active ? "et-badge--active" : "et-badge--inactive"}`}
                >
                  {t.active ? "Active" : "Inactive"}
                </span>
                <button className="btn-secondary" onClick={() => handleEdit(t)}>
                  Edit
                </button>
                <button
                  className={`btn-secondary ${t.active ? "btn-warn" : "btn-success-sm"}`}
                  onClick={() => handleToggle(t.id, t.active, t.templateKey)}
                >
                  {t.active ? "Deactivate" : "Activate"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Edit form ─────────────────────────────────────── */}
      {editingId && (
        <div className="et-editor">
          <div className="et-editor-header">
            <div className="et-editor-title">
              Editing: <span className="et-editor-key">{form.templateKey}</span>
            </div>
            <div className="et-editor-hint">
              Use <code>{"{{placeholders}}"}</code> for dynamic values. They are
              replaced at send time.
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Template Name</label>
            <input
              className="form-input"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Human-readable name"
            />
          </div>

          {form.templateKey !== "email_wrapper" && (
            <>
              <div className="form-group">
                <label className="form-label">Subject Line</label>
                <input
                  className="form-input"
                  value={form.subject}
                  onChange={(e) =>
                    setForm({ ...form, subject: e.target.value })
                  }
                  placeholder="e.g. {{appName}} — Your account is ready"
                />
              </div>
              <div className="form-group">
                <label className="form-label">
                  Email Title (shown in header banner)
                </label>
                <input
                  className="form-input"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Welcome to EduTrack"
                />
              </div>
            </>
          )}

          <div className="form-group">
            <label className="form-label">
              Body HTML
              {form.templateKey === "email_wrapper"
                ? " — use {{appName}}, {{title}}, {{content}}, {{footerText}}"
                : " — use {{placeholders}} for dynamic values"}
            </label>
            <textarea
              className="form-input et-textarea"
              value={form.bodyHtml}
              onChange={(e) => setForm({ ...form, bodyHtml: e.target.value })}
              rows={18}
              spellCheck={false}
            />
          </div>

          <div className="et-editor-actions">
            <button className="btn-primary" onClick={handleSave}>
              Save Template
            </button>
            <button className="btn-secondary" onClick={handlePreview}>
              Preview HTML
            </button>
            <button className="btn-secondary" onClick={handleCancel}>
              Cancel
            </button>
          </div>

          {/* ── Live preview panel ──────────────────────── */}
          {showPreview && (
            <div className="et-preview">
              <div className="et-preview-header">
                <span>HTML Preview</span>
                <button
                  className="btn-secondary"
                  onClick={() => setShowPreview(false)}
                >
                  Close Preview
                </button>
              </div>
              <iframe
                className="et-preview-frame"
                title="Email Preview"
                srcDoc={previewHtml}
                sandbox="allow-same-origin"
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

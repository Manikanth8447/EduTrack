import { useState, useEffect } from "react";

// ─────────────────────────────────────────────────────────────
// FieldConfigPage.js
// Purpose  : Admin UI for managing field configurations stored
//            in the "field_config" MongoDB collection.
//            Lists all configs, allows add/edit/delete,
//            toggling flags (includeInEmail, includeInExport,
//            visibleToViewer, required, active).
//            Uses native fetch — no external libraries.
//            Follows the same patterns as CoursesPage.
// ─────────────────────────────────────────────────────────────

// const BASE_URL = "http://localhost:8080/api/field-config";
const BASE_URL = "http://192.168.1.138:8080/api/field-config";

const authHeader = () => ({
  "Content-Type": "application/json",
  Authorization: "Bearer " + (sessionStorage.getItem("edutrack_token") || ""),
});

const EMPTY_FORM = {
  fieldKey: "",
  label: "",
  dataType: "string",
  category: "personal",
  displayOrder: 0,
  visibleToViewer: true,
  includeInEmail: true,
  includeInExport: true,
  required: false,
};

export default function FieldConfigPage({ onToast }) {
  const [configs, setConfigs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  // ── Fetch all configs ─────────────────────────────────────
  const fetchConfigs = async () => {
    setLoading(true);
    try {
      const res = await fetch(BASE_URL, { headers: authHeader() });
      const json = await res.json();
      if (json.success) setConfigs(json.data || []);
      else onToast(json.message || "Failed to fetch configs.", "error");
    } catch {
      onToast("Could not connect to backend.", "error");
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchConfigs();
  }, []); // eslint-disable-line

  // ── Open add form ─────────────────────────────────────────
  const handleAdd = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setShowForm(true);
  };

  // ── Open edit form ────────────────────────────────────────
  const handleEdit = (config) => {
    setEditingId(config.id);
    setForm({
      fieldKey: config.fieldKey,
      label: config.label,
      dataType: config.dataType,
      category: config.category,
      displayOrder: config.displayOrder,
      visibleToViewer: config.visibleToViewer,
      includeInEmail: config.includeInEmail,
      includeInExport: config.includeInExport,
      required: config.required,
    });
    setShowForm(true);
  };

  // ── Cancel form ───────────────────────────────────────────
  const handleCancel = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(EMPTY_FORM);
  };

  // ── Save (create or update) ───────────────────────────────
  const handleSave = async () => {
    if (!form.fieldKey.trim())
      return onToast("Field key must not be empty.", "error");
    if (!form.label.trim()) return onToast("Label must not be empty.", "error");

    setSaving(true);
    try {
      const isEdit = editingId !== null;
      const url = isEdit ? `${BASE_URL}/${editingId}` : BASE_URL;
      const method = isEdit ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: authHeader(),
        body: JSON.stringify(form),
      });
      const json = await res.json();

      if (json.success) {
        onToast(
          isEdit ? "Field config updated." : "Field config created.",
          "success",
        );
        handleCancel();
        fetchConfigs();
      } else {
        onToast(json.message || "Save failed.", "error");
      }
    } catch {
      onToast("Could not connect to backend.", "error");
    }
    setSaving(false);
  };

  // ── Toggle active ─────────────────────────────────────────
  const handleToggleActive = async (id, currentActive) => {
    try {
      const res = await fetch(`${BASE_URL}/${id}/toggle`, {
        method: "PUT",
        headers: authHeader(),
      });
      const json = await res.json();
      if (json.success) {
        onToast(
          `Field ${currentActive ? "deactivated" : "activated"}.`,
          "success",
        );
        fetchConfigs();
      } else {
        onToast(json.message || "Toggle failed.", "error");
      }
    } catch {
      onToast("Could not connect to backend.", "error");
    }
  };

  // ── Delete ────────────────────────────────────────────────
  const handleDelete = async (id, label) => {
    if (!window.confirm(`Delete field "${label}"? This cannot be undone.`))
      return;
    try {
      const res = await fetch(`${BASE_URL}/${id}`, {
        method: "DELETE",
        headers: authHeader(),
      });
      const json = await res.json();
      if (json.success) {
        onToast("Field config deleted.", "success");
        fetchConfigs();
      } else {
        onToast(json.message || "Delete failed.", "error");
      }
    } catch {
      onToast("Could not connect to backend.", "error");
    }
  };

  // ── Checkbox helper ───────────────────────────────────────
  const toggle = (field) =>
    setForm((prev) => ({ ...prev, [field]: !prev[field] }));

  // ── Render ────────────────────────────────────────────────
  if (loading)
    return <div className="loading-text">Loading field configs...</div>;

  return (
    <div className="fc-page">
      {/* ── Add button ────────────────────────────────────── */}
      {!showForm && (
        <div className="fc-toolbar">
          <button className="btn-primary" onClick={handleAdd}>
            + Add Field
          </button>
        </div>
      )}

      {/* ── Add / Edit form ───────────────────────────────── */}
      {showForm && (
        <div className="fc-form form-card">
          <div className="fc-form-title">
            {editingId ? "Edit Field Config" : "Add Field Config"}
          </div>

          <div className="fc-form-grid">
            <div className="form-group">
              <label className="form-label">Field Key</label>
              <input
                className="form-input"
                value={form.fieldKey}
                onChange={(e) => setForm({ ...form, fieldKey: e.target.value })}
                placeholder="e.g. bloodGroup"
                disabled={editingId !== null}
              />
              {editingId && (
                <div className="fc-hint">
                  Field key cannot be changed after creation.
                </div>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">Label</label>
              <input
                className="form-input"
                value={form.label}
                onChange={(e) => setForm({ ...form, label: e.target.value })}
                placeholder="e.g. Blood Group"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Data Type</label>
              <select
                className="form-input"
                value={form.dataType}
                onChange={(e) => setForm({ ...form, dataType: e.target.value })}
              >
                <option value="string">string</option>
                <option value="number">number</option>
                <option value="date">date</option>
                <option value="select">select</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Category</label>
              <select
                className="form-input"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                <option value="personal">personal</option>
                <option value="academic">academic</option>
                <option value="contact">contact</option>
                <option value="other">other</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Display Order</label>
              <input
                className="form-input"
                type="number"
                min="0"
                value={form.displayOrder}
                onChange={(e) =>
                  setForm({
                    ...form,
                    displayOrder: parseInt(e.target.value) || 0,
                  })
                }
              />
            </div>
          </div>

          {/* ── Flag toggles ──────────────────────────────── */}
          <div className="fc-flags">
            <label className="fc-flag-item">
              <input
                type="checkbox"
                checked={form.visibleToViewer}
                onChange={() => toggle("visibleToViewer")}
              />
              <span>Visible to Viewer</span>
            </label>
            <label className="fc-flag-item">
              <input
                type="checkbox"
                checked={form.includeInEmail}
                onChange={() => toggle("includeInEmail")}
              />
              <span>Include in Email</span>
            </label>
            <label className="fc-flag-item">
              <input
                type="checkbox"
                checked={form.includeInExport}
                onChange={() => toggle("includeInExport")}
              />
              <span>Include in Export</span>
            </label>
            <label className="fc-flag-item">
              <input
                type="checkbox"
                checked={form.required}
                onChange={() => toggle("required")}
              />
              <span>Required</span>
            </label>
          </div>

          <div className="fc-form-actions">
            <button
              className="btn-primary"
              onClick={handleSave}
              disabled={saving}
            >
              {saving ? "Saving..." : editingId ? "Update" : "Create"}
            </button>
            <button className="btn-secondary" onClick={handleCancel}>
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* ── Config list ───────────────────────────────────── */}
      {!showForm && (
        <>
          {configs.length === 0 && (
            <div className="et-empty">
              No field configs found. Add one above.
            </div>
          )}
          <div className="fc-table-wrap">
            <div className="table-card">
              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Field Key</th>
                      <th>Label</th>
                      <th className="fc-col-hide">Type</th>
                      <th className="fc-col-hide">Category</th>
                      <th>Email</th>
                      <th>Export</th>
                      <th className="fc-col-hide">Viewer</th>
                      <th className="fc-col-hide">Required</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {configs.map((c, i) => (
                      <tr
                        key={c.id}
                        className={!c.active ? "fc-row--inactive" : ""}
                      >
                        <td>{i + 1}</td>
                        <td>
                          <code>{c.fieldKey}</code>
                        </td>
                        <td>{c.label}</td>
                        <td className="fc-col-hide">{c.dataType}</td>
                        <td className="fc-col-hide">{c.category}</td>
                        <td>{c.includeInEmail ? "✅" : "—"}</td>
                        <td>{c.includeInExport ? "✅" : "—"}</td>
                        <td className="fc-col-hide">
                          {c.visibleToViewer ? "✅" : "—"}
                        </td>
                        <td className="fc-col-hide">
                          {c.required ? "✅" : "—"}
                        </td>
                        <td>
                          <span
                            className={`et-badge ${c.active ? "et-badge--active" : "et-badge--inactive"}`}
                          >
                            {c.active ? "Active" : "Inactive"}
                          </span>
                        </td>
                        <td>
                          <div className="fc-row-actions">
                            <button
                              className="btn-secondary btn-sm"
                              onClick={() => handleEdit(c)}
                            >
                              Edit
                            </button>
                            <button
                              className={`btn-secondary btn-sm ${c.active ? "btn-warn" : "btn-success-sm"}`}
                              onClick={() => handleToggleActive(c.id, c.active)}
                            >
                              {c.active ? "Disable" : "Enable"}
                            </button>
                            <button
                              className="btn-danger-sm btn-sm"
                              onClick={() => handleDelete(c.id, c.label)}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

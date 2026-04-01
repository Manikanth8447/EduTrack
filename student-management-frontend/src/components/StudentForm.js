// ─────────────────────────────────────────────────────────────
// StudentForm.js
// Purpose : A reusable form for student details.
//           Used by both AddStudent and EditStudent pages.
//           Receives initial data and an onSubmit handler.
//
// Change  : Fetches active field_config from API on mount.
//           Core fields (the 14 fixed Student.java properties)
//           render as before — no change to existing inputs.
//           Extra fields (anything beyond the 14 core keys) are
//           rendered dynamically below the core fields and their
//           values are stored in form.extraFields map.
//           This means any field added via FieldConfigPage
//           automatically appears here without code changes.
// ─────────────────────────────────────────────────────────────

import { useState, useEffect } from "react";
import validateStudent, { validateField } from "../utils/validate";

const GENDERS = ["Male", "Female", "Other"];
const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];
const NATIONALITIES = ["Indian", "American", "British", "Australian", "Other"];

// These are the 14 keys that map to direct Student.java properties.
// Any fieldKey in field_config that is NOT in this set is treated
// as an extra field and stored in student.extraFields map.
const CORE_FIELD_KEYS = new Set([
  "name",
  "email",
  "phone",
  "dateOfBirth",
  "gender",
  "address",
  "courseId",
  "enrollmentYear",
  "percentage",
  "parentName",
  "bloodGroup",
  "nationality",
  "aadharNumber",
  "deleted",
]);

const BASE_URL = "http://192.168.1.138:8080/api/field-config";

const authHeader = () => ({
  "Content-Type": "application/json",
  Authorization: "Bearer " + sessionStorage.getItem("edutrack_token"),
});

const EMPTY_FORM = {
  name: "",
  email: "",
  phone: "",
  address: "",
  dateOfBirth: "",
  gender: "",
  courseId: "",
  enrollmentYear: "",
  percentage: "",
  parentName: "",
  bloodGroup: "",
  nationality: "",
  aadharNumber: "",
  extraFields: {},
};

function StudentForm({
  initialData,
  onSubmit,
  submitLabel,
  isLoading,
  courses = [],
}) {
  const [form, setForm] = useState(initialData || EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [extraConfigs, setExtraConfigs] = useState([]); // field_config docs beyond core
  const [configLoading, setConfigLoading] = useState(true);

  // ── Fetch extra field configs on mount ────────────────────
  useEffect(() => {
    fetch(`${BASE_URL}/active`, { headers: authHeader() })
      .then((res) => res.json())
      .then((json) => {
        if (json.success && Array.isArray(json.data)) {
          // Keep only non-core, active fields sorted by displayOrder
          const extras = json.data.filter(
            (fc) => !CORE_FIELD_KEYS.has(fc.fieldKey),
          );
          setExtraConfigs(extras);
        }
      })
      .catch(() => {
        // If field_config fetch fails, form still works with core fields only
        setExtraConfigs([]);
      })
      .finally(() => setConfigLoading(false));
  }, []);

  // ── Reset form when initialData changes ───────────────────
  useEffect(() => {
    setForm(
      initialData
        ? {
            ...EMPTY_FORM,
            ...initialData,
            extraFields: initialData.extraFields || {},
          }
        : EMPTY_FORM,
    );
    setErrors({});
  }, [initialData]);

  // ── Core field change handler ─────────────────────────────
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    const msg = validateField(name, value, form);
    setErrors((prev) => ({ ...prev, [name]: msg }));
  };

  // ── Extra field change handler ────────────────────────────
  // Writes into form.extraFields[fieldKey] instead of top-level form
  const handleExtraChange = (fieldKey, value) => {
    setForm((prev) => ({
      ...prev,
      extraFields: { ...prev.extraFields, [fieldKey]: value },
    }));
  };

  // ── Date conversion ───────────────────────────────────────
  const handleDateChange = (e) => {
    const raw = e.target.value;
    let converted = "";
    if (raw) {
      const [y, m, d] = raw.split("-");
      converted = `${d}-${m}-${y}`;
    }
    setForm({ ...form, dateOfBirth: converted });
    const msg = validateField("dateOfBirth", converted, form);
    setErrors((prev) => ({ ...prev, dateOfBirth: msg }));
  };

  const toInputDate = (ddmmyyyy) => {
    if (ddmmyyyy && /^\d{2}-\d{2}-\d{4}$/.test(ddmmyyyy)) {
      return ddmmyyyy.split("-").reverse().join("-");
    }
    return ddmmyyyy || "";
  };

  // ── Submit ────────────────────────────────────────────────
  const handleSubmit = () => {
    if (isLoading) return;
    const validationErrors = validateStudent(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setErrors({});
    onSubmit(form);
  };

  // ── Render one extra field based on its dataType ──────────
  const renderExtraField = (fc) => {
    const value = (form.extraFields && form.extraFields[fc.fieldKey]) || "";

    if (fc.dataType === "select") {
      // Generic select for extra select-type fields
      // Options not yet configurable — renders as free text input fallback
      return (
        <input
          className="form-input"
          placeholder={fc.label}
          value={value}
          onChange={(e) => handleExtraChange(fc.fieldKey, e.target.value)}
        />
      );
    }

    if (fc.dataType === "number") {
      return (
        <input
          className="form-input"
          type="number"
          placeholder={fc.label}
          value={value}
          onChange={(e) => handleExtraChange(fc.fieldKey, e.target.value)}
        />
      );
    }

    if (fc.dataType === "date") {
      return (
        <input
          className="form-input"
          type="date"
          value={value}
          onChange={(e) => handleExtraChange(fc.fieldKey, e.target.value)}
        />
      );
    }

    // default: string
    return (
      <input
        className="form-input"
        placeholder={`Enter ${fc.label}`}
        value={value}
        onChange={(e) => handleExtraChange(fc.fieldKey, e.target.value)}
      />
    );
  };

  return (
    <div className="form-card">
      <div className="form-grid">
        {/* ── Full Name ── */}
        <div className="form-group">
          <label className="form-label">Full Name</label>
          <input
            className={`form-input ${errors.name ? "err-field" : ""}`}
            name="name"
            placeholder="e.g. Ravi Kumar"
            value={form.name}
            onChange={handleChange}
          />
          {errors.name && <span className="err">⚠ {errors.name}</span>}
        </div>

        {/* ── Email ── */}
        <div className="form-group">
          <label className="form-label">Email Address</label>
          <input
            className={`form-input ${errors.email ? "err-field" : ""}`}
            name="email"
            type="email"
            placeholder="e.g. ravi@email.com"
            value={form.email}
            onChange={handleChange}
          />
          {errors.email && <span className="err">⚠ {errors.email}</span>}
        </div>

        {/* ── Phone ── */}
        <div className="form-group">
          <label className="form-label">Phone Number</label>
          <input
            className={`form-input ${errors.phone ? "err-field" : ""}`}
            name="phone"
            placeholder="10-digit mobile number"
            value={form.phone}
            onChange={handleChange}
          />
          {errors.phone && <span className="err">⚠ {errors.phone}</span>}
        </div>

        {/* ── Date of Birth ── */}
        <div className="form-group">
          <label className="form-label">Date of Birth</label>
          <input
            className={`form-input ${errors.dateOfBirth ? "err-field" : ""}`}
            type="date"
            max={new Date().toISOString().split("T")[0]}
            value={toInputDate(form.dateOfBirth)}
            onChange={handleDateChange}
          />
          {errors.dateOfBirth && (
            <span className="err">⚠ {errors.dateOfBirth}</span>
          )}
        </div>

        {/* ── Gender ── */}
        <div className="form-group">
          <label className="form-label">Gender</label>
          <select
            className={`form-select ${errors.gender ? "err-field" : ""}`}
            name="gender"
            value={form.gender}
            onChange={handleChange}
          >
            <option value="">— Select —</option>
            {GENDERS.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
          {errors.gender && <span className="err">⚠ {errors.gender}</span>}
        </div>

        {/* ── Course ── */}
        <div className="form-group">
          <label className="form-label">Course</label>
          <select
            className={`form-select ${errors.courseId ? "err-field" : ""}`}
            name="courseId"
            value={form.courseId}
            onChange={handleChange}
          >
            <option value="">— Select Course —</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.courseName}
              </option>
            ))}
          </select>
          {errors.courseId && <span className="err">⚠ {errors.courseId}</span>}
        </div>

        {/* ── Enrollment Year ── */}
        <div className="form-group">
          <label className="form-label">Enrollment Year</label>
          <input
            className={`form-input ${errors.enrollmentYear ? "err-field" : ""}`}
            name="enrollmentYear"
            type="number"
            placeholder="e.g. 2023"
            value={form.enrollmentYear}
            onChange={handleChange}
          />
          {errors.enrollmentYear && (
            <span className="err">⚠ {errors.enrollmentYear}</span>
          )}
        </div>

        {/* ── Percentage ── */}
        <div className="form-group">
          <label className="form-label">Percentage (%)</label>
          <input
            className={`form-input ${errors.percentage ? "err-field" : ""}`}
            name="percentage"
            type="number"
            placeholder="0.00 – 100.00"
            value={form.percentage}
            onChange={handleChange}
          />
          {errors.percentage && (
            <span className="err">⚠ {errors.percentage}</span>
          )}
        </div>

        {/* ── Blood Group ── */}
        <div className="form-group">
          <label className="form-label">Blood Group</label>
          <select
            className={`form-select ${errors.bloodGroup ? "err-field" : ""}`}
            name="bloodGroup"
            value={form.bloodGroup}
            onChange={handleChange}
          >
            <option value="">— Select —</option>
            {BLOOD_GROUPS.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
          {errors.bloodGroup && (
            <span className="err">⚠ {errors.bloodGroup}</span>
          )}
        </div>

        {/* ── Nationality ── */}
        <div className="form-group">
          <label className="form-label">Nationality</label>
          <select
            className={`form-select ${errors.nationality ? "err-field" : ""}`}
            name="nationality"
            value={form.nationality}
            onChange={handleChange}
          >
            <option value="">— Select —</option>
            {NATIONALITIES.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
          {errors.nationality && (
            <span className="err">⚠ {errors.nationality}</span>
          )}
        </div>

        {/* ── Address — full width ── */}
        <div className="form-group full">
          <label className="form-label">Address</label>
          <input
            className={`form-input ${errors.address ? "err-field" : ""}`}
            name="address"
            placeholder="City, State"
            value={form.address}
            onChange={handleChange}
          />
          {errors.address && <span className="err">⚠ {errors.address}</span>}
        </div>

        {/* ── Parent Name — full width ── */}
        <div className="form-group full">
          <label className="form-label">Parent Name</label>
          <input
            className={`form-input ${errors.parentName ? "err-field" : ""}`}
            name="parentName"
            placeholder="Full name of the parent/guardian"
            value={form.parentName}
            onChange={handleChange}
          />
          {errors.parentName && (
            <span className="err">⚠ {errors.parentName}</span>
          )}
        </div>

        {/* ── Aadhar Number — full width ── */}
        <div className="form-group full">
          <label className="form-label">Aadhar Number</label>
          <input
            className={`form-input ${errors.aadharNumber ? "err-field" : ""}`}
            name="aadharNumber"
            placeholder="12-digit Aadhar number"
            value={form.aadharNumber}
            onChange={handleChange}
          />
          {errors.aadharNumber && (
            <span className="err">⚠ {errors.aadharNumber}</span>
          )}
        </div>

        {/* ── Dynamic Extra Fields from field_config ── */}
        {/* Renders only after config loads and only if extras exist */}
        {!configLoading && extraConfigs.length > 0 && (
          <>
            {extraConfigs.map((fc) => (
              <div
                key={fc.fieldKey}
                className={`form-group ${fc.dataType === "string" && fc.fieldKey.length > 10 ? "full" : ""}`}
              >
                <label className="form-label">
                  {fc.label}
                  {fc.required && (
                    <span style={{ color: "var(--red)", marginLeft: 4 }}>
                      *
                    </span>
                  )}
                </label>
                {renderExtraField(fc)}
              </div>
            ))}
          </>
        )}
      </div>
      {/* closes form-grid */}

      {/* Submit Button */}
      <button
        className="btn btn-primary"
        onClick={handleSubmit}
        disabled={isLoading}
        style={isLoading ? { opacity: 0.65, cursor: "not-allowed" } : {}}
      >
        {isLoading ? "Saving..." : submitLabel}
      </button>
    </div>
  );
}

export default StudentForm;

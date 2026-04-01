// ─────────────────────────────────────────────────────────────
// StudentDetailModal.js
// Purpose : Full profile modal shown when a student name is clicked.
//           Displays all fields in a clean card layout.
//           Footer actions: Edit, Delete (ADMIN), Email Student (ADMIN).
//
// Change  : Fetches active field_config on mount.
//           Extra fields stored in student.extraFields are
//           rendered dynamically in a new "Additional Details"
//           section — ADMIN only, same as personal details.
//           visibleToViewer flag respected — extra fields with
//           visibleToViewer=false are hidden from VIEWER role.
// ─────────────────────────────────────────────────────────────

import { useState, useEffect } from "react";
import { courseBadge, percentageBadge } from "../utils/badgeStyles";
import StudentService from "../services/StudentService";

const BASE_URL = "http://192.168.1.138:8080/api/field-config";

const authHeader = () => ({
  "Content-Type": "application/json",
  Authorization: "Bearer " + sessionStorage.getItem("edutrack_token"),
});

// These are the 14 core keys — never shown in the dynamic extras section
// because they already have dedicated fields rendered above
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

const getCourseName = (courseId, courses) => {
  if (!courseId || !courses || courses.length === 0) return "—";
  const found = courses.find((c) => c.id === courseId);
  return found ? found.courseName : "—";
};

function StudentDetailModal({
  student,
  onClose,
  onEdit,
  onDelete,
  courses = [],
  role,
}) {
  const [emailSending, setEmailSending] = useState(false);
  const [extraConfigs, setExtraConfigs] = useState([]);

  // ── Fetch extra field configs ─────────────────────────────
  useEffect(() => {
    fetch(`${BASE_URL}/active`, { headers: authHeader() })
      .then((res) => res.json())
      .then((json) => {
        if (json.success && Array.isArray(json.data)) {
          const extras = json.data.filter(
            (fc) => !CORE_FIELD_KEYS.has(fc.fieldKey),
          );
          setExtraConfigs(extras);
        }
      })
      .catch(() => setExtraConfigs([]));
  }, []);

  if (!student) return null;

  const courseName = getCourseName(student.courseId, courses);

  // ── Filter extra configs based on role ────────────────────
  // visibleToViewer=false means ADMIN only
  const visibleExtras = extraConfigs.filter((fc) => {
    if (role !== "ADMIN" && !fc.visibleToViewer) return false;
    // Only show if student actually has a value for this field
    const val = student.extraFields && student.extraFields[fc.fieldKey];
    return val !== undefined && val !== null && val !== "";
  });

  // ── Send performance email ────────────────────────────────
  const handleEmailStudent = async () => {
    setEmailSending(true);
    try {
      await StudentService.emailStudentReport(student.id);
      window.fireToast(
        "Performance report sent to " + student.email,
        "success",
      );
    } catch (err) {
      window.fireToast(err.message || "Failed to send email.", "error");
    }
    setEmailSending(false);
  };

  return (
    <div className="overlay" onClick={onClose}>
      <div
        className="confirm-box"
        style={{ maxWidth: 640, width: "95%", padding: 0, overflow: "hidden" }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* ── Header ── */}
        <div
          style={{
            background: "linear-gradient(135deg, #1a3a5c 0%, #2563eb 100%)",
            padding: "28px 28px 20px",
            position: "relative",
          }}
        >
          <button
            onClick={onClose}
            style={{
              position: "absolute",
              top: 14,
              right: 16,
              background: "rgba(255,255,255,0.15)",
              border: "none",
              borderRadius: "50%",
              width: 32,
              height: 32,
              color: "white",
              fontSize: "1rem",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
            onMouseEnter={(e) =>
              (e.target.style.background = "rgba(255,255,255,0.25)")
            }
            onMouseLeave={(e) =>
              (e.target.style.background = "rgba(255,255,255,0.15)")
            }
          >
            ✕
          </button>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div
              style={{
                width: 56,
                height: 56,
                borderRadius: "50%",
                background: "rgba(255,255,255,0.2)",
                border: "2px solid rgba(255,255,255,0.4)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "1.5rem",
                fontWeight: 900,
                color: "white",
                flexShrink: 0,
              }}
            >
              {student.name ? student.name.charAt(0).toUpperCase() : "?"}
            </div>
            <div>
              <div
                style={{
                  fontFamily: "'Merriweather', serif",
                  fontSize: "1.2rem",
                  fontWeight: 900,
                  color: "white",
                  marginBottom: 4,
                }}
              >
                {student.name}
              </div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <span style={courseBadge()}>{courseName}</span>
                <span style={percentageBadge(student.percentage)}>
                  {student.percentage}%
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* ── Body ── */}
        <div
          style={{ padding: "24px 28px", maxHeight: "60vh", overflowY: "auto" }}
        >
          {/* Contact Information */}
          <FieldSection title="Contact Information">
            <FieldGrid>
              <Field label="Email" value={student.email} icon="✉️" />
              {role === "ADMIN" && (
                <Field label="Phone" value={student.phone} icon="📞" />
              )}
            </FieldGrid>
            {role === "ADMIN" && (
              <Field label="Address" value={student.address} icon="📍" full />
            )}
          </FieldSection>

          {/* Personal Details — ADMIN only */}
          {role === "ADMIN" && (
            <FieldSection title="Personal Details">
              <FieldGrid>
                <Field
                  label="Date of Birth"
                  value={student.dateOfBirth}
                  icon="🎂"
                />
                <Field label="Gender" value={student.gender} icon="👤" />
                <Field
                  label="Blood Group"
                  value={student.bloodGroup}
                  icon="🩸"
                />
                <Field
                  label="Nationality"
                  value={student.nationality}
                  icon="🌍"
                />
                <Field
                  label="Aadhar Number"
                  value={student.aadharNumber}
                  icon="🪪"
                />
                <Field
                  label="Parent Name"
                  value={student.parentName}
                  icon="👨‍👩‍👦"
                />
              </FieldGrid>
            </FieldSection>
          )}

          {/* Academic Details — visible to everyone */}
          <FieldSection
            title="Academic Details"
            last={visibleExtras.length === 0}
          >
            <FieldGrid>
              <Field label="Course" value={courseName} icon="🎓" />
              <Field
                label="Enrollment Year"
                value={student.enrollmentYear}
                icon="📅"
              />
              <Field
                label="Percentage"
                value={student.percentage + "%"}
                icon="📊"
              />
            </FieldGrid>
          </FieldSection>

          {/* ── Additional Details — dynamic from field_config ── */}
          {/* Only rendered if student has values stored in extraFields */}
          {visibleExtras.length > 0 && (
            <FieldSection title="Additional Details" last>
              <FieldGrid>
                {visibleExtras.map((fc) => (
                  <Field
                    key={fc.fieldKey}
                    label={fc.label}
                    value={
                      student.extraFields && student.extraFields[fc.fieldKey]
                        ? String(student.extraFields[fc.fieldKey])
                        : null
                    }
                    icon="📌"
                  />
                ))}
              </FieldGrid>
            </FieldSection>
          )}
        </div>

        {/* ── Footer Actions ── */}
        <div
          style={{
            display: "flex",
            gap: 8,
            padding: "16px 28px",
            borderTop: "1.5px solid var(--border)",
            justifyContent: "flex-end",
            flexWrap: "wrap",
          }}
        >
          <button className="btn btn-ghost btn-sm" onClick={onClose}>
            Close
          </button>
          {role === "ADMIN" && (
            <>
              {student.email && (
                <button
                  className="btn btn-sm"
                  style={{
                    background: "#7c3aed",
                    color: "#fff",
                    border: "1.5px solid #6d28d9",
                    opacity: emailSending ? 0.7 : 1,
                    cursor: emailSending ? "not-allowed" : "pointer",
                  }}
                  disabled={emailSending}
                  onClick={handleEmailStudent}
                >
                  {emailSending ? "Sending..." : "📧 Email Student"}
                </button>
              )}
              <button
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  onClose();
                  onEdit(student);
                }}
              >
                ✏️ Edit
              </button>
              <button
                className="btn btn-danger btn-sm"
                onClick={() => {
                  onClose();
                  onDelete(student);
                }}
              >
                🗑️ Delete
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Sub-components ────────────────────────────────────────────

function FieldSection({ title, children, last }) {
  return (
    <div style={{ marginBottom: last ? 0 : 22 }}>
      <div
        style={{
          fontSize: "0.68rem",
          fontWeight: 800,
          letterSpacing: "1.5px",
          textTransform: "uppercase",
          color: "var(--muted)",
          marginBottom: 10,
          paddingBottom: 6,
          borderBottom: "1px solid var(--border)",
        }}
      >
        {title}
      </div>
      {children}
    </div>
  );
}

function FieldGrid({ children }) {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
        gap: "10px 20px",
        marginBottom: 10,
      }}
    >
      {children}
    </div>
  );
}

function Field({ label, value, icon, full }) {
  const content = (
    <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
      <div
        style={{
          fontSize: "0.68rem",
          fontWeight: 700,
          color: "var(--muted)",
          textTransform: "uppercase",
          letterSpacing: "0.5px",
        }}
      >
        {icon && <span style={{ marginRight: 4 }}>{icon}</span>}
        {label}
      </div>
      <div
        style={{
          fontSize: "0.88rem",
          fontWeight: 600,
          color: "var(--text2)",
          wordBreak: "break-word",
        }}
      >
        {value || (
          <span style={{ color: "var(--muted2)", fontStyle: "italic" }}>
            Not provided
          </span>
        )}
      </div>
    </div>
  );
  if (full) return <div style={{ marginBottom: 10 }}>{content}</div>;
  return content;
}

export default StudentDetailModal;

// ─────────────────────────────────────────────────────────────
// StudentRow.js
// Purpose : Renders a single student row (desktop) and card (mobile).
//
// Change  : Phone hidden from VIEWER role — sensitive field.
//           Desktop table: Phone <td> only renders for ADMIN.
//           Mobile card: 📞 phone pill only renders for ADMIN.
//           StudentDetailModal handles its own field visibility separately.
// ─────────────────────────────────────────────────────────────

import { courseBadge, percentageBadge } from "../utils/badgeStyles";

const getCourseName = (courseId, courses) => {
  if (!courseId || !courses || courses.length === 0) return "—";
  const found = courses.find((c) => c.id === courseId);
  return found ? found.courseName : "—";
};

// ── DESKTOP ROW ───────────────────────────────────────────────
function StudentRow({
  student,
  index,
  onEdit,
  onDelete,
  onView,
  courses,
  role,
}) {
  const courseName = getCourseName(student.courseId, courses);

  return (
    <tr>
      <td style={{ color: "#94a3b8", fontSize: "0.78rem" }}>{index + 1}</td>

      <td
        className="td-name"
        style={{ cursor: "pointer" }}
        onClick={() => onView(student)}
      >
        {student.name}
      </td>

      <td style={{ fontSize: "0.8rem", color: "#475569" }}>{student.email}</td>

      {/* Phone — ADMIN only. Cell removed entirely for VIEWER so columns align. */}
      {role === "ADMIN" && (
        <td style={{ fontSize: "0.8rem", color: "#475569" }}>
          {student.phone}
        </td>
      )}

      <td>
        <span style={courseBadge()}>{courseName}</span>
      </td>

      <td style={{ color: "#475569" }}>{student.enrollmentYear}</td>

      <td>
        <span style={percentageBadge(student.percentage)}>
          {student.percentage}%
        </span>
      </td>

      <td>
        <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => onView(student)}
          >
            👁 View
          </button>
          {role === "ADMIN" && (
            <>
              <button
                className="btn btn-ghost btn-sm"
                onClick={() => onEdit(student)}
              >
                ✏️ Edit
              </button>
              <button
                className="btn btn-danger btn-sm"
                onClick={() => onDelete(student)}
              >
                🗑️
              </button>
            </>
          )}
        </div>
      </td>
    </tr>
  );
}

// ── MOBILE CARD ───────────────────────────────────────────────
export function StudentCard({
  student,
  index,
  onEdit,
  onDelete,
  onView,
  courses,
  role,
}) {
  const courseName = getCourseName(student.courseId, courses);

  return (
    <div className="student-card">
      <div className="student-card-top">
        <div>
          <div
            className="student-card-name"
            style={{ cursor: "pointer" }}
            onClick={() => onView(student)}
          >
            {student.name}
          </div>
          <div className="student-card-meta">{student.email}</div>
        </div>
        <span style={percentageBadge(student.percentage)}>
          {student.percentage}%
        </span>
      </div>

      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
        <span style={courseBadge()}>{courseName}</span>
        <span
          style={{
            background: "#f8faff",
            color: "#475569",
            border: "1px solid #e2e8f0",
            borderRadius: "100px",
            padding: "3px 10px",
            fontSize: "0.75rem",
            fontWeight: 700,
          }}
        >
          {student.enrollmentYear}
        </span>
        {/* Phone — ADMIN only on mobile card */}
        {role === "ADMIN" && student.phone && (
          <span
            style={{
              background: "#f8faff",
              color: "#475569",
              border: "1px solid #e2e8f0",
              borderRadius: "100px",
              padding: "3px 10px",
              fontSize: "0.75rem",
              fontWeight: 700,
            }}
          >
            📞 {student.phone}
          </span>
        )}
      </div>

      <div className="student-card-row">
        <span
          style={{ color: "#94a3b8", fontSize: "0.72rem", fontWeight: 700 }}
        >
          #{index + 1}
        </span>

        <button
          className="btn btn-ghost btn-sm"
          onClick={() => onView(student)}
        >
          👁 View
        </button>

        {role === "ADMIN" && (
          <div className="student-card-actions">
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => onEdit(student)}
            >
              ✏️ Edit
            </button>
            <button
              className="btn btn-danger btn-sm"
              onClick={() => onDelete(student)}
            >
              🗑️ Delete
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default StudentRow;

// ─────────────────────────────────────────────────────────────
// DeleteStudent.js
// Purpose  : Admin page for managing student deletion and restoration.
//            Two tabs:
//            "Active Students" — search and soft-delete any active student.
//            "Deleted Archive" — view all deleted students, restore any.
//
// Soft Delete : Delete button calls StudentService.deleteStudent()
//               which hits DELETE /api/students/{id} — sets deleted=true.
//               The student is NOT removed from MongoDB.
//               Restore button calls StudentService.restoreStudent()
//               which hits PUT /api/students/{id}/restore.
//
// Change  : Fetches courses from API on mount.
//           s.course replaced with resolved courseName.
//           courseBadge fixed — was called as {courseBadge} (missing ()),
//           now correctly called as {courseBadge()}.
// Added   : "Deleted Archive" tab — fetches deleted students on tab switch.
//           Restore flow with ConfirmModal in restore mode.
//           Action done screen handles both delete and restore outcomes.
// ─────────────────────────────────────────────────────────────

import { useState, useEffect } from "react";
import ConfirmModal from "./ConfirmModal";
import StudentService from "../services/StudentService";
import CourseService from "../services/CourseService";
import { courseBadge, percentageBadge } from "../utils/badgeStyles";

function DeleteStudent({ students, onSuccess }) {
  // ── Tab state ─────────────────────────────────────────────
  // "active"  → show active students with delete option
  // "deleted" → show deleted archive with restore option
  const [tab, setTab] = useState("active");

  // ── Search ────────────────────────────────────────────────
  const [search, setSearch] = useState("");

  // ── Action targets ────────────────────────────────────────
  const [studentToDelete,  setStudentToDelete]  = useState(null);
  const [studentToRestore, setStudentToRestore] = useState(null);

  // ── Loading states ────────────────────────────────────────
  const [isLoading,      setIsLoading]      = useState(false);
  const [loadingDeleted, setLoadingDeleted] = useState(false);

  // ── Result state ──────────────────────────────────────────
  // actionDone — set after a successful delete or restore.
  // Triggers the confirmation screen. { name, action: "deleted" | "restored" }
  const [actionDone, setActionDone] = useState(null);

  // ── Data ──────────────────────────────────────────────────
  const [courses,         setCourses]         = useState([]);
  const [deletedStudents, setDeletedStudents] = useState([]);

  // Fetch courses on mount — used to resolve courseId → courseName for display
  useEffect(() => {
    CourseService.getAllCourses()
      .then(setCourses)
      .catch(() => setCourses([]));
  }, []);

  // Fetch deleted students whenever the "deleted" tab is opened.
  // Re-fetches every time to ensure the list is always fresh after restores.
  useEffect(() => {
    if (tab === "deleted") {
      setLoadingDeleted(true);
      StudentService.getDeletedStudents()
        .then(setDeletedStudents)
        .catch(() => setDeletedStudents([]))
        .finally(() => setLoadingDeleted(false));
    }
  }, [tab]);

  // ── Helper — resolve courseId to display name ─────────────
  const getCourseName = (courseId) => {
    if (!courseId || courses.length === 0) return "—";
    const found = courses.find((c) => c.id === courseId);
    return found ? found.courseName : "—";
  };

  // ── Filtered lists ────────────────────────────────────────
  const filteredActive = students.filter((s) =>
    (s.name  || "").toLowerCase().includes(search.toLowerCase()) ||
    (s.email || "").toLowerCase().includes(search.toLowerCase())
  );

  const filteredDeleted = deletedStudents.filter((s) =>
    (s.name  || "").toLowerCase().includes(search.toLowerCase()) ||
    (s.email || "").toLowerCase().includes(search.toLowerCase())
  );

  // ── Delete handler ────────────────────────────────────────
  // Calls soft delete — sets deleted=true in MongoDB.
  const handleDeleteConfirm = async () => {
    setIsLoading(true);
    try {
      await StudentService.deleteStudent(studentToDelete.id);
      setActionDone({ name: studentToDelete.name, action: "deleted" });
      setStudentToDelete(null);
      onSuccess(`"${studentToDelete.name}" deleted successfully.`, "success");
    } catch {
      onSuccess("Failed to delete student.", "error");
    }
    setIsLoading(false);
  };

  // ── Restore handler ───────────────────────────────────────
  // Calls restore — clears deleted=true and deletedAt in MongoDB.
  // Refreshes the deleted list after a successful restore.
  const handleRestoreConfirm = async () => {
    setIsLoading(true);
    try {
      await StudentService.restoreStudent(studentToRestore.id);
      setActionDone({ name: studentToRestore.name, action: "restored" });
      setStudentToRestore(null);
      // Refresh the deleted archive — the restored student must disappear
      const updated = await StudentService.getDeletedStudents();
      setDeletedStudents(updated);
      onSuccess(`"${studentToRestore.name}" restored successfully.`, "success");
    } catch {
      onSuccess("Failed to restore student.", "error");
    }
    setIsLoading(false);
  };

  // ── Action Done Screen ────────────────────────────────────
  // Shown after a successful delete or restore.
  // Displays different icon/text based on which action was performed.
  if (actionDone) {
    const isRestore = actionDone.action === "restored";
    return (
      <div className="form-card" style={{ textAlign: "center", padding: "48px 30px" }}>
        <div style={{
          width: 72, height: 72, borderRadius: "50%",
          background: isRestore ? "#dbeafe" : "#fee2e2",
          border: `2px solid ${isRestore ? "#93c5fd" : "#fca5a5"}`,
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: "2rem", margin: "0 auto 20px",
        }}>
          {isRestore ? "♻️" : "🗑️"}
        </div>
        <h2 style={{
          fontFamily: "'Merriweather', serif", fontSize: "1.4rem",
          fontWeight: 900, color: "#1a3a5c", marginBottom: "10px",
        }}>
          Student {isRestore ? "Restored" : "Deleted"} Successfully!
        </h2>
        <p style={{ color: "#64748b", fontSize: "0.95rem", marginBottom: "6px" }}>
          <strong style={{ color: "#0f172a" }}>{actionDone.name}</strong>{" "}
          {isRestore
            ? "is back in the active student list."
            : "has been moved to the deleted archive and can be restored."}
        </p>
        <p style={{ color: "#94a3b8", fontSize: "0.8rem", marginBottom: "32px" }}>
          {new Date().toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
        </p>
        <button className="btn btn-ghost" onClick={() => setActionDone(null)}>
          ← Back
        </button>
      </div>
    );
  }

  return (
    <div>
      {/* ── Delete Confirm Modal ── */}
      {studentToDelete && (
        <ConfirmModal
          student={studentToDelete}
          onConfirm={handleDeleteConfirm}
          onCancel={() => setStudentToDelete(null)}
          isLoading={isLoading}
          mode="delete"
        />
      )}

      {/* ── Restore Confirm Modal ── */}
      {studentToRestore && (
        <ConfirmModal
          student={studentToRestore}
          onConfirm={handleRestoreConfirm}
          onCancel={() => setStudentToRestore(null)}
          isLoading={isLoading}
          mode="restore"
        />
      )}

      {/* ── Tab Toggle ── */}
      <div style={{ display: "flex", gap: "8px", marginBottom: "20px" }}>
        <button
          className={`btn btn-sm ${tab === "active" ? "btn-primary" : "btn-ghost"}`}
          onClick={() => { setTab("active"); setSearch(""); }}
        >
          👥 Active Students
        </button>
        <button
          className={`btn btn-sm ${tab === "deleted" ? "btn-danger" : "btn-ghost"}`}
          onClick={() => { setTab("deleted"); setSearch(""); }}
        >
          🗑️ Deleted Archive
        </button>
      </div>

      {/* ── Search Bar ── */}
      <div className="search-row">
        <div className="search-wrap">
          <span className="search-icon">🔍</span>
          <input
            className="search-input"
            placeholder={
              tab === "active"
                ? "Search student to delete..."
                : "Search deleted students..."
            }
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <span className="count-chip">
          {tab === "active" ? filteredActive.length : filteredDeleted.length} found
        </span>
      </div>

      {/* ── Active Students Tab ── */}
      {tab === "active" && (
        filteredActive.length === 0 ? (
          <div className="empty">
            <div className="empty-icon">📭</div>
            <div className="empty-text">No students found.</div>
          </div>
        ) : (
          <div className="table-card">
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Course</th>
                    <th>Year</th>
                    <th>%</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredActive.map((s) => (
                    <tr key={s.id}>
                      <td className="td-name">{s.name}</td>
                      <td style={{ fontSize: "0.8rem", color: "#475569" }}>{s.email}</td>
                      <td><span style={courseBadge()}>{getCourseName(s.courseId)}</span></td>
                      <td style={{ color: "#475569" }}>{s.enrollmentYear}</td>
                      <td><span style={percentageBadge(s.percentage)}>{s.percentage}%</span></td>
                      <td>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => setStudentToDelete(s)}
                        >
                          🗑️ Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )
      )}

      {/* ── Deleted Archive Tab ── */}
      {tab === "deleted" && (
        loadingDeleted ? (
          <div className="empty">
            <div className="empty-icon">⏳</div>
            <div className="empty-text">Loading deleted records...</div>
          </div>
        ) : filteredDeleted.length === 0 ? (
          <div className="empty">
            <div className="empty-icon">✅</div>
            <div className="empty-text">No deleted students. Archive is clean.</div>
          </div>
        ) : (
          <div className="table-card">
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Course</th>
                    <th>Year</th>
                    <th>%</th>
                    <th>Deleted At</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredDeleted.map((s) => (
                    <tr key={s.id}>
                      {/* Muted text color for deleted records — visual cue that they are inactive */}
                      <td className="td-name" style={{ color: "#94a3b8" }}>{s.name}</td>
                      <td style={{ fontSize: "0.8rem", color: "#94a3b8" }}>{s.email}</td>
                      <td><span style={courseBadge()}>{getCourseName(s.courseId)}</span></td>
                      <td style={{ color: "#94a3b8" }}>{s.enrollmentYear}</td>
                      <td><span style={percentageBadge(s.percentage)}>{s.percentage}%</span></td>
                      <td style={{ fontSize: "0.78rem", color: "#94a3b8" }}>
                        {s.deletedAt || "—"}
                      </td>
                      <td>
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => setStudentToRestore(s)}
                        >
                          ♻️ Restore
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )
      )}
    </div>
  );
}

export default DeleteStudent;
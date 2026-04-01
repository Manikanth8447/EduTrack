// ─────────────────────────────────────────────────────────────
// ArchivedStudents.js
// Purpose  : ADMIN-only page for managing student deletion and restoration.
//            Replaces the old "Delete Students" sidebar page.
//
// Two tabs:
//   "Active Students"  — search all active students, soft-delete any.
//   "Deleted Archive"  — view soft-deleted students with:
//                        ♻️ Restore     — reverses soft delete
//                        🔴 Delete Forever — hard deletes from MongoDB
//
// Mobile   : Table hidden on small screens via CSS (.table-card { display:none }).
//            Card list (.student-card-list) shown instead — same pattern
//            as StudentList.js. Both are always rendered, CSS controls which shows.
// ─────────────────────────────────────────────────────────────

import { useState, useEffect } from "react";
import ConfirmModal from "./ConfirmModal";
import StudentService from "../services/StudentService";
import CourseService from "../services/CourseService";
import { courseBadge, percentageBadge } from "../utils/badgeStyles";

function ArchivedStudents({ students, onSuccess, onRefresh }) {
  const [tab,                      setTab]                      = useState("active");
  const [search,                   setSearch]                   = useState("");
  const [studentToDelete,          setStudentToDelete]          = useState(null);
  const [studentToRestore,         setStudentToRestore]         = useState(null);
  const [studentToPermanentDelete, setStudentToPermanentDelete] = useState(null);
  const [isLoading,                setIsLoading]                = useState(false);
  const [loadingDeleted,           setLoadingDeleted]           = useState(false);
  const [actionDone,               setActionDone]               = useState(null);
  const [courses,                  setCourses]                  = useState([]);
  const [deletedStudents,          setDeletedStudents]          = useState([]);

  useEffect(() => {
    CourseService.getAllCourses().then(setCourses).catch(() => setCourses([]));
  }, []);

  useEffect(() => {
    if (tab === "deleted") {
      setLoadingDeleted(true);
      StudentService.getDeletedStudents()
        .then(setDeletedStudents)
        .catch(() => setDeletedStudents([]))
        .finally(() => setLoadingDeleted(false));
    }
  }, [tab]);

  const getCourseName = (courseId) => {
    if (!courseId || courses.length === 0) return "—";
    const found = courses.find((c) => c.id === courseId);
    return found ? found.courseName : "—";
  };

  const filteredActive = (Array.isArray(students) ? students : []).filter((s) =>
    (s.name  || "").toLowerCase().includes(search.toLowerCase()) ||
    (s.email || "").toLowerCase().includes(search.toLowerCase())
  );

  const filteredDeleted = deletedStudents.filter((s) =>
    (s.name  || "").toLowerCase().includes(search.toLowerCase()) ||
    (s.email || "").toLowerCase().includes(search.toLowerCase())
  );

  // ── Soft Delete ───────────────────────────────────────────
  const handleDeleteConfirm = async () => {
    setIsLoading(true);
    try {
      await StudentService.deleteStudent(studentToDelete.id);
      const name = studentToDelete.name;
      setStudentToDelete(null);
      setActionDone({ name, action: "deleted" });
      onSuccess(`"${name}" deleted successfully.`, "success");
      onRefresh();
    } catch {
      onSuccess("Failed to delete student.", "error");
    }
    setIsLoading(false);
  };

  // ── Restore ───────────────────────────────────────────────
  const handleRestoreConfirm = async () => {
    setIsLoading(true);
    try {
      await StudentService.restoreStudent(studentToRestore.id);
      const name = studentToRestore.name;
      setStudentToRestore(null);
      setActionDone({ name, action: "restored" });
      const updated = await StudentService.getDeletedStudents();
      setDeletedStudents(updated);
      onSuccess(`"${name}" restored successfully.`, "success");
    } catch {
      onSuccess("Failed to restore student.", "error");
    }
    setIsLoading(false);
  };

  // ── Permanent Delete ──────────────────────────────────────
  const handlePermanentDeleteConfirm = async () => {
    setIsLoading(true);
    try {
      await StudentService.permanentDeleteStudent(studentToPermanentDelete.id);
      const name = studentToPermanentDelete.name;
      setStudentToPermanentDelete(null);
      setActionDone({ name, action: "permanent" });
      const updated = await StudentService.getDeletedStudents();
      setDeletedStudents(updated);
      onSuccess(`"${name}" permanently deleted.`, "success");
    } catch {
      onSuccess("Failed to permanently delete student.", "error");
    }
    setIsLoading(false);
  };

  // ── Action Done Screen ────────────────────────────────────
  if (actionDone) {
    const isRestore   = actionDone.action === "restored";
    const isPermanent = actionDone.action === "permanent";
    return (
      <div className="form-card" style={{ textAlign: "center", padding: "48px 30px" }}>
        <div style={{
          width: 72, height: 72, borderRadius: "50%",
          background: isRestore ? "#dbeafe" : "#fee2e2",
          border: `2px solid ${isRestore ? "#93c5fd" : "#fca5a5"}`,
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: "2rem", margin: "0 auto 20px",
        }}>
          {isRestore ? "♻️" : isPermanent ? "💀" : "🗑️"}
        </div>
        <h2 style={{
          fontFamily: "'Merriweather', serif", fontSize: "1.4rem",
          fontWeight: 900, color: "#1a3a5c", marginBottom: "10px",
        }}>
          {isRestore ? "Student Restored!" : isPermanent ? "Permanently Deleted!" : "Student Deleted!"}
        </h2>
        <p style={{ color: "#64748b", fontSize: "0.95rem", marginBottom: "6px" }}>
          <strong style={{ color: "#0f172a" }}>{actionDone.name}</strong>{" "}
          {isRestore
            ? "is back in the active student list."
            : isPermanent
            ? "has been permanently removed. This cannot be undone."
            : "has been moved to the deleted archive and can be restored."}
        </p>
        <p style={{ color: "#94a3b8", fontSize: "0.8rem", marginBottom: "32px" }}>
          {new Date().toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
        </p>
        <button className="btn btn-ghost" onClick={() => setActionDone(null)}>← Back</button>
      </div>
    );
  }

  return (
    <div>
      {/* Confirm Modals */}
      {studentToDelete && (
        <ConfirmModal student={studentToDelete} onConfirm={handleDeleteConfirm}
          onCancel={() => setStudentToDelete(null)} isLoading={isLoading} mode="delete" />
      )}
      {studentToRestore && (
        <ConfirmModal student={studentToRestore} onConfirm={handleRestoreConfirm}
          onCancel={() => setStudentToRestore(null)} isLoading={isLoading} mode="restore" />
      )}
      {studentToPermanentDelete && (
        <ConfirmModal student={studentToPermanentDelete} onConfirm={handlePermanentDeleteConfirm}
          onCancel={() => setStudentToPermanentDelete(null)} isLoading={isLoading} mode="permanent" />
      )}

      {/* Tab Toggle */}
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
          🗂️ Deleted Archive
        </button>
      </div>

      {/* Search */}
      <div className="search-row">
        <div className="search-wrap">
          <span className="search-icon">🔍</span>
          <input
            className="search-input"
            placeholder={tab === "active" ? "Search student to delete..." : "Search deleted students..."}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <span className="count-chip">
          {tab === "active" ? filteredActive.length : filteredDeleted.length} found
        </span>
      </div>

      {/* ── ACTIVE STUDENTS TAB ── */}
      {tab === "active" && (
        filteredActive.length === 0 ? (
          <div className="empty">
            <div className="empty-icon">📭</div>
            <div className="empty-text">No students found.</div>
          </div>
        ) : (
          <>
            {/* Desktop — table */}
            <div className="table-card">
              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>#</th><th>Name</th><th>Email</th>
                      <th>Course</th><th>Year</th><th>%</th><th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredActive.map((s, index) => (
                      <tr key={s.id}>
                        <td style={{ color: "#94a3b8", fontSize: "0.78rem" }}>{index + 1}</td>
                        <td className="td-name">{s.name}</td>
                        <td style={{ fontSize: "0.8rem", color: "#475569" }}>{s.email}</td>
                        <td><span style={courseBadge()}>{getCourseName(s.courseId)}</span></td>
                        <td style={{ color: "#475569" }}>{s.enrollmentYear}</td>
                        <td><span style={percentageBadge(s.percentage)}>{s.percentage}%</span></td>
                        <td>
                          <button className="btn btn-danger btn-sm"
                            onClick={() => setStudentToDelete(s)}>
                            🗑️ Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Mobile — card list */}
            <div className="student-card-list">
              {filteredActive.map((s, index) => (
                <div key={s.id} className="student-card">
                  <div className="student-card-top">
                    <div>
                      <div className="student-card-name">{s.name}</div>
                      <div className="student-card-meta">{s.email}</div>
                    </div>
                    <span style={percentageBadge(s.percentage)}>{s.percentage}%</span>
                  </div>

                  <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                    <span style={courseBadge()}>{getCourseName(s.courseId)}</span>
                    <span style={{
                      background: "#f8faff", color: "#475569",
                      border: "1px solid #e2e8f0", borderRadius: "100px",
                      padding: "3px 10px", fontSize: "0.75rem", fontWeight: 700,
                    }}>{s.enrollmentYear}</span>
                  </div>

                  <div className="student-card-row">
                    <span style={{ color: "#94a3b8", fontSize: "0.72rem", fontWeight: 700 }}>
                      #{index + 1}
                    </span>
                    <button className="btn btn-danger btn-sm"
                      onClick={() => setStudentToDelete(s)}>
                      🗑️ Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )
      )}

      {/* ── DELETED ARCHIVE TAB ── */}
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
          <>
            {/* Desktop — table */}
            <div className="table-card">
              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>#</th><th>Name</th><th>Email</th><th>Course</th>
                      <th>Year</th><th>%</th><th>Deleted At</th><th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredDeleted.map((s, index) => (
                      <tr key={s.id}>
                        <td style={{ color: "#94a3b8", fontSize: "0.78rem" }}>{index + 1}</td>
                        <td className="td-name" style={{ color: "#94a3b8" }}>{s.name}</td>
                        <td style={{ fontSize: "0.8rem", color: "#94a3b8" }}>{s.email}</td>
                        <td><span style={courseBadge()}>{getCourseName(s.courseId)}</span></td>
                        <td style={{ color: "#94a3b8" }}>{s.enrollmentYear}</td>
                        <td><span style={percentageBadge(s.percentage)}>{s.percentage}%</span></td>
                        <td style={{ fontSize: "0.78rem", color: "#94a3b8" }}>{s.deletedAt || "—"}</td>
                        <td>
                          <div style={{ display: "flex", gap: "6px" }}>
                            <button className="btn btn-ghost btn-sm"
                              onClick={() => setStudentToRestore(s)}>
                              ♻️ Restore
                            </button>
                            <button className="btn btn-danger btn-sm"
                              onClick={() => setStudentToPermanentDelete(s)}>
                              🔴 Delete Forever
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Mobile — card list for deleted archive */}
            <div className="student-card-list">
              {filteredDeleted.map((s, index) => (
                <div key={s.id} className="student-card">
                  <div className="student-card-top">
                    <div>
                      {/* Muted — visual cue these records are inactive */}
                      <div className="student-card-name" style={{ color: "#94a3b8" }}>{s.name}</div>
                      <div className="student-card-meta">{s.email}</div>
                    </div>
                    <span style={percentageBadge(s.percentage)}>{s.percentage}%</span>
                  </div>

                  <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                    <span style={courseBadge()}>{getCourseName(s.courseId)}</span>
                    <span style={{
                      background: "#f8faff", color: "#475569",
                      border: "1px solid #e2e8f0", borderRadius: "100px",
                      padding: "3px 10px", fontSize: "0.75rem", fontWeight: 700,
                    }}>{s.enrollmentYear}</span>
                    {s.deletedAt && (
                      <span style={{
                        background: "#fef2f2", color: "#dc2626",
                        border: "1px solid #fecaca", borderRadius: "100px",
                        padding: "3px 10px", fontSize: "0.72rem", fontWeight: 700,
                      }}>🗑️ {s.deletedAt}</span>
                    )}
                  </div>

                  <div className="student-card-row">
                    <span style={{ color: "#94a3b8", fontSize: "0.72rem", fontWeight: 700 }}>
                      #{index + 1}
                    </span>
                    <div style={{ display: "flex", gap: "6px" }}>
                      <button className="btn btn-ghost btn-sm"
                        onClick={() => setStudentToRestore(s)}>
                        ♻️ Restore
                      </button>
                      <button className="btn btn-danger btn-sm"
                        onClick={() => setStudentToPermanentDelete(s)}>
                        🔴 Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )
      )}
    </div>
  );
}

export default ArchivedStudents;
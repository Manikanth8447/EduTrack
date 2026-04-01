// ─────────────────────────────────────────────────────────────
// CoursesPage.js
// Purpose : Admin-only page for managing courses.
//           Lists all courses with Edit and Delete per row.
//           Add Course button opens inline form at top.
//           Delete blocked if students are enrolled — backend
//           returns error message which is shown inline.
// ─────────────────────────────────────────────────────────────

import { useState, useEffect } from "react";
import CourseService from "../services/CourseService";

function CoursesPage({ onToast }) {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Add form state
  const [showAdd, setShowAdd] = useState(false);
  const [addName, setAddName] = useState("");
  const [addError, setAddError] = useState(null);
  const [addLoading, setAddLoading] = useState(false);

  // Edit state — one row at a time
  const [editId, setEditId] = useState(null);
  const [editName, setEditName] = useState("");
  const [editError, setEditError] = useState(null);
  const [editLoading, setEditLoading] = useState(false);

  // Delete confirm state
  const [deleteId, setDeleteId] = useState(null);
  const [deleteError, setDeleteError] = useState(null);
  const [delLoading, setDelLoading] = useState(false);

  const fetchCourses = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await CourseService.getAllCourses();
      setCourses(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(e.message);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  // ── Add course ────────────────────────────────────────────
  const handleAdd = async () => {
    setAddError(null);
    if (!addName.trim()) {
      setAddError("Course name is required.");
      return;
    }
    setAddLoading(true);
    try {
      await CourseService.createCourse(addName.trim());
      setAddName("");
      setShowAdd(false);
      onToast("Course created successfully.", "success");
      fetchCourses();
    } catch (e) {
      setAddError(e.message);
    }
    setAddLoading(false);
  };

  // ── Edit course ───────────────────────────────────────────
  const handleEdit = async (id) => {
    setEditError(null);
    if (!editName.trim()) {
      setEditError("Course name is required.");
      return;
    }
    setEditLoading(true);
    try {
      await CourseService.updateCourse(id, editName.trim());
      setEditId(null);
      onToast("Course updated successfully.", "success");
      fetchCourses();
    } catch (e) {
      setEditError(e.message);
    }
    setEditLoading(false);
  };

  // ── Delete course ─────────────────────────────────────────
  const handleDelete = async (id) => {
    setDeleteError(null);
    setDelLoading(true);
    try {
      await CourseService.deleteCourse(id);
      setDeleteId(null);
      onToast("Course deleted successfully.", "success");
      fetchCourses();
    } catch (e) {
      // Backend returns specific message if students enrolled
      setDeleteError(e.message);
    }
    setDelLoading(false);
  };

  // ── Input style ───────────────────────────────────────────
  const inputStyle = {
    background: "var(--bg)",
    border: "1.5px solid var(--border)",
    borderRadius: "10px",
    color: "var(--text)",
    fontFamily: "var(--font)",
    fontSize: "0.91rem",
    fontWeight: 500,
    padding: "9px 13px",
    outline: "none",
    width: "100%",
    boxSizing: "border-box",
    transition: "border-color 0.18s",
  };

  return (
    <div>
      {/* ── Add Course button ── */}
      <div
        style={{
          display: "flex",
          justifyContent: "flex-end",
          marginBottom: "20px",
        }}
      >
        <button
          className="btn btn-primary btn-sm"
          onClick={() => {
            setShowAdd((p) => !p);
            setAddName("");
            setAddError(null);
          }}
        >
          {showAdd ? "✕ Cancel" : "+ Add Course"}
        </button>
      </div>

      {/* ── Add form ── */}
      {showAdd && (
        <div
          className="form-card"
          style={{ marginBottom: "20px", padding: "20px 24px" }}
        >
          <div
            style={{
              fontSize: "0.72rem",
              fontWeight: 800,
              color: "var(--blue)",
              textTransform: "uppercase",
              letterSpacing: "1px",
              marginBottom: "12px",
            }}
          >
            New Course
          </div>
          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
            <input
              style={{ ...inputStyle, flex: 1, minWidth: "200px" }}
              placeholder="Course name e.g. React, Spring Boot"
              value={addName}
              onChange={(e) => {
                setAddName(e.target.value);
                setAddError(null);
              }}
              onKeyDown={(e) => e.key === "Enter" && handleAdd()}
              autoFocus
            />
            <button
              className="btn btn-primary btn-sm"
              onClick={handleAdd}
              disabled={addLoading}
              style={addLoading ? { opacity: 0.65, cursor: "not-allowed" } : {}}
            >
              {addLoading ? "Saving..." : "✓ Create"}
            </button>
          </div>
          {addError && (
            <div
              style={{
                marginTop: "10px",
                background: "#fef2f2",
                border: "1px solid #fecaca",
                borderRadius: "8px",
                padding: "9px 13px",
                color: "#dc2626",
                fontSize: "0.82rem",
                fontWeight: 700,
              }}
            >
              {addError}
            </div>
          )}
        </div>
      )}

      {/* ── Loading / Error ── */}
      {loading && (
        <div className="empty">
          <div className="empty-icon">⏳</div>
          <div className="empty-text">Loading courses...</div>
        </div>
      )}

      {!loading && error && (
        <div className="empty">
          <div className="empty-icon">⚠️</div>
          <div className="empty-text">{error}</div>
        </div>
      )}

      {/* ── Courses list ── */}
      {!loading && !error && (
        <>
          {/* Count chip */}
          <div style={{ marginBottom: "12px" }}>
            <span className="count-chip">
              {courses.length} course{courses.length !== 1 ? "s" : ""}
            </span>
          </div>

          {courses.length === 0 ? (
            <div className="empty">
              <div className="empty-icon">📚</div>
              <div className="empty-text">No courses found. Add one above.</div>
            </div>
          ) : (
            <div
              style={{ display: "flex", flexDirection: "column", gap: "10px" }}
            >
              {courses.map((course) => {
                const isEditing = editId === course.id;
                const isDeleting = deleteId === course.id;

                return (
                  <div
                    key={course.id}
                    className="form-card"
                    style={{ padding: "16px 20px" }}
                  >
                    {/* ── Normal row ── */}
                    {!isEditing && !isDeleting && (
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          flexWrap: "wrap",
                          gap: "10px",
                        }}
                      >
                        <div>
                          <div
                            style={{
                              fontWeight: 800,
                              color: "#1a3a5c",
                              fontSize: "0.95rem",
                              marginBottom: "3px",
                            }}
                          >
                            {course.courseName}
                          </div>
                          <div
                            style={{
                              fontSize: "0.72rem",
                              color: "#94a3b8",
                              fontFamily: "monospace",
                            }}
                          >
                            ID: {course.id}
                          </div>
                        </div>
                        <div style={{ display: "flex", gap: "8px" }}>
                          <button
                            className="btn btn-ghost btn-sm"
                            onClick={() => {
                              setEditId(course.id);
                              setEditName(course.courseName);
                              setEditError(null);
                              setDeleteId(null);
                            }}
                          >
                            ✏️ Edit
                          </button>
                          <button
                            className="btn btn-danger btn-sm"
                            onClick={() => {
                              setDeleteId(course.id);
                              setDeleteError(null);
                              setEditId(null);
                            }}
                          >
                            🗑️ Delete
                          </button>
                        </div>
                      </div>
                    )}

                    {/* ── Edit inline form ── */}
                    {isEditing && (
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          gap: "10px",
                        }}
                      >
                        <div
                          style={{
                            fontSize: "0.72rem",
                            fontWeight: 800,
                            color: "var(--blue)",
                            textTransform: "uppercase",
                            letterSpacing: "1px",
                          }}
                        >
                          Editing: {course.courseName}
                        </div>
                        <div
                          style={{
                            display: "flex",
                            gap: "8px",
                            flexWrap: "wrap",
                          }}
                        >
                          <input
                            style={{
                              ...inputStyle,
                              flex: 1,
                              minWidth: "180px",
                            }}
                            value={editName}
                            onChange={(e) => {
                              setEditName(e.target.value);
                              setEditError(null);
                            }}
                            onKeyDown={(e) =>
                              e.key === "Enter" && handleEdit(course.id)
                            }
                            autoFocus
                          />
                          <button
                            className="btn btn-primary btn-sm"
                            onClick={() => handleEdit(course.id)}
                            disabled={editLoading}
                            style={
                              editLoading
                                ? { opacity: 0.65, cursor: "not-allowed" }
                                : {}
                            }
                          >
                            {editLoading ? "Saving..." : "✓ Save"}
                          </button>
                          <button
                            className="btn btn-ghost btn-sm"
                            onClick={() => {
                              setEditId(null);
                              setEditError(null);
                            }}
                          >
                            Cancel
                          </button>
                        </div>
                        {editError && (
                          <div
                            style={{
                              background: "#fef2f2",
                              border: "1px solid #fecaca",
                              borderRadius: "8px",
                              padding: "9px 13px",
                              color: "#dc2626",
                              fontSize: "0.82rem",
                              fontWeight: 700,
                            }}
                          >
                            {editError}
                          </div>
                        )}
                      </div>
                    )}

                    {/* ── Delete confirmation ── */}
                    {isDeleting && (
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          gap: "10px",
                        }}
                      >
                        <div
                          style={{
                            background: "#fef2f2",
                            border: "1px solid #fecaca",
                            borderRadius: "10px",
                            padding: "12px 16px",
                          }}
                        >
                          <div
                            style={{
                              fontWeight: 700,
                              color: "#dc2626",
                              fontSize: "0.85rem",
                              marginBottom: "4px",
                            }}
                          >
                            Delete "{course.courseName}"?
                          </div>
                          <div
                            style={{ fontSize: "0.78rem", color: "#64748b" }}
                          >
                            This cannot be undone. Courses with enrolled
                            students cannot be deleted.
                          </div>
                        </div>

                        {deleteError && (
                          <div
                            style={{
                              background: "#fef2f2",
                              border: "1px solid #fecaca",
                              borderRadius: "8px",
                              padding: "9px 13px",
                              color: "#dc2626",
                              fontSize: "0.82rem",
                              fontWeight: 700,
                            }}
                          >
                            {deleteError}
                          </div>
                        )}

                        <div style={{ display: "flex", gap: "8px" }}>
                          <button
                            className="btn btn-ghost btn-sm"
                            onClick={() => {
                              setDeleteId(null);
                              setDeleteError(null);
                            }}
                          >
                            Cancel
                          </button>
                          <button
                            className="btn btn-danger btn-sm"
                            onClick={() => handleDelete(course.id)}
                            disabled={delLoading}
                            style={
                              delLoading
                                ? { opacity: 0.65, cursor: "not-allowed" }
                                : {}
                            }
                          >
                            {delLoading ? "Deleting..." : "Yes, Delete"}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default CoursesPage;

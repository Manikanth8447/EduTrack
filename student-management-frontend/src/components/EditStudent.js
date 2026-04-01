// ─────────────────────────────────────────────────────────────
// EditStudent.js
// Purpose : Page for editing an existing student.
//           Step 1 — Search and pick a student from the list.
//           Step 2 — Edit their details using StudentForm.
//           Shows inline error banner on validation/duplicate errors.
//
// Change  : Fetches courses from API on mount.
//           Passes courses prop to StudentForm.
//           s.course references replaced:
//           - Search filter now matches against resolved courseName
//           - Pick list meta now shows resolved courseName
// ─────────────────────────────────────────────────────────────

import { useState, useEffect } from "react";
import StudentForm from "./StudentForm";
import StudentService from "../services/StudentService";
import CourseService from "../services/CourseService";
import { percentageBadge } from "../utils/badgeStyles";

function EditStudent({ students, onSuccess, preSelectedStudent, onError }) {
  const [search,         setSearch]         = useState("");
  const [isLoading,      setIsLoading]      = useState(false);
  const [updatedStudent, setUpdatedStudent] = useState(null);
  const [errorMessage,   setErrorMessage]   = useState(null);
  const [selectedStudent, setSelectedStudent] = useState(preSelectedStudent || null);

  // ── Fetch courses for form dropdown and display ───────────────
  const [courses, setCourses] = useState([]);

  useEffect(() => {
    CourseService.getAllCourses()
      .then((data) => setCourses(data))
      .catch(() => setCourses([]));
  }, []);

  // Helper — resolve courseId to courseName for display
  const getCourseName = (courseId) => {
    if (!courseId || courses.length === 0) return "—";
    const found = courses.find((c) => c.id === courseId);
    return found ? found.courseName : "—";
  };

  // Filter students — search by name, email, or resolved course name
  const filteredStudents = students.filter((s) => {
    const courseName = getCourseName(s.courseId).toLowerCase();
    const q = search.toLowerCase();
    return (
      (s.name  || "").toLowerCase().includes(q) ||
      (s.email || "").toLowerCase().includes(q) ||
      courseName.includes(q)
    );
  });

  // Called by StudentForm when the form is valid and submitted
  const handleUpdate = async (formData) => {
    if (isLoading) return;
    setIsLoading(true);
    setErrorMessage(null);
    try {
      await StudentService.updateStudent(selectedStudent.id, formData);
      onSuccess("Student updated successfully.", "success");
      setUpdatedStudent(formData.name);
      setSelectedStudent(null);
      setSearch("");
    } catch (error) {
      setErrorMessage(error.message || "Failed to update student.");
    }
    setIsLoading(false);
  };

  // ── CONFIRMATION SCREEN ───────────────────────────────────────
  if (updatedStudent) {
    return (
      <div className="form-card" style={{ textAlign: "center", padding: "48px 30px" }}>
        <div style={{ width: 72, height: 72, borderRadius: "50%", background: "#dbeafe", border: "2px solid #93c5fd", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "2rem", margin: "0 auto 20px" }}>
          ✓
        </div>
        <h2 style={{ fontFamily: "'Merriweather', serif", fontSize: "1.4rem", fontWeight: 900, color: "#1a3a5c", marginBottom: "10px" }}>
          Student Updated Successfully!
        </h2>
        <p style={{ color: "#64748b", fontSize: "0.95rem", marginBottom: "6px" }}>
          Details for <strong style={{ color: "#0f172a" }}>{updatedStudent}</strong> have been saved to the database.
        </p>
        <p style={{ color: "#94a3b8", fontSize: "0.8rem", marginBottom: "32px" }}>
          {new Date().toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
        </p>
        <div style={{ display: "flex", gap: "12px", justifyContent: "center" }}>
          <button className="btn btn-primary" onClick={() => setUpdatedStudent(null)}>
            ✏️ Edit Another Student
          </button>
        </div>
      </div>
    );
  }

  // ── STEP 2 : Edit Form ────────────────────────────────────────
  if (selectedStudent) {
    return (
      <div>
        <div className="edit-topbar">
          <button className="btn btn-ghost btn-sm" onClick={() => { setSelectedStudent(null); setErrorMessage(null); }}>
            ← Back to Search
          </button>
          <span className="edit-who">
            Editing: <strong>{selectedStudent.name}</strong>
          </span>
        </div>

        {/* Inline Error Banner */}
        {errorMessage && (
          <div style={{ background: "#fef2f2", border: "1.5px solid #fecaca", borderRadius: "10px", padding: "12px 16px", marginBottom: "16px", display: "flex", alignItems: "center", gap: "10px", color: "#dc2626", fontWeight: 700, fontSize: "0.88rem" }}>
            <span>✕</span>
            {errorMessage}
          </div>
        )}

        <StudentForm
          initialData={selectedStudent}
          onSubmit={handleUpdate}
          submitLabel="💾 Update Student"
          isLoading={isLoading}
          courses={courses}
        />
      </div>
    );
  }

  // ── STEP 1 : Search and Pick ──────────────────────────────────
  return (
    <div>
      <p className="page-hint">
        Search for a student by name, email or course — then click to edit their details.
      </p>

      <div className="search-row">
        <div className="search-wrap">
          <span className="search-icon">🔍</span>
          <input
            className="search-input"
            placeholder="Search by name, email or course..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <span className="count-chip">{filteredStudents.length} found</span>
      </div>

      {students.length === 0 && (
        <div className="empty">
          <div className="empty-icon">📭</div>
          <div className="empty-text">No students available to edit.</div>
        </div>
      )}

      {students.length > 0 && filteredStudents.length === 0 && (
        <div className="empty">
          <div className="empty-icon">🔎</div>
          <div className="empty-text">No matches found for your search.</div>
        </div>
      )}

      <div className="pick-list">
        {filteredStudents.map((s) => (
          <div
            key={s.id}
            className="pick-item"
            onClick={() => { setSelectedStudent(s); setErrorMessage(null); }}
          >
            <div>
              <div className="pick-name">{s.name}</div>
              {/* ── CHANGE: was s.course — now resolved via getCourseName ── */}
              <div className="pick-meta">
                {s.email} · {getCourseName(s.courseId)} · {s.enrollmentYear}
              </div>
            </div>
            <div className="pick-right">
              <span style={percentageBadge(s.percentage)}>{s.percentage}%</span>
              <span className="pick-cta">Edit →</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default EditStudent;
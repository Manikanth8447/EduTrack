// ─────────────────────────────────────────────────────────────
// AddStudent.js
// Purpose : Page for adding a new student.
//           Uses StudentForm to collect data.
//           Calls the API to save it.
//           Shows inline error banner on validation/duplicate errors.
//
// Change  : Fetches courses from API on mount.
//           Passes courses prop to StudentForm so the course
//           dropdown is dynamically populated from the DB.
// ─────────────────────────────────────────────────────────────

import { useState, useEffect } from "react";
import StudentForm from "./StudentForm";
import StudentService from "../services/StudentService";
import CourseService from "../services/CourseService";

function AddStudent({ onSuccess, onError }) {
  const [isLoading,    setIsLoading]    = useState(false);
  const [resetKey,     setResetKey]     = useState(0);
  const [addedStudent, setAddedStudent] = useState(null);
  const [errorMessage, setErrorMessage] = useState(null);

  // ── Fetch courses for the form dropdown ───────────────────────
  const [courses, setCourses] = useState([]);

  useEffect(() => {
    CourseService.getAllCourses()
      .then((data) => setCourses(data))
      .catch(() => setCourses([]));
  }, []);

  // Called by StudentForm when the form is valid and submitted
  const handleSubmit = async (formData) => {
    if (isLoading) return;
    setIsLoading(true);
    setErrorMessage(null);
    try {
      await StudentService.createStudent(formData);
      onSuccess("Student added successfully.", "success");
      setAddedStudent(formData.name);
      setResetKey((prev) => prev + 1);
    } catch (error) {
      setErrorMessage(error.message || "Failed to add student.");
    }
    setIsLoading(false);
  };

  const handleAddAnother = () => {
    setAddedStudent(null);
    setErrorMessage(null);
  };

  // ── SUCCESS CONFIRMATION SCREEN ───────────────────────────────
  if (addedStudent) {
    return (
      <div className="form-card" style={{ textAlign: "center", padding: "48px 30px" }}>
        <div style={{ width: 72, height: 72, borderRadius: "50%", background: "#dcfce7", border: "2px solid #86efac", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "2rem", margin: "0 auto 20px" }}>
          ✓
        </div>
        <h2 style={{ fontFamily: "'Merriweather', serif", fontSize: "1.4rem", fontWeight: 900, color: "#1a3a5c", marginBottom: "10px" }}>
          Student Added Successfully!
        </h2>
        <p style={{ color: "#64748b", fontSize: "0.95rem", marginBottom: "6px" }}>
          <strong style={{ color: "#0f172a" }}>{addedStudent}</strong> has been registered and saved to the database.
        </p>
        <p style={{ color: "#94a3b8", fontSize: "0.8rem", marginBottom: "32px" }}>
          {new Date().toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
        </p>
        <div style={{ display: "flex", gap: "12px", justifyContent: "center" }}>
          <button className="btn btn-primary" onClick={handleAddAnother}>
            ➕ Add Another Student
          </button>
        </div>
      </div>
    );
  }

  // ── ADD STUDENT FORM ──────────────────────────────────────────
  return (
    <div>
      {/* Inline Error Banner */}
      {errorMessage && (
        <div style={{ background: "#fef2f2", border: "1.5px solid #fecaca", borderRadius: "10px", padding: "12px 16px", marginBottom: "16px", display: "flex", alignItems: "center", gap: "10px", color: "#dc2626", fontWeight: 700, fontSize: "0.88rem" }}>
          <span>✕</span>
          {errorMessage}
        </div>
      )}
      <StudentForm
        key={resetKey}
        initialData={null}
        onSubmit={handleSubmit}
        submitLabel="➕ Add Student"
        isLoading={isLoading}
        courses={courses}
      />
    </div>
  );
}

export default AddStudent;
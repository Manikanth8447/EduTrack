// ─────────────────────────────────────────────────────────────
// StudentList.js
// Purpose  : Displays all students in a searchable, filterable table.
//            Handles Edit (inline overlay modal) and Delete (confirm modal).
//            Has a Filter Bar for course, year, and percentage.
//            Has a toggle to switch between Table, Analytics, Paginated,
//            and Archived (ADMIN only) views.
//
// Download : ⬇️ Export Excel button in the search row exports whatever
//            is currently visible — filtered results, search results,
//            or the full list. Filename reflects filter state.
//            ADMIN gets 12 columns, VIEWER gets 5 columns.
//
// Soft Delete : Delete calls StudentService.deleteStudent() which hits
//              DELETE /api/students/{id} — sets deleted=true in MongoDB.
//              Record is preserved and restorable via Archived tab.
// ─────────────────────────────────────────────────────────────

import { useState, useEffect, useRef } from "react";
import ConfirmModal from "./ConfirmModal";
import StudentForm from "./StudentForm";
import StudentAnalytics from "./analytics/StudentAnalytics";
import StudentPagination from "./analytics/StudentPagination";
import StudentService from "../services/StudentService";
import CourseService from "../services/CourseService";
import StudentRow, { StudentCard } from "./StudentRow";
import StudentDetailModal from "./StudentDetailModal";
import ArchivedStudents from "./ArchivedStudents";
import { exportToExcel, buildStudentRows } from "../utils/excelExport";

// ── ActionsDropdown — reused from ReportsPage pattern ────────
  // Sits in the search row replacing the standalone Export button.
  // ADMIN sees Export + Email Students List.
  // VIEWER sees Export only.
  // ── StudentActionsDropdown — must be OUTSIDE StudentList ─────
  function StudentActionsDropdown({ onExport, onEmail, emailLoading, role }) {
    const [open, setOpen] = useState(false);
    const ref = useRef(null);

    useEffect(() => {
      const handler = (e) => {
        if (ref.current && !ref.current.contains(e.target)) setOpen(false);
      };
      document.addEventListener("mousedown", handler);
      return () => document.removeEventListener("mousedown", handler);
    }, []);

    return (
      <div
        ref={ref}
        style={{ position: "relative" }}
        className="actions-dropdown-wrap"
      >
        <button
          className="btn btn-sm"
          style={{
            background: "#16a34a",
            color: "#fff",
            border: "1.5px solid #15803d",
            display: "flex",
            alignItems: "center",
            gap: "6px",
            whiteSpace: "nowrap",
          }}
          onClick={() => setOpen((o) => !o)}
        >
          ⚙️ Actions
          <span style={{ fontSize: "0.7rem", opacity: 0.8 }}>
            {open ? "▲" : "▼"}
          </span>
        </button>

        {open && (
          <div
            className="actions-dropdown-menu"
            style={{
              position: "absolute",
              top: "calc(100% + 6px)",
              right: 0,
              zIndex: 500,
              background: "white",
              border: "1.5px solid var(--border)",
              borderRadius: "12px",
              boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
              minWidth: "200px",
              overflow: "hidden",
            }}
          >
            <button
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                width: "100%",
                padding: "11px 16px",
                background: "none",
                border: "none",
                cursor: "pointer",
                fontSize: "0.85rem",
                fontWeight: 700,
                color: "#16a34a",
                fontFamily: "inherit",
                textAlign: "left",
                transition: "background 0.15s",
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.background = "#f0fdf4")
              }
              onMouseLeave={(e) => (e.currentTarget.style.background = "none")}
              onClick={() => {
                onExport();
                setOpen(false);
              }}
            >
              <span style={{ fontSize: "1rem" }}>⬇️</span>
              Export Excel
            </button>

            {role === "ADMIN" && onEmail && (
              <>
                <div
                  style={{
                    height: "1px",
                    background: "var(--border)",
                    margin: "0 12px",
                  }}
                />
                <button
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    width: "100%",
                    padding: "11px 16px",
                    background: "none",
                    border: "none",
                    cursor: emailLoading ? "not-allowed" : "pointer",
                    fontSize: "0.85rem",
                    fontWeight: 700,
                    color: "#7c3aed",
                    fontFamily: "inherit",
                    textAlign: "left",
                    opacity: emailLoading ? 0.6 : 1,
                    transition: "background 0.15s",
                  }}
                  onMouseEnter={(e) => {
                    if (!emailLoading)
                      e.currentTarget.style.background = "#f5f3ff";
                  }}
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.background = "none")
                  }
                  disabled={emailLoading}
                  onClick={() => {
                    onEmail();
                    setOpen(false);
                  }}
                >
                  <span style={{ fontSize: "1rem" }}>📧</span>
                  {emailLoading ? "Sending..." : "Email Students List"}
                </button>
              </>
            )}
          </div>
        )}
      </div>
    );
  }

function StudentList({ students, loading, onRefresh, onToast, onEdit, role }) {
  // ── View Mode ─────────────────────────────────────────────────
  const [viewMode, setViewMode] = useState("table");

  // ── Courses ───────────────────────────────────────────────────
  // Fetched once on mount — resolves courseId → courseName everywhere
  const [courses, setCourses] = useState([]);

  const [emailListLoading, setEmailListLoading] = useState(false);

  useEffect(() => {
    CourseService.getAllCourses()
      .then((data) => setCourses(data))
      .catch(() => setCourses([]));
  }, []);

  // ── Search ────────────────────────────────────────────────────
  const [search, setSearch] = useState("");

  // ── Filter ────────────────────────────────────────────────────
  // filterResult: null = show all, array = show server-filtered subset
  const [filterType, setFilterType] = useState("");
  const [filterValue, setFilterValue] = useState("");
  const [filterResult, setFilterResult] = useState(null);
  const [isFiltering, setIsFiltering] = useState(false);

  // ── Delete ────────────────────────────────────────────────────
  const [studentToDelete, setStudentToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deletedName, setDeletedName] = useState(null);

  // ── Edit ──────────────────────────────────────────────────────
  const [studentToEdit, setStudentToEdit] = useState(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [updatedName, setUpdatedName] = useState(null);
  const [editError, setEditError] = useState(null);

  // ── View Detail ───────────────────────────────────────────────
  const [studentToView, setStudentToView] = useState(null);

  // ── Helper — courseId → courseName ───────────────────────────
  const getCourseName = (courseId) => {
    if (!courseId || courses.length === 0) return "";
    const found = courses.find((c) => c.id === courseId);
    return found ? found.courseName : "";
  };

  // ── courseMap for Excel export ────────────────────────────────
  // Built from loaded courses — passed to buildStudentRows()
  const courseMap = {};
  courses.forEach((c) => {
    courseMap[c.id] = c.courseName;
  });

  // ── Display list ──────────────────────────────────────────────
  const baseList =
    filterResult !== null
      ? Array.isArray(filterResult)
        ? filterResult
        : []
      : Array.isArray(students)
        ? students
        : [];

  const displayList = baseList.filter((s) => {
    const courseName = getCourseName(s.courseId).toLowerCase();
    const q = search.toLowerCase();
    return (
      (s.name || "").toLowerCase().includes(q) ||
      (s.email || "").toLowerCase().includes(q) ||
      courseName.includes(q)
    );
  });

  // ── Filter handlers ───────────────────────────────────────────

  const handleApplyFilter = async () => {
    if (!filterType) {
      onToast("Please select a filter type.", "error");
      return;
    }
    if (!filterValue) {
      onToast("Please enter a filter value.", "error");
      return;
    }
    setIsFiltering(true);
    try {
      let result = [];
      if (filterType === "course")
        result = await StudentService.getStudentsByCourse(filterValue);
      if (filterType === "year")
        result = await StudentService.getStudentsByYear(filterValue);
      if (filterType === "percentage")
        result = await StudentService.getStudentsAbovePercentage(filterValue);
      setFilterResult(result);
      setSearch("");
      onToast(`Found ${result.length} student(s).`, "success");
    } catch {
      onToast("Filter failed. Check backend connection.", "error");
    }
    setIsFiltering(false);
  };

  const handleClearFilter = () => {
    setFilterType("");
    setFilterValue("");
    setFilterResult(null);
    setSearch("");
  };

  // ── Delete handler ────────────────────────────────────────────
  const handleDeleteConfirm = async () => {
    setIsDeleting(true);
    try {
      await StudentService.deleteStudent(studentToDelete.id);
      const name = studentToDelete.name;
      setStudentToDelete(null);
      setDeletedName(name);
      setFilterResult(null);
      onToast(`"${name}" deleted successfully.`, "success");
      onRefresh();
    } catch {
      onToast("Failed to delete student.", "error");
    }
    setIsDeleting(false);
  };

  // ── Edit handler ──────────────────────────────────────────────
  const handleEditSubmit = async (formData) => {
    if (isUpdating) return;
    setIsUpdating(true);
    setEditError(null);
    try {
      await StudentService.updateStudent(studentToEdit.id, formData);
      const name = studentToEdit.name;
      setStudentToEdit(null);
      setUpdatedName(name);
      setEditError(null);
      onRefresh();
      onToast("Student updated successfully.", "success");
    } catch (error) {
      setEditError(error.message || "Failed to update student.");
    }
    setIsUpdating(false);
  };

  // ── Excel export handler ──────────────────────────────────────
  // Exports whatever is currently visible in the table.
  // Filename reflects whether a filter is active.
  const handleExport = () => {
    const rows = buildStudentRows(displayList, role, courseMap);
    const filename =
      filterResult !== null
        ? "EduTrack_Students_Filtered"
        : "EduTrack_Students";
    exportToExcel(rows, filename);
  };

  // ── Email students list handler ───────────────────────────────
  // Emails the currently visible student list to the admin's email.
  // Same data as Export Excel — respects active filter and search.
  const handleEmailList = async () => {
    setEmailListLoading(true);
    try {
      const XLSX =
        await import("https://cdn.sheetjs.com/xlsx-0.20.1/package/xlsx.mjs");
      const rows = buildStudentRows(displayList, role, courseMap);
      const ws = XLSX.utils.json_to_sheet(rows);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Students");
      const base64 = XLSX.write(wb, { bookType: "xlsx", type: "base64" });

      const headers = Object.keys(rows[0]);
      const htmlTable =
        '<table style="width:100%;border-collapse:collapse;font-size:13px;">' +
        '<thead><tr style="background:#1a3a5c;color:white;">' +
        headers
          .map(
            (h) =>
              '<th style="padding:8px 12px;text-align:left;">' + h + "</th>",
          )
          .join("") +
        "</tr></thead><tbody>" +
        rows
          .map(
            (row, i) =>
              '<tr style="background:' +
              (i % 2 === 0 ? "#f8faff" : "white") +
              ';">' +
              headers
                .map(
                  (h) =>
                    '<td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;">' +
                    (row[h] != null ? row[h] : "—") +
                    "</td>",
                )
                .join("") +
              "</tr>",
          )
          .join("") +
        "</tbody></table>";

      const title =
        filterResult !== null ? "Filtered Students List" : "All Students List";
      const filename =
        filterResult !== null
          ? "EduTrack_Students_Filtered"
          : "EduTrack_Students";

      await StudentService.emailReport(title, htmlTable, base64, filename);
      window.fireToast("Students list emailed successfully!", "success");
    } catch (err) {
      window.fireToast(
        err.message || "Failed to email students list.",
        "error",
      );
    }
    setEmailListLoading(false);
  };

  // ── Delete confirmation screen ────────────────────────────────
  if (deletedName) {
    return (
      <div
        className="form-card"
        style={{ textAlign: "center", padding: "48px 30px" }}
      >
        <div
          style={{
            width: 72,
            height: 72,
            borderRadius: "50%",
            background: "#fee2e2",
            border: "2px solid #fca5a5",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "2rem",
            margin: "0 auto 20px",
          }}
        >
          🗑️
        </div>
        <h2
          style={{
            fontFamily: "'Merriweather', serif",
            fontSize: "1.4rem",
            fontWeight: 900,
            color: "#1a3a5c",
            marginBottom: "10px",
          }}
        >
          Student Deleted Successfully!
        </h2>
        <p
          style={{ color: "#64748b", fontSize: "0.95rem", marginBottom: "6px" }}
        >
          The record for{" "}
          <strong style={{ color: "#0f172a" }}>{deletedName}</strong> has been
          moved to the deleted archive and can be restored.
        </p>
        <p
          style={{ color: "#94a3b8", fontSize: "0.8rem", marginBottom: "32px" }}
        >
          {new Date().toLocaleString("en-IN", {
            dateStyle: "medium",
            timeStyle: "short",
          })}
        </p>
        <button className="btn btn-ghost" onClick={() => setDeletedName(null)}>
          ← Back to All Students
        </button>
      </div>
    );
  }

  // ── Edit confirmation screen ──────────────────────────────────
  if (updatedName) {
    return (
      <div
        className="form-card"
        style={{ textAlign: "center", padding: "48px 30px" }}
      >
        <div
          style={{
            width: 72,
            height: 72,
            borderRadius: "50%",
            background: "#dbeafe",
            border: "2px solid #93c5fd",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "2rem",
            margin: "0 auto 20px",
          }}
        >
          ✓
        </div>
        <h2
          style={{
            fontFamily: "'Merriweather', serif",
            fontSize: "1.4rem",
            fontWeight: 900,
            color: "#1a3a5c",
            marginBottom: "10px",
          }}
        >
          Student Updated Successfully!
        </h2>
        <p
          style={{ color: "#64748b", fontSize: "0.95rem", marginBottom: "6px" }}
        >
          Details for{" "}
          <strong style={{ color: "#0f172a" }}>{updatedName}</strong> have been
          saved.
        </p>
        <p
          style={{ color: "#94a3b8", fontSize: "0.8rem", marginBottom: "32px" }}
        >
          {new Date().toLocaleString("en-IN", {
            dateStyle: "medium",
            timeStyle: "short",
          })}
        </p>
        <button
          className="btn btn-ghost"
          onClick={() => {
            setUpdatedName(null);
            setFilterResult(null);
          }}
        >
          ← Back to All Students
        </button>
      </div>
    );
  }

  // ── Loading ───────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="empty">
        <div className="empty-icon">⏳</div>
        <div className="empty-text">Loading records...</div>
      </div>
    );
  }

  // ── Main Return ───────────────────────────────────────────────
  return (
    <div>
      {/* ── VIEW MODE TOGGLE ── */}
      <div
        style={{ display: "flex", gap: "8px", marginBottom: "20px" }}
        className="view-toggle"
      >
        <button
          className={`btn btn-sm ${viewMode === "table" ? "btn-primary" : "btn-ghost"}`}
          onClick={() => setViewMode("table")}
        >
          📋 Student Table
        </button>
        <button
          className={`btn btn-sm ${viewMode === "analytics" ? "btn-primary" : "btn-ghost"}`}
          onClick={() => setViewMode("analytics")}
        >
          📊 Analytics
        </button>
        <button
          className={`btn btn-sm ${viewMode === "pagination" ? "btn-primary" : "btn-ghost"}`}
          onClick={() => setViewMode("pagination")}
        >
          📄 Paginated View
        </button>
        {role === "ADMIN" && (
          <button
            className={`btn btn-sm ${viewMode === "archived" ? "btn-danger" : "btn-ghost"}`}
            onClick={() => setViewMode("archived")}
          >
            🗂️ Archived
          </button>
        )}
      </div>

      {/* ── ANALYTICS MODE ── */}
      {viewMode === "analytics" && <StudentAnalytics />}

      {/* ── PAGINATION MODE ── */}
      {viewMode === "pagination" && <StudentPagination />}

      {/* ── ARCHIVED MODE — ADMIN only ── */}
      {viewMode === "archived" && role === "ADMIN" && (
        <ArchivedStudents
          students={students}
          onSuccess={onToast}
          onRefresh={onRefresh}
        />
      )}

      {/* ── TABLE MODE ── */}
      {viewMode === "table" && (
        <div>
          {/* Student Detail Modal */}
          {studentToView && (
            <StudentDetailModal
              student={studentToView}
              courses={courses}
              onClose={() => setStudentToView(null)}
              onEdit={(s) => setStudentToEdit(s)}
              onDelete={(s) => setStudentToDelete(s)}
              role={role}
            />
          )}

          {/* Delete Confirm Modal */}
          {studentToDelete && (
            <ConfirmModal
              student={studentToDelete}
              onConfirm={handleDeleteConfirm}
              onCancel={() => setStudentToDelete(null)}
              isLoading={isDeleting}
              mode="delete"
            />
          )}

          {/* Edit Modal */}
          {studentToEdit && (
            <div className="overlay">
              <div
                className="confirm-box"
                style={{ maxWidth: 700, width: "95%" }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: 20,
                  }}
                >
                  <div>
                    <div className="section-tag">Modification</div>
                    <div className="confirm-title" style={{ marginBottom: 0 }}>
                      Editing: {studentToEdit.name}
                    </div>
                  </div>
                  <button
                    className="btn btn-ghost btn-sm"
                    onClick={() => {
                      setStudentToEdit(null);
                      setEditError(null);
                    }}
                  >
                    ✕ Close
                  </button>
                </div>

                <div
                  style={{
                    maxHeight: "70vh",
                    overflowY: "auto",
                    paddingRight: 4,
                  }}
                >
                  {editError && (
                    <div
                      style={{
                        background: "#fef2f2",
                        border: "1.5px solid #fecaca",
                        borderRadius: "10px",
                        padding: "12px 16px",
                        marginBottom: "16px",
                        display: "flex",
                        alignItems: "center",
                        gap: "10px",
                        color: "#dc2626",
                        fontWeight: 700,
                        fontSize: "0.88rem",
                      }}
                    >
                      <span>✕</span>
                      {editError}
                    </div>
                  )}
                  <StudentForm
                    initialData={studentToEdit}
                    onSubmit={handleEditSubmit}
                    submitLabel="💾 Update Student"
                    isLoading={isUpdating}
                    courses={courses}
                  />
                </div>
              </div>
            </div>
          )}

          {/* ── FILTER BAR ── */}
          <div className="filter-bar">
            <select
              className="form-select filter-select"
              value={filterType}
              onChange={(e) => {
                setFilterType(e.target.value);
                setFilterValue("");
              }}
            >
              <option value="">— Filter By —</option>
              <option value="course">Course</option>
              <option value="year">Enrollment Year</option>
              <option value="percentage">Percentage Above</option>
            </select>

            {filterType === "course" && (
              <select
                className="form-select filter-select"
                value={filterValue}
                onChange={(e) => setFilterValue(e.target.value)}
              >
                <option value="">— Select Course —</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.courseName}
                  </option>
                ))}
              </select>
            )}

            {filterType === "year" && (
              <input
                className="form-input filter-input"
                type="number"
                placeholder="e.g. 2022"
                value={filterValue}
                onChange={(e) => setFilterValue(e.target.value)}
              />
            )}

            {filterType === "percentage" && (
              <input
                className="form-input filter-input"
                type="number"
                placeholder="e.g. 75 (shows above this)"
                value={filterValue}
                onChange={(e) => setFilterValue(e.target.value)}
              />
            )}

            <button
              className="btn btn-primary btn-sm"
              onClick={handleApplyFilter}
              disabled={isFiltering}
              style={
                isFiltering ? { opacity: 0.65, cursor: "not-allowed" } : {}
              }
            >
              {isFiltering ? "Filtering..." : "Apply Filter"}
            </button>

            {filterResult !== null && (
              <button
                className="btn btn-ghost btn-sm"
                onClick={handleClearFilter}
              >
                ✕ Clear Filter
              </button>
            )}

            {filterResult !== null && (
              <span
                className="count-chip"
                style={{
                  background: "#fef9c3",
                  color: "#a16207",
                  border: "1px solid #fde047",
                }}
              >
                Filtered: {filterResult.length} result
                {filterResult.length !== 1 ? "s" : ""}
              </span>
            )}
          </div>

          {/* ── SEARCH BAR + ACTIONS ── */}
          <div className="search-row">
            <div className="search-wrap">
              <span className="search-icon">🔍</span>
              <input
                className="search-input"
                placeholder="Search by name, course or email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <span className="count-chip">
              {displayList.length} record{displayList.length !== 1 ? "s" : ""}
            </span>

            {/* Actions dropdown — Export always, Email only for ADMIN */}
            {displayList.length > 0 && (
              <StudentActionsDropdown
                role={role}
                onExport={handleExport}
                onEmail={handleEmailList}
                emailLoading={emailListLoading}
              />
            )}
          </div>

          {/* ── TABLE ── */}
          {displayList.length === 0 ? (
            <div className="empty">
              <div className="empty-icon">📭</div>
              <div className="empty-text">No students found.</div>
            </div>
          ) : (
            <>
              {/* Desktop — full table */}
              <div className="table-card">
                <div className="table-scroll">
                  <table>
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Name</th>
                        <th>Email</th>
                        {role === "ADMIN" && <th>Phone</th>}
                        <th>Course</th>
                        <th>Year</th>
                        <th>%</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {displayList.map((student, index) => (
                        <StudentRow
                          key={student.id}
                          student={student}
                          index={index}
                          courses={courses}
                          onEdit={(s) => setStudentToEdit(s)}
                          onDelete={(s) => setStudentToDelete(s)}
                          onView={(s) => setStudentToView(s)}
                          role={role}
                        />
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Mobile — card list */}
              <div className="student-card-list">
                {displayList.map((student, index) => (
                  <StudentCard
                    key={student.id}
                    student={student}
                    index={index}
                    courses={courses}
                    onEdit={(s) => setStudentToEdit(s)}
                    onDelete={(s) => setStudentToDelete(s)}
                    onView={(s) => setStudentToView(s)}
                    role={role}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
  
}

export default StudentList;

// ─────────────────────────────────────────────────────────────
// StudentPagination.js
// Purpose : Displays students with pagination and sorting controls.
//           Fetches one page at a time from the backend.
//           Sort by name, percentage, or enrollment year.
//           Shown as a tab inside the All Students page.
//           Mobile — table scrolls horizontally via student-pagination class.
// Fix     : Fetches courses list on mount and resolves courseId → courseName
//           so the Course column shows names instead of blank/ObjectId.
// ─────────────────────────────────────────────────────────────
import { useState, useEffect } from "react";
import StudentService from "../../services/StudentService";
import CourseService from "../../services/CourseService";

function StudentPagination() {
  const [data, setData]       = useState(null);   // full paginated response
  const [page, setPage]       = useState(0);       // current page (0-based)
  const [size, setSize]       = useState(5);       // records per page
  const [sortBy, setSortBy]   = useState("name");  // field to sort by
  const [order, setOrder]     = useState("asc");   // asc or desc
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  const [courseMap, setCourseMap] = useState({}); // { id → courseName }

  // Fetch course lookup map once on mount
  useEffect(() => {
    CourseService.getAllCourses()
      .then((list) => {
        const map = {};
        (list || []).forEach((c) => {
          map[c.id] = c.courseName;
        });
        setCourseMap(map);
      })
      .catch(() => {}); // non-critical — table still works, just shows raw id
  }, []);

  // Fetch whenever page, size, sortBy, or order changes
  useEffect(() => {
    const fetchPage = async () => {
      setLoading(true);
      setError(null);
      try {
        const result = await StudentService.getStudentsPaginated(page, size, sortBy, order);
        setData(result);
      } catch {
        setError("Failed to load students. Check backend connection.");
      }
      setLoading(false);
    };
    fetchPage();
  }, [page, size, sortBy, order]);

  // When sort or size changes — reset to page 0
  const handleSortChange = (field, value) => {
    setPage(0);
    if (field === "sortBy") setSortBy(value);
    if (field === "order")  setOrder(value);
    if (field === "size")   setSize(Number(value));
  };

  // Helper: resolve a courseId to its name, fallback to raw value
  const resolveCourse = (idOrName) => courseMap[idOrName] || idOrName;

  // ── LOADING ────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="empty">
        <div className="empty-icon">⏳</div>
        <div className="empty-text">Loading students...</div>
      </div>
    );
  }

  // ── ERROR ──────────────────────────────────────────────────
  if (error) {
    return (
      <div className="empty">
        <div className="empty-icon">⚠️</div>
        <div className="empty-text">{error}</div>
      </div>
    );
  }

  const { students, currentPage, totalStudents, totalPages, pageSize } = data;

  return (
    // student-pagination class — used by CSS to override table-card display on mobile
    <div className="student-pagination">

      {/* ── Controls Row ── */}
      <div
        style={{
          display: "flex",
          gap: "10px",
          flexWrap: "wrap",
          alignItems: "center",
          marginBottom: "20px",
        }}
      >
        {/* Sort By */}
        <div style={{ display: "flex", alignItems: "center", gap: "6px", flex: "1 1 auto" }}>
          <label style={{ fontSize: "0.78rem", fontWeight: 700, color: "#64748b", whiteSpace: "nowrap" }}>
            Sort By
          </label>
          <select
            className="search-input"
            style={{ width: "100%", padding: "6px 10px" }}
            value={sortBy}
            onChange={(e) => handleSortChange("sortBy", e.target.value)}
          >
            <option value="name">Name</option>
            <option value="percentage">Percentage</option>
            <option value="enrollmentYear">Enrollment Year</option>
            <option value="course">Course</option>
          </select>
        </div>

        {/* Order */}
        <div style={{ display: "flex", alignItems: "center", gap: "6px", flex: "1 1 auto" }}>
          <label style={{ fontSize: "0.78rem", fontWeight: 700, color: "#64748b", whiteSpace: "nowrap" }}>
            Order
          </label>
          <select
            className="search-input"
            style={{ width: "100%", padding: "6px 10px" }}
            value={order}
            onChange={(e) => handleSortChange("order", e.target.value)}
          >
            <option value="asc">Ascending</option>
            <option value="desc">Descending</option>
          </select>
        </div>

        {/* Page Size */}
        <div style={{ display: "flex", alignItems: "center", gap: "6px", flex: "1 1 auto" }}>
          <label style={{ fontSize: "0.78rem", fontWeight: 700, color: "#64748b", whiteSpace: "nowrap" }}>
            Per Page
          </label>
          <select
            className="search-input"
            style={{ width: "100%", padding: "6px 10px" }}
            value={size}
            onChange={(e) => handleSortChange("size", e.target.value)}
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={20}>20</option>
          </select>
        </div>

        {/* Total count chip */}
        <span className="count-chip" style={{ marginLeft: "auto" }}>
          {totalStudents} total students
        </span>
      </div>

      {/* ── Student Table — scrollable on mobile ── */}
      <div className="table-card" style={{ overflowX: "auto", WebkitOverflowScrolling: "touch" }}>
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Name</th>
              <th>Course</th>
              <th>Year</th>
              <th>%</th>
              <th>Email</th>
            </tr>
          </thead>
          <tbody>
            {students.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ textAlign: "center", color: "#94a3b8", padding: "24px" }}>
                  No students found on this page.
                </td>
              </tr>
            ) : (
              students.map((s, i) => (
                <tr key={s.id}>
                  {/* Serial number — continues across pages */}
                  <td style={{ color: "#94a3b8", fontSize: "0.78rem" }}>
                    {currentPage * pageSize + i + 1}
                  </td>
                  <td className="td-name">{s.name}</td>
                  <td>
                    <span
                      style={{
                        background: "#eff6ff",
                        color: "#2563eb",
                        border: "1px solid #dbeafe",
                        borderRadius: "100px",
                        padding: "3px 12px",
                        fontSize: "0.78rem",
                        fontWeight: 700,
                      }}
                    >
                      {/* course field may be an id or already a name depending on backend DTO */}
                      {resolveCourse(s.courseId || s.course)}
                    </span>
                  </td>
                  <td style={{ color: "#475569" }}>{s.enrollmentYear}</td>
                  <td>
                    <span
                      style={{
                        background: s.percentage >= 75 ? "#f0fdf4" : "#fef2f2",
                        color:      s.percentage >= 75 ? "#16a34a" : "#dc2626",
                        border:     `1px solid ${s.percentage >= 75 ? "#bbf7d0" : "#fecaca"}`,
                        borderRadius: "100px",
                        padding: "3px 10px",
                        fontSize: "0.78rem",
                        fontWeight: 700,
                      }}
                    >
                      {s.percentage}%
                    </span>
                  </td>
                  <td style={{ color: "#64748b", fontSize: "0.8rem" }}>{s.email}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* ── Pagination Controls ── */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginTop: "16px",
          flexWrap: "wrap",
          gap: "10px",
        }}
      >
        {/* Page info */}
        <span style={{ fontSize: "0.78rem", color: "#64748b", fontWeight: 600 }}>
          Page {currentPage + 1} of {totalPages}
        </span>

        {/* Prev / Page buttons / Next — wrap on mobile */}
        <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => setPage((prev) => prev - 1)}
            disabled={currentPage === 0}
          >
            ← Prev
          </button>

          {/* Page number buttons — show up to 5 pages around current */}
          {Array.from({ length: totalPages }, (_, i) => i)
            .filter((i) => i >= currentPage - 2 && i <= currentPage + 2)
            .map((i) => (
              <button
                key={i}
                className={`btn btn-sm ${currentPage === i ? "btn-primary" : "btn-ghost"}`}
                onClick={() => setPage(i)}
              >
                {i + 1}
              </button>
            ))}

          <button
            className="btn btn-ghost btn-sm"
            onClick={() => setPage((prev) => prev + 1)}
            disabled={currentPage >= totalPages - 1}
          >
            Next →
          </button>
        </div>
      </div>

    </div>
  );
}

export default StudentPagination;
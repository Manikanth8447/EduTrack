  // ─────────────────────────────────────────────────────────────
  // StudentAnalytics.js
  // Purpose : Analytics dashboard shown inside All Students page.
  //           Displays summary stats, summary list,
  //           grouped by course, grouped by course + year,
  //           and a new Charts tab with 3 Chart.js visualisations.
  // Fix     : Fetches courses from CourseService and builds a
  //           courseId → courseName lookup map so ObjectIds are
  //           never shown raw to the user.
  // ─────────────────────────────────────────────────────────────
  import { useState, useEffect } from "react";
  import StudentService from "../../services/StudentService";
  import CourseService from "../../services/CourseService";
  import StudentCharts from "./StudentCharts";

  function StudentAnalytics() {
    const [summary, setSummary]         = useState(null);
    const [summaryList, setSummaryList] = useState([]);
    const [byCourse, setByCourse]       = useState({});
    const [byCourseYear, setByCourseYear] = useState({});
    const [courseMap, setCourseMap]     = useState({}); // { id → courseName }
    const [loading, setLoading]         = useState(true);
    const [error, setError]             = useState(null);

    // Active sub-tab inside analytics
    const [activeTab, setActiveTab] = useState("summary");

    useEffect(() => {
      const fetchAll = async () => {
        setLoading(true);
        try {
          const [s, sl, bc, bcy, courseList] = await Promise.all([
            StudentService.getStudentSummary(),
            StudentService.getStudentSummaryList(),
            StudentService.getStudentsGroupedByCourse(),
            StudentService.getStudentsGroupedByCourseAndYear(),
            CourseService.getAllCourses(),
          ]);

          setSummary(s);
          setSummaryList(Array.isArray(sl) ? sl : []);
          setByCourse(bc || {});
          setByCourseYear(bcy || {});

          // Build lookup map: { "69b3b92c...": "B.Tech", ... }
          const map = {};
          (courseList || []).forEach((c) => { map[c.id] = c.courseName; });
          setCourseMap(map);
        } catch {
          setError("Failed to load analytics. Check backend connection.");
        }
        setLoading(false);
      };
      fetchAll();
    }, []);

    // Helper: resolve a courseId to its name, fallback to raw value
    const resolveCourse = (idOrName) => courseMap[idOrName] || idOrName;

    if (loading) {
      return (
        <div className="empty">
          <div className="empty-icon">⏳</div>
          <div className="empty-text">Loading analytics...</div>
        </div>
      );
    }

    if (error) {
      return (
        <div className="empty">
          <div className="empty-icon">⚠️</div>
          <div className="empty-text">{error}</div>
        </div>
      );
    }

    return (
      <div className="student-analytics">
        {/* ── Analytics Sub-Tabs ── */}
        <div style={{ display: "flex", gap: "8px", marginBottom: "20px", flexWrap: "wrap" }}>
          {[
            { key: "summary",    label: "📊 Summary Stats"     },
            { key: "list",       label: "📋 Summary List"      },
            { key: "course",     label: "🎓 Grouped by Course"  },
            { key: "courseYear", label: "📅 Course + Year"     },
            { key: "charts",     label: "📈 Charts"            },
          ].map((tab) => (
            <button
              key={tab.key}
              className={`btn btn-sm ${activeTab === tab.key ? "btn-primary" : "btn-ghost"}`}
              onClick={() => setActiveTab(tab.key)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* ── Summary Stats ── */}
        {activeTab === "summary" && summary && (
          <div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
                gap: "16px",
                marginBottom: "20px",
              }}
            >
              <StatCard label="Total Students"     value={summary.totalStudents}           color="#2563eb" />
              <StatCard label="Average Percentage" value={summary.averagePercentage + "%"} color="#16a34a" />
              <StatCard label="Total Courses"      value={summary.totalCourses}            color="#0d9488" />
              <StatCard label="Highest %"          value={summary.highestPercentage + "%"} color="#7c3aed" />
              <StatCard label="Lowest %"           value={summary.lowestPercentage + "%"}  color="#dc2626" />
            </div>

            {/* Courses list — IDs resolved to names */}
            <div className="form-card">
              <div
                style={{ fontWeight: 800, color: "#1a3a5c", marginBottom: "12px", fontSize: "0.9rem" }}
              >
                Available Courses
              </div>
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                {(summary.courses || []).map((c) => (
                  <span
                    key={c}
                    style={{
                      background: "#eff6ff",
                      color: "#2563eb",
                      border: "1px solid #dbeafe",
                      borderRadius: "100px",
                      padding: "4px 14px",
                      fontSize: "0.8rem",
                      fontWeight: 700,
                    }}
                  >
                    {resolveCourse(c)}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── Summary List ── */}
        {activeTab === "list" && (
          <div className="table-card" style={{ overflowX: "auto" }}>
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Name</th>
                  <th>Course</th>
                  <th>Year</th>
                  <th>%</th>
                </tr>
              </thead>
              <tbody>
                {summaryList.map((s, i) => (
                  <tr key={i}>
                    <td style={{ color: "#94a3b8", fontSize: "0.78rem" }}>{i + 1}</td>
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
                        {/* {resolveCourse(s.course)} */}
                        {resolveCourse(s.courseId || s.course)}
                      </span>
                    </td>
                    <td style={{ color: "#475569" }}>{s.year}</td>
                    <td>
                      <span
                        style={{
                          background:   s.percentage >= 75 ? "#f0fdf4" : "#fef2f2",
                          color:        s.percentage >= 75 ? "#16a34a" : "#dc2626",
                          border: `1px solid ${s.percentage >= 75 ? "#bbf7d0" : "#fecaca"}`,
                          borderRadius: "100px",
                          padding:      "3px 10px",
                          fontSize:     "0.78rem",
                          fontWeight:   700,
                        }}
                      >
                        {s.percentage}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* ── Grouped by Course ── */}
        {activeTab === "course" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            {Object.keys(byCourse).length === 0 ? (
              <div className="empty"><div className="empty-text">No data available.</div></div>
            ) : (
              Object.entries(byCourse).map(([course, studentList]) => (
                <div key={course} className="form-card">
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: "12px",
                    }}
                  >
                    <div style={{ fontWeight: 900, color: "#1a3a5c", fontSize: "1rem" }}>
                      🎓 {resolveCourse(course)}
                    </div>
                    <span
                      style={{
                        background: "#eff6ff",
                        color: "#2563eb",
                        border: "1px solid #dbeafe",
                        borderRadius: "100px",
                        padding: "3px 12px",
                        fontSize: "0.75rem",
                        fontWeight: 800,
                      }}
                    >
                      {studentList.length} student{studentList.length !== 1 ? "s" : ""}
                    </span>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                    {studentList.map((s, i) => (
                      <div
                        key={i}
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          padding: "8px 12px",
                          background: "#f8faff",
                          borderRadius: "8px",
                          border: "1px solid #e2e8f0",
                          flexWrap: "wrap",
                          gap: "4px",
                        }}
                      >
                        <div>
                          <div style={{ fontWeight: 700, color: "#0f172a", fontSize: "0.88rem" }}>
                            {s.name}
                          </div>
                          <div style={{ color: "#64748b", fontSize: "0.75rem", marginTop: "2px" }}>
                            {s.email}
                          </div>
                        </div>
                        <span
                          style={{
                            background:   s.percentage >= 75 ? "#f0fdf4" : "#fef2f2",
                            color:        s.percentage >= 75 ? "#16a34a" : "#dc2626",
                            border: `1px solid ${s.percentage >= 75 ? "#bbf7d0" : "#fecaca"}`,
                            borderRadius: "100px",
                            padding:      "2px 10px",
                            fontSize:     "0.75rem",
                            fontWeight:   700,
                          }}
                        >
                          {s.percentage}%
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* ── Grouped by Course + Year ── */}
        {activeTab === "courseYear" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            {Object.keys(byCourseYear).length === 0 ? (
              <div className="empty"><div className="empty-text">No data available.</div></div>
            ) : (
              Object.entries(byCourseYear).map(([course, yearMap]) => (
                <div key={course} className="form-card">
                  <div
                    style={{ fontWeight: 900, color: "#1a3a5c", fontSize: "1rem", marginBottom: "14px" }}
                  >
                    🎓 {resolveCourse(course)}
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                    {Object.entries(yearMap).map(([year, studentList]) => (
                      <div
                        key={year}
                        style={{
                          background: "#f8faff",
                          borderRadius: "10px",
                          border: "1px solid #e2e8f0",
                          padding: "12px 14px",
                        }}
                      >
                        <div
                          style={{
                            fontWeight: 800,
                            color: "#2563eb",
                            fontSize: "0.82rem",
                            marginBottom: "8px",
                            letterSpacing: "0.5px",
                          }}
                        >
                          📅 Enrolled: {year} — {studentList.length} student
                          {studentList.length !== 1 ? "s" : ""}
                        </div>

                        <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
                          {studentList.map((s, i) => (
                            <div
                              key={i}
                              style={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                                padding: "6px 10px",
                                background: "white",
                                borderRadius: "7px",
                                border: "1px solid #f1f5f9",
                              }}
                            >
                              <span style={{ fontWeight: 700, color: "#0f172a", fontSize: "0.85rem" }}>
                                {s.name}
                              </span>
                              <span
                                style={{
                                  background:   s.percentage >= 75 ? "#f0fdf4" : "#fef2f2",
                                  color:        s.percentage >= 75 ? "#16a34a" : "#dc2626",
                                  border: `1px solid ${s.percentage >= 75 ? "#bbf7d0" : "#fecaca"}`,
                                  borderRadius: "100px",
                                  padding:      "2px 10px",
                                  fontSize:     "0.75rem",
                                  fontWeight:   700,
                                }}
                              >
                                {s.percentage}%
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* ── Charts ── */}
        {activeTab === "charts" && <StudentCharts />}

      </div>
    );
  }

  // ── Reusable stat card ──────────────────────────────────────────
  function StatCard({ label, value, color }) {
    return (
      <div className="form-card" style={{ textAlign: "center", padding: "20px" }}>
        <div
          style={{
            fontSize: "1.8rem",
            fontWeight: 900,
            color,
            fontFamily: "'Merriweather', serif",
          }}
        >
          {value}
        </div>
        <div
          style={{
            fontSize: "0.7rem",
            fontWeight: 800,
            color: "#64748b",
            textTransform: "uppercase",
            letterSpacing: "1px",
            marginTop: "4px",
          }}
        >
          {label}
        </div>
      </div>
    );
  }

  export default StudentAnalytics;
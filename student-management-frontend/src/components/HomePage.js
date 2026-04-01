// ─────────────────────────────────────────────────────────────
// HomePage.js  (Dashboard)
// Purpose : Live dashboard — first screen after login for both
//           ADMIN and VIEWER.
//           Fetches KPIs, top performers, and course distribution
//           directly from the backend on mount.
//           ADMIN sees action buttons and full data.
//           VIEWER sees the same layout with write actions hidden.
// ─────────────────────────────────────────────────────────────

import { useState, useEffect } from "react";
import StudentService from "../services/StudentService";
import CourseService from "../services/CourseService";
import { percentageBadge, courseBadge } from "../utils/badgeStyles";

function HomePage({ onNavigate, role }) {
  const [summary, setSummary] = useState(null);
  const [topStudents, setTopStudents] = useState([]);
  const [chartCourse, setChartCourse] = useState([]);
  const [courseMap, setCourseMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [greeting, setGreeting] = useState("");
  const username = sessionStorage.getItem("edutrack_username") || "there";

  // ── Greeting based on time ────────────────────────────────
  useEffect(() => {
    const h = new Date().getHours();
    if (h < 12) setGreeting("Good morning");
    else if (h < 17) setGreeting("Good afternoon");
    else setGreeting("Good evening");
  }, []);

  // ── Fetch all dashboard data in parallel ──────────────────
  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [sum, top, chart, courses] = await Promise.all([
          StudentService.getStudentSummary(),
          StudentService.getTopPerformers(5),
          StudentService.getChartByCourse(),
          CourseService.getAllCourses(),
        ]);
        setSummary(sum);
        setTopStudents(Array.isArray(top) ? top : []);
        setChartCourse(Array.isArray(chart) ? chart : []);

        // Build courseId → courseName map
        const map = {};
        (courses || []).forEach((c) => {
          map[c.id] = c.courseName;
        });
        setCourseMap(map);
      } catch (e) {
        setError("Failed to load dashboard data.");
      }
      setLoading(false);
    };
    load();
  }, []);

  // ── KPI cards config ──────────────────────────────────────
  const kpis = summary
    ? [
        {
          label: "Total Students",
          value: summary.totalStudents,
          accent: "#2563eb",
          bg: "rgba(37,99,235,0.08)",
          icon: "👥",
          action: "VIEW",
        },
        {
          label: "Average Score",
          value: summary.averagePercentage + "%",
          accent: "#16a34a",
          bg: "rgba(22,163,74,0.08)",
          icon: "📊",
          action: "REPORTS",
        },
        {
          label: "Active Courses",
          value: summary.totalCourses,
          accent: "#0d9488",
          bg: "rgba(13,148,136,0.08)",
          icon: "🎓",
          action: role === "ADMIN" ? "COURSES" : "VIEW",
        },
        {
          label: "Top Score",
          value: summary.highestPercentage + "%",
          accent: "#7c3aed",
          bg: "rgba(124,58,237,0.08)",
          icon: "🏆",
          action: "REPORTS",
        },
      ]
    : [];

  // ── Resolve course name from courseId ─────────────────────
  const resolveCourse = (id) => courseMap[id] || id || "—";

  // ── Max count for course bar widths ───────────────────────
  const maxCount =
    chartCourse.length > 0 ? Math.max(...chartCourse.map((c) => c.count)) : 1;

  if (loading)
    return (
      <div className="db-loading">
        <div className="db-spinner" />
        <div className="db-loading-text">Loading dashboard...</div>
      </div>
    );

  if (error)
    return (
      <div className="db-error">
        <div className="db-error-icon">⚠️</div>
        <div className="db-error-text">{error}</div>
      </div>
    );

  return (
    <div className="db-page">
      {/* ── Header ─────────────────────────────────────────── */}
      <div className="db-header">
        <div className="db-header-left">
          <div className="db-greeting">
            {greeting}, {username}
          </div>
          <div className="db-subtitle">
            Here is what is happening in EduTrack today.
          </div>
        </div>
        {role === "ADMIN" && (
          <div className="db-header-actions">
            <button
              className="db-btn-secondary"
              onClick={() => onNavigate("REPORTS")}
            >
              View Reports
            </button>
            <button
              className="db-btn-primary"
              onClick={() => onNavigate("ADD")}
            >
              + Add Student
            </button>
          </div>
        )}
      </div>

      {/* ── KPI Cards ──────────────────────────────────────── */}
      <div className="db-kpis">
        {kpis.map((k) => (
          <div
            key={k.label}
            className="db-kpi"
            onClick={() => onNavigate(k.action)}
            style={{ cursor: "pointer" }}
          >
            <div className="db-kpi-icon" style={{ background: k.bg }}>
              <span style={{ fontSize: 18 }}>{k.icon}</span>
            </div>
            <div className="db-kpi-val" style={{ color: k.accent }}>
              {k.value}
            </div>
            <div className="db-kpi-label">{k.label}</div>
          </div>
        ))}
      </div>

      {/* ── Main grid ──────────────────────────────────────── */}
      <div className="db-grid">
        {/* ── Top Performers ─────────────────────────────── */}
        <div className="db-card">
          <div className="db-card-head">
            <div className="db-card-title">Top Performers</div>
            <button className="db-link" onClick={() => onNavigate("REPORTS")}>
              Full report →
            </button>
          </div>
          <div className="db-card-body">
            {topStudents.length === 0 ? (
              <div className="db-empty">No student data yet.</div>
            ) : (
              topStudents.map((s, i) => (
                <div key={s.id || i} className="db-student-row">
                  <div className="db-rank">
                    {i === 0
                      ? "🥇"
                      : i === 1
                        ? "🥈"
                        : i === 2
                          ? "🥉"
                          : `#${i + 1}`}
                  </div>
                  <div className="db-student-av">
                    {(s.name || "?").charAt(0).toUpperCase()}
                  </div>
                  <div className="db-student-info">
                    <div className="db-student-name">{s.name || "—"}</div>
                    <div className="db-student-meta">
                      {resolveCourse(s.courseId)} · {s.enrollmentYear}
                    </div>
                  </div>
                  <span style={percentageBadge(s.percentage)}>
                    {s.percentage}%
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* ── Course Distribution ─────────────────────────── */}
        <div className="db-card">
          <div className="db-card-head">
            <div className="db-card-title">Students by Course</div>
            {role === "ADMIN" && (
              <button className="db-link" onClick={() => onNavigate("COURSES")}>
                Manage →
              </button>
            )}
          </div>
          <div className="db-card-body">
            {chartCourse.length === 0 ? (
              <div className="db-empty">No course data yet.</div>
            ) : (
              chartCourse.slice(0, 6).map((c, i) => {
                const pct = Math.round((c.count / maxCount) * 100);
                const colors = [
                  "#2563eb",
                  "#16a34a",
                  "#0d9488",
                  "#7c3aed",
                  "#db2777",
                  "#ea580c",
                ];
                const color = colors[i % colors.length];
                return (
                  <div key={c.courseId || i} className="db-course-row">
                    <div className="db-course-name">
                      {resolveCourse(c.courseId)}
                    </div>
                    <div className="db-course-bar-wrap">
                      <div
                        className="db-course-bar"
                        style={{ width: pct + "%", background: color }}
                      />
                    </div>
                    <div className="db-course-count">{c.count}</div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* ── Quick Actions — ADMIN only ──────────────────── */}
        {role === "ADMIN" && (
          <div className="db-card db-card-actions-grid">
            <div className="db-card-head">
              <div className="db-card-title">Quick Actions</div>
            </div>
            <div className="db-card-body">
              <div className="db-actions-grid">
                {[
                  {
                    label: "Add Student",
                    icon: "➕",
                    page: "ADD",
                    color: "#2563eb",
                    bg: "#eff6ff",
                  },
                  {
                    label: "All Students",
                    icon: "📋",
                    page: "VIEW",
                    color: "#16a34a",
                    bg: "#f0fdf4",
                  },
                  {
                    label: "Reports",
                    icon: "📊",
                    page: "REPORTS",
                    color: "#7c3aed",
                    bg: "#f5f3ff",
                  },
                  {
                    label: "Courses",
                    icon: "🎓",
                    page: "COURSES",
                    color: "#0d9488",
                    bg: "#f0fdfa",
                  },
                  {
                    label: "Email Templates",
                    icon: "✉️",
                    page: "EMAIL_TEMPLATES",
                    color: "#db2777",
                    bg: "#fdf2f8",
                  },
                  {
                    label: "Field Config",
                    icon: "⚙️",
                    page: "FIELD_CONFIG",
                    color: "#ea580c",
                    bg: "#fff7ed",
                  },
                ].map((a) => (
                  <div
                    key={a.page}
                    className="db-action-tile"
                    onClick={() => onNavigate(a.page)}
                    style={{ "--tile-color": a.color, "--tile-bg": a.bg }}
                  >
                    <div
                      className="db-action-icon"
                      style={{ background: a.bg }}
                    >
                      <span style={{ fontSize: 18 }}>{a.icon}</span>
                    </div>
                    <div className="db-action-label">{a.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── Score Overview ──────────────────────────────── */}
        <div className="db-card">
          <div className="db-card-head">
            <div className="db-card-title">Score Overview</div>
          </div>
          <div className="db-card-body">
            {summary && (
              <div className="db-score-overview">
                <div className="db-score-item">
                  <div className="db-score-label">Highest</div>
                  <div className="db-score-val" style={{ color: "#16a34a" }}>
                    {summary.highestPercentage}%
                  </div>
                  <div className="db-score-bar-wrap">
                    <div
                      className="db-score-bar"
                      style={{
                        width: summary.highestPercentage + "%",
                        background: "#16a34a",
                      }}
                    />
                  </div>
                </div>
                <div className="db-score-item">
                  <div className="db-score-label">Average</div>
                  <div className="db-score-val" style={{ color: "#2563eb" }}>
                    {summary.averagePercentage}%
                  </div>
                  <div className="db-score-bar-wrap">
                    <div
                      className="db-score-bar"
                      style={{
                        width: summary.averagePercentage + "%",
                        background: "#2563eb",
                      }}
                    />
                  </div>
                </div>
                <div className="db-score-item">
                  <div className="db-score-label">Lowest</div>
                  <div className="db-score-val" style={{ color: "#dc2626" }}>
                    {summary.lowestPercentage}%
                  </div>
                  <div className="db-score-bar-wrap">
                    <div
                      className="db-score-bar"
                      style={{
                        width: summary.lowestPercentage + "%",
                        background: "#dc2626",
                      }}
                    />
                  </div>
                </div>

                {/* Threshold bands */}
                <div className="db-bands">
                  <div className="db-band db-band-excellent">
                    <div
                      className="db-band-dot"
                      style={{ background: "#16a34a" }}
                    />
                    <div className="db-band-label">Excellent (85%+)</div>
                    <div className="db-band-count" style={{ color: "#16a34a" }}>
                      {topStudents.filter((s) => s.percentage >= 85).length}{" "}
                      students
                    </div>
                  </div>
                  <div className="db-band">
                    <div
                      className="db-band-dot"
                      style={{ background: "#f59e0b" }}
                    />
                    <div className="db-band-label">Average (60–84%)</div>
                    <div className="db-band-count" style={{ color: "#f59e0b" }}>
                      {
                        topStudents.filter(
                          (s) => s.percentage >= 60 && s.percentage < 85,
                        ).length
                      }{" "}
                      students
                    </div>
                  </div>
                  <div className="db-band">
                    <div
                      className="db-band-dot"
                      style={{ background: "#dc2626" }}
                    />
                    <div className="db-band-label">
                      Needs attention (&lt;60%)
                    </div>
                    <div className="db-band-count" style={{ color: "#dc2626" }}>
                      {topStudents.filter((s) => s.percentage < 60).length}{" "}
                      students
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      {/* end db-grid */}
    </div>
  );
}

export default HomePage;

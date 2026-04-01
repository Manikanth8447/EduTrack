// ─────────────────────────────────────────────────────────────
// ReportsPage.js
// Purpose : Reports dashboard — three aggregation sections.
//           Each tab has an Actions dropdown (Option C) with:
//             ⬇️ Export Excel  — always visible
//             📧 Email Report  — ADMIN only
//
// Change  : Replaced separate Export + Email buttons with a
//           single "Actions ▾" dropdown per tab.
//           Cleaner layout — no button overflow or misalignment.
// ─────────────────────────────────────────────────────────────

import { useState, useEffect, useRef } from "react";
import StudentService              from "../services/StudentService";
import { percentageBadge, courseBadge } from "../utils/badgeStyles";
import { exportToExcel }           from "../utils/excelExport";

function ReportsPage({ role }) {
  const [topStudents,    setTopStudents]    = useState([]);
  const [weakStudents,   setWeakStudents]   = useState([]);
  const [courseRankings, setCourseRankings] = useState([]);
  const [loading,        setLoading]        = useState(true);
  const [error,          setError]          = useState(null);
  const [activeTab,      setActiveTab]      = useState("top");
  const [emailLoading,   setEmailLoading]   = useState(null);

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true);
      try {
        const [top, weak, rankings] = await Promise.all([
          StudentService.getTopPerformers(5),
          StudentService.getWeakPerformers(5),
          StudentService.getCourseRankings(),
        ]);
        setTopStudents(Array.isArray(top)       ? top      : []);
        setWeakStudents(Array.isArray(weak)      ? weak     : []);
        setCourseRankings(Array.isArray(rankings) ? rankings : []);
      } catch {
        setError("Failed to load report data. Check backend connection.");
      }
      setLoading(false);
    };
    fetchAll();
  }, []);

  // ── Email report helper ───────────────────────────────────
  // Builds Excel as base64 in browser → sends to backend →
  // backend attaches it to an email and sends to admin's address.
  const handleEmailReport = async (rows, reportTitle, filename) => {
    setEmailLoading(reportTitle);
    try {
      const XLSX = await import("https://cdn.sheetjs.com/xlsx-0.20.1/package/xlsx.mjs");
      const ws   = XLSX.utils.json_to_sheet(rows);
      const wb   = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Report");
      const base64 = XLSX.write(wb, { bookType: "xlsx", type: "base64" });

      const headers   = Object.keys(rows[0]);
      const htmlTable =
        "<table style=\"width:100%;border-collapse:collapse;font-size:13px;\">"
        + "<thead><tr style=\"background:#1a3a5c;color:white;\">"
        + headers.map((h) => "<th style=\"padding:8px 12px;text-align:left;\">" + h + "</th>").join("")
        + "</tr></thead><tbody>"
        + rows.map((row, i) =>
            "<tr style=\"background:" + (i % 2 === 0 ? "#f8faff" : "white") + ";\">"
            + headers.map((h) => "<td style=\"padding:8px 12px;border-bottom:1px solid #e2e8f0;\">" + (row[h] != null ? row[h] : "—") + "</td>").join("")
            + "</tr>"
          ).join("")
        + "</tbody></table>";

      await StudentService.emailReport(reportTitle, htmlTable, base64, filename);
      window.fireToast("Report emailed successfully!", "success");
    } catch (err) {
      window.fireToast(err.message || "Failed to email report.", "error");
    }
    setEmailLoading(null);
  };

  // ── Export data per tab ───────────────────────────────────
  const topRows = () => topStudents.map((s) => ({
    "Rank": s.rank, "Name": s.name || "—", "Email": s.email || "—",
    "Course": s.courseName || "—", "Year": s.enrollmentYear, "%": s.percentage,
  }));

  const weakRows = () => weakStudents.map((s) => ({
    "Rank": s.rank, "Name": s.name || "—", "Email": s.email || "—",
    "Course": s.courseName || "—", "Year": s.enrollmentYear, "%": s.percentage,
  }));

  const rankRows = () => courseRankings.map((c) => ({
    "Rank": c.rank, "Course": c.courseName || c.courseId || "—",
    "Students": c.studentCount, "Avg %": c.avgPercentage,
    "Highest %": c.highestPercentage, "Lowest %": c.lowestPercentage,
  }));

  if (loading) return <div className="empty"><div className="empty-icon">⏳</div><div className="empty-text">Loading report...</div></div>;
  if (error)   return <div className="empty"><div className="empty-icon">⚠️</div><div className="empty-text">{error}</div></div>;

  return (
    <div>
      {/* ── Section Tabs ── */}
      <div style={{ display: "flex", gap: "8px", marginBottom: "24px", flexWrap: "wrap" }}>
        {[
          { key: "top",      label: "🏆 Top Performers"  },
          { key: "weak",     label: "📌 Needs Attention" },
          { key: "rankings", label: "🎓 Course Rankings" },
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

      {/* ── TOP PERFORMERS ── */}
      {activeTab === "top" && (
        <div>
          <div className="report-header-row" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "20px", flexWrap: "wrap", gap: "10px" }}>
            <SectionHeader
              icon="🏆" title="Top Performers"
              subtitle="Top 5 students ranked by highest percentage — MongoDB $sort DESC + $limit"
            />
            {topStudents.length > 0 && (
              <ActionsDropdown
                onExport={() => exportToExcel(topRows(), "EduTrack_TopPerformers")}
                onEmail={role === "ADMIN" ? () => handleEmailReport(topRows(), "Top Performers", "EduTrack_TopPerformers") : null}
                emailLoading={emailLoading === "Top Performers"}
              />
            )}
          </div>
          {topStudents.length === 0 ? <EmptyState /> : (
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {topStudents.map((s) => <StudentReportCard key={s.id} student={s} mode="top" />)}
            </div>
          )}
        </div>
      )}

      {/* ── NEEDS ATTENTION ── */}
      {activeTab === "weak" && (
        <div>
          <div className="report-header-row" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "20px", flexWrap: "wrap", gap: "10px" }}>
            <SectionHeader
              icon="📌" title="Needs Attention"
              subtitle="Bottom 5 students ranked by lowest percentage — MongoDB $sort ASC + $limit"
            />
            {weakStudents.length > 0 && (
              <ActionsDropdown
                onExport={() => exportToExcel(weakRows(), "EduTrack_NeedsAttention")}
                onEmail={role === "ADMIN" ? () => handleEmailReport(weakRows(), "Needs Attention", "EduTrack_NeedsAttention") : null}
                emailLoading={emailLoading === "Needs Attention"}
              />
            )}
          </div>
          {weakStudents.length === 0 ? <EmptyState /> : (
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {weakStudents.map((s) => <StudentReportCard key={s.id} student={s} mode="weak" />)}
            </div>
          )}
        </div>
      )}

      {/* ── COURSE RANKINGS ── */}
      {activeTab === "rankings" && (
        <div>
          <div className="report-header-row" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "20px", flexWrap: "wrap", gap: "10px" }}>
            <SectionHeader
              icon="🎓" title="Course Rankings"
              subtitle="Courses ranked by average percentage — MongoDB $group + $avg + $max + $min + $sort"
            />
            {courseRankings.length > 0 && (
              <ActionsDropdown
                onExport={() => exportToExcel(rankRows(), "EduTrack_CourseRankings")}
                onEmail={role === "ADMIN" ? () => handleEmailReport(rankRows(), "Course Rankings", "EduTrack_CourseRankings") : null}
                emailLoading={emailLoading === "Course Rankings"}
              />
            )}
          </div>
          {courseRankings.length === 0 ? <EmptyState /> : (
            <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              {courseRankings.map((c) => <CourseRankCard key={c.courseId} course={c} />)}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ── ActionsDropdown ───────────────────────────────────────────
// Single button that opens a dropdown with Export + Email options.
// onEmail=null means VIEWER — Email option not rendered.
function ActionsDropdown({ onExport, onEmail, emailLoading }) {
  const [open, setOpen] = useState(false);
  const ref             = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div ref={ref} style={{ position: "relative" }} className="actions-dropdown-wrap">
      <button
        className="btn btn-sm btn-ghost"
        style={{ display: "flex", alignItems: "center", gap: "6px" }}
        onClick={() => setOpen((o) => !o)}
      >
        ⚙️ Actions
        <span style={{ fontSize: "0.7rem", opacity: 0.7 }}>{open ? "▲" : "▼"}</span>
      </button>

      {open && (
        <div
          className="actions-dropdown-menu"
          style={{
            position:     "absolute",
            top:          "calc(100% + 6px)",
            right:        0,
            zIndex:       500,
            background:   "white",
            border:       "1.5px solid var(--border)",
            borderRadius: "12px",
            boxShadow:    "0 8px 24px rgba(0,0,0,0.12)",
            minWidth:     "180px",
            overflow:     "hidden",
          }}
        >
          <button
            style={{
              display: "flex", alignItems: "center", gap: "10px",
              width: "100%", padding: "11px 16px",
              background: "none", border: "none", cursor: "pointer",
              fontSize: "0.85rem", fontWeight: 700, color: "#16a34a",
              fontFamily: "inherit", textAlign: "left", transition: "background 0.15s",
            }}
            onMouseEnter={(e) => e.currentTarget.style.background = "#f0fdf4"}
            onMouseLeave={(e) => e.currentTarget.style.background = "none"}
            onClick={() => { onExport(); setOpen(false); }}
          >
            <span style={{ fontSize: "1rem" }}>⬇️</span>
            Export Excel
          </button>

          {onEmail && (
            <>
              <div style={{ height: "1px", background: "var(--border)", margin: "0 12px" }} />
              <button
                style={{
                  display: "flex", alignItems: "center", gap: "10px",
                  width: "100%", padding: "11px 16px",
                  background: "none", border: "none",
                  cursor: emailLoading ? "not-allowed" : "pointer",
                  fontSize: "0.85rem", fontWeight: 700, color: "#7c3aed",
                  fontFamily: "inherit", textAlign: "left",
                  opacity: emailLoading ? 0.6 : 1, transition: "background 0.15s",
                }}
                onMouseEnter={(e) => { if (!emailLoading) e.currentTarget.style.background = "#f5f3ff"; }}
                onMouseLeave={(e) => e.currentTarget.style.background = "none"}
                disabled={emailLoading}
                onClick={() => { onEmail(); setOpen(false); }}
              >
                <span style={{ fontSize: "1rem" }}>📧</span>
                {emailLoading ? "Sending..." : "Email Report"}
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}

// ── StudentReportCard ─────────────────────────────────────────
function StudentReportCard({ student, mode }) {
  const isTop = mode === "top";

  const rankStyle = {
    width: 40, height: 40, borderRadius: "50%", flexShrink: 0,
    display: "flex", alignItems: "center", justifyContent: "center",
    fontWeight: 900, fontSize: "1rem",
    background: isTop
      ? (student.rank === 1 ? "#fef9c3" : student.rank === 2 ? "#f1f5f9" : "#fef3c7")
      : "#fee2e2",
    color: isTop
      ? (student.rank === 1 ? "#a16207" : student.rank === 2 ? "#475569" : "#92400e")
      : "#dc2626",
    border: isTop
      ? (student.rank === 1 ? "2px solid #fde047" : "2px solid #cbd5e1")
      : "2px solid #fca5a5",
  };

  const rankLabel = isTop
    ? (student.rank === 1 ? "🥇" : student.rank === 2 ? "🥈" : student.rank === 3 ? "🥉" : `#${student.rank}`)
    : `#${student.rank}`;

  return (
    <div className="form-card" style={{
      display: "flex", alignItems: "center", gap: "16px",
      padding: "16px 20px",
      borderLeft: `4px solid ${isTop ? "#2563eb" : "#f59e0b"}`,
    }}>
      <div style={rankStyle}>{rankLabel}</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontWeight: 800, color: "#0f172a", fontSize: "0.95rem" }}>{student.name}</div>
        <div style={{ color: "#64748b", fontSize: "0.78rem", marginTop: "2px" }}>{student.email}</div>
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginTop: "6px" }}>
          <span style={courseBadge()}>{student.courseName || "—"}</span>
          <span style={{
            background: "#f8faff", color: "#475569",
            border: "1px solid #e2e8f0", borderRadius: "100px",
            padding: "3px 10px", fontSize: "0.72rem", fontWeight: 700,
          }}>
            {student.enrollmentYear}
          </span>
        </div>
      </div>
      <span style={{ ...percentageBadge(student.percentage), fontSize: "0.88rem", padding: "5px 14px" }}>
        {student.percentage}%
      </span>
    </div>
  );
}

// ── CourseRankCard ────────────────────────────────────────────
function CourseRankCard({ course }) {
  const rankColors = ["#a16207", "#475569", "#92400e"];
  const rankIcons  = ["🥇", "🥈", "🥉"];
  const isTopThree = course.rank <= 3;

  return (
    <div className="form-card" style={{
      padding: "20px 24px",
      borderLeft: `4px solid ${isTopThree ? "#2563eb" : "#e2e8f0"}`,
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div style={{
            width: 36, height: 36, borderRadius: "50%",
            background: isTopThree ? "#eff6ff" : "#f8faff",
            border: `2px solid ${isTopThree ? "#93c5fd" : "#e2e8f0"}`,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontWeight: 900, fontSize: "0.85rem",
            color: isTopThree ? rankColors[course.rank - 1] : "#94a3b8",
          }}>
            {isTopThree ? rankIcons[course.rank - 1] : `#${course.rank}`}
          </div>
          <div>
            <div style={{ fontWeight: 900, color: "#1a3a5c", fontSize: "1rem" }}>
              {course.courseName || course.courseId}
            </div>
            <div style={{ color: "#94a3b8", fontSize: "0.72rem", fontWeight: 700 }}>
              {course.studentCount} student{course.studentCount !== 1 ? "s" : ""}
            </div>
          </div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: "1.6rem", fontWeight: 900, color: "#2563eb", lineHeight: 1 }}>
            {course.avgPercentage}%
          </div>
          <div style={{ fontSize: "0.65rem", fontWeight: 700, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.5px" }}>
            avg
          </div>
        </div>
      </div>
      <div style={{ display: "flex", gap: "12px" }}>
        <StatPill label="Highest"  value={`${course.highestPercentage}%`} color="#16a34a" bg="#f0fdf4" border="#bbf7d0" />
        <StatPill label="Lowest"   value={`${course.lowestPercentage}%`}  color="#dc2626" bg="#fef2f2" border="#fecaca" />
        <StatPill label="Students" value={course.studentCount}            color="#2563eb" bg="#eff6ff" border="#bfdbfe" />
      </div>
    </div>
  );
}

// ── Sub-components ────────────────────────────────────────────

function SectionHeader({ icon, title, subtitle }) {
  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "4px" }}>
        <span style={{ fontSize: "1.3rem" }}>{icon}</span>
        <span style={{ fontFamily: "'Merriweather', serif", fontWeight: 900, color: "#1a3a5c", fontSize: "1.1rem" }}>
          {title}
        </span>
      </div>
      <div style={{ fontSize: "0.75rem", color: "#94a3b8", fontWeight: 600, paddingLeft: "34px" }}>
        {subtitle}
      </div>
    </div>
  );
}

function StatPill({ label, value, color, bg, border }) {
  return (
    <div style={{ background: bg, border: `1px solid ${border}`, borderRadius: "10px", padding: "6px 14px", textAlign: "center" }}>
      <div style={{ fontSize: "0.82rem", fontWeight: 800, color }}>{value}</div>
      <div style={{ fontSize: "0.62rem", fontWeight: 700, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.5px" }}>
        {label}
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="empty">
      <div className="empty-icon">📭</div>
      <div className="empty-text">No data available.</div>
    </div>
  );
}

export default ReportsPage;
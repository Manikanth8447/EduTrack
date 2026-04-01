import { useState, useEffect, useRef } from "react";
import { Chart, registerables } from "chart.js";
import StudentService from "../../services/StudentService";
import CourseService  from "../../services/CourseService";

Chart.register(...registerables);

const COLORS = [
  { bg: "rgba(37,99,235,0.85)",  border: "#1d4ed8" },
  { bg: "rgba(16,185,129,0.85)", border: "#059669" },
  { bg: "rgba(139,92,246,0.85)", border: "#7c3aed" },
  { bg: "rgba(245,158,11,0.85)", border: "#d97706" },
  { bg: "rgba(239,68,68,0.85)",  border: "#dc2626" },
  { bg: "rgba(14,165,233,0.85)", border: "#0284c7" },
];
const AVG_COLORS = [
  { bg: "rgba(124,58,237,0.85)", border: "#6d28d9" },
  { bg: "rgba(16,185,129,0.85)", border: "#059669" },
  { bg: "rgba(245,158,11,0.85)", border: "#d97706" },
  { bg: "rgba(239,68,68,0.85)",  border: "#dc2626" },
  { bg: "rgba(14,165,233,0.85)", border: "#0284c7" },
  { bg: "rgba(37,99,235,0.85)",  border: "#1d4ed8" },
];
const YEAR_COLORS = [
  { bg: "rgba(20,184,166,0.85)",  border: "#0d9488" },
  { bg: "rgba(99,102,241,0.85)",  border: "#4f46e5" },
  { bg: "rgba(251,146,60,0.85)",  border: "#ea580c" },
  { bg: "rgba(34,197,94,0.85)",   border: "#16a34a" },
  { bg: "rgba(236,72,153,0.85)",  border: "#db2777" },
];

// ── BarChart ───────────────────────────────────────────────────
// Key insight: responsive:true makes Chart.js watch for resize events
// and re-render WITHOUT animation. On mobile this fires immediately
// after init because the layout settles after the chart is created.
// Fix: use responsive:false and set canvas pixel dimensions manually
// from the container. This gives Chart.js stable dimensions from the
// start so it never triggers a resize re-render, and animation plays.
function BarChart({ labels, values, colors, yLabel, formatTooltip }) {
  const wrapRef   = useRef(null); // ref on the container div
  const canvasRef = useRef(null);
  const chartRef  = useRef(null);

  useEffect(() => {
    if (!canvasRef.current || !wrapRef.current) return;

    // Destroy previous instance
    if (chartRef.current) {
      chartRef.current.destroy();
      chartRef.current = null;
    }

      const initChart = () => {
    if (!canvasRef.current || !wrapRef.current) return;

    // Destroy any chart already attached to this canvas
    // Chart.js tracks all instances — getChart returns existing instance
    const existing = Chart.getChart(canvasRef.current);
    if (existing) {
      existing.destroy();
    }

    // Also destroy via ref just in case
    if (chartRef.current) {
      chartRef.current.destroy();
      chartRef.current = null;
    }

    const w = wrapRef.current.offsetWidth;
    const h = wrapRef.current.offsetHeight;

    if (w === 0 || h === 0) {
      requestAnimationFrame(initChart);
      return;
    }

    canvasRef.current.width  = w;
    canvasRef.current.height = h;
    canvasRef.current.style.width  = w + "px";
    canvasRef.current.style.height = h + "px";

      chartRef.current = new Chart(canvasRef.current, {
        type: "bar",
        data: {
          labels,
          datasets: [{
            data:            values,
            backgroundColor: colors.map((c) => c.bg),
            borderColor:     colors.map((c) => c.border),
            borderWidth:     2,
            borderRadius:    6,
            borderSkipped:   false,
          }],
        },
        options: {
          // CRITICAL: responsive:false prevents Chart.js from
          // watching for resize events which kills animation on mobile
          responsive:          false,
          maintainAspectRatio: false,
          animation: {
            duration: 1000,
            easing:   "easeInOutQuart",
          },
          plugins: {
            legend: { display: false },
            tooltip: {
              backgroundColor: "#0f172a",
              titleColor:      "#f8fafc",
              bodyColor:       "#cbd5e1",
              padding:         10,
              cornerRadius:    8,
              callbacks: formatTooltip
                ? { label: (ctx) => formatTooltip(ctx.parsed.y) }
                : undefined,
            },
          },
          scales: {
            x: {
              grid:  { color: "rgba(226,232,240,0.6)" },
              ticks: { color: "#64748b", font: { size: 12, weight: "600" } },
            },
            y: {
              grid:        { color: "rgba(226,232,240,0.6)" },
              ticks:       { color: "#64748b", font: { size: 12 } },
              beginAtZero: true,
              title: yLabel
                ? { display: true, text: yLabel, color: "#94a3b8", font: { size: 11 } }
                : undefined,
            },
          },
        },
      });
    };

    // Wait two frames — first frame schedules layout,
    // second frame fires after browser has measured the container
    requestAnimationFrame(() => {
      requestAnimationFrame(initChart);
    });

    return () => {
      if (chartRef.current) {
        chartRef.current.destroy();
        chartRef.current = null;
      }
    };
  }, [labels, values]); // eslint-disable-line

  return (
    <div ref={wrapRef} style={{ width: "100%", height: "100%" }}>
      <canvas ref={canvasRef} />
    </div>
  );
}

// ── ChartCard ──────────────────────────────────────────────────
function ChartCard({ title, subtitle, icon, children, loading, empty }) {
  return (
    <div className="form-card" style={{
      padding: "24px", display: "flex", flexDirection: "column", gap: "16px",
    }}>
      <div>
        <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "4px" }}>
          <span style={{ fontSize: "1.4rem" }}>{icon}</span>
          <span style={{ fontWeight: 900, color: "#1a3a5c", fontSize: "1rem", letterSpacing: "-0.3px" }}>
            {title}
          </span>
        </div>
        {subtitle && (
          <div style={{ fontSize: "0.75rem", color: "#94a3b8", fontWeight: 600, paddingLeft: "34px" }}>
            {subtitle}
          </div>
        )}
      </div>

      {loading ? (
        <div className="empty" style={{ minHeight: "180px" }}>
          <div className="empty-icon" style={{ fontSize: "1.8rem" }}>⏳</div>
          <div className="empty-text">Loading chart...</div>
        </div>
      ) : empty ? (
        <div className="empty" style={{ minHeight: "180px" }}>
          <div className="empty-text">No data available.</div>
        </div>
      ) : (
        <div style={{
          height:   "240px",
          width:    "100%",
          position: "relative",
        }}>
          {children}
        </div>
      )}
    </div>
  );
}

// ── Main component — unchanged ─────────────────────────────────
function StudentCharts() {
  const [byCourse,  setByCourse]  = useState([]);
  const [byYear,    setByYear]    = useState([]);
  const [avgPct,    setAvgPct]    = useState([]);
  const [courseMap, setCourseMap] = useState({});
  const [loading,   setLoading]   = useState(true);
  const [error,     setError]     = useState(null);

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true);
      try {
        const [aggCourse, aggYear, aggAvg, courseList] = await Promise.all([
          StudentService.getChartByCourse(),
          StudentService.getChartByYear(),
          StudentService.getChartAvgPercentage(),
          CourseService.getAllCourses(),
        ]);
        const map = {};
        (courseList || []).forEach((c) => { map[c.id] = c.courseName; });
        setCourseMap(map);
        setByCourse(Array.isArray(aggCourse) ? aggCourse : []);
        setByYear(Array.isArray(aggYear)     ? aggYear   : []);
        setAvgPct(Array.isArray(aggAvg)      ? aggAvg    : []);
      } catch {
        setError("Failed to load chart data. Check backend connection.");
      }
      setLoading(false);
    };
    fetchAll();
  }, []);

  if (error) {
    return (
      <div className="empty">
        <div className="empty-icon">⚠️</div>
        <div className="empty-text">{error}</div>
      </div>
    );
  }

  const courseLabels = byCourse.map((d) => courseMap[d.courseId] || d.courseId || "Unknown");
  const courseValues = byCourse.map((d) => d.count);
  const courseColors = byCourse.map((_, i) => COLORS[i % COLORS.length]);

  const yearLabels = byYear.map((d) => String(d.year || d.enrollmentYear));
  const yearValues = byYear.map((d) => d.count);
  const yearColors = byYear.map((_, i) => YEAR_COLORS[i % YEAR_COLORS.length]);

  const avgLabels = avgPct.map((d) => courseMap[d.courseId] || d.courseId || "Unknown");
  const avgValues = avgPct.map((d) => parseFloat((d.avgPercentage || 0).toFixed(1)));
  const avgColors = avgPct.map((_, i) => AVG_COLORS[i % AVG_COLORS.length]);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      <ChartCard icon="🎓" title="Students per Course"
        subtitle="MongoDB $group by courseId → count"
        loading={loading} empty={!loading && courseValues.length === 0}>
        <BarChart labels={courseLabels} values={courseValues} colors={courseColors}
          yLabel="Students" formatTooltip={(v) => ` ${v} student${v !== 1 ? "s" : ""}`} />
      </ChartCard>

      <ChartCard icon="📅" title="Students by Enrollment Year"
        subtitle="MongoDB $group by enrollmentYear → count"
        loading={loading} empty={!loading && yearValues.length === 0}>
        <BarChart labels={yearLabels} values={yearValues} colors={yearColors}
          yLabel="Students" formatTooltip={(v) => ` ${v} student${v !== 1 ? "s" : ""}`} />
      </ChartCard>

      <ChartCard icon="📊" title="Average Percentage per Course"
        subtitle="MongoDB $group by courseId → $avg percentage"
        loading={loading} empty={!loading && avgValues.length === 0}>
        <BarChart labels={avgLabels} values={avgValues} colors={avgColors}
          yLabel="Avg %" formatTooltip={(v) => ` ${v}%`} />
      </ChartCard>
    </div>
  );
}

export default StudentCharts;
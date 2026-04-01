// ─────────────────────────────────────────────────────────────
// badgeStyles.js
// Purpose : Returns inline style objects for badge colors.
//           Used in tables to color course and percentage cells.
//           Dark mode aware — checks document.body for "dark" class.
// ─────────────────────────────────────────────────────────────

// Base shape shared by all badges
const base = {
  display: "inline-block",
  fontSize: "0.72rem",
  fontWeight: 800,
  padding: "3px 10px",
  borderRadius: "100px",
};

// Check if dark mode is active
const isDark = () => document.body.classList.contains("dark");

// Blue badge — used for Course
export const courseBadge = () => isDark()
  ? { ...base, background: "#1e3a5f", color: "#93c5fd", border: "1px solid #1e40af" }
  : { ...base, background: "#dbeafe", color: "#1d4ed8", border: "1px solid #93c5fd" };

// Green badge — percentage >= 75
const highBadge = () => isDark()
  ? { ...base, background: "#14532d", color: "#86efac", border: "1px solid #166534" }
  : { ...base, background: "#dcfce7", color: "#15803d", border: "1px solid #86efac" };

// Amber badge — percentage 50 to 74
const midBadge = () => isDark()
  ? { ...base, background: "#422006", color: "#fde047", border: "1px solid #713f12" }
  : { ...base, background: "#fef9c3", color: "#a16207", border: "1px solid #fde047" };

// Red badge — percentage below 50
const lowBadge = () => isDark()
  ? { ...base, background: "#2d1515", color: "#f87171", border: "1px solid #7f1d1d" }
  : { ...base, background: "#fee2e2", color: "#dc2626", border: "1px solid #fca5a5" };

// Call this function with a percentage value to get the right style
export function percentageBadge(pct) {
  const value = parseFloat(pct);
  if (value >= 75) return highBadge();
  if (value >= 50) return midBadge();
  return lowBadge();
}
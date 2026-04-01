// ─────────────────────────────────────────────────────────────
// excelExport.js
// Purpose  : Shared Excel export utility using SheetJS (xlsx).
//            Used across StudentList, ReportsPage, and Analytics.
//            No backend call needed — builds Excel from in-memory data.
//
// exportToExcel(rows, filename)
//   rows     — array of plain objects, keys become column headers
//   filename — string without extension, date is appended automatically
//
// Usage:
//   exportToExcel([{ Name: "Ajay", Course: "Java", "%": 92 }], "TopPerformers")
//   → downloads "TopPerformers_2026-03-20.xlsx"
// ─────────────────────────────────────────────────────────────

export function exportToExcel(rows, filename) {
  if (!rows || rows.length === 0) {
    window.fireToast("No data to export.", "error");
    return;
  }

  // Dynamically import SheetJS — only loads when user clicks export
  import("https://cdn.sheetjs.com/xlsx-0.20.1/package/xlsx.mjs")
    .then((XLSX) => {
      const worksheet = XLSX.utils.json_to_sheet(rows);

      // Auto-width — measure each column's longest cell value
      const colWidths = Object.keys(rows[0]).map((key) => {
        const maxLen = Math.max(
          key.length,
          ...rows.map((r) => String(r[key] ?? "").length)
        );
        return { wch: Math.min(maxLen + 2, 40) }; // cap at 40 chars
      });
      worksheet["!cols"] = colWidths;

      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Students");

      // Filename — always includes today's date
      const today = new Date().toISOString().split("T")[0]; // 2026-03-20
      XLSX.writeFile(workbook, `${filename}_${today}.xlsx`);
    })
    .catch(() => {
      window.fireToast("Failed to load Excel library. Check connection.", "error");
    });
}

// ── buildStudentRows ──────────────────────────────────────────
// Converts raw student objects into flat rows ready for Excel.
// role controls which columns are included:
//   ADMIN  → all fields except Aadhar
//   VIEWER → name, email, course, year, percentage only
//
// courseMap: { courseId → courseName } — pass {} if not available
export function buildStudentRows(students, role, courseMap = {}) {
  return students.map((s) => {
    const course = courseMap[s.courseId] || s.courseId || "—";

    if (role === "ADMIN") {
      return {
        "Name":            s.name            || "—",
        "Email":           s.email           || "—",
        "Phone":           s.phone           || "—",
        "Course":          course,
        "Enrollment Year": s.enrollmentYear  || "—",
        "Percentage":      s.percentage      || "—",
        "Gender":          s.gender          || "—",
        "Date of Birth":   s.dateOfBirth     || "—",
        "Address":         s.address         || "—",
        "Parent Name":     s.parentName      || "—",
        "Blood Group":     s.bloodGroup      || "—",
        "Nationality":     s.nationality     || "—",
      };
    }

    // VIEWER — limited columns only
    return {
      "Name":            s.name           || "—",
      "Email":           s.email          || "—",
      "Course":          course,
      "Enrollment Year": s.enrollmentYear || "—",
      "Percentage":      s.percentage     || "—",
    };
  });
}
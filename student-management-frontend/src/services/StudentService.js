// ─────────────────────────────────────────────────────────────
// StudentService.js
// Purpose  : Frontend service — all HTTP calls to the student API.
//            Every method corresponds to one backend endpoint.
//            Auth token is attached via authHeaders() on every request.
//            401/403 responses trigger an automatic logout via authFetch().
//
// Fix      : Added 4 missing analytics methods —
//            getStudentSummary, getStudentSummaryList,
//            getStudentsGroupedByCourse, getStudentsGroupedByCourseAndYear
// Fix      : StudentPagination.js calls getPaginatedStudents —
//            renamed here to match: getStudentsPaginated (already correct)
//            Fix is in StudentPagination.js — change call to getStudentsPaginated
// ─────────────────────────────────────────────────────────────

// const BASE_URL = "http://localhost:8080/api/students";
const BASE_URL = "http://192.168.1.138:8080/api/students";

const authHeaders = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${sessionStorage.getItem("edutrack_token") || ""}`,
});

const authFetch = async (url, options = {}) => {
  const response = await fetch(url, { ...options, headers: authHeaders() });
  if (response.status === 401 || response.status === 403) {
    sessionStorage.removeItem("edutrack_token");
    sessionStorage.removeItem("edutrack_role");
    sessionStorage.removeItem("edutrack_username");
    window.location.reload();
  }
  return response;
};

const StudentService = {
  // ── CRUD ────────────────────────────────────────────────────

  getAllStudents: async () => {
    const res = await authFetch(BASE_URL);
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || "Failed to fetch students.");
    return json.data;
  },

  getStudentById: async (id) => {
    const res = await authFetch(`${BASE_URL}/${id}`);
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || "Student not found.");
    return json.data;
  },

  createStudent: async (student) => {
    const res = await authFetch(BASE_URL, {
      method: "POST",
      body: JSON.stringify(student),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || "Failed to create student.");
    return json.data;
  },

  updateStudent: async (id, student) => {
    const res = await authFetch(`${BASE_URL}/${id}`, {
      method: "PUT",
      body: JSON.stringify(student),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || "Failed to update student.");
    return json.data;
  },

  // Soft delete — sets deleted=true, document preserved and restorable
  deleteStudent: async (id) => {
    const res = await authFetch(`${BASE_URL}/${id}`, { method: "DELETE" });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || "Failed to delete student.");
    return json.message;
  },

  // ── Soft Delete & Restore ──────────────────────────────────

  restoreStudent: async (id) => {
    const res = await authFetch(`${BASE_URL}/${id}/restore`, { method: "PUT" });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || "Failed to restore student.");
    return json.message;
  },

  getDeletedStudents: async () => {
    const res = await authFetch(`${BASE_URL}/deleted`);
    const json = await res.json();
    if (!res.ok)
      throw new Error(json.message || "Failed to fetch deleted students.");
    return json.data;
  },

  // Hard delete — permanently removes document from MongoDB. Irreversible.
  permanentDeleteStudent: async (id) => {
    const res = await authFetch(`${BASE_URL}/${id}/permanent`, {
      method: "DELETE",
    });
    const json = await res.json();
    if (!res.ok)
      throw new Error(json.message || "Failed to permanently delete student.");
    return json.message;
  },

  // ── Custom Queries ──────────────────────────────────────────

  getStudentsByCourse: async (courseId) => {
    const res = await authFetch(`${BASE_URL}/course/${courseId}`);
    const json = await res.json();
    if (!res.ok)
      throw new Error(json.message || "Failed to fetch students by course.");
    return json.data;
  },

  getStudentsByYear: async (year) => {
    const res = await authFetch(`${BASE_URL}/year/${year}`);
    const json = await res.json();
    if (!res.ok)
      throw new Error(json.message || "Failed to fetch students by year.");
    return json.data;
  },

  getStudentsAbovePercentage: async (percentage) => {
    const res = await authFetch(`${BASE_URL}/percentage/${percentage}`);
    const json = await res.json();
    if (!res.ok)
      throw new Error(
        json.message || "Failed to fetch students by percentage.",
      );
    return json.data;
  },

  // ── Analytics ──────────────────────────────────────────────

  getStudentSummary: async () => {
    const res = await authFetch(`${BASE_URL}/summary`);
    const json = await res.json();
    if (!res.ok)
      throw new Error(json.message || "Failed to fetch student summary.");
    return json.data;
  },

  getStudentSummaryList: async () => {
    const res = await authFetch(`${BASE_URL}/summary-list`);
    const json = await res.json();
    if (!res.ok)
      throw new Error(json.message || "Failed to fetch student summary list.");
    return json.data;
  },

  getStudentsGroupedByCourse: async () => {
    const res = await authFetch(`${BASE_URL}/grouped/course`);
    const json = await res.json();
    if (!res.ok)
      throw new Error(
        json.message || "Failed to fetch students grouped by course.",
      );
    return json.data;
  },

  getStudentsGroupedByCourseAndYear: async () => {
    const res = await authFetch(`${BASE_URL}/grouped/course-year`);
    const json = await res.json();
    if (!res.ok)
      throw new Error(
        json.message || "Failed to fetch students grouped by course and year.",
      );
    return json.data;
  },

  // ── Pagination ──────────────────────────────────────────────

  getStudentsPaginated: async (page, size, sortBy, order) => {
    const res = await authFetch(
      `${BASE_URL}/page?page=${page}&size=${size}&sortBy=${sortBy}&order=${order}`,
    );
    const json = await res.json();
    if (!res.ok)
      throw new Error(json.message || "Failed to fetch paginated students.");
    return json.data;
  },

  // ── Chart Aggregations ──────────────────────────────────────

  getChartByCourse: async () => {
    const res = await authFetch(`${BASE_URL}/charts/by-course`);
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || "Failed to fetch chart data.");
    return json.data;
  },

  getChartByYear: async () => {
    const res = await authFetch(`${BASE_URL}/charts/by-year`);
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || "Failed to fetch chart data.");
    return json.data;
  },

  getChartAvgPercentage: async () => {
    const res = await authFetch(`${BASE_URL}/charts/avg-percentage`);
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || "Failed to fetch chart data.");
    return json.data;
  },

  // ── Report Aggregations ─────────────────────────────────────

  getTopPerformers: async (limit) => {
    const res = await authFetch(`${BASE_URL}/report/top/${limit}`);
    const json = await res.json();
    if (!res.ok)
      throw new Error(json.message || "Failed to fetch top performers.");
    return json.data;
  },

  getWeakPerformers: async (limit) => {
    const res = await authFetch(`${BASE_URL}/report/weak/${limit}`);
    const json = await res.json();
    if (!res.ok)
      throw new Error(json.message || "Failed to fetch weak performers.");
    return json.data;
  },

  getCourseRankings: async () => {
    const res = await authFetch(`${BASE_URL}/report/course-rankings`);
    const json = await res.json();
    if (!res.ok)
      throw new Error(json.message || "Failed to fetch course rankings.");
    return json.data;
  },

  // Add to StudentService.js:

  emailReport: async (reportTitle, htmlTable, excelBase64, filename) => {
    const res = await authFetch(`${BASE_URL}/report/email`, {
      method: "POST",
      body: JSON.stringify({ reportTitle, htmlTable, excelBase64, filename }),
    });
    const json = await res.json();
    if (!res.ok)
      throw new Error(json.message || "Failed to send report email.");
    return json.message;
  },

  // emailStudentReport — sends performance email to the student.
  // Calls POST /api/students/{id}/email-report
  // Admin only — enforced at frontend via role check.
  emailStudentReport: async (id) => {
    const res = await authFetch(`${BASE_URL}/${id}/email-report`, {
      method: "POST",
    });
    const json = await res.json();
    if (!res.ok)
      throw new Error(json.message || "Failed to email student report.");
    return json.message;
  },
};

export default StudentService;

// const BASE_URL = "http://localhost:8080/api/courses";
const BASE_URL = "http://192.168.1.138:8080/api/courses";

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

const CourseService = {
  getAllCourses: async () => {
    const res = await authFetch(BASE_URL);
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || "Failed to fetch courses.");
    return json.data;
  },

  getCourseById: async (id) => {
    const res = await authFetch(`${BASE_URL}/${id}`);
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || "Failed to fetch course.");
    return json.data;
  },

  // Sends { courseName } — backend maps it to Course.courseName
  createCourse: async (courseName) => {
    const res = await authFetch(BASE_URL, {
      method: "POST",
      body: JSON.stringify({ courseName }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || "Failed to create course.");
    return json.data;
  },

  // Sends { courseName } — backend maps it to Course.courseName
  updateCourse: async (id, courseName) => {
    const res = await authFetch(`${BASE_URL}/${id}`, {
      method: "PUT",
      body: JSON.stringify({ courseName }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || "Failed to update course.");
    return json.data;
  },

  deleteCourse: async (id) => {
    const res = await authFetch(`${BASE_URL}/${id}`, { method: "DELETE" });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || "Failed to delete course.");
    return json.message;
  },

  getStudentsWithCourse: async () => {
    const res = await authFetch(`${BASE_URL}/students-with-course`);
    const json = await res.json();
    if (!res.ok)
      throw new Error(json.message || "Failed to fetch aggregation.");
    return json.data;
  },
};

export default CourseService;

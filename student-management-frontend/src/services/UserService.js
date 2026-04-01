// const BASE_URL = "http://localhost:8080/api/users";
const BASE_URL = "http://192.168.1.138:8080/api/users";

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

const UserService = {
  getAllUsers: async () => {
    const res = await authFetch(BASE_URL);
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || "Failed to fetch users.");
    return json.data;
  },

  deleteUser: async (id) => {
    const res = await authFetch(`${BASE_URL}/${id}`, { method: "DELETE" });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || "Failed to delete user.");
    return json.message;
  },

  promoteUser: async (id) => {
    const res = await authFetch(`${BASE_URL}/${id}/promote`, { method: "PUT" });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || "Failed to promote user.");
    return json.data;
  },

  demoteUser: async (id) => {
    const res = await authFetch(`${BASE_URL}/${id}/demote`, { method: "PUT" });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || "Failed to demote user.");
    return json.data;
  },

  changePassword: async (id, newPassword) => {
    const res = await authFetch(`${BASE_URL}/${id}/change-password`, {
      method: "PUT",
      body: JSON.stringify({ newPassword }),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || "Failed to change password.");
    return json.message;
  },

  unlockUser: async (id) => {
    const res = await authFetch(`${BASE_URL}/${id}/unlock`, { method: "PUT" });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || "Failed to unlock user.");
    return json.data;
  },

  getMyProfile: async () => {
    const response = await authFetch(`${BASE_URL}/me`);
    const json = await response.json();
    if (!response.ok)
      throw new Error(json.message || "Failed to fetch profile.");
    return json.data;
  },

  changeMyPassword: async (newPassword) => {
    const response = await authFetch(`${BASE_URL}/me/password`, {
      method: "PUT",
      body: JSON.stringify({ newPassword }),
    });
    const json = await response.json();
    if (!response.ok)
      throw new Error(json.message || "Failed to change password.");
    return json.data;
  },

  updateMyEmail: async (email) => {
    const response = await authFetch(`${BASE_URL}/me/email`, {
      method: "PUT",
      body: JSON.stringify({ email }),
    });
    const json = await response.json();
    if (!response.ok)
      throw new Error(json.message || "Failed to update email.");
    return json.message;
  },
};

export default UserService;

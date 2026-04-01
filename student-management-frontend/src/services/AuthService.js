// ─────────────────────────────────────────────────────────────
// AuthService.js
// Purpose : Handles all authentication operations on the frontend.
//           login()      — POST to /api/auth/login, stores token+role+username
//           logout()     — clears localStorage
//           getToken()   — retrieves stored JWT
//           getRole()    — retrieves stored role (ADMIN / VIEWER)
//           getUsername() — retrieves stored username
//           isLoggedIn() — returns true if a valid-looking token exists
//
// Storage  : localStorage — token persists across browser refresh.
// Keys     : "edutrack_token", "edutrack_role", "edutrack_username"
// ─────────────────────────────────────────────────────────────
// Change  : localStorage replaced with sessionStorage throughout.
//           Each browser tab now has its own independent session.
//           Closing a tab logs out that session automatically.
//           Refreshing within the same tab keeps the session alive.
// ─────────────────────────────────────────────────────────────

// const BASE_URL = "http://localhost:8080/api/auth";
const BASE_URL = "http://192.168.1.138:8080/api/auth";

const AuthService = {
  login: async (username, password) => {
    const response = await fetch(`${BASE_URL}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    const json = await response.json();
    if (!response.ok) throw new Error(json.message || "Login failed.");

    sessionStorage.setItem("edutrack_token", json.data.token);
    sessionStorage.setItem("edutrack_role", json.data.role);
    sessionStorage.setItem("edutrack_username", json.data.username);

    return json.data;
  },

  logout: async () => {
    const token = sessionStorage.getItem("edutrack_token");

    // tell backend to blaclist the token
    if (token) {
      try {
        await fetch(`${BASE_URL}/logout`, {
          method: "POST",
          headers: {
            Authorization: "Bearer " + token,
            "Content-Type": "application/json",
          },
        });
      } catch (e) {
        // network error — still clear frontend regardless
        console.warn("Logout API call failed, clearing session anyway.", e);
      }
    }

    // always clear sessionStorage — even if backend call failed
    sessionStorage.removeItem("edutrack_token");
    sessionStorage.removeItem("edutrack_role");
    sessionStorage.removeItem("edutrack_username");
  },

  getToken: () => sessionStorage.getItem("edutrack_token"),
  getRole: () => sessionStorage.getItem("edutrack_role"),
  getUsername: () => sessionStorage.getItem("edutrack_username"),

  isLoggedIn: () => {
    const token = sessionStorage.getItem("edutrack_token");
    return token !== null && token !== "";
  },

  register: async (username, password, email) => {
    const response = await fetch(`${BASE_URL}/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password, email }),
    });
    const json = await response.json();
    if (!response.ok) throw new Error(json.message || "Registration failed.");
    return json.data;
  },
};

export default AuthService;

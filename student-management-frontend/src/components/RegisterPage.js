// ─────────────────────────────────────────────────────────────
// RegisterPage.js
// Change  : Added email field — required for account notifications.
//           On successful registration, user receives a welcome
//           email with their credentials and login URL.
// ─────────────────────────────────────────────────────────────

import { useState } from "react";
import { validatePassword } from "../utils/passwordRules";
import PasswordStrengthIndicator from "./PasswordStrengthIndicator";

const BASE_URL = "http://192.168.1.138:8080/api/auth";

function RegisterPage({ onBack, onRegisterSuccess }) {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [showPass, setShowPass] = useState(false);
  const [confirmError, setConfirmError] = useState(null);

  const handleRegister = async (e) => {
    e.preventDefault();
    if (isLoading) return;

    if (!username.trim()) {
      setErrorMsg("Username is required.");
      return;
    }
    if (!email.trim()) {
      setErrorMsg("Email is required.");
      return;
    }
    if (!email.includes("@") || !email.includes(".")) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }

    const pwdError = validatePassword(password);
    if (pwdError) {
      setErrorMsg(pwdError);
      return;
    }

    if (password !== confirm) {
      setConfirmError("Passwords do not match.");
      return;
    }

    setIsLoading(true);
    setErrorMsg(null);

    try {
      const response = await fetch(`${BASE_URL}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: username.trim().toLowerCase(),
          password: password,
          email: email.trim().toLowerCase(),
        }),
      });
      const json = await response.json();
      if (!response.ok) throw new Error(json.message || "Registration failed.");

      sessionStorage.setItem("edutrack_token", json.data.token);
      sessionStorage.setItem("edutrack_role", json.data.role);
      sessionStorage.setItem("edutrack_username", json.data.username);

      window.fireToast(
        "Account created! Check your email for login details.",
        "success",
      );
      onRegisterSuccess();
    } catch (err) {
      setErrorMsg(err.message || "Registration failed. Please try again.");
    }

    setIsLoading(false);
  };

  return (
    <div
      className="login-page"
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        fontFamily: "'Nunito', sans-serif",
      }}
    >
      {/* Fixed Top Bar */}
      <div
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 100,
          background: "#0f172a",
          padding: "0 28px",
          height: 62,
          display: "flex",
          alignItems: "center",
          boxShadow: "0 2px 16px rgba(26,58,92,0.2)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
          <div
            style={{
              width: 9,
              height: 9,
              borderRadius: "50%",
              background: "linear-gradient(135deg, #34d399, #059669)",
              boxShadow: "0 0 8px rgba(52,211,153,0.6)",
              flexShrink: 0,
            }}
          />
          <span
            style={{
              fontFamily: "'Merriweather', serif",
              fontSize: "1.25rem",
              fontWeight: 800,
              color: "#fff",
            }}
          >
            EduTrack — Incresol
          </span>
        </div>
      </div>

      {/* Content */}
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "20px",
          paddingTop: "82px",
        }}
      >
        <div className="form-card" style={{ width: "100%", maxWidth: 420 }}>
          {/* Header */}
          <div style={{ marginBottom: "24px", textAlign: "center" }}>
            <div className="section-tag" style={{ marginBottom: "8px" }}>
              New Account
            </div>
            <h2
              style={{
                fontFamily: "'Merriweather', serif",
                fontSize: "1.45rem",
                fontWeight: 900,
                color: "#1a3a5c",
              }}
            >
              Create Your Account
            </h2>
            <p
              style={{
                color: "#64748b",
                fontSize: "0.83rem",
                marginTop: "6px",
              }}
            >
              New accounts are created as <strong>Viewer</strong> by default. A
              welcome email will be sent to you with your login details.
            </p>
          </div>

          {/* Error Banner */}
          {errorMsg && (
            <div
              style={{
                background: "#fef2f2",
                border: "1.5px solid #fecaca",
                borderRadius: "10px",
                padding: "11px 14px",
                marginBottom: "18px",
                display: "flex",
                alignItems: "center",
                gap: "9px",
                color: "#dc2626",
                fontWeight: 700,
                fontSize: "0.85rem",
              }}
            >
              <span>✕</span>
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleRegister}>
            {/* Username */}
            <div className="form-group" style={{ marginBottom: "14px" }}>
              <label className="form-label">Username</label>
              <input
                className="form-input"
                type="text"
                placeholder="Choose a username"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  setErrorMsg(null);
                }}
                autoFocus
              />
            </div>

            {/* Email */}
            <div className="form-group" style={{ marginBottom: "14px" }}>
              <label className="form-label">Email Address</label>
              <input
                className="form-input"
                type="email"
                placeholder="your@email.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setErrorMsg(null);
                }}
              />
              <span
                style={{
                  fontSize: "0.7rem",
                  color: "#94a3b8",
                  marginTop: "3px",
                }}
              >
                You'll receive login details and notifications here
              </span>
            </div>

            {/* Password */}
            <div className="form-group" style={{ marginBottom: "14px" }}>
              <label className="form-label">Password</label>
              <div style={{ position: "relative" }}>
                <input
                  className="form-input"
                  type={showPass ? "text" : "password"}
                  placeholder="Min. 6 characters"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setErrorMsg(null);
                  }}
                  style={{ paddingRight: "44px" }}
                />
                <button
                  type="button"
                  onClick={() => setShowPass((p) => !p)}
                  style={{
                    position: "absolute",
                    right: "12px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    fontSize: "1rem",
                    color: "#94a3b8",
                    padding: 0,
                  }}
                >
                  {showPass ? "🙈" : "👁️"}
                </button>
              </div>
              <PasswordStrengthIndicator password={password} />
            </div>

            {/* Confirm Password */}
            <div className="form-group" style={{ marginBottom: "22px" }}>
              <label className="form-label">Confirm Password</label>
              <input
                className={`form-input ${confirmError ? "err-field" : ""}`}
                type="password"
                placeholder="Re-enter your password"
                value={confirm}
                onChange={(e) => {
                  setConfirm(e.target.value);
                  setConfirmError(null);
                  setErrorMsg(null);
                }}
              />
              {confirmError && <span className="err">{confirmError}</span>}
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: "100%", padding: "12px", fontSize: "0.95rem" }}
              disabled={isLoading}
            >
              {isLoading ? "Creating account..." : "✅ Create Account"}
            </button>
          </form>

          <button
            onClick={onBack}
            style={{
              display: "block",
              width: "100%",
              marginTop: "14px",
              background: "none",
              border: "none",
              cursor: "pointer",
              color: "#2563eb",
              fontSize: "0.82rem",
              fontWeight: 700,
              fontFamily: "'Nunito', sans-serif",
            }}
          >
            ← Back to Sign In
          </button>
        </div>

        <p
          style={{
            color: "#94a3b8",
            fontSize: "0.72rem",
            marginTop: "20px",
            fontWeight: 600,
          }}
        >
          © {new Date().getFullYear()} EduTrack — Incresol. All rights reserved.
        </p>
      </div>
    </div>
  );
}

export default RegisterPage;

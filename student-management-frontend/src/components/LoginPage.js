import { useState } from "react";
import AuthService from "../services/AuthService";

function LoginPage({ onLoginSuccess, onRegister }) {
  const [username,     setUsername]     = useState("");
  const [password,     setPassword]     = useState("");
  const [isLoading,    setIsLoading]    = useState(false);
  const [errorMsg,     setErrorMsg]     = useState(null);
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    if (isLoading) return;

    if (!username.trim() || !password.trim()) {
      setErrorMsg("Please enter both username and password.");
      return;
    }

    setIsLoading(true);
    setErrorMsg(null);

    try {
      const data = await AuthService.login(username.trim(), password);
      window.fireToast(`Welcome back, ${data.username || username}!`, "success");
      onLoginSuccess(data);
    } catch (err) {
      const msg = err.message || "Login failed. Please try again.";
      setErrorMsg(msg);
      window.fireToast(msg, "error");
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
        transition: "background 0.3s ease",
      }}
    >
      {/* ── Fixed Top Bar ── */}
      <div
        style={{
          position: "fixed",
          top: 0, left: 0, right: 0,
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
          <div style={{
            width: 9, height: 9, borderRadius: "50%",
            background: "linear-gradient(135deg, #34d399, #059669)",
            boxShadow: "0 0 8px rgba(52,211,153,0.6)",
            flexShrink: 0,
          }} />
          <span style={{
            fontFamily: "'Merriweather', serif",
            fontSize: "1.25rem", fontWeight: 800, color: "#fff",
          }}>
            EduTrack — Incresol
          </span>
        </div>
      </div>

      {/* ── Content ── */}
      <div style={{
        flex: 1, display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center",
        padding: "20px", paddingTop: "82px",
      }}>
        {/* Login Card */}
        <div className="form-card" style={{ width: "100%", maxWidth: 420 }}>
          {/* Header */}
          <div style={{ marginBottom: "24px", textAlign: "center" }}>
            <div className="section-tag" style={{ marginBottom: "8px" }}>
              Secure Access
            </div>
            <h2 style={{
              fontFamily: "'Merriweather', serif",
              fontSize: "1.45rem", fontWeight: 900, color: "#1a3a5c",
            }}>
              Sign in to EduTrack
            </h2>
            <p style={{ color: "#64748b", fontSize: "0.83rem", marginTop: "6px" }}>
              Enter your credentials to access the portal.
            </p>
          </div>

          {/* Error Banner */}
          {errorMsg && (
            <div style={{
              background: "#fef2f2", border: "1.5px solid #fecaca",
              borderRadius: "10px", padding: "11px 14px",
              marginBottom: "18px", display: "flex",
              alignItems: "center", gap: "9px",
              color: "#dc2626", fontWeight: 700, fontSize: "0.85rem",
            }}>
              <span>✕</span>
              {errorMsg}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleLogin}>
            <div className="form-group" style={{ marginBottom: "14px" }}>
              <label className="form-label">Username</label>
              <input
                className="form-input"
                type="text"
                placeholder="Enter your username"
                value={username}
                onChange={(e) => { setUsername(e.target.value); setErrorMsg(null); }}
                autoFocus
                autoComplete="username"
              />
            </div>

            <div className="form-group" style={{ marginBottom: "22px" }}>
              <label className="form-label">Password</label>
              <div style={{ position: "relative" }}>
                <input
                  className="form-input"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setErrorMsg(null); }}
                  autoComplete="current-password"
                  style={{ paddingRight: "44px" }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  style={{
                    position: "absolute", right: "12px", top: "50%",
                    transform: "translateY(-50%)", background: "none",
                    border: "none", cursor: "pointer",
                    fontSize: "1rem", color: "#94a3b8", padding: 0, lineHeight: 1,
                  }}
                >
                  {showPassword ? "🙈" : "👁️"}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: "100%", padding: "12px", fontSize: "0.95rem" }}
              disabled={isLoading}
            >
              {isLoading ? "Signing in..." : "🔐 Sign In"}
            </button>
          </form>

          <p style={{
            textAlign: "center", color: "#94a3b8",
            fontSize: "0.74rem", marginTop: "20px", fontWeight: 600,
          }}>
            Contact your administrator to reset credentials.
          </p>
        </div>

        {/* Register link */}
        <div style={{ textAlign: "center", marginTop: "14px" }}>
          <span style={{ color: "#94a3b8", fontSize: "0.8rem" }}>New here? </span>
          <button
            type="button"
            onClick={onRegister}
            style={{
              background: "none", border: "none", cursor: "pointer",
              color: "#2563eb", fontSize: "0.8rem", fontWeight: 800,
              fontFamily: "'Nunito', sans-serif", padding: 0,
            }}
          >
            Create an account →
          </button>
        </div>

        <p className="login-page-footer" style={{
          color: "#94a3b8", fontSize: "0.72rem",
          marginTop: "20px", fontWeight: 600,
        }}>
          © {new Date().getFullYear()} EduTrack — Incresol. All rights reserved.
        </p>
      </div>
    </div>
  );
}

export default LoginPage;
// ─────────────────────────────────────────────────────────────
// LandingPage.js
// Purpose : Single-screen auth entry point for EduTrack.
//           Replaces the old LoginPage + RegisterPage split flow.
//           Two tabs — Sign In and Register — swap the form
//           content in place. No navigation needed.
//           On successful login → App.js receives onLoginSuccess.
//           On successful register → switches tab to Sign In
//           with a success toast.
//           On logout / session expiry → App.js renders this.
// ─────────────────────────────────────────────────────────────

import { useState } from "react";
import AuthService from "../services/AuthService";

export default function LandingPage({ onLoginSuccess }) {
  const [tab, setTab] = useState("login");
  const [form, setForm] = useState({
    username: "",
    password: "",
    confirmPassword: "",
    email: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const switchTab = (t) => {
    setTab(t);
    setError(null);
    setForm({ username: "", password: "", confirmPassword: "" });
  };

  // ── Login ─────────────────────────────────────────────────
  const handleLogin = async () => {
    if (!form.username.trim() || !form.password.trim()) {
      setError("Username and password are required.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await AuthService.login(form.username.trim(), form.password);
      onLoginSuccess(data);
    } catch (err) {
      setError(err.message || "Login failed. Check your credentials.");
    }
    setLoading(false);
  };

  // ── Register ──────────────────────────────────────────────
  const handleRegister = async () => {
    if (!form.username.trim() || !form.password.trim()) {
      setError("Username and password are required.");
      return;
    }
    if (!form.email.trim() || !form.email.includes("@")) {
      setError("A valid email address is required.");
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (form.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await AuthService.register(
        form.username.trim(),
        form.password,
        form.email.trim(),
      );
      window.fireToast("Account created! Please sign in.", "success");
      switchTab("login");
    } catch (err) {
      setError(err.message || "Registration failed.");
    }
    setLoading(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      tab === "login" ? handleLogin() : handleRegister();
    }
  };

  return (
    <div className="lp-screen">
      {/* ── Ambient background ── */}
      <div className="lp-ambient">
        <div className="lp-dot-grid" />
        <div className="lp-ring lp-ring-1" />
        <div className="lp-ring lp-ring-2" />
        <div className="lp-ring lp-ring-3" />
        <div className="lp-ring lp-ring-4" />
      </div>

      {/* ── Left — brand & identity ── */}
      <div className="lp-left">
        <div className="lp-brand">
          <div className="lp-orb">
            <span>ET</span>
          </div>
          <div>
            <div className="lp-brand-name">EduTrack</div>
            <div className="lp-brand-sub">by Incresol</div>
          </div>
        </div>

        <div className="lp-eyebrow">
          <div className="lp-eyebrow-dot" />
          Student Management Platform
        </div>

        <h1 className="lp-hero">
          Where student
          <br />
          data becomes
          <br />
          <span className="lp-hero-accent">clarity</span>
        </h1>

        <p className="lp-sub">
          A complete platform for managing students, tracking performance, and
          delivering insights — built for educators, designed for results.
        </p>

        <div className="lp-stats">
          <div className="lp-stat">
            <div className="lp-stat-n">500+</div>
            <div className="lp-stat-l">Students managed</div>
          </div>
          <div className="lp-stat-div" />
          <div className="lp-stat">
            <div className="lp-stat-n">7</div>
            <div className="lp-stat-l">Active courses</div>
          </div>
          <div className="lp-stat-div" />
          <div className="lp-stat">
            <div className="lp-stat-n">99.9%</div>
            <div className="lp-stat-l">Uptime</div>
          </div>
        </div>

        <div className="lp-pills">
          {[
            "Role-based access",
            "Live analytics",
            "Email automation",
            "Excel export",
          ].map((p) => (
            <div key={p} className="lp-pill">
              {p}
            </div>
          ))}
        </div>
      </div>

      {/* ── Right — auth form ── */}
      <div className="lp-right">
        <div className="lp-form-title">Welcome back</div>
        <div className="lp-form-sub">
          {tab === "login"
            ? "Sign in to your EduTrack account"
            : "Create your EduTrack account"}
        </div>

        {/* Tabs */}
        <div className="lp-tabs">
          <button
            className={`lp-tab ${tab === "login" ? "lp-tab-on" : ""}`}
            onClick={() => switchTab("login")}
          >
            Sign In
          </button>
          <button
            className={`lp-tab ${tab === "register" ? "lp-tab-on" : ""}`}
            onClick={() => switchTab("register")}
          >
            Register
          </button>
        </div>

        {/* Error banner */}
        {error && (
          <div className="lp-error">
            <span>✕</span> {error}
          </div>
        )}

        {/* Username */}
        <div className="lp-field">
          <label className="lp-label">Username</label>
          <input
            className="lp-input"
            name="username"
            type="text"
            placeholder="Enter your username"
            value={form.username}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            autoComplete="username"
          />
        </div>

        {/* Email — register only */}
        {tab === "register" && (
          <div className="lp-field">
            <label className="lp-label">Email Address</label>
            <input
              className="lp-input"
              name="email"
              type="email"
              placeholder="e.g. ravi@email.com"
              value={form.email}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              autoComplete="email"
            />
          </div>
        )}

        {/* Password */}
        <div className="lp-field">
          <label className="lp-label">Password</label>
          <input
            className="lp-input"
            name="password"
            type="password"
            placeholder="••••••••"
            value={form.password}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            autoComplete={tab === "login" ? "current-password" : "new-password"}
          />
        </div>

        {/* Confirm password — register only */}
        {tab === "register" && (
          <div className="lp-field">
            <label className="lp-label">Confirm Password</label>
            <input
              className="lp-input"
              name="confirmPassword"
              type="password"
              placeholder="••••••••"
              value={form.confirmPassword}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              autoComplete="new-password"
            />
          </div>
        )}

        <button
          className="lp-submit"
          onClick={tab === "login" ? handleLogin : handleRegister}
          disabled={loading}
          style={loading ? { opacity: 0.65, cursor: "not-allowed" } : {}}
        >
          {loading
            ? tab === "login"
              ? "Signing in..."
              : "Creating account..."
            : tab === "login"
              ? "Sign in to EduTrack"
              : "Create Account"}
        </button>

        <div className="lp-footer-note">
          Secure login powered by JWT authentication
        </div>
      </div>

      {/* Copyright */}
      <div className="lp-copy">
        © {new Date().getFullYear()} EduTrack — Incresol. All rights reserved.
      </div>
    </div>
  );
}

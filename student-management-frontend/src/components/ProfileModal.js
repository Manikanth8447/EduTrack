import { useState, useEffect } from "react";
import UserService from "../services/UserService";

export default function ProfileModal({ onClose, onLogout, onToast }) {
  const [profile,      setProfile]      = useState(null);
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState(null);

  // Password change state
  const [showPwForm,   setShowPwForm]   = useState(false);
  const [pwData,       setPwData]       = useState({ newPassword: "", confirm: "" });
  const [pwError,      setPwError]      = useState(null);
  const [pwLoading,    setPwLoading]    = useState(false);
  const [showPw,       setShowPw]       = useState(false);

  // Email edit state
  const [showEmailForm, setShowEmailForm] = useState(false);
  const [emailValue,    setEmailValue]    = useState("");
  const [emailError,    setEmailError]    = useState(null);
  const [emailLoading,  setEmailLoading]  = useState(false);

  useEffect(() => {
    UserService.getMyProfile()
      .then((data) => {
        setProfile(data);
        setEmailValue(data.email || "");
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  // ── Password change ───────────────────────────────────────
  const handlePasswordChange = async () => {
    setPwError(null);
    if (!pwData.newPassword || !pwData.confirm) {
      setPwError("Both fields are required.");
      return;
    }
    if (pwData.newPassword !== pwData.confirm) {
      setPwError("Passwords do not match.");
      return;
    }
    setPwLoading(true);
    try {
      await UserService.changeMyPassword(pwData.newPassword);
      setPwLoading(false);
      onToast("Password changed successfully.", "success");
      onClose();
    } catch (e) {
      setPwLoading(false);
      setPwError(e.message);
    }
  };

  // ── Email update ──────────────────────────────────────────
  const handleEmailSave = async () => {
    setEmailError(null);
    if (!emailValue.trim()) {
      setEmailError("Email cannot be empty.");
      return;
    }
    if (!emailValue.includes("@") || !emailValue.includes(".")) {
      setEmailError("Enter a valid email address.");
      return;
    }
    setEmailLoading(true);
    try {
      await UserService.updateMyEmail(emailValue.trim().toLowerCase());
      setProfile((p) => ({ ...p, email: emailValue.trim().toLowerCase() }));
      setShowEmailForm(false);
      setEmailLoading(false);
      onToast("Email updated successfully.", "success");
    } catch (e) {
      setEmailLoading(false);
      setEmailError(e.message);
    }
  };

  const initials  = profile?.username ? profile.username.slice(0, 2).toUpperCase() : "??";
  const roleColor = profile?.role === "ADMIN" ? "#2ecc71" : "#f39c12";

  const inputStyle = {
    padding: "9px 12px", borderRadius: 8, fontSize: 13,
    border: "0.5px solid var(--border, #ccc)",
    background: "var(--bg, #f9f9f9)", color: "var(--text, #000)",
    width: "100%", boxSizing: "border-box",
    fontFamily: "inherit", outline: "none",
  };

  const rowStyle = {
    display: "flex", justifyContent: "space-between", alignItems: "center",
    padding: "10px 0", borderBottom: "0.5px solid var(--border, #eee)",
  };

  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 1000,
      background: "rgba(0,0,0,0.5)",
      display: "flex", alignItems: "center", justifyContent: "center",
    }}>
      <div style={{
        background: "var(--card, #fff)", borderRadius: "16px",
        width: "440px", maxWidth: "95vw",
        boxShadow: "0 8px 32px rgba(0,0,0,0.18)", overflow: "hidden",
        maxHeight: "90vh", display: "flex", flexDirection: "column",
      }}>

        {/* ── Header ── */}
        <div style={{
          background: "linear-gradient(135deg, #1a1f36 0%, #2d3561 100%)",
          padding: "28px 24px 20px", position: "relative", flexShrink: 0,
        }}>
          <button onClick={onClose} style={{
            position: "absolute", top: 14, right: 16,
            background: "rgba(255,255,255,0.15)", border: "none",
            borderRadius: "50%", width: 32, height: 32,
            cursor: "pointer", color: "#fff", fontSize: "18px",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>×</button>

          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{
              width: 56, height: 56, borderRadius: "50%",
              background: roleColor, flexShrink: 0,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 22, fontWeight: 600, color: "#fff",
            }}>{initials}</div>
            <div>
              <div style={{ color: "#fff", fontWeight: 600, fontSize: 18 }}>
                {profile?.username ?? "—"}
              </div>
              <div style={{
                display: "inline-block", marginTop: 4,
                background: roleColor + "33", border: `1px solid ${roleColor}`,
                borderRadius: 6, padding: "2px 10px",
                fontSize: 12, color: roleColor, fontWeight: 600,
              }}>{profile?.role ?? "—"}</div>
            </div>
          </div>
        </div>

        {/* ── Body ── */}
        <div style={{ padding: "20px 24px", overflowY: "auto", flex: 1 }}>
          {loading && <p style={{ textAlign: "center", color: "var(--muted)" }}>Loading...</p>}
          {error   && <p style={{ color: "red", textAlign: "center" }}>{error}</p>}

          {profile && !loading && (
            <>
              {/* Static info rows */}
              {[
                { label: "Username",        value: profile.username },
                { label: "Role",            value: profile.role },
                {
                  label: "Account status",
                  value: profile.isLocked ? "🔒 Locked" : "✅ Active",
                  valueColor: profile.isLocked ? "#e74c3c" : "#2ecc71"
                },
                {
                  label: "Failed attempts",
                  value: `${profile.failedAttempts} / 3`,
                  valueColor: profile.failedAttempts > 0 ? "#e67e22" : undefined
                },
                { label: "Session token", value: "Active (8hr expiry)" },
              ].map((row) => (
                <div key={row.label} style={rowStyle}>
                  <span style={{ fontSize: 13, color: "var(--muted)" }}>{row.label}</span>
                  <span style={{ fontSize: 13, fontWeight: 500, color: row.valueColor ?? "var(--text)" }}>
                    {row.value}
                  </span>
                </div>
              ))}

              {/* ── Email row — editable ── */}
              <div style={{ ...rowStyle, flexDirection: "column", alignItems: "stretch", gap: 10 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: 13, color: "var(--muted)" }}>Email address</span>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    {!showEmailForm && (
                      <span style={{
                        fontSize: 13, fontWeight: 500,
                        color: profile.email ? "var(--text)" : "#94a3b8",
                        fontStyle: profile.email ? "normal" : "italic",
                      }}>
                        {profile.email || "Not set"}
                      </span>
                    )}
                    <button
                      onClick={() => {
                        setShowEmailForm((p) => !p);
                        setEmailError(null);
                        setEmailValue(profile.email || "");
                      }}
                      style={{
                        background: "none", border: "none", cursor: "pointer",
                        fontSize: 12, fontWeight: 700,
                        color: showEmailForm ? "#94a3b8" : "var(--blue, #2563eb)",
                        padding: "2px 6px", borderRadius: 4,
                        fontFamily: "inherit",
                      }}
                    >
                      {showEmailForm ? "Cancel" : profile.email ? "✏️ Edit" : "➕ Add"}
                    </button>
                  </div>
                </div>

                {/* Email edit form */}
                {showEmailForm && (
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    <input
                      type="email"
                      placeholder="your@email.com"
                      value={emailValue}
                      onChange={(e) => { setEmailValue(e.target.value); setEmailError(null); }}
                      style={inputStyle}
                      autoFocus
                    />
                    {emailError && (
                      <p style={{ color: "#e74c3c", fontSize: 12, margin: 0 }}>{emailError}</p>
                    )}
                    <button
                      onClick={handleEmailSave}
                      disabled={emailLoading}
                      style={{
                        padding: "9px 0", borderRadius: 8,
                        background: "#2d3561", border: "none",
                        color: "#fff", fontWeight: 600, fontSize: 13,
                        cursor: emailLoading ? "not-allowed" : "pointer",
                        opacity: emailLoading ? 0.7 : 1,
                        fontFamily: "inherit",
                      }}
                    >
                      {emailLoading ? "Saving..." : "✓ Save Email"}
                    </button>
                  </div>
                )}
              </div>

              {/* ── Change Password toggle ── */}
              <button
                onClick={() => {
                  setShowPwForm((p) => !p);
                  setPwError(null);
                  setPwData({ newPassword: "", confirm: "" });
                }}
                style={{
                  marginTop: 18, width: "100%", padding: "10px 0",
                  borderRadius: 8, border: "0.5px solid var(--border, #ccc)",
                  background: "transparent", cursor: "pointer",
                  fontSize: 14, color: "var(--text)", fontWeight: 500,
                  fontFamily: "inherit",
                }}
              >
                {showPwForm ? "Cancel" : "🔑 Change Password"}
              </button>

              {/* Password form */}
              {showPwForm && (
                <div style={{ marginTop: 14, display: "flex", flexDirection: "column", gap: 10 }}>
                  <div style={{ position: "relative" }}>
                    <input
                      type="text" placeholder="New password"
                      value={pwData.newPassword} autoComplete="off"
                      onChange={(e) => setPwData((p) => ({ ...p, newPassword: e.target.value }))}
                      style={{ ...inputStyle, WebkitTextSecurity: showPw ? "none" : "disc" }}
                    />
                    <button type="button" onClick={() => setShowPw((p) => !p)} style={{
                      position: "absolute", right: 10, top: "50%",
                      transform: "translateY(-50%)", background: "none",
                      border: "none", cursor: "pointer", fontSize: 14,
                      color: "var(--muted)", padding: 0,
                    }}>{showPw ? "🙈" : "👁"}</button>
                  </div>

                  <div>
                    <input
                      type="text" placeholder="Confirm new password"
                      value={pwData.confirm} autoComplete="off"
                      onChange={(e) => setPwData((p) => ({ ...p, confirm: e.target.value }))}
                      style={{ ...inputStyle, WebkitTextSecurity: showPw ? "none" : "disc" }}
                    />
                  </div>

                  {pwError && (
                    <p style={{ color: "#e74c3c", fontSize: 12, margin: 0 }}>{pwError}</p>
                  )}

                  <button
                    onClick={handlePasswordChange} disabled={pwLoading}
                    style={{
                      padding: "10px 0", borderRadius: 8,
                      background: "#2d3561", border: "none",
                      color: "#fff", fontWeight: 600, fontSize: 14,
                      cursor: pwLoading ? "not-allowed" : "pointer",
                      opacity: pwLoading ? 0.7 : 1,
                      fontFamily: "inherit",
                    }}
                  >
                    {pwLoading ? "Saving..." : "Save Password"}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
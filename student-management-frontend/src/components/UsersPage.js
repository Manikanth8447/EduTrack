// ─────────────────────────────────────────────────────────────
// UsersPage.js
// Purpose : Admin-only panel showing all registered users.
//           Accessible via Users button in Navbar.
//           Actions: View, Promote, Demote, Unlock, Change Password, Delete.
//
// Fix     : Removed duplicate password row — only one clean
//           new+confirm password section renders.
//           Fixed nested handleChangePassword syntax error.
// ─────────────────────────────────────────────────────────────

import { useState, useEffect } from "react";
import UserService from "../services/UserService";
import AuthService from "../services/AuthService";
import { validatePassword } from "../utils/passwordRules";
import PasswordStrengthIndicator from "./PasswordStrengthIndicator";

function UsersPage({ onClose }) {
  const [users,       setUsers]       = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [error,       setError]       = useState(null);
  const [actionError, setActionError] = useState(null);
  const [actionMsg,   setActionMsg]   = useState(null);

  // Password change state
  const [pwdUserId,  setPwdUserId]  = useState(null);
  const [pwdValue,   setPwdValue]   = useState("");
  const [pwdConfirm, setPwdConfirm] = useState("");
  const [pwdLoading, setPwdLoading] = useState(false);

  // Confirm delete state
  const [deleteUserId, setDeleteUserId] = useState(null);

  const currentUsername = AuthService.getUsername();

  // ── Fetch all users ───────────────────────────────────────
  const fetchUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await UserService.getAllUsers();
      setUsers(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(e.message || "Failed to load users.");
    }
    setLoading(false);
  };

  useEffect(() => { fetchUsers(); }, []);

  // ── Feedback message ──────────────────────────────────────
  const showMsg = (msg, isError = false) => {
    if (isError) { setActionError(msg); setActionMsg(null); }
    else         { setActionMsg(msg);   setActionError(null); }
    setTimeout(() => { setActionMsg(null); setActionError(null); }, 6000);
  };

  // ── Close password panel helper ───────────────────────────
  const closePwd = () => {
    setPwdUserId(null);
    setPwdValue("");
    setPwdConfirm("");
  };

  // ── Handlers ──────────────────────────────────────────────
  const handleDelete = async (id) => {
    try {
      await UserService.deleteUser(id);
      showMsg("User deleted successfully.");
      setDeleteUserId(null);
      fetchUsers();
    } catch (e) {
      showMsg(e.message || "Failed to delete user.", true);
    }
  };

  const handlePromote = async (id) => {
    try {
      await UserService.promoteUser(id);
      showMsg("User promoted to ADMIN. They must log out and log back in for the change to take effect.");
      fetchUsers();
    } catch (e) {
      showMsg(e.message || "Failed to promote user.", true);
    }
  };

  const handleDemote = async (id) => {
    try {
      await UserService.demoteUser(id);
      showMsg("User demoted to VIEWER. They must log out and log back in for the change to take effect.");
      fetchUsers();
    } catch (e) {
      showMsg(e.message || "Failed to demote user.", true);
    }
  };

  const handleUnlock = async (id) => {
    try {
      await UserService.unlockUser(id);
      showMsg("User unlocked successfully.");
      fetchUsers();
    } catch (e) {
      showMsg(e.message || "Failed to unlock user.", true);
    }
  };

  const handleChangePassword = async (id) => {
    if (!pwdValue.trim()) { showMsg("Password cannot be empty.", true); return; }

    const pwdError = validatePassword(pwdValue);
    if (pwdError) { showMsg(pwdError, true); return; }

    if (pwdValue !== pwdConfirm) { showMsg("Passwords do not match.", true); return; }

    setPwdLoading(true);
    try {
      await UserService.changePassword(id, pwdValue);
      showMsg("Password changed successfully.");
      closePwd();
    } catch (e) {
      showMsg(e.message || "Failed to change password.", true);
    }
    setPwdLoading(false);
  };

  // ── Role badge ────────────────────────────────────────────
  const RoleBadge = ({ role }) => (
    <span style={{
      fontSize: "0.68rem", fontWeight: 800, padding: "2px 10px",
      borderRadius: "100px", letterSpacing: "0.5px",
      background: role === "ADMIN" ? "#f0fdf4" : "#fef9c3",
      color:      role === "ADMIN" ? "#16a34a" : "#a16207",
      border:     `1px solid ${role === "ADMIN" ? "#bbf7d0" : "#fde047"}`,
    }}>
      {role}
    </span>
  );

  return (
    <div className="overlay" onClick={onClose}>
      <div
        className="confirm-box"
        style={{ maxWidth: 680, width: "95%", padding: 0, overflow: "hidden" }}
        onClick={(e) => e.stopPropagation()}
      >

        {/* ── Header ── */}
        <div style={{
          background: "linear-gradient(135deg, #1a3a5c 0%, #2563eb 100%)",
          padding: "22px 28px",
          display: "flex", alignItems: "center", justifyContent: "space-between",
        }}>
          <div>
            <div style={{
              fontSize: "0.68rem", fontWeight: 800, letterSpacing: "1.5px",
              textTransform: "uppercase", color: "rgba(255,255,255,0.6)", marginBottom: 4,
            }}>
              Administration
            </div>
            <div style={{
              fontFamily: "'Merriweather', serif",
              fontSize: "1.15rem", fontWeight: 900, color: "white",
            }}>
              User Management
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              background: "rgba(255,255,255,0.15)", border: "none",
              borderRadius: "50%", width: 32, height: 32,
              color: "white", fontSize: "1rem", cursor: "pointer",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}
          >
            ✕
          </button>
        </div>

        {/* ── Feedback banners ── */}
        {actionMsg && (
          <div style={{
            background: "#f0fdf4", border: "1px solid #bbf7d0",
            padding: "10px 20px", color: "#16a34a",
            fontWeight: 700, fontSize: "0.83rem",
            display: "flex", alignItems: "center", gap: 8,
          }}>
            ✓ {actionMsg}
          </div>
        )}
        {actionError && (
          <div style={{
            background: "#fef2f2", border: "1px solid #fecaca",
            padding: "10px 20px", color: "#dc2626",
            fontWeight: 700, fontSize: "0.83rem",
            display: "flex", alignItems: "center", gap: 8,
          }}>
            ✕ {actionError}
          </div>
        )}

        {/* ── Body ── */}
        <div style={{ padding: "20px 24px", maxHeight: "60vh", overflowY: "auto" }}>

          {loading && (
            <div className="empty">
              <div className="empty-icon">⏳</div>
              <div className="empty-text">Loading users...</div>
            </div>
          )}

          {error && (
            <div className="empty">
              <div className="empty-icon">⚠️</div>
              <div className="empty-text">{error}</div>
            </div>
          )}

          {!loading && !error && users.length === 0 && (
            <div className="empty">
              <div className="empty-icon">👤</div>
              <div className="empty-text">No users found.</div>
            </div>
          )}

          {!loading && !error && users.length > 0 && (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>

              <div style={{ display: "flex", justifyContent: "flex-end" }}>
                <span className="count-chip">
                  {users.length} user{users.length !== 1 ? "s" : ""}
                </span>
              </div>

              {users.map((user) => {
                const isSelf     = user.username === currentUsername;
                const isDeleting = deleteUserId === user.id;
                const isPwdOpen  = pwdUserId === user.id;

                return (
                  <div key={user.id} style={{
                    background: "var(--bg)", border: "1.5px solid var(--border)",
                    borderRadius: 14, padding: "14px 16px",
                    display: "flex", flexDirection: "column", gap: 10,
                  }}>

                    {/* ── User info + action buttons row ── */}
                    <div style={{
                      display: "flex", alignItems: "center",
                      justifyContent: "space-between", flexWrap: "wrap", gap: 8,
                    }}>

                      {/* Left — avatar + name + badges */}
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <div style={{
                          width: 36, height: 36, borderRadius: "50%",
                          background: user.role === "ADMIN" ? "#dbeafe" : "#fef9c3",
                          color:      user.role === "ADMIN" ? "#2563eb" : "#a16207",
                          display: "flex", alignItems: "center", justifyContent: "center",
                          fontWeight: 900, fontSize: "0.95rem", flexShrink: 0,
                          border: `1.5px solid ${user.role === "ADMIN" ? "#bfdbfe" : "#fde68a"}`,
                        }}>
                          {user.username.charAt(0).toUpperCase()}
                        </div>

                        <div>
                          <div style={{
                            fontWeight: 800, color: "var(--navy)",
                            fontSize: "0.9rem", display: "flex", alignItems: "center", gap: 6,
                          }}>
                            {user.username}
                            {isSelf && (
                              <span style={{
                                fontSize: "0.62rem", fontWeight: 800,
                                background: "#eff6ff", color: "#2563eb",
                                border: "1px solid #dbeafe", borderRadius: 100,
                                padding: "1px 7px",
                              }}>
                                You
                              </span>
                            )}
                          </div>

                          <div style={{
                            marginTop: 3, display: "flex",
                            gap: 6, alignItems: "center", flexWrap: "wrap",
                          }}>
                            <RoleBadge role={user.role} />

                            {/* Locked badge */}
                            {user.lockedUntil > Date.now() && (
                              <span style={{
                                fontSize: "0.68rem", fontWeight: 800, padding: "2px 9px",
                                borderRadius: "100px",
                                background: "#fef2f2", color: "#dc2626",
                                border: "1px solid #fecaca",
                              }}>
                                🔒 Locked
                              </span>
                            )}

                            {/* Failed attempts badge */}
                            {user.failedAttempts > 0 && user.lockedUntil <= Date.now() && (
                              <span style={{
                                fontSize: "0.68rem", fontWeight: 800, padding: "2px 9px",
                                borderRadius: "100px",
                                background: "#fff7ed", color: "#c2410c",
                                border: "1px solid #fed7aa",
                              }}>
                                ⚠️ {user.failedAttempts} failed attempt{user.failedAttempts !== 1 ? "s" : ""}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Right — action buttons or self message */}
                      {isSelf ? (
                        <span style={{
                          fontSize: "0.75rem", color: "var(--muted)",
                          fontWeight: 600, fontStyle: "italic",
                        }}>
                          Cannot modify your own account
                        </span>
                      ) : (
                        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>

                          {/* Promote — VIEWER only */}
                          {user.role === "VIEWER" && !isDeleting && !isPwdOpen && (
                            <button
                              className="btn btn-ghost btn-sm"
                              onClick={() => handlePromote(user.id)}
                            >
                              ⬆️ Promote
                            </button>
                          )}

                          {/* Demote — ADMIN only */}
                          {user.role === "ADMIN" && !isDeleting && !isPwdOpen && (
                            <button
                              className="btn btn-ghost btn-sm"
                              onClick={() => handleDemote(user.id)}
                              style={{ borderColor: "#f59e0b", color: "#f59e0b" }}
                            >
                              ⬇️ Demote
                            </button>
                          )}

                          {/* Unlock — locked accounts only */}
                          {user.lockedUntil > Date.now() && !isDeleting && !isPwdOpen && (
                            <button
                              className="btn btn-ghost btn-sm"
                              onClick={() => handleUnlock(user.id)}
                              style={{ borderColor: "#16a34a", color: "#16a34a" }}
                            >
                              🔓 Unlock
                            </button>
                          )}

                          {/* Change Password toggle */}
                          {!isDeleting && (
                            <button
                              className="btn btn-ghost btn-sm"
                              onClick={() => {
                                if (isPwdOpen) { closePwd(); }
                                else { setPwdUserId(user.id); setDeleteUserId(null); }
                              }}
                            >
                              {isPwdOpen ? "Cancel" : "🔑 Change Password"}
                            </button>
                          )}

                          {/* Delete toggle */}
                          {!isPwdOpen && (
                            <button
                              className="btn btn-danger btn-sm"
                              onClick={() => {
                                setDeleteUserId(isDeleting ? null : user.id);
                                closePwd();
                              }}
                            >
                              🗑️ {isDeleting ? "Cancel" : "Delete"}
                            </button>
                          )}
                        </div>
                      )}
                    </div>

                    {/* ── Delete confirmation ── */}
                    {isDeleting && (
                      <div style={{
                        background: "#fef2f2", border: "1px solid #fecaca",
                        borderRadius: 10, padding: "10px 14px",
                        display: "flex", alignItems: "center",
                        justifyContent: "space-between", gap: 10, flexWrap: "wrap",
                      }}>
                        <span style={{ color: "#dc2626", fontWeight: 700, fontSize: "0.82rem" }}>
                          Are you sure you want to delete <strong>{user.username}</strong>?
                        </span>
                        <div style={{ display: "flex", gap: 8 }}>
                          <button
                            className="btn btn-ghost btn-sm"
                            onClick={() => setDeleteUserId(null)}
                          >
                            Cancel
                          </button>
                          <button
                            className="btn btn-danger btn-sm"
                            onClick={() => handleDelete(user.id)}
                          >
                            Yes, Delete
                          </button>
                        </div>
                      </div>
                    )}

                    {/* ── Change password panel ── */}
                    {isPwdOpen && (
                      <div style={{
                        background: "var(--blue-light)",
                        border: "1px solid var(--blue-mid)",
                        borderRadius: 10, padding: "14px",
                        display: "flex", flexDirection: "column", gap: 10,
                      }}>
                        <div style={{
                          fontSize: "0.72rem", fontWeight: 800,
                          color: "var(--blue)", letterSpacing: "0.5px",
                          textTransform: "uppercase",
                        }}>
                          Change Password
                        </div>

                        {/* New password */}
                        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                          <label style={{
                            fontSize: "0.7rem", fontWeight: 700,
                            color: "var(--muted)", textTransform: "uppercase",
                          }}>
                            New Password
                          </label>
                          <input
                            className="form-input"
                            type="password"
                            placeholder="Min. 8 characters"
                            value={pwdValue}
                            onChange={(e) => setPwdValue(e.target.value)}
                            style={{ padding: "8px 12px", fontSize: "0.85rem" }}
                            autoFocus
                          />
                          {/* Strength indicator */}
                          {pwdValue && <PasswordStrengthIndicator password={pwdValue} />}
                        </div>

                        {/* Confirm password */}
                        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                          <label style={{
                            fontSize: "0.7rem", fontWeight: 700,
                            color: "var(--muted)", textTransform: "uppercase",
                          }}>
                            Confirm Password
                          </label>
                          <input
                            className="form-input"
                            type="password"
                            placeholder="Re-enter new password"
                            value={pwdConfirm}
                            onChange={(e) => setPwdConfirm(e.target.value)}
                            style={{ padding: "8px 12px", fontSize: "0.85rem" }}
                          />
                          {/* Inline confirm mismatch */}
                          {pwdConfirm && pwdValue !== pwdConfirm && (
                            <span className="err">Passwords do not match.</span>
                          )}
                        </div>

                        {/* Buttons */}
                        <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
                          <button
                            className="btn btn-ghost btn-sm"
                            onClick={closePwd}
                          >
                            Cancel
                          </button>
                          <button
                            className="btn btn-primary btn-sm"
                            onClick={() => handleChangePassword(user.id)}
                            disabled={pwdLoading}
                          >
                            {pwdLoading ? "Saving..." : "✓ Save Password"}
                          </button>
                        </div>
                      </div>
                    )}

                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* ── Footer ── */}
        <div style={{
          padding: "14px 24px",
          borderTop: "1.5px solid var(--border)",
          display: "flex", justifyContent: "flex-end",
        }}>
          <button className="btn btn-ghost btn-sm" onClick={onClose}>
            Close
          </button>
        </div>

      </div>
    </div>
  );
}

export default UsersPage;
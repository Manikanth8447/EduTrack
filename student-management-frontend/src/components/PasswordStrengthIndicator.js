// ─────────────────────────────────────────────────────────────
// PasswordStrengthIndicator.js
// Purpose : Visual checklist shown below password fields.
//           Each rule lights up green as the user types.
//           Used in RegisterPage and UsersPage change-password.
// ─────────────────────────────────────────────────────────────

import { PASSWORD_RULES } from "../utils/passwordRules";

function PasswordStrengthIndicator({ password }) {
  if (!password) return null;

  const allPassed = PASSWORD_RULES.every((r) => r.test(password));

  return (
    <div style={{
      marginTop: 8,
      background: "var(--bg)",
      border: "1px solid var(--border)",
      borderRadius: 10,
      padding: "10px 14px",
    }}>
      <div style={{
        fontSize: "0.68rem", fontWeight: 800,
        color: "var(--muted)", letterSpacing: "0.5px",
        textTransform: "uppercase", marginBottom: 8,
      }}>
        Password Requirements
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
        {PASSWORD_RULES.map((rule) => {
          const passed = rule.test(password);
          return (
            <div
              key={rule.id}
              style={{
                display: "flex", alignItems: "center", gap: 8,
                fontSize: "0.78rem", fontWeight: 600,
                color: passed ? "#16a34a" : "#94a3b8",
                transition: "color 0.2s ease",
              }}
            >
              <span style={{
                width: 16, height: 16, borderRadius: "50%", flexShrink: 0,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "0.65rem", fontWeight: 900,
                background: passed ? "#dcfce7" : "#f1f5f9",
                border: `1.5px solid ${passed ? "#86efac" : "#e2e8f0"}`,
                color: passed ? "#16a34a" : "#cbd5e1",
                transition: "all 0.2s ease",
              }}>
                {passed ? "✓" : "·"}
              </span>
              {rule.label}
            </div>
          );
        })}
      </div>

      {/* All passed indicator */}
      {allPassed && (
        <div style={{
          marginTop: 10, padding: "6px 10px",
          background: "#f0fdf4", border: "1px solid #bbf7d0",
          borderRadius: 8, color: "#16a34a",
          fontSize: "0.75rem", fontWeight: 800,
          display: "flex", alignItems: "center", gap: 6,
        }}>
          ✓ Password meets all requirements
        </div>
      )}
    </div>
  );
}

export default PasswordStrengthIndicator;
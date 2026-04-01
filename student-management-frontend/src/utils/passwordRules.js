// ─────────────────────────────────────────────────────────────
// passwordRules.js
// Purpose : Single source of truth for password validation rules.
//           Used by RegisterPage, UsersPage (change password),
//           and PasswordStrengthIndicator.
//           Backend mirrors these same rules in AuthServiceImpl.
// ─────────────────────────────────────────────────────────────

export const PASSWORD_RULES = [
  {
    id:      "minLength",
    label:   "At least 8 characters",
    test:    (pwd) => pwd.length >= 8,
  },
  {
    id:      "maxLength",
    label:   "No more than 32 characters",
    test:    (pwd) => pwd.length <= 32,
  },
  {
    id:      "uppercase",
    label:   "At least one uppercase letter (A-Z)",
    test:    (pwd) => /[A-Z]/.test(pwd),
  },
  {
    id:      "lowercase",
    label:   "At least one lowercase letter (a-z)",
    test:    (pwd) => /[a-z]/.test(pwd),
  },
  {
    id:      "digit",
    label:   "At least one digit (0-9)",
    test:    (pwd) => /[0-9]/.test(pwd),
  },
  {
    id:      "special",
    label:   "At least one special character (@#$%^&+=!)",
    test:    (pwd) => /[@#$%^&+=!]/.test(pwd),
  },
  {
    id:      "noSpaces",
    label:   "No spaces allowed",
    test:    (pwd) => !/\s/.test(pwd),
  },
];

// Returns null if valid, or an error message string if invalid
export const validatePassword = (pwd) => {
  for (const rule of PASSWORD_RULES) {
    if (!rule.test(pwd)) return rule.label + " is required.";
  }
  return null;
};
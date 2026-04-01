// ─────────────────────────────────────────────────────────────
// validate.js
// Change  : case "course" renamed to case "courseId"
//           to match the updated Student model field.
// ─────────────────────────────────────────────────────────────

const currentYear = new Date().getFullYear();

// Validates a single field. Call this on every change/blur.
export function validateField(name, value, form = {}) {
  switch (name) {

    case "name":
      if (!value.trim())           return "Name is required.";
      if (value.trim().length < 3) return "Name must be at least 3 characters.";
      return "";

    case "email":
      if (!value.trim())           return "Email is required.";
      if (!value.includes("@") || !value.includes("."))
                                   return "Enter a valid email address.";
      return "";

    case "phone":
      if (!value.trim())           return "Phone number is required.";
      if (!/^\d{10}$/.test(value.trim()))
                                   return "Phone must be exactly 10 digits.";
      return "";

    case "address":
      if (!value.trim())           return "Address is required.";
      return "";

    case "dateOfBirth":
      if (!value.trim())           return "Date of birth is required.";
      if (!/^\d{2}-\d{2}-\d{4}$/.test(value.trim()))
                                   return "Format must be DD-MM-YYYY.";
      return "";

    case "gender":
      if (!value)                  return "Please select a gender.";
      return "";

    // ── CHANGE: was "course" — now "courseId" to match Student model ──
    case "courseId":
      if (!value)                  return "Please select a course.";
      return "";

    case "enrollmentYear": {
      const year = parseInt(value);
      if (!value)                             return "Enrollment year is required.";
      if (isNaN(year) || year < 2000 || year > currentYear)
                                              return `Year must be between 2000 and ${currentYear}.`;
      return "";
    }

    case "percentage": {
      const pct = parseFloat(value);
      if (value === "")            return "Percentage is required.";
      if (isNaN(pct) || pct < 0 || pct > 100)
                                   return "Percentage must be between 0 and 100.";
      return "";
    }

    case "parentName":
      if (!value || !value.trim())       return "Parent name is required.";
      if (value.trim().length < 3)       return "Parent name must be at least 3 characters.";
      return "";

    case "bloodGroup":
      if (!value)                  return "Please select a blood group.";
      return "";

    case "nationality":
      if (!value)                  return "Please select a nationality.";
      return "";

    case "aadharNumber":
      if (!value || !value.trim())       return "Aadhar number is required.";
      if (!/^\d{12}$/.test(value.trim())) return "Aadhar number must be exactly 12 digits.";
      return "";

    default:
      return "";
  }
}

// Full-form validation on submit — reuses validateField for each key.
function validateStudent(form) {
  const errors = {};
  Object.keys(form).forEach((field) => {
    const msg = validateField(field, form[field], form);
    if (msg) errors[field] = msg;
  });
  return errors;
}

export default validateStudent;
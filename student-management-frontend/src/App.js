import { useState, useEffect, useCallback } from "react";
import "./App.css";

import Sidebar from "./components/Sidebar";
import HomePage from "./components/HomePage";
import AddStudent from "./components/AddStudent";
import StudentList from "./components/StudentList";
import EditStudent from "./components/EditStudent";
import ReportsPage from "./components/ReportsPage";
// import LoginPage from "./components/LoginPage";
// import RegisterPage from "./components/RegisterPage";
import UsersPage from "./components/UsersPage";
import ProfileModal from "./components/ProfileModal";
import StudentService from "./services/StudentService";
import AuthService from "./services/AuthService";
// import ArchivedStudents from "./components/ArchivedStudents";
import CoursesPage from "./components/CoursesPage";
import EmailTemplatePage from "./components/EmailTemplatePage";
import FieldConfigPage from "./components/FieldConfigPage";

// Add this import:
import LandingPage from "./components/LandingPage";

const PAGE_META = {
  ADD: { tag: "Registration", title: "Add New Student" },
  VIEW: { tag: "Records", title: "All Students" },
  EDIT: { tag: "Modification", title: "Edit Student" },
  REPORTS: { tag: "Analytics", title: "Reports" },
  COURSES: { tag: "Administration", title: "Course Management" },
  EMAIL_TEMPLATES: { tag: "Administration", title: "Email Templates" },
  FIELD_CONFIG: { tag: "Administration", title: "Field Configuration" },
};

window.fireToast = function (message, type) {
  const existing = document.getElementById("__edutrack_toast__");
  if (existing) {
    clearTimeout(existing.__timer);
    existing.remove();
  }
  const el = document.createElement("div");
  el.id = "__edutrack_toast__";

  const isSuccess = type === "success";
  el.style.cssText = `
    position: fixed !important;
    top: 20px !important;
    right: 20px !important;
    z-index: 999999 !important;
    display: flex !important;
    align-items: center !important;
    gap: 8px !important;
    padding: 12px 20px !important;
    border-radius: 10px !important;
    font-size: 14px !important;
    font-weight: 600 !important;
    font-family: inherit !important;
    min-width: 260px !important;
    box-shadow: 0 6px 24px rgba(0,0,0,0.25) !important;
    background: ${
      isSuccess
        ? "linear-gradient(135deg, #10b981, #059669)"
        : "linear-gradient(135deg, #ef4444, #dc2626)"
    } !important;
    color: #fff !important;
    opacity: 1 !important;
    transform: translateX(0) !important;
    transition: opacity 0.3s ease, transform 0.3s ease !important;
    pointer-events: none !important;
  `;

  el.innerHTML = `<span style="font-size:16px">${isSuccess ? "✓" : "✕"}</span>${message}`;
  document.body.appendChild(el);

  el.__timer = setTimeout(() => {
    el.style.opacity = "0";
    el.style.transform = "translateX(20px)";
    setTimeout(() => el.remove(), 300);
  }, 3000);
};

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(AuthService.isLoggedIn());
  const [role, setRole] = useState(AuthService.getRole());
  const [authUser, setAuthUser] = useState(AuthService.getUsername());
  const [isDark, setIsDark] = useState(false);
  const [showUsers, setShowUsers] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [currentPage, setCurrentPage] = useState("HOME");
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedStudentForEdit, setSelectedStudentForEdit] = useState(null);
  // const [showRegister, setShowRegister] = useState(false);

  const toggleDark = () => {
    const next = !isDark;
    setIsDark(next);
    document.body.classList.toggle("dark", next);
  };

  const handleLoginSuccess = (data) => {
    setIsLoggedIn(true);
    setRole(data.role);
    setAuthUser(data.username);
  };

  const handleLogout = async () => {
    const name = authUser;
    await AuthService.logout();
    setIsLoggedIn(false);
    setRole(null);
    setAuthUser(null);
    setCurrentPage("HOME");
    setStudents([]);
    window.fireToast(`Goodbye, ${name}. You've been logged out.`, "success");
  };

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const data = await StudentService.getAllStudents();
      setStudents(Array.isArray(data) ? data : []);
    } catch {
      window.fireToast("Could not connect to backend.", "error");
      setStudents([]);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (isLoggedIn) fetchStudents();
  }, [isLoggedIn]); // eslint-disable-line

  // All child components receive this as onToast / onError / onSuccess
  const showToast = useCallback((message, type) => {
    window.fireToast(message, type);
  }, []);

  const handleSuccess = (message, type) => {
    window.fireToast(message, type);
    fetchStudents();
  };

  const handleEditFromTable = (student) => {
    setSelectedStudentForEdit(student);
    setCurrentPage("EDIT");
  };

  const DarkToggleFloat = () => (
    <button
      onClick={toggleDark}
      style={{
        position: "fixed",
        top: 14,
        right: 16,
        zIndex: 200,
        background: "rgba(255,255,255,0.15)",
        border: "1px solid rgba(255,255,255,0.25)",
        borderRadius: "8px",
        cursor: "pointer",
        fontSize: "1rem",
        padding: "5px 10px",
        lineHeight: 1,
      }}
    >
      {isDark ? "☀️" : "🌙"}
    </button>
  );

  // Replace the entire !isLoggedIn block with this:
  if (!isLoggedIn) {
    return (
      <>
        <LandingPage onLoginSuccess={handleLoginSuccess} />
        {/* Dark toggle still floats over the landing screen */}
        <button
          onClick={toggleDark}
          style={{
            position: "fixed",
            top: 14,
            right: 16,
            zIndex: 200,
            background: "rgba(255,255,255,0.15)",
            border: "1px solid rgba(255,255,255,0.25)",
            borderRadius: "8px",
            cursor: "pointer",
            fontSize: "1rem",
            padding: "5px 10px",
            lineHeight: 1,
          }}
        >
          {isDark ? "☀️" : "🌙"}
        </button>
      </>
    );
  }

  return (
    <>
      <div className="app-layout">
        <Sidebar
          currentPage={currentPage}
          onNavigate={setCurrentPage}
          role={role}
          username={authUser}
          onLogout={handleLogout}
          isDark={isDark}
          onToggleDark={toggleDark}
          onOpenUsers={() => setShowUsers(true)}
          onOpenProfile={() => setShowProfile(true)}
        />

        <div className="app-main">
          {currentPage === "HOME" && (
            <HomePage
              // students={students}
              onNavigate={setCurrentPage}
              role={role}
            />
          )}

          {currentPage !== "HOME" && (
            <div className="section">
              <div className="section-header">
                <div className="section-tag">{PAGE_META[currentPage].tag}</div>
                <div className="section-title">
                  {PAGE_META[currentPage].title}
                </div>
              </div>
              {currentPage === "ADD" && (
                <AddStudent onSuccess={handleSuccess} onError={showToast} />
              )}
              {currentPage === "VIEW" && (
                <StudentList
                  students={students}
                  loading={loading}
                  onRefresh={fetchStudents}
                  onToast={showToast}
                  onEdit={handleEditFromTable}
                  role={role}
                />
              )}
              {currentPage === "REPORTS" && <ReportsPage role={role} />}
              {currentPage === "EDIT" && (
                <EditStudent
                  students={students}
                  preSelectedStudent={selectedStudentForEdit}
                  onSuccess={(msg, type) => {
                    setSelectedStudentForEdit(null);
                    handleSuccess(msg, type);
                  }}
                  onError={showToast}
                />
              )}
              {/* {currentPage === "DELETE" && (
                <DeleteStudent students={students} onSuccess={handleSuccess} />
              )} */}
              {/* ARCHIVE — replaces DELETE, ADMIN only */}
              {/* {currentPage === "ARCHIVE" && role === "ADMIN" && (
                <ArchivedStudents
                  students={students}
                  onSuccess={handleSuccess}
                  onRefresh={fetchStudents}
                />
              )} */}
              {/* Inside the page routing section: */}
              {currentPage === "COURSES" && role === "ADMIN" && (
                <CoursesPage onToast={showToast} />
              )}

              {currentPage === "EMAIL_TEMPLATES" && role === "ADMIN" && (
                <EmailTemplatePage onToast={showToast} />
              )}

              {currentPage === "FIELD_CONFIG" && role === "ADMIN" && (
                <FieldConfigPage onToast={showToast} />
              )}
            </div>
          )}

          <footer className="footer">
            © {new Date().getFullYear()} <span>EduTrack — Incresol</span>. All
            rights reserved.
          </footer>
        </div>
      </div>

      {showUsers && role === "ADMIN" && (
        <UsersPage onClose={() => setShowUsers(false)} />
      )}

      {showProfile && (
        <ProfileModal
          onClose={() => setShowProfile(false)}
          onLogout={handleLogout}
          onToast={showToast}
        />
      )}
    </>
  );
}

export default App;

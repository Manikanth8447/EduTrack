// ─────────────────────────────────────────────────────────────
// Sidebar.js (UPDATED)
// ─────────────────────────────────────────────────────────────

import { useState } from "react";

const ALL_NAV_ITEMS = [
  { key: "HOME", label: "Home", icon: "🏠", roles: ["ADMIN", "VIEWER"] },
  { key: "ADD", label: "Add Student", icon: "➕", roles: ["ADMIN"] },
  {
    key: "VIEW",
    label: "All Students",
    icon: "📋",
    roles: ["ADMIN", "VIEWER"],
  },
  { key: "REPORTS", label: "Reports", icon: "📊", roles: ["ADMIN", "VIEWER"] },

  // // ✅ ADD THIS LINE
  // { key: "DELETE",  label: "Delete Students", icon: "🗑️", roles: ["ADMIN"] },
];

function SidebarContent({
  navItems,
  currentPage,
  handleNav,
  role,
  username,
  onLogout,
  isDark,
  onToggleDark,
  onOpenUsers,
  onOpenProfile,
}) {
  return (
    <div className="sidebar-inner">
      <div className="sidebar-brand" onClick={() => handleNav("HOME")}>
        <div className="sidebar-brand-icon">
          <div className="sidebar-brand-dot" />
        </div>
        <div>
          <div className="sidebar-brand-name">EduTrack</div>
          <div className="sidebar-brand-sub">Incresol</div>
        </div>
      </div>

      <div className="sidebar-divider" />

      <div className="sidebar-nav">
        <div className="sidebar-section-label">Menu</div>

        {navItems.map((item) => (
          <button
            key={item.key}
            className={`sidebar-item ${currentPage === item.key ? "active" : ""}`}
            onClick={() => handleNav(item.key)}
          >
            <span className="sidebar-item-icon">{item.icon}</span>
            {item.label}
          </button>
        ))}

        {role === "ADMIN" && (
          <>
            <div
              className="sidebar-divider"
              style={{ margin: "12px 16px 0" }}
            />
            <div className="sidebar-section-label" style={{ marginTop: 10 }}>
              Admin
            </div>
            <button className="sidebar-item" onClick={onOpenUsers}>
              <span className="sidebar-item-icon">👥</span>
              Users
            </button>
            {/* <button
              className={`sidebar-item ${currentPage === "ARCHIVE" ? "active" : ""}`}
              onClick={() => handleNav("ARCHIVE")}
            >
              <span className="sidebar-item-icon">🗂️</span>
              Archived Students
            </button> */}
            {role === "ADMIN" && (
              <button
                className={`sidebar-item ${currentPage === "COURSES" ? "active" : ""}`}
                onClick={() => handleNav("COURSES")} // ← was setCurrentPage("COURSES")
              >
                <span className="sidebar-item-icon">📚</span>
                Courses
              </button>
            )}
            {role === "ADMIN" && (
              <button
                className={`sidebar-item ${currentPage === "EMAIL_TEMPLATES" ? "active" : ""}`}
                onClick={() => handleNav("EMAIL_TEMPLATES")}
              >
                <span className="sidebar-item-icon">✉️</span>
                Email Templates
              </button>
            )}
            {role === "ADMIN" && (
              <button
                className={`sidebar-item ${currentPage === "FIELD_CONFIG" ? "active" : ""}`}
                onClick={() => handleNav("FIELD_CONFIG")}
              >
                <span className="sidebar-item-icon">⚙️</span>
                Field Config
              </button>
            )}
          </>
        )}
      </div>

      <div className="sidebar-bottom">
        <div
          className="sidebar-user"
          onClick={onOpenProfile}
          style={{ cursor: "pointer" }}
        >
          <div className="sidebar-avatar">
            {username ? username.charAt(0).toUpperCase() : "?"}
          </div>
          <div className="sidebar-user-info">
            <div className="sidebar-username">{username}</div>
            <div
              className={`sidebar-role ${role === "ADMIN" ? "admin" : "viewer"}`}
            >
              {role}
            </div>
          </div>
        </div>

        <div className="sidebar-controls">
          <button className="sidebar-logout" onClick={onLogout}>
            Logout
          </button>

          <button
            className="sidebar-darkbtn"
            onClick={onToggleDark}
            title={isDark ? "Light Mode" : "Dark Mode"}
          >
            {isDark ? "☀️" : "🌙"}
          </button>
        </div>
      </div>
    </div>
  );
}

function Sidebar(props) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = ALL_NAV_ITEMS.filter(
    (item) => !props.role || item.roles.includes(props.role),
  );

  const handleNav = (key) => {
    props.onNavigate(key);
    setMobileOpen(false);
  };

  const sharedProps = {
    navItems,
    currentPage: props.currentPage,
    handleNav,
    role: props.role,
    username: props.username,
    onLogout: props.onLogout,
    isDark: props.isDark,
    onToggleDark: props.onToggleDark,
    onOpenUsers: () => {
      props.onOpenUsers();
      setMobileOpen(false);
    },
    onOpenProfile: props.onOpenProfile,
  };

  return (
    <>
      <aside className="sidebar-desktop">
        <SidebarContent {...sharedProps} />
      </aside>

      <div className="sidebar-mobile-bar">
        <div className="sidebar-mobile-brand" onClick={() => handleNav("HOME")}>
          <div className="sidebar-brand-dot" />
          <span>EduTrack</span>
        </div>

        <div style={{ display: "flex", gap: 8 }}>
          <button className="sidebar-darkbtn" onClick={props.onToggleDark}>
            {props.isDark ? "☀️" : "🌙"}
          </button>

          <button
            className="sidebar-hamburger"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? "✕" : "☰"}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="sidebar-overlay" onClick={() => setMobileOpen(false)}>
          <aside
            className="sidebar-drawer"
            onClick={(e) => e.stopPropagation()}
          >
            <SidebarContent {...sharedProps} />
          </aside>
        </div>
      )}
    </>
  );
}

export default Sidebar;

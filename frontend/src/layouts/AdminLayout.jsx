/**
 * AdminLayout.jsx - Wraps all /admin/* pages with sidebar + navbar.
 * Verifies the JWT cookie via /api/auth/me on mount.
 * Allowed roles: superadmin, admin, it-team
 *
 * Layout: header (full-width) above sidebar+content row.
 */
import { useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import AdminSidebar from "../components/admin/AdminSidebar";
import AdminNavbar  from "../components/admin/AdminNavbar";
import { useAuthGuard } from "../hooks/useAuth";

const ADMIN_ROLES = ["superadmin", "admin", "it-team"];

const PAGE_TITLES = {
  "/admin/dashboard":          "Dashboard Overview",
  "/admin/students":           "Student Management",
  "/admin/programmes":         "Manage Programmes",
  "/admin/applications":       "Application Management",
  "/admin/batches":            "Training & Batches",
  "/admin/assignments":        "Assignments & Projects",
  "/admin/mentors":            "Mentors & Trainers",
  "/admin/certificates":       "Certificate Management",
  "/admin/payments":           "Payments & Transactions",
  "/admin/reports":            "Reports & Analytics",
  "/admin/website":            "Website Content",
  "/admin/hero":               "Hero Section",
  "/admin/programme-pages":    "Programme Pages",
  "/admin/course-applications":"Course Applications",
  "/admin/settings":           "Settings",
};

export default function AdminLayout() {
  const [collapsed,  setCollapsed]  = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { pathname } = useLocation();
  const navigate     = useNavigate();
  const title        = PAGE_TITLES[pathname] || "Admin";

  const { user, loading, authorized } = useAuthGuard(ADMIN_ROLES);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--bg)" }}>
        <div className="w-6 h-6 rounded-full border-2 animate-spin"
          style={{ borderColor: "var(--primary)", borderTopColor: "transparent" }} />
      </div>
    );
  }

  if (!authorized) {
    navigate("/login", { replace: true });
    return null;
  }

  return (
    /* Outer column: header on top, sidebar+content below */
    <div className="h-screen flex flex-col overflow-hidden" style={{ background: "var(--bg)" }}>

      {/* Full-width header */}
      <AdminNavbar
        title={title}
        user={user}
        onToggleSidebar={() => setCollapsed((p) => !p)}
        onToggleMobile={() => setMobileOpen((p) => !p)}
      />

      {/* Sidebar + main content row */}
      <div className="flex flex-1 min-h-0 overflow-hidden">
        <AdminSidebar
          collapsed={collapsed}
          setCollapsed={setCollapsed}
          mobileOpen={mobileOpen}
          closeMobile={() => setMobileOpen(false)}
          user={user}
        />
        <main
          className="flex-1 overflow-y-auto p-5 lg:p-7 min-w-0"
          style={{ background: "var(--bg)" }}
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
}

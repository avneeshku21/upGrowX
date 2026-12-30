/**
 * StudentLayout.jsx
 * Wraps all /student/* pages with a sidebar and top header.
 * Redirects to /login if no student session exists.
 */

import { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, BookOpen, ClipboardList, Calendar,
  CreditCard, BadgeCheck, Award, User, HelpCircle,
  ChevronLeft, ChevronRight, X, Menu, LogOut, Bell,
} from "lucide-react";
import { getSession, clearSession } from "../hooks/useStudentStore";
import ThemeToggle from "../components/common/ThemeToggle";

const NAV = [
  { label: "Dashboard",         path: "/student/dashboard",    icon: LayoutDashboard },
  { label: "My Programmes",     path: "/student/programmes",   icon: BookOpen        },
  { label: "Assignments",       path: "/student/assignments",  icon: ClipboardList   },
  { label: "Attendance",        path: "/student/attendance",   icon: Calendar        },
  { label: "Fees & Receipts",   path: "/student/fees",         icon: CreditCard      },
  { label: "ID Card",           path: "/student/id-card",      icon: BadgeCheck      },
  { label: "Certificates",      path: "/student/certificates", icon: Award           },
  { label: "Profile",           path: "/student/profile",      icon: User            },
  { label: "Support",           path: "/student/support",      icon: HelpCircle      },
];

function NavItem({ item, collapsed }) {
  const { icon: Icon, label, path } = item;
  return (
    <NavLink
      to={path}
      title={collapsed ? label : undefined}
      className={({ isActive }) =>
        `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all duration-150 ${
          isActive ? "text-white" : ""
        }`
      }
      style={({ isActive }) => isActive ? { background: "var(--primary)", color: "#fff" } : {}}
      onMouseEnter={(e) => { if (!e.currentTarget.getAttribute("aria-current")) e.currentTarget.style.background = "var(--surface-hover)"; }}
      onMouseLeave={(e) => { if (!e.currentTarget.getAttribute("aria-current")) e.currentTarget.style.background = ""; }}
    >
      <Icon size={18} className="shrink-0" style={{ color: "inherit" }} />
      {!collapsed && <span className="truncate font-medium" style={{ color: "inherit" }}>{label}</span>}
    </NavLink>
  );
}

function SidebarContent({ collapsed, setCollapsed, closeMobile, isMobile, student }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    clearSession();
    navigate("/login");
  };

  return (
    <div className="flex flex-col h-full">
      {/* Logo + toggle */}
      <div className="flex items-center justify-between px-4 py-4 border-b" style={{ borderColor: "var(--border)" }}>
        {!collapsed && (
          <Link to="/student/dashboard" className="flex items-center gap-2.5">
            <span className="flex items-center justify-center w-8 h-8 rounded-lg on-primary text-xs font-bold font-heading" style={{ background: "var(--primary)" }}>GM</span>
            <div>
              <p className="font-heading font-semibold text-sm leading-tight" style={{ color: "var(--text)" }}>GrowMoreX</p>
              <p className="text-[10px]" style={{ color: "var(--text-muted)" }}>Student Portal</p>
            </div>
          </Link>
        )}
        {collapsed && (
          <span className="flex items-center justify-center w-8 h-8 rounded-lg on-primary text-xs font-bold mx-auto font-heading" style={{ background: "var(--primary)" }}>GM</span>
        )}
        <button
          onClick={isMobile ? closeMobile : () => setCollapsed((p) => !p)}
          className="p-1.5 rounded-lg transition-colors ml-auto"
          style={{ color: "var(--text-muted)" }}
          onMouseEnter={(e) => (e.currentTarget.style.color = "var(--text)")}
          onMouseLeave={(e) => (e.currentTarget.style.color = "var(--text-muted)")}
        >
          {isMobile ? <X size={16} /> : collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      {/* Nav items */}
      <nav className="flex-1 overflow-y-auto py-4 px-2 flex flex-col gap-0.5">
        {NAV.map((item) => <NavItem key={item.path} item={item} collapsed={collapsed} />)}
      </nav>

      {/* Student info + logout */}
      <div className="px-3 py-4 border-t" style={{ borderColor: "var(--border)" }}>
        {!collapsed ? (
          <div>
            <div className="flex items-center gap-3 p-3 rounded-xl mb-2" style={{ background: "var(--surface-hover)" }}>
              <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold on-primary shrink-0 font-heading" style={{ background: "var(--primary)" }}>
                {student?.name?.charAt(0) || "S"}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium truncate" style={{ color: "var(--text)" }}>{student?.name || "Student"}</p>
                <p className="text-[10px] truncate" style={{ color: "var(--text-muted)" }}>{student?.studentId}</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 w-full px-3 py-2 text-xs rounded-lg transition-colors"
              style={{ color: "var(--error)" }}
              onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(239,68,68,0.08)")}
              onMouseLeave={(e) => (e.currentTarget.style.background = "")}
            >
              <LogOut size={14} /> Log Out
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2">
            <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold on-primary font-heading" style={{ background: "var(--primary)" }}>
              {student?.name?.charAt(0) || "S"}
            </div>
            <button onClick={handleLogout} className="p-1.5 rounded-lg" style={{ color: "var(--error)" }}>
              <LogOut size={14} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/* ── Guard: redirect if no student session ───────────────────────── */
function StudentGuard({ children }) {
  const navigate = useNavigate();
  const session  = getSession();
  if (!session) {
    // Use setTimeout to avoid "navigate during render" warning
    setTimeout(() => navigate("/login", { replace: true }), 0);
    return null;
  }
  return children;
}

/* ── Main layout ─────────────────────────────────────────────────── */
export default function StudentLayout() {
  const [collapsed,  setCollapsed]  = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const session = getSession();

  return (
    <StudentGuard>
      <div className="flex h-screen overflow-hidden" style={{ background: "var(--bg)" }}>
        {/* Desktop sidebar */}
        <aside
          className="hidden md:flex flex-col h-screen border-r shrink-0 transition-all duration-300"
          style={{ width: collapsed ? "64px" : "240px", background: "var(--surface)", borderColor: "var(--border)" }}
        >
          <SidebarContent collapsed={collapsed} setCollapsed={setCollapsed} isMobile={false} closeMobile={() => {}} student={session} />
        </aside>

        {/* Mobile overlay */}
        {mobileOpen && (
          <div className="fixed inset-0 z-40 md:hidden" style={{ background: "rgba(0,0,0,0.5)" }} onClick={() => setMobileOpen(false)} />
        )}

        {/* Mobile sidebar */}
        <aside
          className="fixed left-0 top-0 h-full z-50 md:hidden flex flex-col border-r transition-transform duration-300"
          style={{ width: "240px", background: "var(--surface)", borderColor: "var(--border)", transform: mobileOpen ? "translateX(0)" : "translateX(-100%)" }}
        >
          <SidebarContent collapsed={false} setCollapsed={setCollapsed} isMobile closeMobile={() => setMobileOpen(false)} student={session} />
        </aside>

        {/* Main area */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          {/* Top navbar */}
          <header
            className="shrink-0 flex items-center justify-between gap-4 px-5 py-3 border-b"
            style={{ background: "var(--surface)", borderColor: "var(--border)" }}
          >
            <button
              onClick={() => setMobileOpen((p) => !p)}
              className="md:hidden p-2 rounded-lg"
              style={{ color: "var(--text-muted)" }}
            >
              <Menu size={18} />
            </button>

            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold truncate" style={{ color: "var(--text)" }}>
                Welcome, {session?.name?.split(" ")[0]} 👋
              </p>
              <p className="text-xs" style={{ color: "var(--text-muted)" }}>ID: {session?.studentId}</p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <ThemeToggle />
              <Link
                to="/student/support"
                className="flex items-center justify-center w-8 h-8 rounded-lg border transition-all"
                style={{ borderColor: "var(--border)", color: "var(--text-muted)" }}
                title="Support"
                onMouseEnter={(e) => { e.currentTarget.style.borderColor = "var(--accent)"; e.currentTarget.style.color = "var(--accent)"; }}
                onMouseLeave={(e) => { e.currentTarget.style.borderColor = "var(--border)";  e.currentTarget.style.color = "var(--text-muted)"; }}
              >
                <Bell size={15} />
              </Link>
            </div>
          </header>

          {/* Page content */}
          <main className="flex-1 overflow-y-auto p-5 lg:p-7">
            <Outlet />
          </main>
        </div>
      </div>
    </StudentGuard>
  );
}


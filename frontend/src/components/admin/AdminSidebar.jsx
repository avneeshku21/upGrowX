/**
 * AdminSidebar.jsx
 * Collapsible on desktop ≥1024px (icon-only), drawer below 1024px.
 * Props: collapsed, setCollapsed, mobileOpen, closeMobile, user
 */
import { useEffect } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  LayoutDashboard, Users, BookOpen, FileText,
  Layers, ClipboardList, UserCheck, Award,
  CreditCard, BarChart2, Globe, Settings,
  ChevronLeft, ChevronRight, X,
} from "lucide-react";

const NAV_GROUPS = [
  {
    label: "Main",
    items: [
      { label: "Overview",               path: "/admin/dashboard",    icon: LayoutDashboard },
      { label: "Students",               path: "/admin/students",     icon: Users           },
      { label: "Manage Programmes",      path: "/admin/programmes",   icon: BookOpen        },
      { label: "Applications",           path: "/admin/applications", icon: FileText        },
    ],
  },
  {
    label: "Academic Management",
    items: [
      { label: "Training & Batches",     path: "/admin/batches",      icon: Layers          },
      { label: "Assignments & Projects", path: "/admin/assignments",  icon: ClipboardList   },
      { label: "Mentors & Trainers",     path: "/admin/mentors",      icon: UserCheck       },
      { label: "Certificates",           path: "/admin/certificates", icon: Award           },
    ],
  },
  {
    label: "Business Management",
    items: [
      { label: "Payments",               path: "/admin/payments",     icon: CreditCard      },
      { label: "Reports & Analytics",    path: "/admin/reports",      icon: BarChart2       },
    ],
  },
  {
    label: "Website Management",
    items: [
      { label: "Website Content",        path: "/admin/website",               icon: Globe      },
      { label: "Hero Section",           path: "/admin/hero",                  icon: Layers     },
      { label: "Programme Pages",        path: "/admin/programme-pages",       icon: BookOpen   },
      { label: "Course Applications",    path: "/admin/course-applications",   icon: FileText   },
      { label: "Settings",               path: "/admin/settings",              icon: Settings   },
    ],
  },
];

/* Single nav item */
function NavItem({ item, collapsed, onSelect }) {
  const { icon: Icon, label, path } = item;
  return (
    <NavLink
      to={path}
      onClick={onSelect}
      title={collapsed ? label : undefined}
      className={({ isActive }) =>
        `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all duration-150 group relative
        ${isActive ? "text-white" : "text-brand-muted hover:text-white"}`
      }
      style={({ isActive }) =>
        isActive ? { background: "var(--primary)", color: "#fff" } : {}
      }
      onMouseEnter={(e) => {
        if (!e.currentTarget.classList.contains("active")) {
          e.currentTarget.style.background = "rgba(255,255,255,0.05)";
        }
      }}
      onMouseLeave={(e) => {
        if (e.currentTarget.style.background !== "var(--primary)") {
          e.currentTarget.style.background = "";
        }
      }}
    >
      <Icon size={18} className="shrink-0" />
      {!collapsed && <span className="truncate font-medium">{label}</span>}
    </NavLink>
  );
}

/* Sidebar inner content */
function SidebarContent({ collapsed, setCollapsed, closeMobile, isMobile, user }) {
  const { pathname } = useLocation();

  // Close mobile drawer whenever the route changes
  useEffect(() => {
    if (isMobile) closeMobile();
  }, [pathname]); // eslint-disable-line react-hooks/exhaustive-deps

  const displayName    = user?.name  || "Admin User";
  const displayEmail   = user?.email || "admin@growmorex.in";
  const displayInitial = displayName.charAt(0).toUpperCase();
  const displayRole    = user?.role  || "";

  return (
    <div className="flex flex-col h-full">
      {/* Logo + toggle */}
      <div className="flex items-center justify-between px-4 py-4 border-b shrink-0" style={{ borderColor: "var(--border)" }}>
        {!collapsed && (
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="flex items-center justify-center w-8 h-8 rounded-lg text-white text-xs font-bold font-heading shrink-0" style={{ background: "var(--primary)" }}>GM</span>
            <div className="min-w-0">
              <p className="text-white font-heading font-semibold text-sm leading-tight truncate">GrowMoreX</p>
              <p className="text-[10px] truncate" style={{ color: "var(--text-muted)" }}>Admin Panel</p>
            </div>
          </div>
        )}
        {collapsed && (
          <span className="flex items-center justify-center w-8 h-8 rounded-lg text-white text-xs font-bold mx-auto font-heading" style={{ background: "var(--primary)" }}>GM</span>
        )}
        <button
          onClick={isMobile ? closeMobile : () => setCollapsed((p) => !p)}
          className="p-1.5 rounded-lg transition-colors ml-auto shrink-0"
          style={{ color: "var(--text-muted)" }}
          onMouseEnter={(e) => (e.currentTarget.style.color = "var(--text)")}
          onMouseLeave={(e) => (e.currentTarget.style.color = "var(--text-muted)")}
          aria-label={isMobile ? "Close sidebar" : (collapsed ? "Expand" : "Collapse")}
        >
          {isMobile ? <X size={16} /> : collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      {/* Nav groups — scrollable, never hides user card */}
      <nav className="flex-1 overflow-y-auto py-4 px-2 flex flex-col gap-5 min-h-0">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            {!collapsed && (
              <p className="text-[10px] font-semibold uppercase tracking-widest px-3 mb-2 font-heading" style={{ color: "var(--text-muted)" }}>
                {group.label}
              </p>
            )}
            <div className="flex flex-col gap-0.5">
              {group.items.map((item) => (
                <NavItem key={item.path} item={item} collapsed={collapsed} onSelect={isMobile ? closeMobile : undefined} />
              ))}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom: real user card */}
      <div className="px-3 py-4 border-t shrink-0" style={{ borderColor: "var(--border)" }}>
        {!collapsed ? (
          <div className="flex items-center gap-3 p-3 rounded-xl min-w-0" style={{ background: "rgba(255,255,255,0.04)" }}>
            <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold font-heading shrink-0" style={{ background: "var(--primary)" }}>
              {displayInitial}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-white text-xs font-medium truncate">{displayName}</p>
              <p className="text-[10px] truncate" style={{ color: "var(--text-muted)" }}>{displayEmail}</p>
              {displayRole && (
                <span className="text-[9px] font-semibold uppercase tracking-wide" style={{ color: "var(--accent)" }}>{displayRole}</span>
              )}
            </div>
          </div>
        ) : (
          <div className="flex justify-center">
            <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold font-heading" style={{ background: "var(--primary)" }}>
              {displayInitial}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function AdminSidebar({ collapsed, setCollapsed, mobileOpen, closeMobile, user }) {
  return (
    <>
      {/* Desktop sidebar — visible lg+ */}
      <aside
        className="hidden lg:flex flex-col h-screen border-r shrink-0 transition-all duration-300"
        style={{ width: collapsed ? "64px" : "240px", background: "var(--surface)", borderColor: "var(--border)" }}
      >
        <SidebarContent collapsed={collapsed} setCollapsed={setCollapsed} isMobile={false} closeMobile={closeMobile} user={user} />
      </aside>

      {/* Mobile drawer overlay — visible below lg */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 lg:hidden"
          style={{ background: "rgba(0,0,0,0.55)", backdropFilter: "blur(2px)" }}
          onClick={closeMobile}
        />
      )}

      {/* Mobile sidebar drawer */}
      <aside
        className={`fixed left-0 top-0 h-full z-50 lg:hidden flex flex-col transition-transform duration-300 border-r`}
        style={{ width: "240px", background: "var(--surface)", borderColor: "var(--border)", transform: mobileOpen ? "translateX(0)" : "translateX(-100%)" }}
      >
        <SidebarContent collapsed={false} setCollapsed={setCollapsed} isMobile closeMobile={closeMobile} user={user} />
      </aside>
    </>
  );
}


/**
 * AdminNavbar.jsx — Top bar: hamburger | page title | search | bell | profile
 * Props: title, user, onToggleSidebar, onToggleMobile
 */
import { useState } from "react";
import { Menu, Search, Bell, ChevronDown, LogOut, User, Settings, X } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { logoutApi } from "../../hooks/useAuth";
import { useDropdown } from "../../hooks/useDropdown";

export default function AdminNavbar({ title = "Dashboard", user, onToggleSidebar, onToggleMobile }) {
  const navigate = useNavigate();
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchVal,  setSearchVal]  = useState("");

  // Two independent dropdowns — only one can be open (we close the other on toggle)
  const profileDD = useDropdown();
  const notifDD   = useDropdown();

  const toggleProfile = () => { notifDD.close();   profileDD.toggle(); };
  const toggleNotif   = () => { profileDD.close(); notifDD.toggle(); };

  const handleLogout = async () => {
    profileDD.close();
    await logoutApi();
    navigate("/login");
  };

  const displayName    = user?.name  || "Admin";
  const displayEmail   = user?.email || "";
  const displayInitial = displayName.charAt(0).toUpperCase();
  const displayRole    = user?.role  || "";

  return (
    <header
      className="flex items-center gap-2 sm:gap-4 px-3 sm:px-5 h-14 shrink-0 border-b"
      style={{ background: "var(--surface)", borderColor: "var(--border)" }}
    >
      {/* Mobile hamburger — visible below lg */}
      <button
        onClick={onToggleMobile}
        className="lg:hidden p-1.5 rounded-lg transition-colors shrink-0"
        style={{ color: "var(--text-muted)" }}
        aria-label="Open sidebar"
      >
        <Menu size={20} />
      </button>

      {/* Desktop collapse toggle — visible lg+ */}
      <button
        onClick={onToggleSidebar}
        className="hidden lg:flex p-1.5 rounded-lg transition-colors shrink-0"
        style={{ color: "var(--text-muted)" }}
        aria-label="Toggle sidebar"
      >
        <Menu size={18} />
      </button>

      {/* Page title */}
      {!searchOpen && (
        <h1 className="font-heading font-semibold text-white text-sm hidden sm:block truncate flex-1 min-w-0">
          {title}
        </h1>
      )}

      {/* Search — desktop always visible, mobile toggleable */}
      {searchOpen ? (
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <div className="relative flex-1">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: "var(--text-muted)" }} />
            <input
              autoFocus
              type="text"
              value={searchVal}
              onChange={(e) => setSearchVal(e.target.value)}
              placeholder="Search…"
              className="w-full pl-9 pr-4 py-1.5 text-xs rounded-lg border"
              style={{ background: "rgba(255,255,255,0.04)", borderColor: "var(--border)", color: "var(--text)" }}
            />
          </div>
          <button onClick={() => { setSearchOpen(false); setSearchVal(""); }} className="p-1.5 shrink-0" style={{ color: "var(--text-muted)" }}>
            <X size={16} />
          </button>
        </div>
      ) : (
        <>
          {/* Desktop search bar */}
          <div className="hidden sm:block flex-1 max-w-xs relative ml-auto sm:ml-4">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: "var(--text-muted)" }} />
            <input
              type="text"
              value={searchVal}
              onChange={(e) => setSearchVal(e.target.value)}
              placeholder="Search..."
              className="w-full pl-9 pr-4 py-1.5 text-xs rounded-lg border"
              style={{ background: "rgba(255,255,255,0.04)", borderColor: "var(--border)", color: "var(--text)" }}
            />
          </div>
          {/* Mobile search icon */}
          <button
            onClick={() => setSearchOpen(true)}
            className="sm:hidden p-1.5 rounded-lg transition-colors ml-auto shrink-0"
            style={{ color: "var(--text-muted)" }}
            aria-label="Search"
          >
            <Search size={18} />
          </button>
        </>
      )}

      {/* Notification bell with dropdown */}
      <div className="relative shrink-0" ref={notifDD.ref}>
        <button
          onClick={toggleNotif}
          className="relative p-2 rounded-lg transition-colors"
          style={{ color: notifDD.open ? "var(--text)" : "var(--text-muted)" }}
          aria-label="Notifications"
        >
          <Bell size={18} />
          <span className="absolute top-1 right-1 w-2 h-2 rounded-full" style={{ background: "var(--primary)" }} />
        </button>

        {notifDD.open && (
          <div
            className="absolute right-0 top-full mt-2 w-64 rounded-[14px] border py-3 shadow-2xl z-50"
            style={{ background: "var(--surface-dropdown)", borderColor: "var(--border)" }}
          >
            <p className="px-4 py-1 text-xs font-semibold text-white mb-1">Notifications</p>
            <p className="px-4 py-3 text-xs" style={{ color: "var(--text-muted)" }}>No new notifications</p>
          </div>
        )}
      </div>

      {/* Profile dropdown */}
      <div className="relative shrink-0" ref={profileDD.ref}>
        <button
          onClick={toggleProfile}
          className="flex items-center gap-2 p-1.5 rounded-lg transition-colors"
          style={{ color: "var(--text-muted)" }}
        >
          <div
            className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold font-heading shrink-0"
            style={{ background: "var(--primary)" }}
          >
            {displayInitial}
          </div>
          <span className="text-xs font-medium text-white hidden sm:block max-w-[90px] truncate">{displayName}</span>
          <ChevronDown size={13} className={`transition-transform duration-200 hidden sm:block shrink-0 ${profileDD.open ? "rotate-180" : ""}`} />
        </button>

        {profileDD.open && (
          <div
            className="absolute right-0 top-full mt-2 w-48 rounded-[14px] border py-1.5 shadow-2xl z-50"
            style={{ background: "var(--surface-dropdown)", borderColor: "var(--border)" }}
          >
            <div className="px-4 py-2 border-b" style={{ borderColor: "var(--border)" }}>
              <p className="text-xs font-semibold text-white truncate">{displayName}</p>
              <p className="text-[10px] truncate" style={{ color: "var(--text-muted)" }}>{displayEmail}</p>
              {displayRole && (
                <span className="inline-block mt-1 text-[9px] px-1.5 py-0.5 rounded font-semibold uppercase tracking-wide"
                  style={{ background: "var(--tint-sm)", color: "var(--accent)" }}>
                  {displayRole}
                </span>
              )}
            </div>
            {[
              { icon: User,     label: "Profile",  path: "/admin/settings" },
              { icon: Settings, label: "Settings", path: "/admin/settings" },
            ].map(({ icon: Icon, label, path }) => (
              <Link
                key={label}
                to={path}
                onClick={profileDD.close}
                className="flex items-center gap-2.5 px-4 py-2.5 text-sm transition-colors"
                style={{ color: "var(--text-muted)" }}
                onMouseEnter={(e) => (e.currentTarget.style.color = "var(--text)")}
                onMouseLeave={(e) => (e.currentTarget.style.color = "var(--text-muted)")}
              >
                <Icon size={14} /> {label}
              </Link>
            ))}
            <div className="border-t mt-1" style={{ borderColor: "var(--border)" }}>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2.5 px-4 py-2.5 text-sm w-full transition-colors"
                style={{ color: "var(--error)" }}
                onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(248,113,113,0.08)")}
                onMouseLeave={(e) => (e.currentTarget.style.background = "")}
              >
                <LogOut size={14} /> Log Out
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}


export default function AdminNavbar({ title = "Dashboard", user, onToggleSidebar, onToggleMobile }) {
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchVal,   setSearchVal]   = useState("");
  const navigate = useNavigate();

  const handleLogout = async () => {
    setProfileOpen(false);
    await logoutApi();
    navigate("/login");
  };

  const displayName   = user?.name  || "Admin";
  const displayEmail  = user?.email || "";
  const displayInitial = displayName.charAt(0).toUpperCase();

  return (
    <header
      className="flex items-center gap-4 px-5 h-14 shrink-0 border-b"
      style={{ background: "var(--surface)", borderColor: "var(--border)" }}
    >
      {/* Mobile hamburger */}
      <button
        onClick={onToggleMobile}
        className="md:hidden p-1.5 rounded-lg transition-colors"
        style={{ color: "var(--text-muted)" }}
        onMouseEnter={(e) => (e.currentTarget.style.color = "var(--text)")}
        onMouseLeave={(e) => (e.currentTarget.style.color = "var(--text-muted)")}
        aria-label="Open sidebar"
      >
        <Menu size={20} />
      </button>

      {/* Desktop collapse toggle */}
      <button
        onClick={onToggleSidebar}
        className="hidden md:flex p-1.5 rounded-lg transition-colors"
        style={{ color: "var(--text-muted)" }}
        onMouseEnter={(e) => (e.currentTarget.style.color = "var(--text)")}
        onMouseLeave={(e) => (e.currentTarget.style.color = "var(--text-muted)")}
        aria-label="Toggle sidebar"
      >
        <Menu size={18} />
      </button>

      {/* Page title */}
      <h1 className="font-heading font-semibold text-white text-sm hidden sm:block">{title}</h1>

      {/* Search — grows to fill space */}
      <div className="flex-1 max-w-xs relative ml-auto sm:ml-4">
        <Search
          size={14}
          className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
          style={{ color: "var(--text-muted)" }}
        />
        <input
          type="text"
          value={searchVal}
          onChange={(e) => setSearchVal(e.target.value)}
          placeholder="Search..."
          className="w-full pl-9 pr-4 py-1.5 text-xs rounded-lg border"
          style={{
            background: "rgba(255,255,255,0.04)",
            borderColor: "var(--border)",
            color: "var(--text)",
          }}
        />
      </div>

      {/* Notification bell */}
      <button
        className="relative p-2 rounded-lg transition-colors"
        style={{ color: "var(--text-muted)" }}
        onMouseEnter={(e) => (e.currentTarget.style.color = "var(--text)")}
        onMouseLeave={(e) => (e.currentTarget.style.color = "var(--text-muted)")}
        aria-label="Notifications"
      >
        <Bell size={18} />
        {/* Badge */}
        <span
          className="absolute top-1 right-1 w-2 h-2 rounded-full"
          style={{ background: "var(--primary)" }}
        />
      </button>

      {/* Profile dropdown */}
      <div className="relative">
        <button
          onClick={() => setProfileOpen((p) => !p)}
          className="flex items-center gap-2 p-1.5 rounded-lg transition-colors"
          style={{ color: "var(--text-muted)" }}
          onMouseEnter={(e) => (e.currentTarget.style.color = "var(--text)")}
          onMouseLeave={(e) => (e.currentTarget.style.color = "var(--text-muted)")}
        >
          <div
            className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold font-heading"
            style={{ background: "var(--primary)" }}
          >
            {displayInitial}
          </div>
          <span className="text-xs font-medium text-white hidden sm:block">{displayName}</span>
          <ChevronDown size={13} className={`transition-transform duration-200 hidden sm:block ${profileOpen ? "rotate-180" : ""}`} />
        </button>

        {profileOpen && (
          <div
            className="absolute right-0 top-full mt-2 w-44 rounded-[14px] border py-1.5 shadow-2xl z-20"
            style={{ background: "var(--surface-dropdown)", borderColor: "var(--border)" }}
          >
            <div className="px-4 py-2 border-b" style={{ borderColor: "var(--border)" }}>
              <p className="text-xs font-semibold text-white">{displayName}</p>
              <p className="text-[10px]" style={{ color: "var(--text-muted)" }}>{displayEmail}</p>
            </div>
            {[
              { icon: User,     label: "Profile",  path: "/admin/settings" },
              { icon: Settings, label: "Settings", path: "/admin/settings" },
            ].map(({ icon: Icon, label, path }) => (
              <Link
                key={label}
                to={path}
                onClick={() => setProfileOpen(false)}
                className="flex items-center gap-2.5 px-4 py-2.5 text-sm transition-colors"
                style={{ color: "var(--text-muted)" }}
                onMouseEnter={(e) => (e.currentTarget.style.color = "var(--text)")}
                onMouseLeave={(e) => (e.currentTarget.style.color = "var(--text-muted)")}
              >
                <Icon size={14} /> {label}
              </Link>
            ))}
            <div className="border-t mt-1" style={{ borderColor: "var(--border)" }}>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2.5 px-4 py-2.5 text-sm w-full transition-colors"
                style={{ color: "var(--error)" }}
                onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(248,113,113,0.08)")}
                onMouseLeave={(e) => (e.currentTarget.style.background = "")}
              >
                <LogOut size={14} /> Log Out
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}


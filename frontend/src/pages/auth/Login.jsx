/**
 * Login.jsx — Unified login page for Students, Admin, SuperAdmin & IT Team.
 *
 * Tab "Student": phone/email + password → /student/dashboard
 * Tab "Admin":   role selector + email + password → /admin/dashboard
 */
import { useState, useCallback, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Eye, EyeOff, Info, CheckCircle, AlertTriangle, Lock, ShieldCheck } from "lucide-react";
import { loginStudent, changePassword, getLockStatus } from "../../hooks/useStudentAuth";
import { setSession } from "../../hooks/useStudentStore";

/* ── Admin role definitions ───────────────────────────────────────── */
const ADMIN_ROLES = [
  { value: "superadmin", label: "SuperAdmin" },
  { value: "admin",      label: "Admin"      },
  { value: "it-team",    label: "IT Team"    },
];

function getAdminCredentials() {
  return [
    { role: "superadmin", email: import.meta.env.VITE_ADMIN_EMAIL    ?? "", password: import.meta.env.VITE_ADMIN_PASSWORD ?? "" },
    { role: "admin",      email: import.meta.env.VITE_ADMIN_EMAIL    ?? "", password: import.meta.env.VITE_ADMIN_PASSWORD ?? "" },
    { role: "it-team",    email: import.meta.env.VITE_ITTEAM_EMAIL   ?? "", password: import.meta.env.VITE_ITTEAM_PASSWORD ?? "" },
  ];
}

/* ── Shared field wrapper ─────────────────────────────────────────── */
function Field({ label, error, hint, children }) {
  return (
    <div>
      <label className="block text-sm font-medium mb-1.5" style={{ color: "var(--text)" }}>
        {label}
      </label>
      {children}
      {hint && !error && (
        <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>{hint}</p>
      )}
      {error && (
        <p className="text-xs mt-1.5 flex items-center gap-1" style={{ color: "var(--error)" }}>
          <AlertTriangle size={11} /> {error}
        </p>
      )}
    </div>
  );
}

/* ── Password field with show/hide ───────────────────────────────── */
function PasswordField({ id, value, onChange, placeholder, error, autoComplete = "current-password" }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input
        id={id}
        type={show ? "text" : "password"}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="input-field pr-11"
        style={{ borderColor: error ? "var(--error)" : undefined }}
        autoComplete={autoComplete}
        spellCheck="false"
        autoCapitalize="none"
        autoCorrect="off"
      />
      <button
        type="button"
        onClick={() => setShow((p) => !p)}
        className="absolute right-3.5 top-1/2 -translate-y-1/2 transition-colors"
        style={{ color: "var(--text-muted)" }}
        onMouseEnter={(e) => (e.currentTarget.style.color = "var(--text)")}
        onMouseLeave={(e) => (e.currentTarget.style.color = "var(--text-muted)")}
        aria-label={show ? "Hide password" : "Show password"}
      >
        {show ? <EyeOff size={16} /> : <Eye size={16} />}
      </button>
    </div>
  );
}

/* ── Card wrapper — module-level to prevent remount on rerender ───── */
function Card({ children }) {
  return (
    <div
      className="w-full max-w-md mx-auto rounded-[24px] border p-8"
      style={{ background: "var(--surface)", borderColor: "var(--border)" }}
    >
      {/* Logo + brand */}
      <div className="flex flex-col items-center mb-6">
        <span
          className="flex items-center justify-center w-12 h-12 rounded-2xl text-sm font-bold font-heading mb-3"
          style={{ background: "var(--primary)", color: "#fff" }}
        >
          GM
        </span>
        <p className="font-heading font-semibold text-base" style={{ color: "var(--text)" }}>
          GrowMoreX
        </p>
      </div>
      {children}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   MAIN PAGE
   ═══════════════════════════════════════════════════════════════════ */
export default function Login() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  /* Active tab: "student" | "admin" */
  const [tab, setTab] = useState(
    searchParams.get("tab") === "admin" ? "admin" : "student"
  );

  /* ══ STUDENT STATE ══════════════════════════════════════════════ */
  const [identifier,  setIdentifier]  = useState("");
  const [password,    setPassword]    = useState("");
  const [loginError,  setLoginError]  = useState("");
  const [locked,      setLocked]      = useState(false);
  const [lockMsg,     setLockMsg]     = useState("");
  const [loggingIn,   setLoggingIn]   = useState(false);

  /* Forced password-change state */
  const [needsChange, setNeedsChange] = useState(false);
  const [currentAcct, setCurrentAcct] = useState(null);
  const [newPass,     setNewPass]     = useState("");
  const [confirmPass, setConfirmPass] = useState("");
  const [changeError, setChangeError] = useState("");
  const [changing,    setChanging]    = useState(false);
  const [changeOk,    setChangeOk]    = useState(false);

  /* ══ ADMIN STATE ════════════════════════════════════════════════ */
  const [adminForm,   setAdminForm]   = useState({ email: "", password: "", role: "superadmin" });
  const [adminErrors, setAdminErrors] = useState({});
  const [adminLoading, setAdminLoading] = useState(false);

  /* Clear expired locks on mount */
  useEffect(() => {
    const { locked: stillLocked } = getLockStatus(identifier || "");
    if (!stillLocked) { setLocked(false); setLockMsg(""); }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  /* Reset field errors when switching tabs */
  const switchTab = (t) => {
    setTab(t);
    setLoginError(""); setLocked(false); setLockMsg("");
    setAdminErrors({});
  };

  /* ── Student: login submit ── */
  const handleStudentLogin = useCallback(async (e) => {
    e.preventDefault();
    setLoginError("");
    if (!identifier.trim() || !password.trim()) {
      setLoginError("Please enter your login details.");
      return;
    }
    const preCheck = getLockStatus(identifier);
    if (preCheck.locked) {
      setLocked(true);
      setLockMsg(`Too many failed attempts. Try again in ${preCheck.remainingMinutes} minute(s).`);
      return;
    }
    setLoggingIn(true);
    try {
      const result = await loginStudent(identifier, password);
      if (!result.success) {
        if (result.locked) { setLocked(true); setLockMsg(result.error); }
        else setLoginError(result.error || "Incorrect login details.");
        return;
      }
      setSession({
        id:        result.account.id,
        studentId: result.account.studentId,
        name:      result.account.fullName,
        email:     result.account.email,
        token:     "st-" + Date.now(),
      });
      if (result.requiresPasswordChange) {
        setCurrentAcct(result.account); setNeedsChange(true);
      } else {
        navigate("/student/dashboard", { replace: true });
      }
    } finally { setLoggingIn(false); }
  }, [identifier, password, navigate]);

  /* ── Student: forced password change ── */
  const handleChangePassword = useCallback(async (e) => {
    e.preventDefault();
    setChangeError("");
    if (newPass.length < 8) { setChangeError("Password must be at least 8 characters."); return; }
    if (newPass !== confirmPass) { setChangeError("Passwords do not match."); return; }
    setChanging(true);
    try {
      const result = await changePassword(currentAcct.id, password, newPass);
      if (!result.success) { setChangeError(result.error); return; }
      setChangeOk(true);
      setTimeout(() => navigate("/student/dashboard", { replace: true }), 1200);
    } finally { setChanging(false); }
  }, [currentAcct, password, newPass, confirmPass, navigate]);

  /* ── Admin: login submit ── */
  const handleAdminLogin = (e) => {
    e.preventDefault();
    const errs = {};
    if (!adminForm.email.trim()) errs.email = "Email is required.";
    else if (!/\S+@\S+\.\S+/.test(adminForm.email)) errs.email = "Enter a valid email address.";
    if (!adminForm.password.trim()) errs.password = "Password is required.";

    if (!errs.email && !errs.password) {
      const match = getAdminCredentials().find(
        (c) => c.email === adminForm.email.trim() &&
               c.password === adminForm.password.trim() &&
               c.role === adminForm.role
      );
      if (!match) errs.password = "Invalid credentials. Please check your email and password.";
    }

    if (Object.keys(errs).length) { setAdminErrors(errs); return; }

    setAdminLoading(true);
    localStorage.setItem("gm-admin-role", adminForm.role);
    setTimeout(() => { navigate("/admin/dashboard"); }, 300);
  };

  /* ─── SUCCESS: password changed ─── */
  if (changeOk) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 py-16" style={{ background: "var(--bg)" }}>
        <Card>
          <div className="flex flex-col items-center gap-3 py-4">
            <div className="w-14 h-14 rounded-full flex items-center justify-center" style={{ background: "rgba(34,197,94,0.14)" }}>
              <CheckCircle size={28} style={{ color: "#22C55E" }} />
            </div>
            <p className="font-heading font-semibold text-white text-lg">Password updated!</p>
            <p className="text-sm text-center" style={{ color: "var(--text-muted)" }}>
              Redirecting to your dashboard…
            </p>
          </div>
        </Card>
      </div>
    );
  }

  /* ─── STEP 2: forced password change ─── */
  if (needsChange) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 py-16" style={{ background: "var(--bg)" }}>
        <Card>
          <h2 className="font-heading font-bold text-xl text-center mb-5" style={{ color: "var(--text)" }}>
            Set New Password
          </h2>
          <div className="flex items-start gap-2.5 p-3.5 rounded-xl border mb-6"
            style={{ background: "rgba(245,158,11,0.08)", borderColor: "rgba(245,158,11,0.3)" }}>
            <Info size={14} style={{ color: "#F59E0B", marginTop: 1, flexShrink: 0 }} />
            <p className="text-xs" style={{ color: "var(--text-muted)" }}>
              You are using a temporary password. Please choose a new password to continue.
            </p>
          </div>
          <form onSubmit={handleChangePassword} noValidate className="flex flex-col gap-5">
            <Field label="New Password" error={changeError} hint="Minimum 8 characters">
              <PasswordField id="new-pass" value={newPass} autoComplete="new-password"
                onChange={(e) => { setNewPass(e.target.value); setChangeError(""); }}
                placeholder="At least 8 characters" error={changeError} />
            </Field>
            <Field label="Confirm New Password"
              error={newPass && confirmPass && newPass !== confirmPass ? "Passwords do not match." : ""}>
              <PasswordField id="confirm-pass" value={confirmPass} autoComplete="new-password"
                onChange={(e) => { setConfirmPass(e.target.value); setChangeError(""); }}
                placeholder="Re-enter new password"
                error={newPass && confirmPass && newPass !== confirmPass ? "mismatch" : ""} />
            </Field>
            {changeError && (
              <p className="text-xs flex items-center gap-1.5" style={{ color: "var(--error)" }}>
                <AlertTriangle size={12} /> {changeError}
              </p>
            )}
            <button type="submit" className="btn-primary w-full" disabled={changing}>
              {changing ? "Updating…" : "Set New Password"}
            </button>
          </form>
        </Card>
      </div>
    );
  }

  /* ─── MAIN LOGIN PAGE ─── */
  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-16" style={{ background: "var(--bg)" }}>
      <Card>
        {/* ── Tab switcher ── */}
        <div
          className="flex rounded-xl p-1 mb-6"
          style={{ background: "var(--surface-raised, var(--bg))", border: "1px solid var(--border)" }}
        >
          <button
            type="button"
            onClick={() => switchTab("student")}
            className="flex-1 py-2 text-sm font-medium rounded-lg transition-all duration-200"
            style={
              tab === "student"
                ? { background: "var(--primary)", color: "#fff", fontWeight: 600 }
                : { background: "transparent", color: "var(--text-muted)" }
            }
          >
            Student Portal
          </button>
          <button
            type="button"
            onClick={() => switchTab("admin")}
            className="flex-1 py-2 text-sm font-medium rounded-lg transition-all duration-200 flex items-center justify-center gap-1.5"
            style={
              tab === "admin"
                ? { background: "var(--primary)", color: "#fff", fontWeight: 600 }
                : { background: "transparent", color: "var(--text-muted)" }
            }
          >
            <ShieldCheck size={14} /> Admin / Staff
          </button>
        </div>

        {/* ════════════ STUDENT TAB ════════════ */}
        {tab === "student" && (
          <>
            <h1 className="font-heading font-bold text-2xl text-center mb-5" style={{ color: "var(--text)" }}>
              Student Portal Login
            </h1>

            {/* Info note */}
            <div className="flex items-start gap-2.5 p-3.5 rounded-xl border mb-6"
              style={{ background: "var(--tint-sm)", borderColor: "var(--border-tint)" }}>
              <Info size={14} style={{ color: "var(--accent)", marginTop: 1, flexShrink: 0 }} />
              <p className="text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>
                First enrol in a programme. After your enrolment is confirmed, the Admin will
                provide your Student Portal password.
              </p>
            </div>

            {/* Lock warning */}
            {locked && (
              <div className="flex items-start gap-2.5 p-3.5 rounded-xl border mb-5"
                style={{ background: "rgba(248,113,113,0.08)", borderColor: "rgba(248,113,113,0.35)" }}>
                <Lock size={14} style={{ color: "var(--error)", marginTop: 1, flexShrink: 0 }} />
                <p className="text-xs" style={{ color: "var(--error)" }}>{lockMsg}</p>
              </div>
            )}

            <form onSubmit={handleStudentLogin} noValidate className="flex flex-col gap-5">
              <Field label="Phone Number or Email" error="">
                <input
                  type="text"
                  value={identifier}
                  onChange={(e) => { setIdentifier(e.target.value); setLoginError(""); setLocked(false); }}
                  placeholder="e.g. 9876543210 or you@email.com"
                  className="input-field"
                  autoComplete="email"
                  spellCheck="false"
                  autoCapitalize="none"
                  autoCorrect="off"
                  disabled={locked}
                />
              </Field>

              <Field label="Password" error={loginError}>
                <PasswordField
                  id="student-pass"
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setLoginError(""); }}
                  placeholder="Enter your password"
                  error={loginError}
                />
              </Field>

              <button type="submit" className="btn-primary w-full" disabled={loggingIn || locked}>
                {loggingIn ? "Signing in…" : "Log In"}
              </button>
            </form>

            <div className="mt-6 flex flex-col gap-2.5 items-center">
              <p className="text-sm" style={{ color: "var(--text-muted)" }}>
                Not enrolled yet?{" "}
                <Link to="/programmes" className="font-semibold transition-colors" style={{ color: "var(--accent)" }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = "var(--text)")}
                  onMouseLeave={(e) => (e.currentTarget.style.color = "var(--accent)")}>
                  Enroll Now
                </Link>
              </p>
              <p className="text-sm" style={{ color: "var(--text-muted)" }}>
                Forgot password?{" "}
                <Link to="/contact" className="transition-colors" style={{ color: "var(--accent)" }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = "var(--text)")}
                  onMouseLeave={(e) => (e.currentTarget.style.color = "var(--accent)")}>
                  Contact Admin
                </Link>
              </p>
            </div>
          </>
        )}

        {/* ════════════ ADMIN TAB ════════════ */}
        {tab === "admin" && (
          <>
            <h1 className="font-heading font-bold text-2xl text-center mb-5" style={{ color: "var(--text)" }}>
              Admin Sign In
            </h1>

            <form onSubmit={handleAdminLogin} noValidate className="flex flex-col gap-5">
              {/* Role selector */}
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: "var(--text)" }}>
                  Select Role
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {ADMIN_ROLES.map(({ value, label }) => (
                    <label
                      key={value}
                      className="flex items-center justify-center px-3 py-2.5 rounded-lg border cursor-pointer text-sm transition-all"
                      style={
                        adminForm.role === value
                          ? { background: "var(--tint-md)", borderColor: "var(--primary)", color: "var(--accent)", fontWeight: 500 }
                          : { background: "transparent", borderColor: "var(--border)", color: "var(--text-muted)" }
                      }
                    >
                      <input
                        type="radio" name="role" value={value}
                        checked={adminForm.role === value}
                        onChange={(e) => { setAdminForm((p) => ({ ...p, role: e.target.value })); setAdminErrors({}); }}
                        className="sr-only"
                      />
                      {label}
                    </label>
                  ))}
                </div>
              </div>

              {/* Email */}
              <Field label="Email Address" error={adminErrors.email}>
                <input
                  id="admin-email" name="email" type="email"
                  value={adminForm.email}
                  onChange={(e) => { setAdminForm((p) => ({ ...p, email: e.target.value })); setAdminErrors((p) => ({ ...p, email: "" })); }}
                  placeholder="Enter admin email"
                  className="input-field"
                  autoComplete="email"
                  spellCheck="false"
                  autoCapitalize="none"
                  style={{ borderColor: adminErrors.email ? "var(--error)" : undefined }}
                />
              </Field>

              {/* Password */}
              <Field label="Password" error={adminErrors.password}>
                <PasswordField
                  id="admin-pass"
                  value={adminForm.password}
                  onChange={(e) => { setAdminForm((p) => ({ ...p, password: e.target.value })); setAdminErrors((p) => ({ ...p, password: "" })); }}
                  placeholder="Enter admin password"
                  error={adminErrors.password}
                />
              </Field>

              <button type="submit" className="btn-primary w-full" disabled={adminLoading}>
                {adminLoading ? "Signing in…" : "Access Dashboard"}
              </button>
            </form>
          </>
        )}
      </Card>
    </div>
  );
}

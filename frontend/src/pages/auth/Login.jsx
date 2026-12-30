/**
 * Login.jsx — Student Portal login page (replaces the old registration flow).
 *
 * Flow:
 *  1. Student enters phone / email + password  → validation + rate-limit check
 *  2. If temp password → show inline "Change Password" form (forced)
 *  3. After password change (or normal login) → /student/dashboard
 *
 * Admin login is at /admin/login (separate page, unaffected).
 */
import { useState, useCallback, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Info, CheckCircle, AlertTriangle, Lock } from "lucide-react";
import { loginStudent, changePassword, getLockStatus } from "../../hooks/useStudentAuth";
import { setSession } from "../../hooks/useStudentStore";

/* ── Shared field wrapper ─────────────────────────────────────────── */
function Field({ label, error, children }) {
  return (
    <div>
      <label className="block text-sm font-medium mb-1.5" style={{ color: "var(--text)" }}>
        {label}
      </label>
      {children}
      {error && (
        <p className="text-xs mt-1.5 flex items-center gap-1" style={{ color: "var(--error)" }}>
          <AlertTriangle size={11} /> {error}
        </p>
      )}
    </div>
  );
}

/* ── Password field with show/hide ───────────────────────────────── */
function PasswordField({ id, value, onChange, placeholder, error }) {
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
        autoComplete={id === "new-pass" ? "new-password" : id === "confirm-pass" ? "new-password" : "current-password"}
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

/* ── Shared card wrapper — defined at module level to prevent remount ── */
function Card({ children }) {
  return (
    <div
      className="w-full max-w-md mx-auto rounded-[24px] border p-8"
      style={{ background: "var(--surface)", borderColor: "var(--border)" }}
    >
      <div className="flex flex-col items-center mb-6">
        <span
          className="flex items-center justify-center w-12 h-12 rounded-2xl on-primary text-sm font-bold font-heading mb-3"
          style={{ background: "var(--primary)" }}
        >
          GM
        </span>
        <p className="font-heading font-semibold text-base" style={{ color: "var(--text)" }}>
          GrowMoreX
        </p>
        <h1 className="font-heading font-bold text-2xl mt-4 text-center" style={{ color: "var(--heading, var(--text))" }}>
          Student Portal Login
        </h1>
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

  /* ── Login form state ── */
  const [identifier, setIdentifier] = useState("");
  const [password,   setPassword]   = useState("");
  const [loginError, setLoginError] = useState("");
  const [locked,     setLocked]     = useState(false);
  const [lockMsg,    setLockMsg]    = useState("");
  const [loggingIn,  setLoggingIn]  = useState(false);

  /* ── Forced password-change state (after first temp-password login) ── */
  const [needsChange,  setNeedsChange]  = useState(false);
  const [currentAcct,  setCurrentAcct]  = useState(null);
  const [newPass,      setNewPass]      = useState("");
  const [confirmPass,  setConfirmPass]  = useState("");
  const [changeError,  setChangeError]  = useState("");
  const [changing,     setChanging]     = useState(false);
  const [changeOk,     setChangeOk]     = useState(false);

  /* ── Clear any expired lock on mount ── */
  useEffect(() => {
    const { locked: stillLocked } = getLockStatus(identifier || "");
    if (!stillLocked) {
      setLocked(false);
      setLockMsg("");
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  /* ── Login submit ── */
  const handleLogin = useCallback(async (e) => {
    e.preventDefault();
    setLoginError("");

    if (!identifier.trim() || !password.trim()) {
      setLoginError("Please enter your login details.");
      return;
    }

    // Check lock before even calling loginStudent
    const preCheck = getLockStatus(identifier);
    if (preCheck.locked) {
      setLocked(true);
      setLockMsg(`Too many failed attempts. Please try again in ${preCheck.remainingMinutes} minute(s).`);
      return;
    }

    setLoggingIn(true);
    try {
      const result = await loginStudent(identifier, password);

      if (!result.success) {
        if (result.locked) {
          setLocked(true);
          setLockMsg(result.error);
        } else {
          setLoginError(result.error || "Incorrect login details.");
        }
        return;
      }

      // Set session in the format StudentLayout expects
      setSession({
        id:        result.account.id,
        studentId: result.account.studentId,
        name:      result.account.fullName,
        email:     result.account.email,
        token:     "st-" + Date.now(),
      });

      if (result.requiresPasswordChange) {
        setCurrentAcct(result.account);
        setNeedsChange(true);
      } else {
        navigate("/student/dashboard", { replace: true });
      }
    } finally {
      setLoggingIn(false);
    }
  }, [identifier, password, navigate]);

  /* ── Password change submit ── */
  const handleChangePassword = useCallback(async (e) => {
    e.preventDefault();
    setChangeError("");

    if (newPass.length < 8) {
      setChangeError("Password must be at least 8 characters.");
      return;
    }
    if (newPass !== confirmPass) {
      setChangeError("Passwords do not match.");
      return;
    }

    setChanging(true);
    try {
      const result = await changePassword(currentAcct.id, password, newPass);
      if (!result.success) {
        setChangeError(result.error);
        return;
      }
      setChangeOk(true);
      setTimeout(() => navigate("/student/dashboard", { replace: true }), 1200);
    } finally {
      setChanging(false);
    }
  }, [currentAcct, password, newPass, confirmPass, navigate]);

  /* ── SUCCESS: password changed ── */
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
              Redirecting you to your dashboard…
            </p>
          </div>
        </Card>
      </div>
    );
  }

  /* ── STEP 2: forced password change ── */
  if (needsChange) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 py-16" style={{ background: "var(--bg)" }}>
        <Card>
          {/* Info */}
          <div
            className="flex items-start gap-2.5 p-3.5 rounded-xl border mb-6"
            style={{ background: "rgba(245,158,11,0.08)", borderColor: "rgba(245,158,11,0.3)" }}
          >
            <Info size={14} style={{ color: "#F59E0B", marginTop: 1, flexShrink: 0 }} />
            <p className="text-xs" style={{ color: "var(--text-muted)" }}>
              You are using a temporary password. Please choose a new password to continue.
            </p>
          </div>

          <form onSubmit={handleChangePassword} noValidate className="flex flex-col gap-5">
            <Field label="New Password" error={changeError}>
              <PasswordField
                id="new-pass"
                value={newPass}
                onChange={(e) => { setNewPass(e.target.value); setChangeError(""); }}
                placeholder="At least 8 characters"
                error={changeError}
              />
              <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>Minimum 8 characters</p>
            </Field>

            <Field label="Confirm New Password" error={newPass && confirmPass && newPass !== confirmPass ? "Passwords do not match." : ""}>
              <PasswordField
                id="confirm-pass"
                value={confirmPass}
                onChange={(e) => { setConfirmPass(e.target.value); setChangeError(""); }}
                placeholder="Re-enter new password"
                error={newPass && confirmPass && newPass !== confirmPass ? "mismatch" : ""}
              />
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

  /* ── STEP 1: login form ── */
  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-16" style={{ background: "var(--bg)" }}>
      <Card>
        {/* Info note */}
        <div
          className="flex items-start gap-2.5 p-3.5 rounded-xl border mb-6"
          style={{ background: "var(--tint-sm)", borderColor: "var(--border-tint)" }}
        >
          <Info size={14} style={{ color: "var(--accent)", marginTop: 1, flexShrink: 0 }} />
          <p className="text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>
            First enrol in a programme. After your enrolment is confirmed, the Admin will
            provide your Student Portal password.
          </p>
        </div>

        {/* Lock warning */}
        {locked && (
          <div
            className="flex items-start gap-2.5 p-3.5 rounded-xl border mb-5"
            style={{ background: "rgba(248,113,113,0.08)", borderColor: "rgba(248,113,113,0.35)" }}
          >
            <Lock size={14} style={{ color: "var(--error)", marginTop: 1, flexShrink: 0 }} />
            <p className="text-xs" style={{ color: "var(--error)" }}>{lockMsg}</p>
          </div>
        )}

        <form onSubmit={handleLogin} noValidate className="flex flex-col gap-5">
          {/* Identifier */}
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

          {/* Password */}
          <Field label="Password" error={loginError}>
            <PasswordField
              id="login-pass"
              value={password}
              onChange={(e) => { setPassword(e.target.value); setLoginError(""); }}
              placeholder="Enter your password"
              error={loginError}
            />
          </Field>

          {loginError && (
            <p className="text-xs flex items-center gap-1.5 -mt-2" style={{ color: "var(--error)" }}>
              <AlertTriangle size={12} /> {loginError}
            </p>
          )}

          <button
            type="submit"
            className="btn-primary w-full"
            disabled={loggingIn || locked}
          >
            {loggingIn ? "Signing in…" : "Log In"}
          </button>
        </form>

        {/* Footer links */}
        <div className="mt-6 flex flex-col gap-2.5 items-center">
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>
            Not enrolled yet?{" "}
            <Link
              to="/programmes"
              className="font-semibold transition-colors"
              style={{ color: "var(--accent)" }}
              onMouseEnter={(e) => (e.currentTarget.style.color = "var(--text)")}
              onMouseLeave={(e) => (e.currentTarget.style.color = "var(--accent)")}
            >
              Enroll Now
            </Link>
          </p>
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>
            Forgot password?{" "}
            <Link
              to="/contact"
              className="transition-colors"
              style={{ color: "var(--accent)" }}
              onMouseEnter={(e) => (e.currentTarget.style.color = "var(--text)")}
              onMouseLeave={(e) => (e.currentTarget.style.color = "var(--accent)")}
            >
              Contact Admin
            </Link>
          </p>
        </div>
      </Card>
    </div>
  );
}

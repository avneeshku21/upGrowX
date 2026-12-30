/**
 * Login.jsx — single login page for every role.
 *
 * Shows: logo + name, identifier field, password field, Log In button.
 * No tabs, no role dropdown. The backend finds the user, reads the role
 * from the database and this page redirects accordingly.
 *
 * student          ? /student/dashboard
 * admin/superadmin/it-team ? /admin/dashboard
 *
 * Force-password-change flow appears inline after the first successful
 * login with a temporary password.
 */
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, AlertTriangle, CheckCircle } from "lucide-react";
import { loginApi, changePasswordApi } from "../../hooks/useAuth";

/* -- Reusable password input --------------------------------------- */
function PasswordInput({ id, value, onChange, placeholder, hasError, autoComplete = "current-password" }) {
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
        style={{ borderColor: hasError ? "var(--error)" : undefined }}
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

/* -- Shared page shell --------------------------------------------- */
function Shell({ title, children }) {
  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-16" style={{ background: "var(--bg)" }}>
      <div className="w-full max-w-sm">
        <div className="rounded-[24px] border p-8" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
          {/* Logo */}
          <div className="flex flex-col items-center mb-7">
            <span
              className="flex items-center justify-center w-12 h-12 rounded-2xl text-sm font-bold font-heading mb-3"
              style={{ background: "var(--primary)", color: "#fff" }}
            >
              GM
            </span>
            <p className="font-heading font-semibold text-sm" style={{ color: "var(--text)" }}>GrowMoreX</p>
            <h1 className="font-heading font-bold text-2xl mt-3 text-center" style={{ color: "var(--text)" }}>
              {title}
            </h1>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------
   MAIN PAGE
   ------------------------------------------------------------------- */
export default function Login() {
  const navigate = useNavigate();

  /* -- Login state -- */
  const [identifier, setIdentifier] = useState("");
  const [password,   setPassword]   = useState("");
  const [error,      setError]      = useState("");
  const [loading,    setLoading]    = useState(false);

  /* -- Forced password-change state -- */
  const [needsChange, setNeedsChange] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [newPass,     setNewPass]     = useState("");
  const [confirmPass, setConfirmPass] = useState("");
  const [changeErr,   setChangeErr]   = useState("");
  const [changing,    setChanging]    = useState(false);
  const [changed,     setChanged]     = useState(false);

  /* -- Login submit -- */
  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    if (!identifier.trim() || !password.trim()) {
      setError("Please enter your login details.");
      return;
    }
    setLoading(true);
    try {
      const { role, user } = await loginApi(identifier.trim(), password);
      if (user.requiresPasswordChange) {
        setCurrentUser({ ...user, enteredPassword: password });
        setNeedsChange(true);
        return;
      }
      redirect(role);
    } catch (err) {
      const status = err?.response?.status;
      if (status === 401) {
        setError("Incorrect login details.");
      } else if (status === 429) {
        setError(err?.response?.data?.message || "Too many failed attempts. Try again later.");
      } else if (status === 404) {
        setError("Login service not found. Make sure the backend server is running.");
      } else if (status >= 500) {
        setError("Server error. Please try again in a moment.");
      } else if (!status) {
        setError("Cannot reach server. Check that the backend is running on port 5000.");
      } else {
        setError("Incorrect login details.");
      }
    } finally {
      setLoading(false);
    }
  };

  /* -- Password change submit -- */
  const handleChangePassword = async (e) => {
    e.preventDefault();
    setChangeErr("");
    if (newPass.length < 8) { setChangeErr("Password must be at least 8 characters."); return; }
    if (newPass !== confirmPass) { setChangeErr("Passwords do not match."); return; }
    setChanging(true);
    try {
      await changePasswordApi(currentUser.enteredPassword, newPass);
      setChanged(true);
      setTimeout(() => redirect(currentUser.role), 1200);
    } catch (err) {
      setChangeErr(err?.response?.data?.message || "Could not update password. Try again.");
    } finally {
      setChanging(false);
    }
  };

  function redirect(role) {
    if (role === "student") navigate("/student/dashboard", { replace: true });
    else navigate("/admin/dashboard", { replace: true });
  }

  /* -- Success screen -- */
  if (changed) {
    return (
      <Shell title="Password Updated">
        <div className="flex flex-col items-center gap-3 py-2">
          <div className="w-14 h-14 rounded-full flex items-center justify-center" style={{ background: "rgba(34,197,94,0.14)" }}>
            <CheckCircle size={28} style={{ color: "#22C55E" }} />
          </div>
          <p className="text-sm text-center" style={{ color: "var(--text-muted)" }}>
            Redirecting to your dashboard…
          </p>
        </div>
      </Shell>
    );
  }

  /* -- Force password change -- */
  if (needsChange) {
    return (
      <Shell title="Set New Password">
        <p className="text-xs text-center mb-5" style={{ color: "var(--text-muted)" }}>
          You are using a temporary password. Set a new one to continue.
        </p>
        <form onSubmit={handleChangePassword} noValidate className="flex flex-col gap-4">
          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: "var(--text)" }}>New Password</label>
            <PasswordInput id="new-pass" value={newPass} autoComplete="new-password"
              onChange={(e) => { setNewPass(e.target.value); setChangeErr(""); }}
              placeholder="At least 8 characters" hasError={!!changeErr} />
            <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>Minimum 8 characters</p>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: "var(--text)" }}>Confirm Password</label>
            <PasswordInput id="confirm-pass" value={confirmPass} autoComplete="new-password"
              onChange={(e) => { setConfirmPass(e.target.value); setChangeErr(""); }}
              placeholder="Re-enter new password"
              hasError={!!(newPass && confirmPass && newPass !== confirmPass)} />
          </div>
          {changeErr && (
            <p className="text-xs flex items-center gap-1.5" style={{ color: "var(--error)" }}>
              <AlertTriangle size={12} /> {changeErr}
            </p>
          )}
          <button type="submit" className="btn-primary w-full mt-1" disabled={changing}>
            {changing ? "Updating…" : "Set New Password"}
          </button>
        </form>
      </Shell>
    );
  }

  /* -- Main login form -- */
  return (
    <Shell title="Log In">
      <form onSubmit={handleLogin} noValidate className="flex flex-col gap-4">
        {/* Identifier */}
        <div>
          <label className="block text-sm font-medium mb-1.5" style={{ color: "var(--text)" }}>
            Phone Number or Email
          </label>
          <input
            type="text"
            value={identifier}
            onChange={(e) => { setIdentifier(e.target.value); setError(""); }}
            placeholder="e.g. 9876543210 or you@email.com"
            className="input-field"
            autoComplete="email"
            spellCheck="false"
            autoCapitalize="none"
            autoCorrect="off"
          />
        </div>

        {/* Password */}
        <div>
          <label className="block text-sm font-medium mb-1.5" style={{ color: "var(--text)" }}>
            Password
          </label>
          <PasswordInput
            id="login-pass"
            value={password}
            onChange={(e) => { setPassword(e.target.value); setError(""); }}
            placeholder="Enter your password"
            hasError={!!error}
          />
        </div>

        {/* Error */}
        {error && (
          <p className="text-xs flex items-center gap-1.5" style={{ color: "var(--error)" }}>
            <AlertTriangle size={12} /> {error}
          </p>
        )}

        <button type="submit" className="btn-primary w-full mt-1" disabled={loading}>
          {loading ? "Signing in…" : "Log In"}
        </button>
      </form>

      <div className="mt-6 flex flex-col gap-2 items-center">
        <p className="text-sm" style={{ color: "var(--text-muted)" }}>
          Not enrolled yet?{" "}
          <Link to="/programmes" className="font-semibold" style={{ color: "var(--accent)" }}>
            Enroll Now
          </Link>
        </p>
        <p className="text-sm" style={{ color: "var(--text-muted)" }}>
          Forgot password?{" "}
          <Link to="/contact" style={{ color: "var(--accent)" }}>
            Contact Admin
          </Link>
        </p>
      </div>
    </Shell>
  );
}

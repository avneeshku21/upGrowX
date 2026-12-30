/**
 * AdminLogin.jsx � Admin sign-in page.
 * Credentials are read from environment variables (never hardcoded in source).
 */
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";

const ROLES = [
  { value: "superadmin", label: "SuperAdmin" },
  { value: "admin",      label: "Admin"      },
  { value: "it-team",    label: "IT Team"    },
];

/** Resolve allowed credentials entirely from env � not from source code */
function getCredentials() {
  return [
    {
      role:     "superadmin",
      email:    import.meta.env.VITE_ADMIN_EMAIL    ?? "",
      password: import.meta.env.VITE_ADMIN_PASSWORD ?? "",
    },
    {
      /* Admin shares SuperAdmin credentials — full write access */
      role:     "admin",
      email:    import.meta.env.VITE_ADMIN_EMAIL    ?? "",
      password: import.meta.env.VITE_ADMIN_PASSWORD ?? "",
    },
    {
      role:     "it-team",
      email:    import.meta.env.VITE_ITTEAM_EMAIL    ?? "",
      password: import.meta.env.VITE_ITTEAM_PASSWORD ?? "",
    },
  ];
}

export default function AdminLogin() {
  const navigate = useNavigate();
  const [form,     setForm]     = useState({ email: "", password: "", role: "superadmin" });
  const [errors,   setErrors]   = useState({});
  const [showPass, setShowPass] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
    if (errors[name]) setErrors((p) => ({ ...p, [name]: "" }));
  };

  const validate = () => {
    const errs = {};
    if (!form.email.trim()) {
      errs.email = "Email is required.";
    } else if (!/\S+@\S+\.\S+/.test(form.email)) {
      errs.email = "Enter a valid email address.";
    }
    if (!form.password.trim()) {
      errs.password = "Password is required.";
    }
    if (errs.email || errs.password) return errs;

    const match = getCredentials().find(
      (c) =>
        c.email    === form.email.trim() &&
        c.password === form.password.trim() &&
        c.role     === form.role
    );
    if (!match) {
      errs.password = "Invalid credentials. Please check your email and password.";
    }
    return errs;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    localStorage.setItem("gm-admin-role", form.role);
    navigate("/admin/dashboard");
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4 py-10"
      style={{ background: "var(--bg)" }}
    >
      <div className="w-full max-w-md">

        {/* -- Login card -- */}
        <div
          className="rounded-[24px] border p-8"
          style={{ background: "var(--surface)", borderColor: "var(--border)" }}
        >
          {/* Logo */}
          <div className="mb-7">
            <div className="flex items-center gap-3 mb-6">
              <span
                className="flex items-center justify-center w-9 h-9 rounded-xl on-primary text-sm font-bold font-heading"
                style={{ background: "var(--primary)" }}
              >
                GM
              </span>
              <div>
                <p className="text-white font-heading font-semibold text-sm leading-tight">GrowMoreX</p>
                <p className="text-[10px]" style={{ color: "var(--text-muted)" }}>Admin Panel</p>
              </div>
            </div>
            <h1 className="font-heading font-semibold text-2xl text-white">Admin Sign In</h1>
            <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>
              Student login is at{" "}
              <Link
                to="/login"
                style={{ color: "var(--accent)" }}
                onMouseEnter={(e) => (e.currentTarget.style.color = "var(--text)")}
                onMouseLeave={(e) => (e.currentTarget.style.color = "var(--accent)")}
              >
                /login
              </Link>
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
            {/* Role selector */}
            <div>
              <label className="block text-sm font-medium text-white mb-2">Admin Role</label>
              <div className="grid grid-cols-2 gap-2">
                {ROLES.map(({ value, label }) => (
                  <label
                    key={value}
                    className="flex items-center justify-center px-4 py-2.5 rounded-lg border cursor-pointer text-sm transition-all"
                    style={
                      form.role === value
                        ? { background: "var(--tint-md)", borderColor: "var(--primary)", color: "var(--accent)", fontWeight: 500 }
                        : { background: "transparent", borderColor: "var(--border)", color: "var(--text-muted)" }
                    }
                  >
                    <input
                      type="radio" name="role" value={value}
                      checked={form.role === value} onChange={handleChange}
                      className="sr-only"
                    />
                    {label}
                  </label>
                ))}
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-white mb-1.5" htmlFor="admin-email">
                Email Address
              </label>
              <input
                id="admin-email" name="email" type="email"
                value={form.email} onChange={handleChange}
                placeholder="Enter admin email"
                className={`input-field ${errors.email ? "border-red-500/50" : ""}`}
              />
              {errors.email && (
                <p className="text-xs mt-1.5" style={{ color: "var(--error)" }}>{errors.email}</p>
              )}
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-white mb-1.5" htmlFor="admin-pass">
                Password
              </label>
              <div className="relative">
                <input
                  id="admin-pass" name="password"
                  type={showPass ? "text" : "password"}
                  value={form.password} onChange={handleChange}
                  placeholder="Enter admin password"
                  className={`input-field pr-11 ${errors.password ? "border-red-500/50" : ""}`}
                />
                <button
                  type="button" onClick={() => setShowPass((p) => !p)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 transition-colors"
                  style={{ color: "var(--text-muted)" }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = "var(--text)")}
                  onMouseLeave={(e) => (e.currentTarget.style.color = "var(--text-muted)")}
                  aria-label={showPass ? "Hide password" : "Show password"}
                >
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && (
                <p className="text-xs mt-1.5" style={{ color: "var(--error)" }}>{errors.password}</p>
              )}
            </div>

            <button type="submit" className="btn-primary w-full mt-1">
              Access Admin Dashboard
            </button>
          </form>
        </div>

      </div>
    </div>
  );
}




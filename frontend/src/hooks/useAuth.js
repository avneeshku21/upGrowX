/**
 * useAuth.js — backend-driven authentication for every role.
 *
 * JWT lives in an httpOnly cookie (server sets/clears it).
 * We cache the user object in localStorage only for immediate UI reads
 * (name, studentId, etc.). Every protected layout verifies the cookie
 * is still valid via GET /api/auth/me on mount.
 */
import { useState, useEffect } from "react";
import api from "../services/api";

const SESSION_KEY    = "gm-auth-user";
const LEGACY_ROLE_KEY = "gm-admin-role"; // kept for backward-compat with legacy stores

/* ── Storage helpers ─────────────────────────────────────────────── */
export function getStoredUser() {
  try { return JSON.parse(localStorage.getItem(SESSION_KEY)); } catch { return null; }
}
function storeUser(data) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(data));
  // Keep legacy key in sync so all existing stores (useProgrammesStore, etc.) work
  if (data?.role && data.role !== "student") {
    localStorage.setItem(LEGACY_ROLE_KEY, data.role);
  } else {
    localStorage.removeItem(LEGACY_ROLE_KEY);
  }
}
export function clearStoredUser() {
  localStorage.removeItem(SESSION_KEY);
  localStorage.removeItem(LEGACY_ROLE_KEY);
}

/* ── API helpers ─────────────────────────────────────────────────── */

/** POST /api/auth/login → { role, user } */
export async function loginApi(identifier, password) {
  const res = await api.post("/auth/login", { identifier, password });
  storeUser(res.data.user);
  return res.data; // { role, user: { id, name, email, role, ... } }
}

/** POST /api/auth/logout */
export async function logoutApi() {
  try { await api.post("/auth/logout"); } catch { /* ignore */ }
  clearStoredUser();
}

/** GET /api/auth/me — verify cookie and get current user */
export async function getMeApi() {
  const res = await api.get("/auth/me");
  storeUser(res.data);
  return res.data;
}

/** POST /api/auth/change-password */
export async function changePasswordApi(currentPassword, newPassword) {
  const res = await api.post("/auth/change-password", { currentPassword, newPassword });
  return res.data;
}

/* ── Route-guard hook ────────────────────────────────────────────── */
/**
 * useAuthGuard(allowedRoles)
 * On mount calls /api/auth/me to verify the JWT cookie.
 * Returns { user, loading, authorized }
 *
 * allowedRoles: string[] or null (null = any authenticated user)
 */
export function useAuthGuard(allowedRoles = null) {
  const [user,       setUser]       = useState(getStoredUser);
  const [loading,    setLoading]    = useState(true);
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    getMeApi()
      .then((u) => {
        setUser(u);
        const ok = allowedRoles ? allowedRoles.includes(u.role) : true;
        setAuthorized(ok);
        if (!ok) clearStoredUser();
      })
      .catch(() => {
        clearStoredUser();
        setUser(null);
        setAuthorized(false);
      })
      .finally(() => setLoading(false));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return { user, loading, authorized };
}

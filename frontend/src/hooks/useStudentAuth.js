/**
 * useStudentAuth.js — localStorage-backed student authentication.
 *
 * Security notes (browser-only context):
 *  - Passwords stored as SHA-256 hashes via Web Crypto API (never plaintext).
 *  - Rate limiting: 5 failed attempts → 15-minute lockout per identifier.
 *  - Generic error messages prevent username enumeration.
 *  - Only approved + active accounts can log in.
 *  - Admin functions guard with gm-admin-role check.
 *
 * Keys:
 *   gm-student-accounts  → array of student account objects
 *   gm-login-attempts    → rate-limiting counters keyed by identifier
 */

const ACCOUNTS_KEY  = "gm-student-accounts";
const ATTEMPTS_KEY  = "gm-login-attempts";
const MAX_ATTEMPTS  = 5;
const LOCKOUT_MS    = 15 * 60 * 1000; // 15 minutes

/* ── Crypto helpers ─────────────────────────────────────────────── */

/** SHA-256 hex digest via Web Crypto (available in all modern browsers). */
export async function sha256(str) {
  const buf = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(str)
  );
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/** Generate a random 10-character temporary password. */
export function genTempPassword() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789@#!";
  let p = "";
  for (let i = 0; i < 10; i++) p += chars[Math.floor(Math.random() * chars.length)];
  return p;
}

/** Generate a human-readable student ID: STU2025001, STU2025002 … */
function genStudentId(existing) {
  const year = new Date().getFullYear();
  const next = existing.length + 1;
  return `STU${year}${String(next).padStart(3, "0")}`;
}

/* ── Persistence ────────────────────────────────────────────────── */

export function loadAccounts() {
  try {
    return JSON.parse(localStorage.getItem(ACCOUNTS_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveAccounts(accounts) {
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
}

function getRole() {
  return typeof window !== "undefined"
    ? localStorage.getItem("gm-admin-role")
    : null;
}

/* ── Rate limiting ──────────────────────────────────────────────── */

function loadAttempts() {
  try {
    return JSON.parse(localStorage.getItem(ATTEMPTS_KEY) || "{}");
  } catch {
    return {};
  }
}

function saveAttempts(data) {
  localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(data));
}

/** Check lock status for the given identifier (email or mobile). */
export function getLockStatus(identifier) {
  const all = loadAttempts();
  const rec = all[identifier.toLowerCase()];
  if (!rec) return { locked: false };

  const elapsed = Date.now() - rec.firstAt;
  if (elapsed > LOCKOUT_MS) return { locked: false }; // window expired

  if (rec.count >= MAX_ATTEMPTS) {
    const remaining = Math.ceil((LOCKOUT_MS - elapsed) / 60_000);
    return { locked: true, remainingMinutes: remaining };
  }
  return { locked: false };
}

function trackFailedAttempt(identifier) {
  const all = loadAttempts();
  const key = identifier.toLowerCase();
  const rec = all[key];
  const now = Date.now();
  if (!rec || now - rec.firstAt > LOCKOUT_MS) {
    all[key] = { count: 1, firstAt: now };
  } else {
    all[key] = { ...rec, count: rec.count + 1 };
  }
  saveAttempts(all);
}

function clearAttempts(identifier) {
  const all = loadAttempts();
  delete all[identifier.toLowerCase()];
  saveAttempts(all);
}

/* ── Login ──────────────────────────────────────────────────────── */

/**
 * Attempt to log a student in.
 * Returns: { success, error?, locked?, requiresPasswordChange?, account? }
 */
export async function loginStudent(identifier, password) {
  const id = identifier.trim().toLowerCase();

  const lock = getLockStatus(id);
  if (lock.locked) {
    return {
      success: false,
      locked: true,
      error: `Too many failed attempts. Please try again in ${lock.remainingMinutes} minute(s).`,
    };
  }

  const accounts = loadAccounts();
  const account  = accounts.find(
    (a) => a.email === id || a.mobile === id.replace(/\s/g, "")
  );

  const hash = await sha256(password);

  if (!account || account.passwordHash !== hash) {
    trackFailedAttempt(id);
    const afterLock = getLockStatus(id);
    if (afterLock.locked) {
      return {
        success: false,
        locked:  true,
        error:   `Too many failed attempts. Please try again in ${afterLock.remainingMinutes} minute(s).`,
      };
    }
    return { success: false, error: "Incorrect login details." };
  }

  if (account.status !== "active") {
    return { success: false, error: "Incorrect login details." }; // don't expose disabled status
  }

  clearAttempts(id);

  return {
    success: true,
    account,
    requiresPasswordChange: account.isTemporaryPassword === true,
  };
}

/* ── Password change ────────────────────────────────────────────── */

/**
 * Change a student's password.
 * currentPassword must match; newPassword must be ≥ 8 chars.
 */
export async function changePassword(studentId, currentPassword, newPassword) {
  if (newPassword.length < 8) {
    return { success: false, error: "New password must be at least 8 characters." };
  }
  if (/^\s|\s$/.test(newPassword)) {
    return { success: false, error: "Password cannot start or end with spaces." };
  }

  const accounts = loadAccounts();
  const idx = accounts.findIndex((a) => a.id === studentId);
  if (idx === -1) return { success: false, error: "Account not found." };

  const currentHash = await sha256(currentPassword);
  if (accounts[idx].passwordHash !== currentHash) {
    return { success: false, error: "Current password is incorrect." };
  }

  const newHash = await sha256(newPassword);
  accounts[idx] = {
    ...accounts[idx],
    passwordHash:        newHash,
    isTemporaryPassword: false,
    passwordChangedAt:   new Date().toISOString(),
  };
  saveAccounts(accounts);
  return { success: true };
}

/* ── Admin: create student login ────────────────────────────────── */

/**
 * Create a student account from an approved application.
 * Returns { account, tempPassword } — tempPassword shown once, never stored.
 * Guard: caller must be superadmin.
 */
export async function createStudentLogin(applicationData) {
  if (getRole() !== "superadmin") return null;

  const accounts    = loadAccounts();
  const tempPass    = genTempPassword();
  const hash        = await sha256(tempPass);
  const studentId   = genStudentId(accounts);

  const account = {
    id:                  "std_" + Math.random().toString(36).slice(2, 11),
    studentId,
    fullName:            applicationData.fullName,
    email:               applicationData.email.toLowerCase(),
    mobile:              applicationData.mobile.replace(/\s/g, ""),
    passwordHash:        hash,
    isTemporaryPassword: true,
    status:              "active",
    applicationId:       applicationData.id,
    programmeName:       applicationData.programmeName,
    plan:                applicationData.plan || "No Plan",
    createdAt:           new Date().toISOString(),
    createdBy:           "superadmin",
  };

  accounts.push(account);
  saveAccounts(accounts);

  return { account, tempPassword: tempPass };
}

/* ── Admin: reset password ──────────────────────────────────────── */

/** Reset a student's password to a new temp password. Returns tempPassword. */
export async function resetStudentPassword(studentId) {
  if (getRole() !== "superadmin") return null;

  const accounts = loadAccounts();
  const idx = accounts.findIndex((a) => a.id === studentId);
  if (idx === -1) return null;

  const tempPass = genTempPassword();
  const hash     = await sha256(tempPass);
  accounts[idx]  = {
    ...accounts[idx],
    passwordHash:        hash,
    isTemporaryPassword: true,
    passwordResetAt:     new Date().toISOString(),
  };
  saveAccounts(accounts);
  return tempPass;
}

/* ── Admin: enable / disable account ───────────────────────────── */

export function setStudentAccountStatus(studentId, status) {
  if (getRole() !== "superadmin") return;
  const accounts = loadAccounts();
  const idx = accounts.findIndex((a) => a.id === studentId);
  if (idx === -1) return;
  accounts[idx] = { ...accounts[idx], status, statusChangedAt: new Date().toISOString() };
  saveAccounts(accounts);
}

/* ── Lookup helpers ─────────────────────────────────────────────── */

export function getStudentByApplicationId(applicationId) {
  return loadAccounts().find((a) => a.applicationId === applicationId) || null;
}

export function getStudentAccounts() {
  return loadAccounts();
}

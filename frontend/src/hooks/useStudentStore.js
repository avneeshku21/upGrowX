/**
 * useStudentStore.js
 * LocalStorage-backed store for the student portal.
 * API-ready: every function is structured to swap in an Axios call.
 *
 * To connect the real backend, replace the localStorage block inside each
 * function with:
 *   const res = await axios.get(`${BASE_URL}/...`, { headers: authHeader() });
 *   return res.data;
 */

import { useState, useEffect, useCallback } from "react";
import {
  SK, seedStudentProfile, seedAssignments, seedAttendance,
  seedFees, seedCertificates, seedAnnouncements,
  seedMentorSessions, seedTickets, calcStreak, istToday,
} from "../data/studentPortalData";

/* ── Token helper (backend-ready) ─────────────────────────────────── */
function authHeader() {
  const student = getSession();
  return student?.token ? { Authorization: `Bearer ${student.token}` } : {};
}

/* ── Session helpers ──────────────────────────────────────────────── */
export function getSession() {
  try { return JSON.parse(localStorage.getItem(SK.STUDENT)); } catch { return null; }
}
export function setSession(data) { localStorage.setItem(SK.STUDENT, JSON.stringify(data)); }
export function clearSession()   { localStorage.removeItem(SK.STUDENT); }

export function isStudentLoggedIn() { return !!getSession(); }

/* ── Generic localStorage store ──────────────────────────────────── */
function load(key, seed) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : seed;
  } catch { return seed; }
}
function save(key, data) { localStorage.setItem(key, JSON.stringify(data)); }

/* ── Streak helpers (India Standard Time) ────────────────────────── */
function logActivity(type) {
  // "lesson" or "submission" qualify; login alone does not
  if (type !== "lesson" && type !== "submission") return;
  const today = istToday();
  const existing = load(SK.STREAK, { dates: [], lastLogged: null });
  if (existing.lastLogged === today) return; // Already logged today
  const updated = { ...existing, dates: [today, ...existing.dates], lastLogged: today };
  save(SK.STREAK, updated);
}

/* ═══════════════════════════════════════════════════════════════════
   MAIN HOOK
   ═══════════════════════════════════════════════════════════════════ */
export function useStudentStore() {
  const session = getSession();

  const [profile,      setProfileRaw]  = useState(() => load(SK.PORTAL, seedStudentProfile));
  const [assignments,  setAsgRaw]      = useState(() => load(SK.ASSIGNMENTS, seedAssignments));
  const [attendance,   setAttRaw]      = useState(() => load(SK.ATTENDANCE, seedAttendance));
  const [fees,         setFeesRaw]     = useState(() => load(SK.FEES, seedFees));
  const [certs]                        = useState(() => seedCertificates);
  const [announcements]                = useState(() => seedAnnouncements);
  const [mentorSessions]               = useState(() => seedMentorSessions);
  const [tickets,      setTicketsRaw]  = useState(() => load(SK.TICKETS, seedTickets));
  const [streakDates]                  = useState(() => load(SK.STREAK, { dates: profile.activityDates || [], lastLogged: null }).dates);

  const streak = calcStreak(streakDates);

  /* Write-through helpers */
  const saveProfile    = useCallback((fn) => setProfileRaw((p)  => { const n = typeof fn === "function" ? fn(p)  : fn; save(SK.PORTAL,      n); return n; }), []);
  const saveAssignments= useCallback((fn) => setAsgRaw((p)      => { const n = typeof fn === "function" ? fn(p)  : fn; save(SK.ASSIGNMENTS, n); return n; }), []);
  const saveTickets    = useCallback((fn) => setTicketsRaw((p)   => { const n = typeof fn === "function" ? fn(p)  : fn; save(SK.TICKETS,     n); return n; }), []);

  /* ── Profile ──────────────────────────────────────────────────── */
  const updateProfile = useCallback((data) => {
    // Backend: PATCH /api/student/profile  { ...data }
    saveProfile((p) => ({ ...p, ...data, updatedAt: new Date().toISOString() }));
  }, [saveProfile]);

  /* ── Assignments ─────────────────────────────────────────────── */
  const submitAssignment = useCallback((asgId, link) => {
    // Backend: POST /api/student/assignments/:id/submit  { link }
    // Role enforcement: student can only submit — Completed/Needs Changes are server-side only
    saveAssignments((prev) =>
      prev.map((a) => {
        if (a.id !== asgId) return a;
        const existing = a.submissions[session?.id] || {};
        const canSubmit = !existing.status || existing.status === "Assigned" || existing.status === "Needs Changes";
        if (!canSubmit) return a;
        return {
          ...a,
          submissions: {
            ...a.submissions,
            [session?.id]: {
              link,
              submittedAt: new Date().toISOString(),
              status:      "Submitted",
              feedback:    null,
              reviewedBy:  null,
              reviewedAt:  null,
              marks:       null,
            },
          },
        };
      })
    );
    logActivity("submission");
  }, [saveAssignments, session]);

  /* Admin-only: review and mark assignment
     NOTE: In production this MUST be an authenticated API call with role check.
     The API endpoint should verify the JWT has role=superadmin before updating. */
  const reviewAssignment = useCallback((asgId, studentId, verdict, feedback, marks) => {
    // Backend: PATCH /api/admin/assignments/:id/review/:studentId  { verdict, feedback, marks }
    // The backend checks req.user.role === 'superadmin' and rejects otherwise.
    saveAssignments((prev) =>
      prev.map((a) => {
        if (a.id !== asgId) return a;
        const sub = a.submissions[studentId];
        if (!sub) return a;
        return {
          ...a,
          submissions: {
            ...a.submissions,
            [studentId]: {
              ...sub,
              status:     verdict,
              feedback,
              marks:      marks || null,
              reviewedBy: "superadmin",
              reviewedAt: new Date().toISOString(),
            },
          },
        };
      })
    );
  }, [saveAssignments]);

  /* Admin-only: create new assignment */
  const createAssignment = useCallback((data) => {
    // Backend: POST /api/admin/assignments  { ...data }
    const asg = {
      ...data,
      id:          "ASG" + Date.now(),
      createdBy:   "superadmin",
      createdAt:   new Date().toISOString(),
      submissions: {},
    };
    saveAssignments((prev) => [asg, ...prev]);
  }, [saveAssignments]);

  /* ── Support tickets ─────────────────────────────────────────── */
  const createTicket = useCallback((subject, message, category) => {
    // Backend: POST /api/student/tickets  { subject, message, category }
    const ticket = {
      id:          "TKT" + Date.now(),
      subject, message, category,
      status:      "Open",
      createdAt:   new Date().toISOString(),
      response:    null,
      respondedAt: null,
    };
    saveTickets((prev) => [ticket, ...prev]);
  }, [saveTickets]);

  /* ── Log lesson view (streak) ────────────────────────────────── */
  const logLesson = useCallback(() => logActivity("lesson"), []);

  /* ── Computed stats ─────────────────────────────────────────── */
  const myAssignments = assignments.filter(
    (a) => a.assignedTo.includes(session?.id ?? "STU001")
  );

  const attendanceStats = {
    total:      attendance.length,
    present:    attendance.filter((r) => r.status === "Present").length,
    late:       attendance.filter((r) => r.status === "Late").length,
    absent:     attendance.filter((r) => r.status === "Absent").length,
    percentage: attendance.length
      ? Math.round(
          ((attendance.filter((r) => r.status !== "Absent").length) / attendance.length) * 100
        )
      : 0,
  };

  const feeStats = {
    total:   fees.totalFee,
    paid:    fees.payments.filter((p) => p.status === "Paid").reduce((s, p) => s + p.amount, 0),
    pending: fees.payments.filter((p) => p.status === "Pending").reduce((s, p) => s + p.amount, 0),
  };

  return {
    profile,  updateProfile,
    assignments, myAssignments, submitAssignment, reviewAssignment, createAssignment,
    attendance, attendanceStats,
    fees, feeStats,
    certs,
    announcements,
    mentorSessions,
    tickets, createTicket,
    streak,
    logLesson,
  };
}

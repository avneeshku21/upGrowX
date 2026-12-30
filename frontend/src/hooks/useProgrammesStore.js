/**
 * useProgrammesStore.js
 * localStorage-backed store for internship / summer-training programmes
 * and their applications. All writes are mirrored to localStorage so state
 * persists across page refreshes (simulates a database in this demo).
 */

import { useState, useEffect, useCallback } from "react";
import { seedProgrammes, seedApplications, makeId } from "../data/internshipData";

const PROGS_KEY  = "gm-internships";
const APPS_KEY   = "gm-internship-applications";
const ROLE_KEY   = "gm-admin-role";
const STUDENT_KEY = "gm-student";

/* ── Helpers ────────────────────────────────────────────────────── */

function loadProgs() {
  try {
    const raw = localStorage.getItem(PROGS_KEY);
    return raw ? JSON.parse(raw) : seedProgrammes;
  } catch {
    return seedProgrammes;
  }
}

function loadApps() {
  try {
    const raw = localStorage.getItem(APPS_KEY);
    return raw ? JSON.parse(raw) : seedApplications;
  } catch {
    return seedApplications;
  }
}

function saveProgs(data)  { localStorage.setItem(PROGS_KEY, JSON.stringify(data)); }
function saveApps(data)   { localStorage.setItem(APPS_KEY,  JSON.stringify(data)); }

/* ── Date utilities ─────────────────────────────────────────────── */

/** True if the deadline has passed (end of day). */
export function isDeadlinePassed(deadline) {
  if (!deadline) return false;
  return new Date() > new Date(deadline + "T23:59:59");
}

/** True if selected applicants >= seats. */
export function isSeatsFilledFor(applications, programmeId, seats) {
  const selected = applications.filter(
    (a) => a.programmeId === programmeId && a.currentStep === "Selected"
  ).length;
  return selected >= seats;
}

/** Whole days remaining until deadline (negative = past). */
export function daysUntil(deadline) {
  if (!deadline) return null;
  const diff = new Date(deadline + "T23:59:59") - new Date();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

/** Percentage of application window elapsed (0–100). */
export function deadlineProgress(postedAt, deadline) {
  const start = new Date(postedAt);
  const end   = new Date(deadline + "T23:59:59");
  const now   = new Date();
  if (end <= start) return 100;
  const pct = ((now - start) / (end - start)) * 100;
  return Math.min(100, Math.max(0, pct));
}

/* ── Main hook ──────────────────────────────────────────────────── */

export function useProgrammesStore() {
  const [programmes,  setProgRaw]  = useState(loadProgs);
  const [applications, setAppRaw]  = useState(loadApps);

  const adminRole  = typeof window !== "undefined" ? localStorage.getItem(ROLE_KEY)   : null;
  const student    = typeof window !== "undefined" ? (() => { try { return JSON.parse(localStorage.getItem(STUDENT_KEY)); } catch { return null; } })() : null;
  const isSuperAdmin = adminRole === "superadmin";

  /* Write-through helpers */
  const setProgs = useCallback((fn) => {
    setProgRaw((prev) => {
      const next = typeof fn === "function" ? fn(prev) : fn;
      saveProgs(next);
      return next;
    });
  }, []);

  const setApps = useCallback((fn) => {
    setAppRaw((prev) => {
      const next = typeof fn === "function" ? fn(prev) : fn;
      saveApps(next);
      return next;
    });
  }, []);

  /* ── Programme CRUD ─────────────────────────────────────────── */

  const addProgramme = useCallback((data) => {
    const now = new Date().toISOString();
    const prog = {
      ...data,
      id:            makeId(),
      status:        "Draft",
      statusHistory: [{ status: "Draft", changedBy: adminRole, changedAt: now, reason: "Created" }],
      createdBy:     adminRole,
      createdAt:     now,
      updatedAt:     now,
    };
    setProgs((p) => [prog, ...p]);
    return prog.id;
  }, [adminRole, setProgs]);

  const updateProgramme = useCallback((id, data) => {
    setProgs((p) =>
      p.map((prog) =>
        prog.id === id ? { ...prog, ...data, updatedAt: new Date().toISOString() } : prog
      )
    );
  }, [setProgs]);

  const deleteProgramme = useCallback((id) => {
    setProgs((p) => p.filter((prog) => prog.id !== id));
    setApps((a) => a.filter((app)  => app.programmeId !== id));
  }, [setProgs, setApps]);

  /* ── Status control ─────────────────────────────────────────── */

  const changeStatus = useCallback((id, newStatus, reason = "") => {
    const now    = new Date().toISOString();
    const entry  = { status: newStatus, changedBy: adminRole, changedAt: now, reason };
    setProgs((p) =>
      p.map((prog) =>
        prog.id === id
          ? { ...prog, status: newStatus, statusHistory: [...(prog.statusHistory || []), entry], updatedAt: now }
          : prog
      )
    );
  }, [adminRole, setProgs]);

  const openProgramme  = useCallback((id, reason) => changeStatus(id, "Open",   reason || "Opened by admin"), [changeStatus]);
  const closeProgramme = useCallback((id, reason) => changeStatus(id, "Closed", reason || "Closed by admin"), [changeStatus]);

  /* ── Applications ───────────────────────────────────────────── */

  const addApplication = useCallback((data) => {
    const app = { ...data, id: "app_" + makeId(), appliedAt: new Date().toISOString() };
    setApps((a) => [app, ...a]);
    return app.id;
  }, [setApps]);

  const updateApplicationStep = useCallback((appId, step) => {
    const now = new Date().toISOString();
    setApps((a) =>
      a.map((app) =>
        app.id === appId
          ? { ...app, currentStep: step, stepUpdatedAt: now, stepUpdatedBy: adminRole }
          : app
      )
    );
  }, [adminRole, setApps]);

  const applicationsFor = useCallback(
    (programmeId) => applications.filter((a) => a.programmeId === programmeId),
    [applications]
  );

  const hasApplied = useCallback(
    (programmeId, email) =>
      applications.some((a) => a.programmeId === programmeId && a.studentEmail === email),
    [applications]
  );

  return {
    programmes,
    applications,
    adminRole,
    isSuperAdmin,
    student,
    addProgramme,
    updateProgramme,
    deleteProgramme,
    openProgramme,
    closeProgramme,
    addApplication,
    updateApplicationStep,
    applicationsFor,
    hasApplied,
  };
}

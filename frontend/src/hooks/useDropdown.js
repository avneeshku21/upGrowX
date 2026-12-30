/**
 * useDropdown.js — reusable hook for accessible dropdown menus.
 *
 * Closes on:
 *  • Outside click / tap  (mousedown)
 *  • Escape key
 *  • Route change         (useLocation)
 *  • Calling close()      (option selection, logout, etc.)
 *  • Clicking the toggle button again
 *
 * Usage:
 *   const { open, toggle, close, ref } = useDropdown();
 *   <div ref={ref}>
 *     <button onClick={toggle}>…</button>
 *     {open && <div>…</div>}
 *   </div>
 */
import { useState, useEffect, useRef, useCallback } from "react";
import { useLocation } from "react-router-dom";

export function useDropdown() {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const { pathname } = useLocation();

  // Close on route change
  useEffect(() => { setOpen(false); }, [pathname]);

  // Outside click — only active while open
  useEffect(() => {
    if (!open) return;
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  // Escape key — only active while open
  useEffect(() => {
    if (!open) return;
    const handler = (e) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [open]);

  const toggle = useCallback(() => setOpen((p) => !p), []);
  const close  = useCallback(() => setOpen(false),     []);

  return { open, toggle, close, ref };
}

/**
 * useTheme.js — manages light/dark theme.
 * - Reads saved preference from localStorage (key: "gm-theme")
 * - Falls back to the user's system preference on first visit
 * - Syncs to document.documentElement[data-theme] on every change
 * - Persists across pages and refreshes
 * - Broadcasts a CustomEvent so ALL components using this hook stay in sync
 *   (e.g. navbar toggle + footer toggle both reflect the same state)
 */

import { useState, useEffect, useCallback } from "react";

const STORAGE_KEY  = "gm-theme";
const THEME_EVENT  = "gm-theme-change";

function getInitialTheme() {
  if (typeof window === "undefined") return "dark";
  /* The anti-flash script in index.html has already set data-theme correctly.
     Read from the DOM attribute as the single source of truth. */
  const domTheme = document.documentElement.getAttribute("data-theme");
  if (domTheme === "dark" || domTheme === "light") return domTheme;
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved === "dark" || saved === "light") return saved;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function useTheme() {
  const [theme, setThemeState] = useState(getInitialTheme);

  /* Apply theme to DOM + storage and notify all other hook instances */
  const setTheme = useCallback((newTheme) => {
    document.documentElement.setAttribute("data-theme", newTheme);
    localStorage.setItem(STORAGE_KEY, newTheme);
    setThemeState(newTheme);
    window.dispatchEvent(new CustomEvent(THEME_EVENT, { detail: newTheme }));
  }, []);

  /* Listen for changes triggered by other hook instances */
  useEffect(() => {
    const handler = (e) => setThemeState(e.detail);
    window.addEventListener(THEME_EVENT, handler);
    return () => window.removeEventListener(THEME_EVENT, handler);
  }, []);

  const toggle = useCallback(
    () => setTheme(theme === "dark" ? "light" : "dark"),
    [theme, setTheme]
  );

  return { theme, toggle, setTheme };
}

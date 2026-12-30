/**
 * ThemeToggle.jsx — Sun / Moon button that switches light and dark themes.
 * Uses useTheme hook; updates the whole site instantly.
 */

import { Sun, Moon } from "lucide-react";
import { useTheme } from "../../hooks/useTheme";

export default function ThemeToggle() {
  const { theme, toggle } = useTheme();
  const isDark = theme === "dark";

  return (
    <button
      onClick={toggle}
      className="flex items-center justify-center w-8 h-8 rounded-lg border transition-all duration-200"
      style={{
        borderColor: "var(--border)",
        color:       "var(--text-muted)",
        background:  "transparent",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = "var(--accent)";
        e.currentTarget.style.color       = "var(--accent)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = "var(--border)";
        e.currentTarget.style.color       = "var(--text-muted)";
      }}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark  ? "Switch to light mode" : "Switch to dark mode"}
    >
      {isDark ? <Sun size={15} /> : <Moon size={15} />}
    </button>
  );
}

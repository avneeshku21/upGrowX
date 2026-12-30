/**
 * Policies.jsx — Full-page "Policies & Guidelines" for GrowMoreX.
 * Uses POLICIES data from policiesData.js (single source of truth).
 */

import { useState } from "react";
import { ChevronDown, BookOpen, AlertCircle } from "lucide-react";
import PageHeader    from "../../components/common/PageHeader";
import { POLICIES } from "../../data/policiesData";

/* ── Highlight badge variants ──────────────────────────────────────────── */
const BADGE_STYLES = {
  danger:  { bg: "rgba(239,68,68,0.12)",  text: "#FCA5A5", border: "rgba(239,68,68,0.3)" },
  warning: { bg: "rgba(245,158,11,0.12)", text: "#FCD34D", border: "rgba(245,158,11,0.3)" },
  info:    { bg: "rgba(99,102,241,0.12)", text: "#A5B4FC", border: "rgba(99,102,241,0.3)" },
  success: { bg: "rgba(16,185,129,0.12)", text: "#6EE7B7", border: "rgba(16,185,129,0.3)" },
};

function HighlightBadge({ label, variant = "info" }) {
  const s = BADGE_STYLES[variant];
  return (
    <span
      className="inline-flex items-center px-3 py-1 rounded-lg text-xs font-semibold border"
      style={{ background: s.bg, color: s.text, borderColor: s.border }}
    >
      {label}
    </span>
  );
}

/* ── Single accordion card ─────────────────────────────────────────────── */
function PolicyCard({ policy, isOpen, onToggle }) {
  const Icon = policy.icon;

  return (
    <div
      className="rounded-2xl border overflow-hidden transition-all duration-200"
      style={{
        background:  isOpen ? `${policy.iconColor}06` : "var(--surface)",
        borderColor: isOpen ? `${policy.iconColor}45` : "var(--border)",
      }}
    >
      {/* Header — always visible, clickable */}
      <button
        onClick={onToggle}
        className="w-full flex items-center gap-4 px-6 py-5 text-left"
        aria-expanded={isOpen}
      >
        {/* Icon bubble */}
        <span
          className="flex-shrink-0 flex items-center justify-center w-11 h-11 rounded-xl"
          style={{ background: `${policy.iconColor}20` }}
        >
          <Icon size={20} style={{ color: policy.iconColor }} />
        </span>

        {/* Title */}
        <span className="flex-1 font-heading font-semibold text-lg text-white leading-snug">
          {policy.title}
        </span>

        {/* Chevron */}
        <ChevronDown
          size={18}
          className="flex-shrink-0 transition-transform duration-300"
          style={{
            color:     isOpen ? policy.iconColor : "var(--text-muted)",
            transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
          }}
        />
      </button>

      {/* Body — collapses smoothly */}
      <div
        className="overflow-hidden transition-all duration-350 ease-in-out"
        style={{ maxHeight: isOpen ? "1000px" : "0px", opacity: isOpen ? 1 : 0 }}
      >
        {/* Divider */}
        <div className="mx-6 border-t" style={{ borderColor: `${policy.iconColor}25` }} />

        <div className="px-6 py-6">
          {/* Key highlight badges */}
          {policy.keyHighlights?.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-5">
              {policy.keyHighlights.map((h) => (
                <HighlightBadge key={h.label} label={h.label} variant={h.variant} />
              ))}
            </div>
          )}

          {/* Policy bullet points */}
          <ul className="space-y-3">
            {policy.points.map((point, i) => (
              <li
                key={i}
                className="flex items-start gap-3 text-sm leading-relaxed"
                style={{ color: "var(--text-muted)" }}
              >
                <span
                  className="flex-shrink-0 mt-2 w-1.5 h-1.5 rounded-full"
                  style={{ background: policy.iconColor }}
                />
                {point}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

/* ── Page ──────────────────────────────────────────────────────────────── */
export default function Policies() {
  const [openId, setOpenId] = useState(null);

  function toggle(id) {
    setOpenId((prev) => (prev === id ? null : id));
  }

  return (
    <>
      <PageHeader
        title="Policies & Guidelines"
        subtitle="Please review our admission, attendance, refund, and certification policies before enrolling."
        breadcrumb="Policies & Guidelines"
      />

      <section className="section-padding" style={{ background: "var(--bg)" }}>
        <div className="section-container">

          {/* Section intro */}
          <div className="text-center mb-10">
            <div
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full border text-xs font-semibold mb-4"
              style={{
                background:  "var(--tint-sm)",
                borderColor: "var(--border-tint)",
                color:       "var(--accent)",
              }}
            >
              <BookOpen size={12} />
              Important Policies &amp; Student Guidelines
            </div>
            <p className="text-sm max-w-xl mx-auto leading-relaxed" style={{ color: "var(--text-muted)" }}>
              These policies apply to all students enrolled at GrowMoreX. Kindly read each section carefully before completing your registration.
            </p>
          </div>

          {/* Policy accordions */}
          <div className="max-w-3xl mx-auto flex flex-col gap-4">
            {POLICIES.map((policy) => (
              <PolicyCard
                key={policy.id}
                policy={policy}
                isOpen={openId === policy.id}
                onToggle={() => toggle(policy.id)}
              />
            ))}
          </div>

          {/* Important notice callout */}
          <div
            className="max-w-3xl mx-auto mt-10 rounded-2xl border p-5 flex gap-4 items-start"
            style={{
              background:  "rgba(245,158,11,0.08)",
              borderColor: "rgba(245,158,11,0.3)",
            }}
          >
            <AlertCircle
              size={20}
              className="flex-shrink-0 mt-0.5"
              style={{ color: "#F59E0B" }}
            />
            <div>
              <p className="text-sm font-semibold text-white mb-1">Important Notice</p>
              <p className="text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>
                By completing the admission process, you confirm that you have read, understood, and agreed to all the policies and guidelines listed above. For any queries, please contact the Center Manager or write to us via the{" "}
                <a href="/contact" className="underline" style={{ color: "var(--accent)" }}>
                  Contact page
                </a>.
              </p>
            </div>
          </div>

        </div>
      </section>
    </>
  );
}


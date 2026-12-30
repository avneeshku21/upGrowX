/**
 * HeroAdmin.jsx — admin page to edit the homepage hero section.
 * Route: /admin/hero
 * SuperAdmin: full edit. IT Team: read-only.
 */
import { useState, useCallback } from "react";
import {
  Save, Plus, Trash2, ArrowUp, ArrowDown, Eye, ExternalLink,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useHeroStore, DEFAULT_HERO } from "../../hooks/useHeroStore";
import { HERO_ICON_MAP } from "../../components/common/HeroSection";

const ICON_OPTIONS = Object.keys(HERO_ICON_MAP);

function uid() { return "hc_" + Math.random().toString(36).slice(2, 9); }

/* Small input wrappers */
function LI({ label, value, onChange, placeholder }) {
  return (
    <div>
      <label className="block text-xs font-medium text-white mb-1">{label}</label>
      <input type="text" value={value} onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="input-field text-sm" style={{ background: "var(--surface-raised)" }} />
    </div>
  );
}
function LTA({ label, value, onChange, rows = 3, placeholder }) {
  return (
    <div>
      <label className="block text-xs font-medium text-white mb-1">{label}</label>
      <textarea value={value} onChange={(e) => onChange(e.target.value)} rows={rows}
        placeholder={placeholder}
        className="input-field text-sm resize-y" style={{ background: "var(--surface-raised)" }} />
    </div>
  );
}

export default function HeroAdmin() {
  const { heroContent, updateHero, isSuperAdmin, isAdmin } = useHeroStore();

  const [form, setForm] = useState(() => ({
    heading:          heroContent.heading,
    headingHighlight: heroContent.headingHighlight,
    description:      heroContent.description,
    buttonText:       heroContent.buttonText,
    buttonLink:       heroContent.buttonLink,
    boyImage:         heroContent.boyImage,
    girlImage:        heroContent.girlImage,
    cards:            heroContent.cards.map((c) => ({ ...c })),
  }));

  const [saved, setSaved] = useState(false);

  const ch  = (k) => (v) => setForm((p) => ({ ...p, [k]: v }));
  const chC = (i, k, v) =>
    setForm((p) => ({
      ...p,
      cards: p.cards.map((c, idx) => idx === i ? { ...c, [k]: v } : c),
    }));

  const addCard = () =>
    setForm((p) => ({
      ...p,
      cards: [...p.cards, { id: uid(), icon: "BookOpen", label: "New Card", subtitle: "Subtitle" }],
    }));

  const removeCard = (i) =>
    setForm((p) => ({ ...p, cards: p.cards.filter((_, idx) => idx !== i) }));

  const moveCard = (i, dir) =>
    setForm((p) => {
      const arr = [...p.cards];
      const j = i + dir;
      if (j < 0 || j >= arr.length) return p;
      [arr[i], arr[j]] = [arr[j], arr[i]];
      return { ...p, cards: arr };
    });

  const handleSave = useCallback(() => {
    if (!isAdmin) return;
    updateHero(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 2200);
  }, [form, isAdmin, updateHero]);

  const readOnly = !isSuperAdmin;

  return (
    <div className="flex flex-col gap-6 max-w-3xl">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h2 className="font-heading font-semibold text-white text-xl">Hero Section</h2>
          <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
            Controls the first section visitors see on the homepage.
          </p>
        </div>
        <div className="flex gap-2">
          <Link to="/" target="_blank" className="btn-secondary text-xs gap-1.5">
            <ExternalLink size={12} /> Preview
          </Link>
          {!readOnly && (
            <button onClick={handleSave} className="btn-primary text-xs">
              <Save size={12} />
              {saved ? "Saved!" : "Save Changes"}
            </button>
          )}
        </div>
      </div>

      {readOnly && (
        <div className="p-3 rounded-xl text-xs border" style={{ background: "rgba(245,158,11,0.08)", borderColor: "rgba(245,158,11,0.3)", color: "#F59E0B" }}>
          Read-only access. Contact a SuperAdmin to make changes.
        </div>
      )}

      {/* Heading */}
      <Card title="Heading">
        <LTA label='Full heading text' value={form.heading} onChange={ch("heading")} rows={2} placeholder="Your full heading..." />
        <LI  label='Highlighted phrase (gets italic serif + animated underline)' value={form.headingHighlight} onChange={ch("headingHighlight")} placeholder="e.g. Industry Ready" />
        <div className="p-3 rounded-xl text-xs" style={{ background: "var(--tint-xs)", color: "var(--text-muted)" }}>
          Preview: <span style={{ color: "var(--text)" }}>{form.heading.replace(form.headingHighlight, "")}</span>
          <em style={{ fontStyle: "italic", color: "var(--hero-accent)" }}>{form.headingHighlight}</em>
        </div>
      </Card>

      {/* Description + Button */}
      <Card title="Description & CTA">
        <LTA label="Description" value={form.description} onChange={ch("description")} rows={3} placeholder="Short description below the heading..." />
        <div className="grid sm:grid-cols-2 gap-3">
          <LI label="Button text"    value={form.buttonText} onChange={ch("buttonText")} placeholder="Let's Start" />
          <LI label="Button link URL" value={form.buttonLink} onChange={ch("buttonLink")} placeholder="/programmes" />
        </div>
      </Card>

      {/* Student images */}
      <Card title="Student Illustrations">
        <p className="text-xs" style={{ color: "var(--text-muted)" }}>
          Place <code className="text-xs">boy.webp</code> and <code className="text-xs">girl.webp</code> in the{" "}
          <code className="text-xs">public/</code> folder. Or enter any public image URL below.
        </p>
        <div className="grid sm:grid-cols-2 gap-3">
          <LI label="Boy image URL"  value={form.boyImage}  onChange={ch("boyImage")}  placeholder="/boy.webp" />
          <LI label="Girl image URL" value={form.girlImage} onChange={ch("girlImage")} placeholder="/girl.webp" />
        </div>
        <div className="flex gap-3">
          {[form.boyImage, form.girlImage].map((src, i) => (
            <div key={i} className="rounded-xl border overflow-hidden" style={{ width: 80, height: 90, background: "var(--surface)", borderColor: "var(--border)" }}>
              <img src={src} alt="" className="w-full h-full object-contain"
                onError={(e) => { e.currentTarget.style.display = "none"; }} />
            </div>
          ))}
        </div>
      </Card>

      {/* Orbit cards */}
      <Card title={`Orbit Cards (${form.cards.length})`}>
        <p className="text-xs mb-1" style={{ color: "var(--text-muted)" }}>
          6 cards recommended. They orbit around the student illustration.
        </p>
        <div className="flex flex-col gap-2">
          {form.cards.map((card, i) => {
            const Icon = HERO_ICON_MAP[card.icon] || HERO_ICON_MAP.BookOpen;
            return (
              <div key={card.id} className="flex items-center gap-2 p-3 rounded-xl border flex-wrap" style={{ background: "rgba(255,255,255,0.02)", borderColor: "var(--border)" }}>
                {/* Reorder */}
                <div className="flex flex-col gap-0.5">
                  <button onClick={() => moveCard(i, -1)} disabled={readOnly} className="p-0.5 hover:text-white disabled:opacity-30" style={{ color: "var(--text-muted)" }}><ArrowUp size={11} /></button>
                  <button onClick={() => moveCard(i, 1)}  disabled={readOnly} className="p-0.5 hover:text-white disabled:opacity-30" style={{ color: "var(--text-muted)" }}><ArrowDown size={11} /></button>
                </div>
                {/* Icon picker */}
                <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{ background: "var(--tint-md)" }}>
                  <Icon size={15} style={{ color: "var(--accent)" }} />
                </div>
                <select
                  value={card.icon}
                  onChange={(e) => chC(i, "icon", e.target.value)}
                  disabled={readOnly}
                  className="input-field text-xs py-1 w-32 shrink-0"
                  style={{ background: "var(--surface)", fontSize: 11 }}
                >
                  {ICON_OPTIONS.map((name) => (
                    <option key={name} value={name} style={{ background: "var(--surface-dropdown)" }}>{name}</option>
                  ))}
                </select>
                {/* Label */}
                <input type="text" value={card.label} onChange={(e) => chC(i, "label", e.target.value)}
                  disabled={readOnly}
                  placeholder="Label" className="input-field text-xs py-1 flex-1 min-w-20"
                  style={{ background: "var(--surface)", fontSize: 11 }} />
                {/* Subtitle */}
                <input type="text" value={card.subtitle} onChange={(e) => chC(i, "subtitle", e.target.value)}
                  disabled={readOnly}
                  placeholder="Subtitle" className="input-field text-xs py-1 flex-1 min-w-24"
                  style={{ background: "var(--surface)", fontSize: 11 }} />
                {/* Delete */}
                {!readOnly && (
                  <button onClick={() => removeCard(i)} className="p-1.5 rounded hover:bg-red-500/10 shrink-0" style={{ color: "var(--error)" }}>
                    <Trash2 size={13} />
                  </button>
                )}
              </div>
            );
          })}
        </div>
        {!readOnly && (
          <button onClick={addCard}
            className="flex items-center gap-2 px-4 py-2 rounded-xl border border-dashed text-xs mt-1 transition-colors"
            style={{ borderColor: "var(--border-tint)", color: "var(--accent)", background: "var(--tint-xs)" }}
          >
            <Plus size={13} /> Add Card
          </button>
        )}
      </Card>

      {/* Save footer */}
      {!readOnly && (
        <div className="flex gap-3 pt-2 border-t" style={{ borderColor: "var(--border)" }}>
          <button onClick={handleSave} className="btn-primary text-sm">
            <Save size={14} />
            {saved ? "Saved!" : "Save All Changes"}
          </button>
          <button
            onClick={() => setForm({
              heading:          DEFAULT_HERO.heading,
              headingHighlight: DEFAULT_HERO.headingHighlight,
              description:      DEFAULT_HERO.description,
              buttonText:       DEFAULT_HERO.buttonText,
              buttonLink:       DEFAULT_HERO.buttonLink,
              boyImage:         DEFAULT_HERO.boyImage,
              girlImage:        DEFAULT_HERO.girlImage,
              cards:            DEFAULT_HERO.cards.map((c) => ({ ...c })),
            })}
            className="btn-secondary text-sm text-xs"
          >
            Reset to Defaults
          </button>
        </div>
      )}
    </div>
  );
}

function Card({ title, children }) {
  return (
    <div className="rounded-[16px] border flex flex-col gap-4 p-5" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
      <h3 className="font-heading font-semibold text-white text-sm">{title}</h3>
      {children}
    </div>
  );
}

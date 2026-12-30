import { useState } from "react";
import { HelpCircle, MessageCircle, Plus, ChevronDown, ChevronUp } from "lucide-react";
import { useStudentStore } from "../../hooks/useStudentStore";

const CATEGORIES = ["Technical", "Academic", "Fees", "Administrative", "Other"];

const STATUS_CFG = {
  Open:     { color: "#F59E0B",     bg: "rgba(245,158,11,0.1)"   },
  Resolved: { color: "#22C55E",     bg: "rgba(34,197,94,0.1)"    },
  Closed:   { color: "var(--text-muted)", bg: "var(--surface-raised)" },
};

export default function Support() {
  const { tickets, createTicket } = useStudentStore();
  const [showForm, setShowForm] = useState(false);
  const [openId,   setOpenId]   = useState(null);
  const [form, setForm] = useState({ subject: "", message: "", category: "Technical" });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = () => {
    if (!form.subject.trim() || !form.message.trim()) return;
    setSubmitting(true);
    setTimeout(() => {
      createTicket(form.subject, form.message, form.category);
      setForm({ subject: "", message: "", category: "Technical" });
      setShowForm(false);
      setSubmitting(false);
    }, 600);
  };

  return (
    <div className="flex flex-col gap-7 max-w-3xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading font-bold text-xl" style={{ color: "var(--text)" }}>Support</h1>
          <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>Raise tickets for any queries or issues.</p>
        </div>
        <button onClick={() => setShowForm((p) => !p)} className="btn-primary text-sm">
          <Plus size={15} /> New Ticket
        </button>
      </div>

      {/* New ticket form */}
      {showForm && (
        <div className="card border" style={{ borderColor: "var(--border-tint)" }}>
          <p className="font-heading font-semibold text-sm mb-4" style={{ color: "var(--text)" }}>New Support Ticket</p>
          <div className="flex flex-col gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1.5" style={{ color: "var(--text-muted)" }}>Category</label>
              <select value={form.category} onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))} className="input-field text-sm">
                {CATEGORIES.map((c) => <option key={c} value={c} style={{ background: "var(--surface-dropdown)" }}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5" style={{ color: "var(--text-muted)" }}>Subject *</label>
              <input value={form.subject} onChange={(e) => setForm((p) => ({ ...p, subject: e.target.value }))} placeholder="Briefly describe your issue" className="input-field text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5" style={{ color: "var(--text-muted)" }}>Message *</label>
              <textarea rows={4} value={form.message} onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))} placeholder="Provide as much detail as possible…" className="input-field text-sm resize-none" />
            </div>
            <div className="flex gap-3 justify-end">
              <button onClick={() => setShowForm(false)} className="btn-secondary text-sm px-4 py-2">Cancel</button>
              <button onClick={handleSubmit} disabled={submitting} className="btn-primary text-sm px-4 py-2">
                {submitting ? "Submitting…" : "Submit Ticket"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tickets list */}
      {tickets.length === 0 ? (
        <div className="card flex flex-col items-center gap-3 py-16 text-center">
          <HelpCircle size={40} style={{ color: "var(--text-muted)" }} />
          <p className="font-semibold" style={{ color: "var(--text)" }}>No tickets yet</p>
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>Click "New Ticket" to get help.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {tickets.map((t) => {
            const cfg  = STATUS_CFG[t.status] || STATUS_CFG.Open;
            const open = openId === t.id;
            return (
              <div key={t.id} className="rounded-[16px] border overflow-hidden" style={{ background: "var(--surface)", borderColor: open ? "var(--border-tint)" : "var(--border)" }}>
                <button className="w-full flex items-start gap-4 px-5 py-4 text-left" onClick={() => setOpenId(open ? null : t.id)}>
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ background: "var(--tint-sm)" }}>
                    <MessageCircle size={16} style={{ color: "var(--accent)" }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-0.5">
                      <span className="text-sm font-semibold truncate" style={{ color: "var(--text)" }}>{t.subject}</span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold shrink-0" style={{ background: cfg.bg, color: cfg.color }}>{t.status}</span>
                    </div>
                    <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                      {t.category} · {new Date(t.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                    </p>
                  </div>
                  {open ? <ChevronUp size={15} style={{ color: "var(--text-muted)" }} /> : <ChevronDown size={15} style={{ color: "var(--text-muted)" }} />}
                </button>
                {open && (
                  <div className="px-5 pb-5 border-t" style={{ borderColor: "var(--border)" }}>
                    <div className="mt-4">
                      <p className="text-xs font-semibold mb-1" style={{ color: "var(--text-muted)" }}>Your message</p>
                      <p className="text-sm leading-relaxed" style={{ color: "var(--text)" }}>{t.message}</p>
                    </div>
                    {t.response && (
                      <div className="mt-4 rounded-xl p-4 border" style={{ background: "rgba(34,197,94,0.06)", borderColor: "rgba(34,197,94,0.25)" }}>
                        <p className="text-xs font-semibold mb-1" style={{ color: "#22C55E" }}>Support Response</p>
                        <p className="text-sm leading-relaxed" style={{ color: "var(--text)" }}>{t.response}</p>
                        {t.respondedAt && (
                          <p className="text-[10px] mt-2" style={{ color: "var(--text-muted)" }}>
                            {new Date(t.respondedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                          </p>
                        )}
                      </div>
                    )}
                    {!t.response && (
                      <p className="text-xs mt-4" style={{ color: "var(--text-muted)" }}>Awaiting response from the support team.</p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

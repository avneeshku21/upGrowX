/**
 * Assignments.jsx (student view)
 * Students can view assigned work and submit a link.
 * Status flow: Assigned → Submitted → Completed | Needs Changes
 * ONLY SuperAdmin can set Completed or Needs Changes (enforced at API layer).
 */

import { useState } from "react";
import { ClipboardList, ExternalLink, CheckCircle, Clock, AlertCircle, Send, ChevronDown, ChevronUp } from "lucide-react";
import { useStudentStore, getSession } from "../../hooks/useStudentStore";

const STATUS_CFG = {
  Assigned:        { bg: "var(--tint-sm)",  color: "var(--accent)",  label: "To Do"          },
  Submitted:       { bg: "rgba(6,182,212,0.12)",   color: "#06B6D4",        label: "Submitted"       },
  Completed:       { bg: "rgba(34,197,94,0.12)",   color: "#22C55E",        label: "Completed ✓"    },
  "Needs Changes": { bg: "rgba(239,68,68,0.12)",   color: "var(--error)",   label: "Needs Changes"  },
};

function daysLabel(deadline) {
  const d = Math.ceil((new Date(deadline) - new Date()) / 86400000);
  if (d < 0) return { text: "Overdue",    color: "var(--error)" };
  if (d === 0) return { text: "Due today", color: "#F59E0B" };
  return { text: `${d} days left`,         color: "var(--text-muted)" };
}

export default function StudentAssignments() {
  const session    = getSession();
  const studentId  = session?.id ?? "STU001";
  const { myAssignments, submitAssignment } = useStudentStore();

  const [openId,     setOpenId]    = useState(null);
  const [submitLink, setSubmitLink]= useState("");
  const [submitting, setSubmitting]= useState(false);
  const [error,      setError]     = useState("");

  const getMyStatus = (asg) => asg.submissions?.[studentId]?.status ?? "Assigned";
  const getMySub    = (asg) => asg.submissions?.[studentId] ?? null;

  const handleSubmit = (asgId) => {
    setError("");
    if (!submitLink.trim()) { setError("Please paste your submission link."); return; }
    if (!/^https?:\/\//i.test(submitLink.trim())) { setError("Link must start with http:// or https://"); return; }
    setSubmitting(true);
    setTimeout(() => {
      submitAssignment(asgId, submitLink.trim());
      setSubmitting(false);
      setOpenId(null);
      setSubmitLink("");
    }, 600);
  };

  const canSubmit = (asg) => {
    const s = getMyStatus(asg);
    return s === "Assigned" || s === "Needs Changes";
  };

  // Group by status
  const todo      = myAssignments.filter((a) => getMyStatus(a) === "Assigned");
  const needsFix  = myAssignments.filter((a) => getMyStatus(a) === "Needs Changes");
  const submitted = myAssignments.filter((a) => getMyStatus(a) === "Submitted");
  const done      = myAssignments.filter((a) => getMyStatus(a) === "Completed");

  const renderGroup = (title, list, defaultOpen = true) => {
    if (!list.length) return null;
    return (
      <div>
        <h3 className="font-heading font-semibold text-sm mb-3" style={{ color: "var(--text-muted)" }}>
          {title} ({list.length})
        </h3>
        <div className="flex flex-col gap-3">
          {list.map((asg) => {
            const st   = getMyStatus(asg);
            const cfg  = STATUS_CFG[st] || STATUS_CFG.Assigned;
            const sub  = getMySub(asg);
            const dl   = daysLabel(asg.deadline);
            const open = openId === asg.id;

            return (
              <div key={asg.id} className="rounded-[16px] border overflow-hidden" style={{ background: "var(--surface)", borderColor: open ? `${cfg.color}50` : "var(--border)", transition: "border-color .2s" }}>
                {/* Header */}
                <button
                  className="w-full flex items-start gap-4 px-5 py-4 text-left"
                  onClick={() => { setOpenId(open ? null : asg.id); setSubmitLink(sub?.link || ""); setError(""); }}
                >
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ background: "var(--tint-sm)" }}>
                    <ClipboardList size={16} style={{ color: "var(--accent)" }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="text-sm font-semibold" style={{ color: "var(--text)" }}>{asg.title}</span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-semibold shrink-0" style={{ background: cfg.bg, color: cfg.color }}>{cfg.label}</span>
                    </div>
                    <p className="text-xs" style={{ color: "var(--text-muted)" }}>{asg.programme} · {asg.totalMarks} marks</p>
                    <p className="text-xs mt-0.5" style={{ color: dl.color }}>
                      <Clock size={10} className="inline mr-1" />{dl.text} · Due {new Date(asg.deadline).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                    </p>
                  </div>
                  <div className="shrink-0 mt-1">
                    {open ? <ChevronUp size={16} style={{ color: "var(--text-muted)" }} /> : <ChevronDown size={16} style={{ color: "var(--text-muted)" }} />}
                  </div>
                </button>

                {/* Expanded panel */}
                {open && (
                  <div className="px-5 pb-5 border-t" style={{ borderColor: "var(--border)" }}>
                    {/* Description */}
                    <div className="mt-4 mb-4">
                      <p className="text-xs font-semibold mb-1" style={{ color: "var(--text-muted)" }}>Instructions</p>
                      <p className="text-sm leading-relaxed" style={{ color: "var(--text)" }}>{asg.description}</p>
                    </div>

                    {/* Feedback (if any) */}
                    {sub?.feedback && (
                      <div className="rounded-xl p-4 mb-4 border" style={{ background: st === "Completed" ? "rgba(34,197,94,0.07)" : "rgba(239,68,68,0.07)", borderColor: st === "Completed" ? "rgba(34,197,94,0.3)" : "rgba(239,68,68,0.3)" }}>
                        <p className="text-xs font-semibold mb-1" style={{ color: st === "Completed" ? "#22C55E" : "var(--error)" }}>
                          {st === "Completed" ? "✓ Mentor Feedback" : "⚠ Needs Changes"}
                        </p>
                        <p className="text-sm" style={{ color: "var(--text)" }}>{sub.feedback}</p>
                        {sub.marks !== null && (
                          <p className="text-xs mt-2 font-semibold" style={{ color: "#22C55E" }}>Marks: {sub.marks} / {asg.totalMarks}</p>
                        )}
                      </div>
                    )}

                    {/* Previous submission link */}
                    {sub?.link && st !== "Assigned" && (
                      <div className="flex items-center gap-2 mb-4 text-xs" style={{ color: "var(--text-muted)" }}>
                        <span>Your submission:</span>
                        <a href={sub.link} target="_blank" rel="noreferrer"
                          className="flex items-center gap-1" style={{ color: "var(--accent)" }}>
                          <ExternalLink size={11} /> View link
                        </a>
                        <span>· {new Date(sub.submittedAt).toLocaleDateString("en-IN")}</span>
                      </div>
                    )}

                    {/* Submit form */}
                    {canSubmit(asg) && (
                      <div className="flex flex-col gap-3">
                        <div>
                          <label className="block text-xs font-semibold mb-1.5" style={{ color: "var(--text)" }}>
                            {st === "Needs Changes" ? "Resubmit with updated link" : "Submit your work"}
                          </label>
                          <p className="text-xs mb-2" style={{ color: "var(--text-muted)" }}>
                            Paste a GitHub, CodeSandbox, or any public link to your work.
                          </p>
                          <input
                            type="url"
                            value={submitLink}
                            onChange={(e) => { setSubmitLink(e.target.value); setError(""); }}
                            placeholder="https://github.com/your-username/project"
                            className="input-field text-sm"
                          />
                          {error && <p className="text-xs mt-1" style={{ color: "var(--error)" }}>{error}</p>}
                        </div>
                        <div className="flex justify-end">
                          <button
                            onClick={() => handleSubmit(asg.id)}
                            disabled={submitting}
                            className="btn-primary text-sm px-5 py-2.5"
                          >
                            {submitting ? "Submitting…" : (<><Send size={14} /> Submit</>)}
                          </button>
                        </div>
                        {/* Role note */}
                        <p className="text-[10px]" style={{ color: "var(--text-muted)" }}>
                          Note: Only the SuperAdmin can mark submissions as Completed or request changes.
                        </p>
                      </div>
                    )}

                    {/* Awaiting review */}
                    {st === "Submitted" && (
                      <div className="flex items-center gap-2 text-sm" style={{ color: "#06B6D4" }}>
                        <Clock size={14} />
                        Awaiting mentor review
                      </div>
                    )}

                    {/* Completed */}
                    {st === "Completed" && !sub?.feedback && (
                      <div className="flex items-center gap-2 text-sm" style={{ color: "#22C55E" }}>
                        <CheckCircle size={14} />
                        Well done! This assignment is marked complete.
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-7">
      <div>
        <h1 className="font-heading font-bold text-xl" style={{ color: "var(--text)" }}>Assignments & Projects</h1>
        <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>
          {myAssignments.length} total · {todo.length + needsFix.length} pending action
        </p>
      </div>

      {/* Stats strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "To Do",         count: todo.length,      color: "var(--accent)"  },
          { label: "Needs Changes", count: needsFix.length,  color: "var(--error)"   },
          { label: "Submitted",     count: submitted.length, color: "#06B6D4"        },
          { label: "Completed",     count: done.length,      color: "#22C55E"        },
        ].map(({ label, count, color }) => (
          <div key={label} className="card flex flex-col gap-1">
            <p className="font-heading font-bold text-2xl" style={{ color: "var(--text)" }}>{count}</p>
            <p className="text-xs" style={{ color }}>{label}</p>
          </div>
        ))}
      </div>

      {myAssignments.length === 0 ? (
        <div className="card flex flex-col items-center gap-3 py-16 text-center">
          <ClipboardList size={40} style={{ color: "var(--text-muted)" }} />
          <p className="font-semibold" style={{ color: "var(--text)" }}>No assignments yet</p>
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>Your mentor will assign work here.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-7">
          {renderGroup("⚠ Needs Changes",   needsFix, true)}
          {renderGroup("📋 To Do",           todo,     true)}
          {renderGroup("⏳ Submitted",        submitted)}
          {renderGroup("✅ Completed",        done)}
        </div>
      )}
    </div>
  );
}

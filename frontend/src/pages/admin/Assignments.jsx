/**
 * Assignments.jsx (Admin) — SuperAdmin creates and reviews assignments.
 * Role enforcement comment: In production the PATCH /review endpoint
 * must verify req.user.role === 'superadmin' and reject all other roles.
 * Students submit via POST /submit — the API checks the submission
 * belongs to the authenticated student only.
 */
import { useState, useMemo } from "react";
import {
  Plus, Eye, Edit2, ChevronDown, CheckCircle,
  Clock, AlertCircle, XCircle, MessageSquare, Users,
} from "lucide-react";
import Modal              from "../../components/admin/Modal";
import ConfirmationDialog from "../../components/admin/ConfirmationDialog";
import EmptyState         from "../../components/admin/EmptyState";
import { useStudentStore } from "../../hooks/useStudentStore";
import { students }        from "../../data/studentData";

const STATUS_CFG = {
  Assigned:        { color: "var(--accent)", bg: "var(--tint-sm)",  label: "Assigned"       },
  Submitted:       { color: "#06B6D4",        bg: "rgba(6,182,212,0.1)",  label: "Submitted"       },
  Completed:       { color: "#22C55E",        bg: "rgba(34,197,94,0.1)", label: "Completed"       },
  "Needs Changes": { color: "var(--error)",   bg: "rgba(239,68,68,0.1)", label: "Needs Changes"  },
};

const PROGRAMMES = ["Full Stack Web Development", "Data Science and Analytics", "Digital Marketing", "UI/UX Design"];
const BLANK = { title:"", programme:"", batch:"", deadline:"", totalMarks:"100", description:"", assignedTo:[] };

function SubmissionBadge({ status }) {
  const cfg = STATUS_CFG[status] || STATUS_CFG.Assigned;
  return <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold" style={{ background: cfg.bg, color: cfg.color }}>{cfg.label}</span>;
}

export default function AdminAssignments() {
  const { assignments, createAssignment, reviewAssignment } = useStudentStore();

  const [viewAsg,      setViewAsg]      = useState(null); // view assignment + submissions
  const [createModal,  setCreateModal]  = useState(false);
  const [reviewSub,    setReviewSub]    = useState(null); // { asgId, studentId, name, currentSub }
  const [form,         setForm]         = useState(BLANK);
  const [reviewForm,   setReviewForm]   = useState({ verdict: "Completed", feedback: "", marks: "" });

  const f = (name, val) => setForm((p) => ({ ...p, [name]: val }));

  const submissionsOf = (asg) => Object.entries(asg.submissions || {}).map(([studentId, sub]) => {
    const student = students.find((s) => s.id === studentId);
    return { studentId, name: student?.name || studentId, ...sub };
  });

  const totalSubmissions = useMemo(() =>
    assignments.reduce((sum, a) => sum + Object.keys(a.submissions || {}).length, 0), [assignments]);

  const handleCreate = () => {
    if (!form.title.trim()) return;
    createAssignment({ ...form, assignedTo: form.assignedTo.length ? form.assignedTo : students.map((s) => s.id), totalMarks: Number(form.totalMarks) || 100 });
    setCreateModal(false);
    setForm(BLANK);
  };

  const handleReview = () => {
    if (!reviewForm.verdict) return;
    reviewAssignment(reviewSub.asgId, reviewSub.studentId, reviewForm.verdict, reviewForm.feedback, Number(reviewForm.marks) || null);
    setReviewSub(null);
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="font-heading font-semibold text-xl" style={{ color: "var(--text)" }}>Assignments & Projects</h2>
          <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
            {assignments.length} assignments · {totalSubmissions} submissions
          </p>
        </div>
        <button onClick={() => { setForm(BLANK); setCreateModal(true); }} className="btn-primary text-sm self-start sm:self-auto">
          <Plus size={15} /> Create Assignment
        </button>
      </div>

      {/* Stats strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Total",     value: assignments.length,                                                          color: "var(--text)"   },
          { label: "Open",      value: assignments.filter((a) => new Date(a.deadline) > new Date()).length,         color: "var(--accent)" },
          { label: "Submitted", value: assignments.reduce((s, a) => s + Object.values(a.submissions).filter((x) => x.status === "Submitted").length, 0), color: "#06B6D4" },
          { label: "Completed", value: assignments.reduce((s, a) => s + Object.values(a.submissions).filter((x) => x.status === "Completed").length, 0), color: "#22C55E" },
        ].map(({ label, value, color }) => (
          <div key={label} className="card">
            <p className="font-heading font-bold text-2xl" style={{ color: "var(--text)" }}>{value}</p>
            <p className="text-xs" style={{ color }}>{label}</p>
          </div>
        ))}
      </div>

      {/* Assignment table */}
      <div className="rounded-[16px] border overflow-hidden" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
        {assignments.length === 0 ? (
          <EmptyState title="No assignments yet" action={<button onClick={() => setCreateModal(true)} className="btn-primary text-sm"><Plus size={14} /> Create Assignment</button>} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ background: "rgba(255,255,255,0.02)", borderBottom: "1px solid var(--border)" }}>
                  {["Assignment", "Programme", "Deadline", "Marks", "Submissions", "Review"].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold" style={{ color: "var(--text-muted)" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {assignments.map((asg) => {
                  const subs      = submissionsOf(asg);
                  const needsReview = subs.filter((s) => s.status === "Submitted").length;
                  const dl        = new Date(asg.deadline);
                  const isOverdue = dl < new Date();
                  return (
                    <tr key={asg.id} style={{ borderBottom: "1px solid var(--border)" }} className="last:border-b-0">
                      <td className="px-4 py-3">
                        <p className="text-xs font-semibold" style={{ color: "var(--text)" }}>{asg.title}</p>
                        <p className="text-[10px]" style={{ color: "var(--text-muted)" }}>{asg.id}</p>
                      </td>
                      <td className="px-4 py-3 text-xs" style={{ color: "var(--text-muted)" }}>{asg.programme}</td>
                      <td className="px-4 py-3 text-xs whitespace-nowrap" style={{ color: isOverdue ? "var(--error)" : "var(--text-muted)" }}>
                        {dl.toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                        {isOverdue && <span className="ml-1 text-[10px]">(Closed)</span>}
                      </td>
                      <td className="px-4 py-3 text-xs" style={{ color: "var(--text)" }}>{asg.totalMarks}</td>
                      <td className="px-4 py-3">
                        <span className="flex items-center gap-1 text-xs" style={{ color: "var(--text-muted)" }}>
                          <Users size={12} /> {subs.length}
                          {needsReview > 0 && (
                            <span className="ml-1 px-1.5 py-0.5 rounded text-[9px] font-bold" style={{ background: "rgba(6,182,212,0.15)", color: "#06B6D4" }}>
                              {needsReview} pending
                            </span>
                          )}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => setViewAsg(asg)}
                          className="flex items-center gap-1.5 text-xs font-medium transition-colors"
                          style={{ color: "var(--accent)" }}
                          onMouseEnter={(e) => (e.currentTarget.style.color = "var(--text)")}
                          onMouseLeave={(e) => (e.currentTarget.style.color = "var(--accent)")}
                        >
                          <Eye size={13} /> View
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ── Create assignment modal ─────────────────────────────── */}
      <Modal open={createModal} onClose={() => setCreateModal(false)} title="Create Assignment" size="lg">
        <div className="grid sm:grid-cols-2 gap-4 max-h-[60vh] overflow-y-auto pr-1">
          {[
            { name:"title",       label:"Assignment Title *",     span:2 },
            { name:"programme",   label:"Programme",              select: PROGRAMMES },
            { name:"batch",       label:"Batch",                  placeholder:"e.g. WebDev - Batch 1" },
            { name:"deadline",    label:"Deadline *",             type:"date" },
            { name:"totalMarks",  label:"Total Marks",            type:"number" },
          ].map(({ name, label, span, type, select, placeholder }) => (
            <div key={name} className={span === 2 ? "sm:col-span-2" : ""}>
              <label className="block text-xs font-semibold mb-1.5" style={{ color: "var(--text)" }}>{label}</label>
              {select ? (
                <select value={form[name]} onChange={(e) => f(name, e.target.value)} className="input-field text-xs">
                  <option value="">Select…</option>
                  {select.map((o) => <option key={o} value={o} style={{ background: "var(--surface-dropdown)" }}>{o}</option>)}
                </select>
              ) : (
                <input type={type || "text"} value={form[name]} onChange={(e) => f(name, e.target.value)} placeholder={placeholder} className="input-field text-xs" />
              )}
            </div>
          ))}
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold mb-1.5" style={{ color: "var(--text)" }}>Description / Instructions *</label>
            <textarea rows={4} value={form.description} onChange={(e) => f("description", e.target.value)} className="input-field text-xs resize-none" placeholder="Describe what students should build or submit…" />
          </div>
        </div>
        <div className="flex gap-3 justify-end mt-5 pt-4 border-t" style={{ borderColor: "var(--border)" }}>
          <button onClick={() => setCreateModal(false)} className="btn-secondary text-sm px-4 py-2">Cancel</button>
          <button onClick={handleCreate} className="btn-primary text-sm px-4 py-2">Create Assignment</button>
        </div>
      </Modal>

      {/* ── View submissions modal ──────────────────────────────── */}
      <Modal open={!!viewAsg} onClose={() => setViewAsg(null)} title={viewAsg?.title || ""} size="xl">
        {viewAsg && (() => {
          const subs = submissionsOf(viewAsg);
          return (
            <div>
              {/* Assignment meta */}
              <div className="grid sm:grid-cols-3 gap-4 mb-5 p-4 rounded-xl" style={{ background: "var(--surface-raised)" }}>
                {[["Programme", viewAsg.programme], ["Deadline", new Date(viewAsg.deadline).toLocaleDateString("en-IN")], ["Total Marks", viewAsg.totalMarks]].map(([l, v]) => (
                  <div key={l}>
                    <p className="text-[10px] mb-0.5" style={{ color: "var(--text-muted)" }}>{l}</p>
                    <p className="text-xs font-semibold" style={{ color: "var(--text)" }}>{v}</p>
                  </div>
                ))}
              </div>

              <p className="text-xs font-semibold mb-3" style={{ color: "var(--text-muted)" }}>SUBMISSIONS ({subs.length})</p>

              {subs.length === 0 ? (
                <EmptyState title="No submissions yet" />
              ) : (
                <div className="flex flex-col gap-3">
                  {subs.map((s) => (
                    <div key={s.studentId} className="rounded-[14px] border p-4" style={{ background: "var(--bg)", borderColor: "var(--border)" }}>
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <p className="text-sm font-semibold" style={{ color: "var(--text)" }}>{s.name}</p>
                            <SubmissionBadge status={s.status} />
                          </div>
                          <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                            Submitted {new Date(s.submittedAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
                          </p>
                          {s.link && (
                            <a href={s.link} target="_blank" rel="noreferrer" className="text-xs mt-1 flex items-center gap-1" style={{ color: "var(--accent)" }}>
                              <MessageSquare size={11} /> {s.link.slice(0, 50)}{s.link.length > 50 && "…"}
                            </a>
                          )}
                          {s.feedback && (
                            <p className="text-xs mt-1 italic" style={{ color: s.status === "Completed" ? "#22C55E" : "var(--error)" }}>
                              Feedback: {s.feedback}
                              {s.marks !== null && <span> · {s.marks}/{viewAsg.totalMarks} marks</span>}
                            </p>
                          )}
                        </div>
                        {/* SuperAdmin action — only Submitted can be reviewed */}
                        {s.status === "Submitted" && (
                          <button
                            onClick={() => { setReviewSub({ asgId: viewAsg.id, studentId: s.studentId, name: s.name, currentSub: s }); setReviewForm({ verdict: "Completed", feedback: "", marks: "" }); }}
                            className="btn-primary text-xs px-4 py-2 shrink-0"
                          >
                            Review
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <p className="text-[10px] mt-5" style={{ color: "var(--text-muted)" }}>
                Only SuperAdmin can mark submissions as Completed or Needs Changes. This is enforced at the API level in production.
              </p>
            </div>
          );
        })()}
      </Modal>

      {/* ── Review modal (SuperAdmin only) ─────────────────────── */}
      <Modal open={!!reviewSub} onClose={() => setReviewSub(null)} title={`Review: ${reviewSub?.name}`} size="md">
        {reviewSub && (
          <div className="flex flex-col gap-4">
            <div className="rounded-xl p-4" style={{ background: "var(--surface-raised)", border: "1px solid var(--border)" }}>
              <p className="text-xs font-semibold mb-1" style={{ color: "var(--text-muted)" }}>Submission link</p>
              {reviewSub.currentSub.link
                ? <a href={reviewSub.currentSub.link} target="_blank" rel="noreferrer" className="text-sm break-all" style={{ color: "var(--accent)" }}>{reviewSub.currentSub.link}</a>
                : <p className="text-sm" style={{ color: "var(--text-muted)" }}>No link provided.</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold mb-2" style={{ color: "var(--text)" }}>Verdict *</label>
              <div className="flex gap-3">
                {["Completed", "Needs Changes"].map((v) => (
                  <button key={v} onClick={() => setReviewForm((p) => ({ ...p, verdict: v }))}
                    className="flex-1 py-2.5 rounded-xl border text-xs font-semibold transition-all"
                    style={reviewForm.verdict === v
                      ? v === "Completed"
                        ? { background: "rgba(34,197,94,0.15)", borderColor: "#22C55E", color: "#22C55E" }
                        : { background: "rgba(239,68,68,0.15)", borderColor: "var(--error)", color: "var(--error)" }
                      : { background: "transparent", borderColor: "var(--border)", color: "var(--text-muted)" }}>
                    {v === "Completed" ? <><CheckCircle size={12} className="inline mr-1" /> Completed</> : <><AlertCircle size={12} className="inline mr-1" /> Needs Changes</>}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5" style={{ color: "var(--text)" }}>
                Feedback {reviewForm.verdict === "Needs Changes" && <span style={{ color: "var(--error)" }}>*</span>}
              </label>
              <textarea rows={3} value={reviewForm.feedback} onChange={(e) => setReviewForm((p) => ({ ...p, feedback: e.target.value }))}
                placeholder={reviewForm.verdict === "Completed" ? "Great work! (optional)" : "Explain what needs to be fixed…"}
                className="input-field text-sm resize-none" />
            </div>

            {reviewForm.verdict === "Completed" && (
              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: "var(--text)" }}>Marks (optional)</label>
                <input type="number" value={reviewForm.marks} onChange={(e) => setReviewForm((p) => ({ ...p, marks: e.target.value }))}
                  placeholder="e.g. 85" className="input-field text-sm w-32" />
              </div>
            )}

            <div className="flex gap-3 justify-end pt-2 border-t" style={{ borderColor: "var(--border)" }}>
              <button onClick={() => setReviewSub(null)} className="btn-secondary text-sm px-4 py-2">Cancel</button>
              <button
                onClick={handleReview}
                disabled={reviewForm.verdict === "Needs Changes" && !reviewForm.feedback.trim()}
                className="btn-primary text-sm px-4 py-2"
              >
                Submit Review
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

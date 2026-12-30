/**
 * Programmes.jsx (Admin) — Full management for Internship & Summer Training programmes.
 * SuperAdmin: create, edit, open, close, reopen, delete, view applications.
 * IT Team: read-only view.
 */
import { useState, useMemo } from "react";
import {
  Plus, Edit2, Trash2, Search, Users, ChevronDown,
  CheckCircle, Lock, Unlock, RefreshCw, Eye, ArrowRight,
  MapPin, Calendar, Clock, Briefcase,
} from "lucide-react";
import Modal              from "../../components/admin/Modal";
import ConfirmationDialog from "../../components/admin/ConfirmationDialog";
import EmptyState         from "../../components/admin/EmptyState";
import StatusBadge        from "../../components/admin/StatusBadge";
import { useProgrammesStore, isDeadlinePassed, daysUntil } from "../../hooks/useProgrammesStore";
import { DEFAULT_SELECTION_STEPS } from "../../data/internshipData";

/* ── Status badge mapping ─────────────────────────────────────── */
const STATUS_COLORS = {
  Draft:  { bg: "rgba(160,160,172,0.12)", color: "#A0A0AC",  label: "Draft"  },
  Open:   { bg: "rgba(34,197,94,0.12)",   color: "#22C55E",  label: "Open"   },
  Closed: { bg: "rgba(248,113,113,0.12)", color: "var(--error)", label: "Closed" },
};

function ProgStatusBadge({ status }) {
  const s = STATUS_COLORS[status] || STATUS_COLORS.Draft;
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold"
      style={{ background: s.bg, color: s.color }}>
      {s.label}
    </span>
  );
}

/* ── Blank form ─────────────────────────────────────────────────── */
function blankForm() {
  return {
    type: "Internship",
    title: "", organisation: "", orgLogo: "", orgDescription: "",
    description: "",
    mode: "Online", location: "", department: "",
    duration: "", startDate: "", applicationDeadline: "", postedAt: new Date().toISOString().slice(0, 10),
    seats: "", credits: "",
    stipendType: "unpaid", stipendAmount: "", stipendPeriod: "monthly",
    feeType: "free", feeAmount: "",
    responsibilities: "", eligibility: "", skills: "", benefits: "", terms: "",
    contactEmail: "", contactPhone: "", website: "",
    selectionSteps: DEFAULT_SELECTION_STEPS.join("\n"),
  };
}

/* Converts flat form values → programme object */
function formToProg(f) {
  const toList = (s) => (s || "").split("\n").map((l) => l.trim()).filter(Boolean);
  return {
    type: f.type, title: f.title, organisation: f.organisation,
    orgLogo: f.orgLogo || null, orgDescription: f.orgDescription,
    description: f.description,
    mode: f.mode, location: f.location, department: f.department,
    duration: f.duration, startDate: f.startDate,
    applicationDeadline: f.applicationDeadline, postedAt: f.postedAt,
    seats: Number(f.seats) || 0, credits: f.credits,
    stipend: f.stipendType === "paid"
      ? { type: "paid", amount: f.stipendAmount, period: f.stipendPeriod }
      : { type: "unpaid" },
    fee: f.feeType === "paid"
      ? { type: "paid", amount: f.feeAmount }
      : { type: "free" },
    responsibilities: toList(f.responsibilities),
    eligibility:      toList(f.eligibility),
    skills:           toList(f.skills),
    benefits:         toList(f.benefits),
    terms:            toList(f.terms),
    selectionSteps:   toList(f.selectionSteps),
    contactEmail: f.contactEmail, contactPhone: f.contactPhone, website: f.website,
  };
}

/* Converts programme object → flat form values */
function progToForm(p) {
  const toStr = (arr) => (Array.isArray(arr) ? arr.join("\n") : arr || "");
  return {
    type: p.type || "Internship",
    title: p.title || "", organisation: p.organisation || "",
    orgLogo: p.orgLogo || "", orgDescription: p.orgDescription || "",
    description: p.description || "",
    mode: p.mode || "Online", location: p.location || "", department: p.department || "",
    duration: p.duration || "", startDate: p.startDate || "",
    applicationDeadline: p.applicationDeadline || "",
    postedAt: p.postedAt || new Date().toISOString().slice(0, 10),
    seats: p.seats || "", credits: p.credits || "",
    stipendType: p.stipend?.type || "unpaid",
    stipendAmount: p.stipend?.amount || "", stipendPeriod: p.stipend?.period || "monthly",
    feeType: p.fee?.type || "free", feeAmount: p.fee?.amount || "",
    responsibilities: toStr(p.responsibilities),
    eligibility:      toStr(p.eligibility),
    skills:           toStr(p.skills),
    benefits:         toStr(p.benefits),
    terms:            toStr(p.terms),
    selectionSteps:   toStr(p.selectionSteps),
    contactEmail: p.contactEmail || "", contactPhone: p.contactPhone || "",
    website: p.website || "",
  };
}

/* ── Form tabs ───────────────────────────────────────────────────── */
const TABS = ["Basic Info", "Details", "Content", "Settings"];

function FormField({ label, name, form, setForm, type = "text", textarea, rows = 3, required, hint }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-white mb-1.5">
        {label} {required && <span style={{ color: "var(--error)" }}>*</span>}
      </label>
      {hint && <p className="text-[10px] mb-1" style={{ color: "var(--text-muted)" }}>{hint}</p>}
      {textarea ? (
        <textarea rows={rows} value={form[name] || ""} onChange={(e) => setForm((p) => ({ ...p, [name]: e.target.value }))}
          className="input-field text-xs resize-none" />
      ) : (
        <input type={type} value={form[name] || ""} onChange={(e) => setForm((p) => ({ ...p, [name]: e.target.value }))}
          className="input-field text-xs" />
      )}
    </div>
  );
}

function RadioGroup({ label, name, options, form, setForm }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-white mb-1.5">{label}</label>
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => (
          <button key={opt} type="button" onClick={() => setForm((p) => ({ ...p, [name]: opt }))}
            className="px-3 py-1.5 text-xs rounded-lg border transition-all"
            style={form[name] === opt
              ? { background: "var(--primary)", borderColor: "var(--primary)", color: "#fff" }
              : { background: "transparent", borderColor: "var(--border)", color: "var(--text-muted)" }}>
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
}

function ProgrammeFormModal({ open, onClose, existing, onSave }) {
  const [tab,  setTab]  = useState(0);
  const [form, setForm] = useState(existing ? progToForm(existing) : blankForm());

  // Reset form when modal opens/closes
  const handleClose = () => { setTab(0); onClose(); };

  const handleSave = () => {
    if (!form.title.trim() || !form.organisation.trim()) {
      alert("Programme title and organisation are required.");
      return;
    }
    onSave(formToProg(form), existing?.id);
    handleClose();
  };

  if (!open) return null;

  const isEdit = !!existing;

  return (
    <Modal open={open} onClose={handleClose} title={isEdit ? "Edit Programme" : "Add New Programme"} size="xl">
      {/* Tab nav */}
      <div className="flex gap-1 mb-5 border-b pb-3" style={{ borderColor: "var(--border)" }}>
        {TABS.map((t, i) => (
          <button key={t} onClick={() => setTab(i)}
            className="px-3 py-1.5 text-xs rounded-lg transition-all font-medium"
            style={tab === i
              ? { background: "var(--primary)", color: "#fff" }
              : { color: "var(--text-muted)" }}>
            {t}
          </button>
        ))}
      </div>

      <div className="max-h-[60vh] overflow-y-auto pr-1">

        {/* Tab 0: Basic Info */}
        {tab === 0 && (
          <div className="grid sm:grid-cols-2 gap-4">
            <RadioGroup label="Programme Type" name="type" options={["Internship", "Summer Training"]} form={form} setForm={setForm} />
            <div className="sm:col-span-2"><FormField label="Programme Title" name="title" form={form} setForm={setForm} required /></div>
            <FormField label="Organisation Name" name="organisation" form={form} setForm={setForm} required />
            <FormField label="Organisation Website" name="website" form={form} setForm={setForm} type="url" />
            <div className="sm:col-span-2">
              <FormField label="Organisation Description" name="orgDescription" form={form} setForm={setForm} textarea rows={3} />
            </div>
            <div className="sm:col-span-2">
              <FormField label="Programme Description / Overview" name="description" form={form} setForm={setForm} textarea rows={4} required />
            </div>
          </div>
        )}

        {/* Tab 1: Details */}
        {tab === 1 && (
          <div className="grid sm:grid-cols-2 gap-4">
            <RadioGroup label="Mode" name="mode" options={["Online", "Offline", "Hybrid"]} form={form} setForm={setForm} />
            <FormField label="Location" name="location" form={form} setForm={setForm} hint="e.g. New Delhi / Remote" />
            <FormField label="Department / Field" name="department" form={form} setForm={setForm} />
            <FormField label="Duration" name="duration" form={form} setForm={setForm} hint="e.g. 6 Weeks, 3 Months" />
            <FormField label="Start Date" name="startDate" form={form} setForm={setForm} type="date" />
            <FormField label="Application Deadline" name="applicationDeadline" form={form} setForm={setForm} type="date" required />
            <FormField label="Posted Date" name="postedAt" form={form} setForm={setForm} type="date" />
            <FormField label="Total Seats" name="seats" form={form} setForm={setForm} type="number" />
            <FormField label="Academic Credits" name="credits" form={form} setForm={setForm} hint="Leave blank if not applicable" />

            {/* Stipend */}
            <div>
              <RadioGroup label="Stipend" name="stipendType" options={["unpaid", "paid"]} form={form} setForm={setForm} />
              {form.stipendType === "paid" && (
                <div className="grid grid-cols-2 gap-2 mt-2">
                  <input placeholder="Amount (e.g. ₹5,000)" value={form.stipendAmount || ""} onChange={(e) => setForm((p) => ({ ...p, stipendAmount: e.target.value }))} className="input-field text-xs" />
                  <select value={form.stipendPeriod} onChange={(e) => setForm((p) => ({ ...p, stipendPeriod: e.target.value }))} className="input-field text-xs">
                    <option value="monthly">Per Month</option>
                    <option value="total">Total</option>
                  </select>
                </div>
              )}
            </div>

            {/* Fee */}
            <div>
              <RadioGroup label="Programme Fee" name="feeType" options={["free", "paid"]} form={form} setForm={setForm} />
              {form.feeType === "paid" && (
                <input placeholder="Amount (e.g. ₹4,500)" value={form.feeAmount || ""} onChange={(e) => setForm((p) => ({ ...p, feeAmount: e.target.value }))} className="input-field text-xs mt-2" />
              )}
            </div>
          </div>
        )}

        {/* Tab 2: Content */}
        {tab === 2 && (
          <div className="flex flex-col gap-4">
            <FormField label="Responsibilities (one per line)" name="responsibilities" form={form} setForm={setForm} textarea rows={4} hint="What participants will do" />
            <FormField label="Eligibility Criteria (one per line)" name="eligibility" form={form} setForm={setForm} textarea rows={4} hint="Who can apply — be specific (year, course, skills)" />
            <FormField label="Required / Preferred Skills (one per line)" name="skills" form={form} setForm={setForm} textarea rows={3} />
            <FormField label="Benefits (one per line)" name="benefits" form={form} setForm={setForm} textarea rows={3} />
            <FormField label="Terms & Conditions (one per line)" name="terms" form={form} setForm={setForm} textarea rows={3} />
          </div>
        )}

        {/* Tab 3: Settings */}
        {tab === 3 && (
          <div className="grid sm:grid-cols-2 gap-4">
            <FormField label="Contact Email" name="contactEmail" form={form} setForm={setForm} type="email" />
            <FormField label="Contact Phone" name="contactPhone" form={form} setForm={setForm} />
            <div className="sm:col-span-2">
              <FormField
                label="Selection Steps (one per line)"
                name="selectionSteps"
                form={form} setForm={setForm}
                textarea rows={5}
                hint="Default: Apply · Under Review · Shortlisted · Interview · Selected"
              />
            </div>
          </div>
        )}
      </div>

      {/* Footer nav */}
      <div className="flex items-center justify-between mt-5 pt-4 border-t" style={{ borderColor: "var(--border)" }}>
        <div className="flex gap-2">
          {tab > 0 && (
            <button onClick={() => setTab((t) => t - 1)} className="btn-secondary text-xs px-4 py-2">← Back</button>
          )}
        </div>
        <div className="flex gap-2">
          <button onClick={handleClose} className="btn-secondary text-xs px-4 py-2">Cancel</button>
          {tab < TABS.length - 1
            ? <button onClick={() => setTab((t) => t + 1)} className="btn-primary text-xs px-4 py-2">Next →</button>
            : <button onClick={handleSave} className="btn-primary text-xs px-4 py-2">{isEdit ? "Save Changes" : "Create Programme"}</button>
          }
        </div>
      </div>
    </Modal>
  );
}

/* ── Applications drawer ─────────────────────────────────────────── */
function ApplicationsModal({ open, onClose, programme, applications, onUpdateStep }) {
  const apps = applications.filter((a) => a.programmeId === programme?.id);
  const steps = programme?.selectionSteps || DEFAULT_SELECTION_STEPS;

  return (
    <Modal open={open && !!programme} onClose={onClose} title={`Applications — ${programme?.title}`} size="xl">
      {apps.length === 0 ? (
        <EmptyState title="No applications yet" />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr style={{ background: "rgba(255,255,255,0.03)", borderBottom: "1px solid var(--border)" }}>
                {["Applicant", "College / Course", "Applied", "Current Step", "Update Step"].map((h) => (
                  <th key={h} className="text-left px-3 py-2 font-semibold" style={{ color: "var(--text-muted)" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {apps.map((app) => (
                <tr key={app.id} style={{ borderBottom: "1px solid var(--border)" }} className="last:border-b-0">
                  <td className="px-3 py-2.5">
                    <p className="text-white font-medium">{app.studentName}</p>
                    <p style={{ color: "var(--text-muted)" }}>{app.studentEmail}</p>
                  </td>
                  <td className="px-3 py-2.5" style={{ color: "var(--text-muted)" }}>
                    <p>{app.college}</p>
                    <p>{app.course} · {app.year}</p>
                  </td>
                  <td className="px-3 py-2.5 whitespace-nowrap" style={{ color: "var(--text-muted)" }}>
                    {new Date(app.appliedAt).toLocaleDateString("en-IN")}
                  </td>
                  <td className="px-3 py-2.5">
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold"
                      style={{ background: "var(--tint-sm)", color: "var(--accent)" }}>
                      {app.currentStep}
                    </span>
                  </td>
                  <td className="px-3 py-2.5">
                    <select
                      value={app.currentStep}
                      onChange={(e) => onUpdateStep(app.id, e.target.value)}
                      className="text-xs rounded-lg border px-2 py-1"
                      style={{ background: "var(--surface-dropdown)", borderColor: "var(--border)", color: "var(--text)" }}
                    >
                      {steps.map((s) => <option key={s} value={s} style={{ background: "var(--surface-dropdown)" }}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div className="flex justify-end mt-4">
        <button onClick={onClose} className="btn-secondary text-xs px-4 py-2">Close</button>
      </div>
    </Modal>
  );
}

/* ── Main page ───────────────────────────────────────────────────── */
export default function AdminProgrammes() {
  const store = useProgrammesStore();
  const { programmes, applications, isSuperAdmin, addProgramme, updateProgramme, deleteProgramme,
    openProgramme, closeProgramme, updateApplicationStep, applicationsFor } = store;

  const [search,       setSearch]       = useState("");
  const [typeFilter,   setTypeFilter]   = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  /* Modals */
  const [formOpen,   setFormOpen]   = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [appsTarget, setAppsTarget] = useState(null);
  const [appsOpen,   setAppsOpen]   = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [statusTarget, setStatusTarget] = useState(null); // { prog, action: "open"|"close" }

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return programmes.filter((p) => {
      const matchQ = p.title.toLowerCase().includes(q) || p.organisation.toLowerCase().includes(q);
      const matchT = typeFilter   === "All" || p.type   === typeFilter;
      const matchS = statusFilter === "All" || p.status === statusFilter;
      return matchQ && matchT && matchS;
    });
  }, [programmes, search, typeFilter, statusFilter]);

  const openAdd  = () => { setEditTarget(null); setFormOpen(true); };
  const openEdit = (p) => { setEditTarget(p); setFormOpen(true); };

  const handleSave = (data, id) => {
    if (id) updateProgramme(id, data);
    else    addProgramme(data);
  };

  const handleDelete  = () => { if (deleteTarget) deleteProgramme(deleteTarget.id); };

  const handleStatusConfirm = () => {
    if (!statusTarget) return;
    const { prog, action } = statusTarget;
    if (action === "open")  openProgramme(prog.id,  "Opened by admin");
    if (action === "close") closeProgramme(prog.id, "Closed by admin");
    setStatusTarget(null);
  };

  const appCount = (progId) => applicationsFor(progId).length;

  /* Deadline / seats warnings */
  const autoCloseWarning = (p) => {
    if (p.status !== "Open") return null;
    if (isDeadlinePassed(p.applicationDeadline)) return "Deadline passed — consider closing";
    return null;
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="font-heading font-semibold text-white text-xl">Manage Programmes</h2>
          <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
            {filtered.length}{filtered.length !== programmes.length ? ` of ${programmes.length}` : ""} programme{filtered.length !== 1 ? "s" : ""}
            {!isSuperAdmin && " — read-only (IT Team)"}
          </p>
        </div>
        {isSuperAdmin && (
          <button onClick={openAdd} className="btn-primary text-sm self-start sm:self-auto">
            <Plus size={15} /> New Programme
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 p-4 rounded-[14px] border" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: "var(--text-muted)" }} />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by title or organisation…"
            className="w-full pl-9 pr-4 py-2 text-sm rounded-lg border"
            style={{ background: "rgba(255,255,255,0.04)", borderColor: "var(--border)", color: "var(--text)" }} />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium shrink-0" style={{ color: "var(--text-muted)" }}>Type:</span>
          {["All", "Internship", "Summer Training"].map((t) => (
            <button key={t} onClick={() => setTypeFilter(t)}
              className="px-3 py-1.5 text-xs rounded-full border transition-all"
              style={typeFilter === t ? { background: "var(--primary)", borderColor: "var(--primary)", color: "#fff" }
                : { background: "transparent", borderColor: "var(--border)", color: "var(--text-muted)" }}>
              {t}
            </button>
          ))}
          <span className="text-xs font-medium shrink-0 ml-2" style={{ color: "var(--text-muted)" }}>Status:</span>
          {["All", "Draft", "Open", "Closed"].map((s) => (
            <button key={s + "s"} onClick={() => setStatusFilter(s)}
              className="px-3 py-1.5 text-xs rounded-full border transition-all"
              style={statusFilter === s ? { background: "var(--accent)", borderColor: "var(--accent)", color: "#fff" }
                : { background: "transparent", borderColor: "var(--border)", color: "var(--text-muted)" }}>
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="rounded-[16px] border overflow-hidden" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
        {filtered.length === 0 ? (
          <EmptyState title="No programmes found"
            action={isSuperAdmin ? <button onClick={openAdd} className="btn-primary text-sm"><Plus size={14} /> New Programme</button> : null} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ borderBottom: "1px solid var(--border)", background: "rgba(255,255,255,0.02)" }}>
                  {["Programme", "Type", "Status", "Deadline", "Applied", "Actions"].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold font-heading" style={{ color: "var(--text-muted)" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((prog) => {
                  const warn = autoCloseWarning(prog);
                  const days = daysUntil(prog.applicationDeadline);
                  const count = appCount(prog.id);
                  return (
                    <tr key={prog.id} style={{ borderBottom: "1px solid var(--border)" }} className="last:border-b-0">
                      <td className="px-4 py-3" style={{ maxWidth: 220 }}>
                        <p className="text-white text-xs font-semibold truncate">{prog.title}</p>
                        <p className="text-[10px] mt-0.5 truncate" style={{ color: "var(--text-muted)" }}>{prog.organisation}</p>
                        {warn && <p className="text-[9px] mt-0.5" style={{ color: "#F59E0B" }}>⚠ {warn}</p>}
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-[10px] px-2 py-0.5 rounded font-medium"
                          style={{ background: prog.type === "Summer Training" ? "rgba(245,158,11,0.12)" : "var(--tint-sm)",
                            color: prog.type === "Summer Training" ? "#F59E0B" : "var(--accent)" }}>
                          {prog.type}
                        </span>
                      </td>
                      <td className="px-4 py-3"><ProgStatusBadge status={prog.status} /></td>
                      <td className="px-4 py-3 text-xs" style={{ color: "var(--text-muted)" }}>
                        {prog.applicationDeadline
                          ? <>
                              {new Date(prog.applicationDeadline).toLocaleDateString("en-IN")}
                              {days !== null && prog.status === "Open" && (
                                <p className="text-[10px] mt-0.5" style={{ color: days < 0 ? "var(--error)" : days === 0 ? "#F59E0B" : "var(--text-muted)" }}>
                                  {days < 0 ? "Expired" : days === 0 ? "Closes today" : `${days}d left`}
                                </p>
                              )}
                            </>
                          : "—"}
                      </td>
                      <td className="px-4 py-3">
                        <button onClick={() => { setAppsTarget(prog); setAppsOpen(true); }}
                          className="flex items-center gap-1 text-xs transition-colors"
                          style={{ color: "var(--accent)" }}
                          onMouseEnter={(e) => (e.currentTarget.style.color = "var(--text)")}
                          onMouseLeave={(e) => (e.currentTarget.style.color = "var(--accent)")}>
                          <Users size={12} /> {count}
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        {isSuperAdmin ? (
                          <div className="flex items-center gap-1.5">
                            {/* Open/Close toggle */}
                            {prog.status === "Open" && (
                              <button onClick={() => setStatusTarget({ prog, action: "close" })}
                                title="Close programme" className="p-1.5 rounded-lg transition-colors"
                                style={{ color: "var(--text-muted)" }}
                                onMouseEnter={(e) => (e.currentTarget.style.color = "var(--error)")}
                                onMouseLeave={(e) => (e.currentTarget.style.color = "var(--text-muted)")}>
                                <Lock size={13} />
                              </button>
                            )}
                            {(prog.status === "Draft" || prog.status === "Closed") && (
                              <button onClick={() => setStatusTarget({ prog, action: "open" })}
                                title="Open programme" className="p-1.5 rounded-lg transition-colors"
                                style={{ color: "var(--text-muted)" }}
                                onMouseEnter={(e) => (e.currentTarget.style.color = "#22C55E")}
                                onMouseLeave={(e) => (e.currentTarget.style.color = "var(--text-muted)")}>
                                <Unlock size={13} />
                              </button>
                            )}
                            {/* Edit */}
                            <button onClick={() => openEdit(prog)} title="Edit"
                              className="p-1.5 rounded-lg transition-colors" style={{ color: "var(--text-muted)" }}
                              onMouseEnter={(e) => (e.currentTarget.style.color = "var(--accent)")}
                              onMouseLeave={(e) => (e.currentTarget.style.color = "var(--text-muted)")}>
                              <Edit2 size={13} />
                            </button>
                            {/* View on public page */}
                            <a href={`/internships/${prog.id}`} target="_blank" rel="noreferrer"
                              title="Preview public page" className="p-1.5 rounded-lg transition-colors"
                              style={{ color: "var(--text-muted)" }}
                              onMouseEnter={(e) => (e.currentTarget.style.color = "var(--text)")}
                              onMouseLeave={(e) => (e.currentTarget.style.color = "var(--text-muted)")}>
                              <Eye size={13} />
                            </a>
                            {/* Delete */}
                            <button onClick={() => setDeleteTarget(prog)} title="Delete"
                              className="p-1.5 rounded-lg transition-colors" style={{ color: "var(--text-muted)" }}
                              onMouseEnter={(e) => (e.currentTarget.style.color = "var(--error)")}
                              onMouseLeave={(e) => (e.currentTarget.style.color = "var(--text-muted)")}>
                              <Trash2 size={13} />
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs" style={{ color: "var(--text-muted)" }}>View only</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modals */}
      <ProgrammeFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        existing={editTarget}
        onSave={handleSave}
      />

      <ApplicationsModal
        open={appsOpen}
        onClose={() => setAppsOpen(false)}
        programme={appsTarget}
        applications={applications}
        onUpdateStep={updateApplicationStep}
      />

      <ConfirmationDialog
        open={!!statusTarget}
        onClose={() => setStatusTarget(null)}
        onConfirm={handleStatusConfirm}
        title={statusTarget?.action === "close" ? "Close Programme?" : "Open Programme?"}
        dangerous={statusTarget?.action === "close"}
        description={
          statusTarget?.action === "close"
            ? `Closing "${statusTarget?.prog?.title}" will immediately stop accepting new applications. Applications in progress are not affected.`
            : `Opening "${statusTarget?.prog?.title}" will allow new applications. Ensure the deadline and seats are up to date.`
        }
        confirmLabel={statusTarget?.action === "close" ? "Close Programme" : "Open Programme"}
      />

      <ConfirmationDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Programme?"
        dangerous
        description={`Permanently delete "${deleteTarget?.title}" and all its applications? This cannot be undone.`}
        confirmLabel="Delete"
      />
    </div>
  );
}


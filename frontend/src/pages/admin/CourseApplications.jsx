/**
 * CourseApplications.jsx -- Admin page for applications submitted via ProgrammeDetails.
 * View, search, filter, change status, export CSV.
 * NEW: "Approve & Create Login" -- creates a student account with a one-time temp password.
 *      Admin can also Reset Password, Disable, Enable an existing account.
 */
import { useState, useMemo, useCallback } from "react";
import { Search, ChevronDown, Download, UserPlus, RotateCcw, ShieldOff, ShieldCheck, Copy, Check, X } from "lucide-react";
import ConfirmationDialog from "../../components/admin/ConfirmationDialog";
import Pagination         from "../../components/admin/Pagination";
import Modal              from "../../components/admin/Modal";
import { useProgrammeContentStore } from "../../hooks/useProgrammeContentStore";
import {
  createStudentLogin,
  resetStudentPassword,
  setStudentAccountStatus,
  getStudentByApplicationId,
  loadAccounts,
} from "../../hooks/useStudentAuth";

const PAGE_SIZE = 10;
const STATUSES  = ["All", "Pending", "Reviewed", "Approved", "Rejected"];

const STATUS_COLORS = {
  Pending:  { bg: "rgba(245,158,11,0.12)",  color: "#F59E0B"      },
  Reviewed: { bg: "rgba(6,182,212,0.12)",   color: "#06B6D4"      },
  Approved: { bg: "rgba(34,197,94,0.12)",   color: "#22C55E"      },
  Rejected: { bg: "rgba(248,113,113,0.12)", color: "var(--error)" },
};

function AppStatusBadge({ status }) {
  const s = STATUS_COLORS[status] || STATUS_COLORS.Pending;
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold"
      style={{ background: s.bg, color: s.color }}>{status}</span>
  );
}

function exportCSV(apps) {
  const cols = ["id","programmeName","track","fullName","email","mobile","college","course","year","city","status","appliedAt"];
  const csv  = [cols.join(","), ...apps.map(a => cols.map(c => `"${String(a[c]??'').replace(/"/g,'""')}"`).join(","))].join("\n");
  const a    = document.createElement("a");
  a.href     = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  a.download = `course-applications-${new Date().toISOString().slice(0,10)}.csv`;
  a.click();
  URL.revokeObjectURL(a.href);
}

/* ── One-time temp-password display modal ─────────────────────────── */
function TempPasswordModal({ studentName, tempPassword, onClose }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(tempPassword).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };
  return (
    <Modal open onClose={onClose} title="Student Account Created" size="sm">
      <div className="flex flex-col gap-4">
        <div className="p-3 rounded-xl border" style={{ background: "rgba(34,197,94,0.07)", borderColor: "rgba(34,197,94,0.3)" }}>
          <p className="text-xs" style={{ color: "var(--text-muted)" }}>
            Account created for <strong style={{ color: "var(--text)" }}>{studentName}</strong>.
            Share this temporary password with the student — it will <strong>not</strong> be shown again.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <code
            className="flex-1 px-4 py-3 rounded-xl text-sm font-mono font-bold text-center"
            style={{ background: "var(--surface-raised)", color: "var(--accent)", border: "1px solid var(--border)", letterSpacing: "0.1em" }}
          >
            {tempPassword}
          </code>
          <button
            onClick={copy}
            className="p-3 rounded-xl transition-all shrink-0"
            style={{
              background: copied ? "rgba(34,197,94,0.14)" : "var(--tint-sm)",
              color: copied ? "#22C55E" : "var(--accent)",
              border: "1px solid " + (copied ? "rgba(34,197,94,0.3)" : "var(--border-tint)"),
            }}
            title="Copy to clipboard"
          >
            {copied ? <Check size={16} /> : <Copy size={16} />}
          </button>
        </div>

        <p className="text-xs" style={{ color: "var(--text-muted)" }}>
          The student will be required to change this password on first login.
        </p>

        <button onClick={onClose} className="btn-primary w-full text-sm">
          Done — I have noted the password
        </button>
      </div>
    </Modal>
  );
}

/* ── Main page ────────────────────────────────────────────────────── */
export default function CourseApplications() {
  const { applications, updateAppStatus, isSuperAdmin, isAdmin } = useProgrammeContentStore();

  const [search,   setSearch]   = useState("");
  const [statusF,  setStatusF]  = useState("All");
  const [progF,    setProgF]    = useState("All");
  const [trackF,   setTrackF]   = useState("All");
  const [page,     setPage]     = useState(1);
  const [confirm,  setConfirm]  = useState(null);

  /* Approve & Create Login */
  const [creating,     setCreating]    = useState(null); // appId being processed
  const [tempPwModal,  setTempPwModal] = useState(null); // { name, tempPassword }

  /* Reset / Disable / Enable */
  const [resetModal,   setResetModal]  = useState(null); // { account, tempPassword }

  /* Re-read accounts on every render (they live in localStorage) */
  const accounts = useMemo(loadAccounts, [applications]);

  const progNames  = useMemo(() => ["All", ...Array.from(new Set(applications.map(a => a.programmeName).filter(Boolean)))], [applications]);
  const trackNames = useMemo(() => ["All", ...Array.from(new Set(applications.map(a => a.track).filter(Boolean)))], [applications]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return applications.filter(a => {
      const matchQ = !q || [a.fullName,a.email,a.programmeName,a.college,a.id].some(v => v?.toLowerCase().includes(q));
      return matchQ && (statusF==="All"||a.status===statusF) && (progF==="All"||a.programmeName===progF) && (trackF==="All"||a.track===trackF);
    });
  }, [applications, search, statusF, progF, trackF]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paged      = filtered.slice((page-1)*PAGE_SIZE, page*PAGE_SIZE);

  const applyStatus = () => {
    if (!confirm) return;
    updateAppStatus(confirm.appId, confirm.newStatus);
    setConfirm(null);
  };

  const handleApproveAndCreate = useCallback(async (app) => {
    setCreating(app.id);
    try {
      const result = await createStudentLogin(app);
      if (result) {
        updateAppStatus(app.id, "Approved");
        setTempPwModal({ name: app.fullName, tempPassword: result.tempPassword });
      }
    } finally {
      setCreating(null);
    }
  }, [updateAppStatus]);

  const handleResetPassword = useCallback(async (account) => {
    const tempPass = await resetStudentPassword(account.id);
    if (tempPass) setResetModal({ account, tempPassword: tempPass });
  }, []);

  const handleToggleStatus = useCallback((account) => {
    const newStatus = account.status === "active" ? "disabled" : "active";
    setStudentAccountStatus(account.id, newStatus);
    // Force re-render by toggling a dummy state — accounts will re-read
    setPage(p => p);
  }, []);

  const selStyle = { background: "rgba(255,255,255,0.04)", borderColor: "var(--border)", color: "var(--text-muted)" };

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h2 className="font-heading font-semibold text-white text-xl">Course Applications</h2>
          <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
            {applications.length} total application{applications.length!==1?"s":""} · submitted via programme detail pages
          </p>
        </div>
        <button onClick={() => exportCSV(filtered)} className="btn-secondary text-xs gap-1.5 shrink-0">
          <Download size={13}/> Export CSV ({filtered.length})
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 p-4 rounded-[14px] border flex-wrap" style={{ background:"var(--surface)", borderColor:"var(--border)" }}>
        <div className="relative flex-1 min-w-48">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{color:"var(--text-muted)"}}/>
          <input type="text" value={search} onChange={e=>{setSearch(e.target.value);setPage(1);}}
            placeholder="Search name, email, college..." className="w-full pl-9 pr-4 py-2 text-sm rounded-lg border" style={selStyle}/>
        </div>
        {[
          { value: statusF, onChange: v=>{setStatusF(v);setPage(1);}, options: STATUSES.map(s=>({value:s,label:s==="All"?"All Statuses":s})) },
          { value: progF,   onChange: v=>{setProgF(v);setPage(1);},   options: progNames.map(n=>({value:n,label:n==="All"?"All Programmes":n})) },
          { value: trackF,  onChange: v=>{setTrackF(v);setPage(1);},  options: trackNames.map(n=>({value:n,label:n==="All"?"All Tracks":n})) },
        ].map((sel,i) => (
          <div key={i} className="relative">
            <select value={sel.value} onChange={e=>sel.onChange(e.target.value)}
              className="appearance-none pl-3 pr-8 py-2 text-sm rounded-lg border cursor-pointer max-w-48" style={selStyle}>
              {sel.options.map(o=><option key={o.value} value={o.value} style={{background:"var(--surface-dropdown)"}}>{o.label}</option>)}
            </select>
            <ChevronDown size={13} className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" style={{color:"var(--text-muted)"}}/>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="rounded-[16px] border overflow-hidden" style={{background:"var(--surface)",borderColor:"var(--border)"}}>
        {/* Mobile cards */}
        <div className="sm:hidden flex flex-col divide-y" style={{borderColor:"var(--border)"}}>
          {paged.length===0 && <p className="text-center py-10 text-sm" style={{color:"var(--text-muted)"}}>No applications match your filters.</p>}
          {paged.map(app => {
            const acct = accounts.find(a=>a.applicationId===app.id);
            return (
              <div key={app.id} className="p-4 flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-white">{app.fullName}</p>
                    <p className="text-xs" style={{color:"var(--text-muted)"}}>{app.email}</p>
                  </div>
                  <AppStatusBadge status={app.status}/>
                </div>
                <p className="text-xs" style={{color:"var(--text-muted)"}}>{app.programmeName} · {app.track}</p>
                <p className="text-[10px]" style={{color:"var(--text-muted)"}}>Applied: {new Date(app.appliedAt).toLocaleDateString()}</p>
                {isAdmin && <ActionButtons app={app} acct={acct} isSuperAdmin={isSuperAdmin} creating={creating} onStatusChange={setConfirm} onApproveCreate={handleApproveAndCreate} onReset={handleResetPassword} onToggle={handleToggleStatus}/>}
              </div>
            );
          })}
        </div>

        {/* Desktop table */}
        <div className="hidden sm:block overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr style={{background:"var(--surface-raised)",borderBottom:"1px solid var(--border)"}}>
                {["Applicant","Programme / Track","Education","Applied","Status","Actions"].map(h=>(
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wide" style={{color:"var(--text-muted)"}}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {paged.length===0 && <tr><td colSpan={6} className="px-4 py-10 text-center text-sm" style={{color:"var(--text-muted)"}}>No applications match your filters.</td></tr>}
              {paged.map(app => {
                const acct = accounts.find(a=>a.applicationId===app.id);
                return (
                  <tr key={app.id} style={{borderBottom:"1px solid var(--border)"}} className="last:border-b-0">
                    <td className="px-4 py-3">
                      <p className="font-medium text-white text-xs">{app.fullName}</p>
                      <p className="text-[11px]" style={{color:"var(--text-muted)"}}>{app.email}</p>
                      <p className="text-[11px]" style={{color:"var(--text-muted)"}}>{app.mobile}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-xs text-white">{app.programmeName}</p>
                      <p className="text-[11px]" style={{color:"var(--accent)"}}>{app.track}</p>
                    </td>
                    <td className="px-4 py-3 text-xs" style={{color:"var(--text-muted)"}}>
                      <p>{app.college}</p>
                      <p>{app.course} · {app.year}</p>
                      <p>{app.city}</p>
                    </td>
                    <td className="px-4 py-3 text-[11px] whitespace-nowrap" style={{color:"var(--text-muted)"}}>
                      {new Date(app.appliedAt).toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"})}
                    </td>
                    <td className="px-4 py-3">
                      <AppStatusBadge status={app.status}/>
                      {acct && (
                        <span className={`mt-1 inline-flex items-center text-[9px] px-1.5 py-0.5 rounded font-semibold`}
                          style={acct.status==="active"?{background:"rgba(34,197,94,0.1)",color:"#22C55E"}:{background:"rgba(248,113,113,0.1)",color:"var(--error)"}}>
                          {acct.status==="active"?"Portal Active":"Portal Disabled"}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {isAdmin && <ActionButtons app={app} acct={acct} isSuperAdmin={isSuperAdmin} creating={creating} onStatusChange={setConfirm} onApproveCreate={handleApproveAndCreate} onReset={handleResetPassword} onToggle={handleToggleStatus}/>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {totalPages>1 && <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage}/>}

      {/* Status change confirm */}
      <ConfirmationDialog
        open={!!confirm}
        title={`Mark as ${confirm?.newStatus}?`}
        description={`This will update the application status to "${confirm?.newStatus}".`}
        confirmLabel={confirm?.newStatus||"Confirm"}
        onConfirm={applyStatus}
        onClose={()=>setConfirm(null)}
      />

      {/* Temp password shown after Approve & Create Login */}
      {tempPwModal && (
        <TempPasswordModal
          studentName={tempPwModal.name}
          tempPassword={tempPwModal.tempPassword}
          onClose={()=>setTempPwModal(null)}
        />
      )}

      {/* Temp password shown after Reset */}
      {resetModal && (
        <TempPasswordModal
          studentName={resetModal.account.fullName}
          tempPassword={resetModal.tempPassword}
          onClose={()=>setResetModal(null)}
        />
      )}
    </div>
  );
}

/* ── Action buttons per row ───────────────────────────────────────── */
function ActionButtons({ app, acct, isSuperAdmin, creating, onStatusChange, onApproveCreate, onReset, onToggle }) {
  const STATUS_BTNS = [
    { label:"Approve",      status:"Approved", color:"#22C55E"      },
    { label:"Review",       status:"Reviewed", color:"#06B6D4"      },
    { label:"Reject",       status:"Rejected", color:"var(--error)" },
  ];
  const isCreating = creating === app.id;

  return (
    <div className="flex gap-1.5 flex-wrap">
      {/* Standard status transitions */}
      {STATUS_BTNS.filter(b=>b.status!==app.status&&!acct).map(btn=>(
        <button key={btn.status}
          onClick={()=>onStatusChange({appId:app.id,newStatus:btn.status})}
          className="text-[10px] px-2 py-1 rounded-lg border transition-colors whitespace-nowrap"
          style={{color:btn.color,borderColor:btn.color+"50",background:btn.color+"10"}}>
          {btn.label}
        </button>
      ))}

      {/* Approve & Create Login — only if not yet created */}
      {isSuperAdmin && !acct && app.status!=="Rejected" && (
        <button
          onClick={()=>onApproveCreate(app)}
          disabled={isCreating}
          className="text-[10px] px-2 py-1 rounded-lg border transition-colors whitespace-nowrap flex items-center gap-1"
          style={{color:"var(--accent)",borderColor:"var(--accent)50",background:"var(--accent)10"}}>
          <UserPlus size={10}/>{isCreating?"Creating...":"Approve & Create Login"}
        </button>
      )}

      {/* Account management — once created */}
      {isSuperAdmin && acct && (
        <>
          <button onClick={()=>onReset(acct)}
            className="text-[10px] px-2 py-1 rounded-lg border transition-colors whitespace-nowrap flex items-center gap-1"
            style={{color:"#F59E0B",borderColor:"#F59E0B50",background:"#F59E0B10"}}>
            <RotateCcw size={10}/>Reset Password
          </button>
          {acct.status==="active" ? (
            <button onClick={()=>onToggle(acct)}
              className="text-[10px] px-2 py-1 rounded-lg border transition-colors whitespace-nowrap flex items-center gap-1"
              style={{color:"var(--error)",borderColor:"var(--error)50",background:"rgba(248,113,113,0.1)"}}>
              <ShieldOff size={10}/>Disable
            </button>
          ) : (
            <button onClick={()=>onToggle(acct)}
              className="text-[10px] px-2 py-1 rounded-lg border transition-colors whitespace-nowrap flex items-center gap-1"
              style={{color:"#22C55E",borderColor:"#22C55E50",background:"rgba(34,197,94,0.1)"}}>
              <ShieldCheck size={10}/>Enable
            </button>
          )}
        </>
      )}
    </div>
  );
}

import { useState } from "react";
import { Search, ChevronDown, Eye, UserX, UserCheck } from "lucide-react";
import StatusBadge      from "../../components/admin/StatusBadge";
import ConfirmationDialog from "../../components/admin/ConfirmationDialog";
import Modal            from "../../components/admin/Modal";
import Pagination       from "../../components/admin/Pagination";
import EmptyState       from "../../components/admin/EmptyState";
import { useApi, ApiError, LoadingRows } from "../../hooks/useApi";
import api from "../../services/api";

const PAGE_SIZE = 8;
const STATUSES  = ["All", "Active", "Completed", "Suspended"];

export default function Students() {
  const [search,       setSearch]       = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [page,         setPage]         = useState(1);
  const [viewStudent,  setViewStudent]  = useState(null);
  const [confirmAction,setConfirmAction]= useState(null);

  const params  = new URLSearchParams({ search, page, limit: PAGE_SIZE });
  if (statusFilter !== "All") params.append("status", statusFilter);

  const { data, loading, error, refetch } =
    useApi(`/admin/students?${params}`, { deps: [search, statusFilter, page] });

  const students   = data?.students || [];
  const totalCount = data?.total    || 0;
  const totalPages = Math.ceil(totalCount / PAGE_SIZE);

  const handleAction = async () => {
    if (!confirmAction) return;
    const { type, student } = confirmAction;
    try {
      await api.patch(`/admin/students/${student._id}`, {
        status: type === "suspend" ? "Suspended" : "Active",
      });
      refetch();
    } catch {/* error handled silently */}
    setConfirmAction(null);
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="font-heading font-semibold text-white text-xl">Students</h2>
          <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
            {loading ? "Loading..." : `${totalCount} total student${totalCount !== 1 ? "s" : ""}`}
          </p>
        </div>
      </div>

      {error && <ApiError message={error} onRetry={refetch} />}

      <div className="flex flex-col sm:flex-row gap-3 p-4 rounded-[14px] border"
        style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            style={{ color: "var(--text-muted)" }} />
          <input type="text" value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search by name, email or ID..."
            className="w-full pl-9 pr-4 py-2 text-sm rounded-lg border"
            style={{ background: "rgba(255,255,255,0.04)", borderColor: "var(--border)", color: "var(--text)" }} />
        </div>
        <div className="relative">
          <select value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
            className="appearance-none pl-3 pr-8 py-2 text-sm rounded-lg border cursor-pointer"
            style={{ background: "rgba(255,255,255,0.04)", borderColor: "var(--border)", color: "var(--text-muted)" }}>
            {STATUSES.map((s) => <option key={s} value={s} style={{ background: "var(--surface-dropdown)" }}>
              {s === "All" ? "All Statuses" : s}
            </option>)}
          </select>
          <ChevronDown size={13} className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
            style={{ color: "var(--text-muted)" }} />
        </div>
      </div>

      <div className="rounded-[16px] border overflow-hidden"
        style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
        {!loading && !error && students.length === 0 ? (
          <EmptyState title="No students yet" subtitle="Students will appear here once they register." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ borderBottom: "1px solid var(--border)", background: "rgba(255,255,255,0.02)" }}>
                  {["ID","Name","Email","Programme","Batch","Status","Actions"].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold font-heading"
                      style={{ color: "var(--text-muted)" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <LoadingRows cols={7} rows={PAGE_SIZE} />
                ) : students.map((s) => (
                  <tr key={s._id} style={{ borderBottom: "1px solid var(--border)" }} className="last:border-b-0">
                    <td className="px-4 py-3 text-xs font-mono" style={{ color: "var(--accent)" }}>{s.studentId}</td>
                    <td className="px-4 py-3 text-xs text-white font-medium">{s.name}</td>
                    <td className="px-4 py-3 text-xs" style={{ color: "var(--text-muted)" }}>{s.email}</td>
                    <td className="px-4 py-3 text-xs" style={{ color: "var(--text-muted)" }}>
                      {s.programmeId?.title || "?"}
                    </td>
                    <td className="px-4 py-3 text-xs" style={{ color: "var(--text-muted)" }}>
                      {s.batchId?.name || "?"}
                    </td>
                    <td className="px-4 py-3"><StatusBadge status={s.status} /></td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button onClick={() => setViewStudent(s)} title="View"
                          className="p-1.5 rounded-lg transition-colors"
                          style={{ color: "var(--text-muted)" }}
                          onMouseEnter={(e) => (e.currentTarget.style.color = "var(--text)")}
                          onMouseLeave={(e) => (e.currentTarget.style.color = "var(--text-muted)")}>
                          <Eye size={14} />
                        </button>
                        {s.status !== "Suspended" ? (
                          <button onClick={() => setConfirmAction({ type: "suspend", student: s })}
                            title="Suspend" className="p-1.5 rounded-lg transition-colors"
                            style={{ color: "var(--text-muted)" }}
                            onMouseEnter={(e) => (e.currentTarget.style.color = "var(--error)")}
                            onMouseLeave={(e) => (e.currentTarget.style.color = "var(--text-muted)")}>
                            <UserX size={14} />
                          </button>
                        ) : (
                          <button onClick={() => setConfirmAction({ type: "reactivate", student: s })}
                            title="Reactivate" className="p-1.5 rounded-lg transition-colors"
                            style={{ color: "var(--text-muted)" }}
                            onMouseEnter={(e) => (e.currentTarget.style.color = "#22C55E")}
                            onMouseLeave={(e) => (e.currentTarget.style.color = "var(--text-muted)")}>
                            <UserCheck size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {totalPages > 1 && (
        <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
      )}

      {/* View student modal */}
      {viewStudent && (
        <Modal open onClose={() => setViewStudent(null)} title="Student Details">
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-3">
              {[
                ["Student ID",   viewStudent.studentId],
                ["Name",         viewStudent.name],
                ["Email",        viewStudent.email],
                ["Phone",        viewStudent.phone || "?"],
                ["College",      viewStudent.college || "?"],
                ["Programme",    viewStudent.programmeId?.title || "?"],
                ["Batch",        viewStudent.batchId?.name     || "?"],
                ["Status",       viewStudent.status],
                ["Progress",     viewStudent.progress != null ? `${viewStudent.progress}%` : "?"],
                ["Enrolled",     viewStudent.enrollDate ? new Date(viewStudent.enrollDate).toLocaleDateString("en-IN") : "?"],
              ].map(([label, value]) => (
                <div key={label}>
                  <p className="text-[10px] uppercase tracking-wide mb-0.5" style={{ color: "var(--text-muted)" }}>{label}</p>
                  <p className="text-xs text-white">{value}</p>
                </div>
              ))}
            </div>
            <div className="flex justify-end pt-2 border-t" style={{ borderColor: "var(--border)" }}>
              <button onClick={() => setViewStudent(null)} className="btn-secondary text-xs px-4 py-2">Close</button>
            </div>
          </div>
        </Modal>
      )}

      <ConfirmationDialog
        open={!!confirmAction}
        title={confirmAction?.type === "suspend" ? "Suspend Student?" : "Reactivate Student?"}
        description={
          confirmAction?.type === "suspend"
            ? `Suspend ${confirmAction?.student?.name}? They will lose access to their enrolled programmes.`
            : `Reactivate ${confirmAction?.student?.name}? They will regain access.`
        }
        confirmLabel={confirmAction?.type === "suspend" ? "Suspend" : "Reactivate"}
        dangerous={confirmAction?.type === "suspend"}
        onConfirm={handleAction}
        onClose={() => setConfirmAction(null)}
      />
    </div>
  );
}

import { useState } from "react";
import { Search, ChevronDown } from "lucide-react";
import StatusBadge      from "../../components/admin/StatusBadge";
import ConfirmationDialog from "../../components/admin/ConfirmationDialog";
import Pagination       from "../../components/admin/Pagination";
import EmptyState       from "../../components/admin/EmptyState";
import { useApi, ApiError, LoadingRows } from "../../hooks/useApi";
import api from "../../services/api";

const PAGE_SIZE = 8;
const STATUSES  = ["All","Pending","Under Review","Approved","Rejected"];

export default function Applications() {
  const [search,  setSearch]  = useState("");
  const [statusF, setStatusF] = useState("All");
  const [page,    setPage]    = useState(1);
  const [confirm, setConfirm] = useState(null);

  const params = new URLSearchParams({ search, page, limit: PAGE_SIZE });
  if (statusF !== "All") params.append("status", statusF);

  const { data, loading, error, refetch } =
    useApi(`/admin/applications?${params}`, { deps: [search, statusF, page] });

  const apps       = data?.applications || [];
  const totalCount = data?.total        || 0;
  const totalPages = Math.ceil(totalCount / PAGE_SIZE);

  const applyStatus = async () => {
    if (!confirm) return;
    try {
      await api.patch(`/admin/applications/${confirm.app._id}/status`, { status: confirm.newStatus });
      refetch();
    } catch {/* silent */}
    setConfirm(null);
  };

  const ACTION_BTNS = [
    { label: "Approve",      status: "Approved",     color: "#22C55E" },
    { label: "Under Review", status: "Under Review",  color: "#06B6D4" },
    { label: "Reject",       status: "Rejected",      color: "var(--error)" },
  ];

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h2 className="font-heading font-semibold text-white text-xl">Applications</h2>
        <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
          {loading ? "Loading..." : `${totalCount} total application${totalCount !== 1 ? "s" : ""}`}
        </p>
      </div>

      {error && <ApiError message={error} onRetry={refetch} />}

      <div className="flex flex-col sm:flex-row gap-3 p-4 rounded-[14px] border"
        style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            style={{ color: "var(--text-muted)" }} />
          <input type="text" value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search by student or programme..."
            className="w-full pl-9 pr-4 py-2 text-sm rounded-lg border"
            style={{ background: "rgba(255,255,255,0.04)", borderColor: "var(--border)", color: "var(--text)" }} />
        </div>
        <div className="relative">
          <select value={statusF} onChange={(e) => { setStatusF(e.target.value); setPage(1); }}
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
        {!loading && !error && apps.length === 0 ? (
          <EmptyState title="No applications yet" subtitle="Applications submitted through the public site appear here." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ borderBottom: "1px solid var(--border)", background: "rgba(255,255,255,0.02)" }}>
                  {["Applicant","Email","Programme","Applied","Status","Actions"].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold font-heading"
                      style={{ color: "var(--text-muted)" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading ? <LoadingRows cols={6} rows={PAGE_SIZE} /> : apps.map((a) => (
                  <tr key={a._id} style={{ borderBottom: "1px solid var(--border)" }} className="last:border-b-0">
                    <td className="px-4 py-3 text-xs text-white font-medium">{a.fullName}</td>
                    <td className="px-4 py-3 text-xs" style={{ color: "var(--text-muted)" }}>{a.email}</td>
                    <td className="px-4 py-3 text-xs" style={{ color: "var(--text-muted)" }}>
                      {a.programmeId?.title || a.programmeName || "?"}
                    </td>
                    <td className="px-4 py-3 text-xs" style={{ color: "var(--text-muted)" }}>
                      {new Date(a.createdAt).toLocaleDateString("en-IN")}
                    </td>
                    <td className="px-4 py-3"><StatusBadge status={a.status} /></td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1 flex-wrap">
                        {ACTION_BTNS.filter((b) => b.status !== a.status).map((b) => (
                          <button key={b.status}
                            onClick={() => setConfirm({ app: a, newStatus: b.status })}
                            className="text-[10px] px-2 py-1 rounded-lg border transition-all"
                            style={{ color: b.color, borderColor: b.color + "50", background: b.color + "10" }}>
                            {b.label}
                          </button>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {totalPages > 1 && <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />}

      <ConfirmationDialog
        open={!!confirm}
        title="Update Application Status?"
        description={`Change status to "${confirm?.newStatus}" for ${confirm?.app?.fullName}?`}
        confirmLabel="Update"
        onConfirm={applyStatus}
        onClose={() => setConfirm(null)}
      />
    </div>
  );
}

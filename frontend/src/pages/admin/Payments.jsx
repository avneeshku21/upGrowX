import { useState } from "react";
import { Search, ChevronDown } from "lucide-react";
import StatusBadge      from "../../components/admin/StatusBadge";
import Pagination       from "../../components/admin/Pagination";
import EmptyState       from "../../components/admin/EmptyState";
import { useApi, ApiError, LoadingRows } from "../../hooks/useApi";

const PAGE_SIZE = 8;
const STATUSES  = ["All","Paid","Partial","Overdue","Pending"];

export default function Payments() {
  const [search,  setSearch]  = useState("");
  const [statusF, setStatusF] = useState("All");
  const [page,    setPage]    = useState(1);

  const { data: feeRecords, loading, error, refetch } = useApi("/admin/fees");

  const all = feeRecords || [];

  // Filter client-side (fee records are not paginated in the API yet)
  const filtered = all.filter((r) => {
    const name   = r.studentId?.name?.toLowerCase() || "";
    const stuId  = r.studentId?.studentId?.toLowerCase() || "";
    const q      = search.toLowerCase();
    const matchQ = name.includes(q) || stuId.includes(q);
    const matchS = statusF === "All" || r.paymentStatus === statusF;
    return matchQ && matchS;
  });

  const totalCollected = all.reduce((sum, r) => sum + (r.totalPaid || 0), 0);
  const totalPages     = Math.ceil(filtered.length / PAGE_SIZE);
  const paged          = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div>
          <h2 className="font-heading font-semibold text-white text-xl">Payments &amp; Transactions</h2>
          <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
            {loading ? "Loading..." : `${all.length} fee record${all.length !== 1 ? "s" : ""}`}
          </p>
        </div>
        <div className="rounded-[12px] border px-4 py-3 text-right"
          style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
          <p className="text-xs" style={{ color: "var(--text-muted)" }}>Total Collected</p>
          <p className="font-heading font-bold text-white text-lg">
            {loading ? "?" : "\u20b9" + totalCollected.toLocaleString("en-IN")}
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
            placeholder="Search by student name or ID..."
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
        {!loading && !error && paged.length === 0 ? (
          <EmptyState title="No fee records yet" subtitle="Fee records are created when a student is enrolled." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ borderBottom: "1px solid var(--border)", background: "rgba(255,255,255,0.02)" }}>
                  {["Student","Programme","Total Fee","Paid","Remaining","Status"].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold font-heading"
                      style={{ color: "var(--text-muted)" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading ? <LoadingRows cols={6} rows={PAGE_SIZE} /> : paged.map((r) => (
                  <tr key={r._id} style={{ borderBottom: "1px solid var(--border)" }} className="last:border-b-0">
                    <td className="px-4 py-3">
                      <p className="text-xs text-white font-medium">{r.studentId?.name || "?"}</p>
                      <p className="text-[10px]" style={{ color: "var(--text-muted)" }}>{r.studentId?.studentId}</p>
                    </td>
                    <td className="px-4 py-3 text-xs" style={{ color: "var(--text-muted)" }}>
                      {r.programmeId?.title || "?"}
                    </td>
                    <td className="px-4 py-3 text-xs text-white">
                      \u20b9{(r.totalFee || 0).toLocaleString("en-IN")}
                    </td>
                    <td className="px-4 py-3 text-xs" style={{ color: "#22C55E" }}>
                      \u20b9{(r.totalPaid || 0).toLocaleString("en-IN")}
                    </td>
                    <td className="px-4 py-3 text-xs" style={{ color: "var(--error)" }}>
                      \u20b9{((r.totalFee || 0) - (r.totalPaid || 0)).toLocaleString("en-IN")}
                    </td>
                    <td className="px-4 py-3"><StatusBadge status={r.paymentStatus || "Pending"} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {totalPages > 1 && <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />}
    </div>
  );
}

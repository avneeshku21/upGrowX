import { CreditCard, CheckCircle, Clock, AlertCircle, Download } from "lucide-react";
import { useStudentStore } from "../../hooks/useStudentStore";

export default function Fees() {
  const { fees, feeStats } = useStudentStore();

  const STATUS_CFG = {
    Paid:    { color: "#22C55E",        bg: "rgba(34,197,94,0.1)",    icon: CheckCircle },
    Pending: { color: "#F59E0B",        bg: "rgba(245,158,11,0.1)",   icon: Clock       },
    Overdue: { color: "var(--error)",   bg: "rgba(239,68,68,0.1)",    icon: AlertCircle },
  };

  return (
    <div className="flex flex-col gap-7 max-w-3xl">
      <div>
        <h1 className="font-heading font-bold text-xl" style={{ color: "var(--text)" }}>Fees & Receipts</h1>
        <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>{fees.programme}</p>
      </div>

      {/* Fee summary */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Total Fee",   value: `₹${feeStats.total.toLocaleString("en-IN")}`,   color: "var(--text)"   },
          { label: "Paid",        value: `₹${feeStats.paid.toLocaleString("en-IN")}`,    color: "#22C55E"       },
          { label: "Balance Due", value: `₹${feeStats.pending.toLocaleString("en-IN")}`, color: feeStats.pending > 0 ? "#F59E0B" : "#22C55E" },
        ].map(({ label, value, color }) => (
          <div key={label} className="card">
            <p className="font-heading font-bold text-xl" style={{ color: "var(--text)" }}>{value}</p>
            <p className="text-xs" style={{ color }}>{label}</p>
          </div>
        ))}
      </div>

      {/* Payments table */}
      <div className="rounded-[16px] border overflow-hidden" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
        <div className="px-5 py-4 border-b" style={{ borderColor: "var(--border)" }}>
          <p className="font-heading font-semibold text-sm" style={{ color: "var(--text)" }}>Payment History</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ background: "var(--surface-raised)", borderBottom: "1px solid var(--border)" }}>
                {["Receipt", "Date", "Amount", "Mode", "Reference", "Status", ""].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold" style={{ color: "var(--text-muted)" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {fees.payments.map((p) => {
                const cfg  = STATUS_CFG[p.status] || STATUS_CFG.Pending;
                const Icon = cfg.icon;
                return (
                  <tr key={p.id} style={{ borderBottom: "1px solid var(--border)" }} className="last:border-b-0">
                    <td className="px-4 py-3 text-xs" style={{ color: "var(--accent)" }}>#{p.receipt || "—"}</td>
                    <td className="px-4 py-3 text-xs" style={{ color: "var(--text-muted)" }}>
                      {new Date(p.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                    </td>
                    <td className="px-4 py-3 text-sm font-semibold" style={{ color: "var(--text)" }}>₹{p.amount.toLocaleString("en-IN")}</td>
                    <td className="px-4 py-3 text-xs" style={{ color: "var(--text-muted)" }}>{p.mode}</td>
                    <td className="px-4 py-3 text-xs font-mono" style={{ color: "var(--text-muted)" }}>{p.reference}</td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-xs font-semibold" style={{ background: cfg.bg, color: cfg.color }}>
                        <Icon size={10} /> {p.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {p.receipt && (
                        <button className="p-1.5 rounded-lg" style={{ color: "var(--accent)" }} title="Download receipt">
                          <Download size={13} />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <p className="text-xs" style={{ color: "var(--text-muted)" }}>
        For payment disputes or queries, please raise a ticket via Support.
      </p>
    </div>
  );
}

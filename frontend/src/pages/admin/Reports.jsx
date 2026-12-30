import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer,
} from "recharts";
import { useApi, ApiError } from "../../hooks/useApi";

function StatBox({ label, value, color }) {
  return (
    <div className="rounded-[14px] border p-4" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
      <p className="text-xs mb-1" style={{ color: "var(--text-muted)" }}>{label}</p>
      <p className="font-heading font-bold text-xl" style={{ color: color || "var(--text)" }}>{value ?? "?"}</p>
    </div>
  );
}

function Spinner() {
  return (
    <div className="flex items-center justify-center py-12">
      <div className="w-5 h-5 rounded-full border-2 animate-spin"
        style={{ borderColor: "var(--primary)", borderTopColor: "transparent" }} />
    </div>
  );
}

export default function Reports() {
  const { data, loading, error, refetch } = useApi("/admin/reports/summary");
  const s = data?.students      || {};
  const a = data?.applications  || {};
  const c = data?.certificates  || {};
  const t = data?.monthlyTrend  || [];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="font-heading font-semibold text-white text-xl">Reports &amp; Analytics</h2>
        <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
          Real-time counts from MongoDB. Charts show the last 6 months of registrations.
        </p>
      </div>

      {error && <ApiError message={error} onRetry={refetch} />}

      {/* Student stats */}
      <div>
        <h3 className="font-heading font-semibold text-white text-sm mb-3">Students</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <StatBox label="Total Students"    value={s.total}     color="var(--accent)" />
          <StatBox label="Active"            value={s.active}    color="#22C55E" />
          <StatBox label="Completed"         value={s.completed} color="#06B6D4" />
        </div>
      </div>

      {/* Application stats */}
      <div>
        <h3 className="font-heading font-semibold text-white text-sm mb-3">Applications</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatBox label="Total"    value={a.total}    color="var(--text)" />
          <StatBox label="Pending"  value={a.pending}  color="#F59E0B" />
          <StatBox label="Approved" value={a.approved} color="#22C55E" />
          <StatBox label="Rejected" value={a.rejected} color="var(--error)" />
        </div>
      </div>

      {/* Certificate stats */}
      <div>
        <h3 className="font-heading font-semibold text-white text-sm mb-3">Certificates</h3>
        <div className="grid grid-cols-2 gap-3">
          <StatBox label="Total Issued"   value={c.total}    color="var(--text)" />
          <StatBox label="Approved"       value={c.approved} color="#22C55E" />
        </div>
      </div>

      {/* Monthly trend chart */}
      <div className="rounded-[16px] border p-5" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
        <h3 className="font-heading font-semibold text-white text-sm mb-5">
          Monthly Registrations &amp; Enrollments (last 6 months)
        </h3>
        {loading ? <Spinner /> : t.length === 0 ? (
          <p className="text-xs text-center py-8" style={{ color: "var(--text-muted)" }}>
            No registration data for the last 6 months.
          </p>
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={t}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="month" tick={{ fill: "var(--text-muted)", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "var(--text-muted)", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: "var(--surface-dropdown)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "10px", fontSize: 12 }} labelStyle={{ color: "#fff" }} />
              <Bar dataKey="registrations" name="Registrations" fill="var(--accent)" radius={[4,4,0,0]} />
              <Bar dataKey="enrollments"   name="Enrollments"   fill="#22C55E"       radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      <p className="text-xs" style={{ color: "rgba(160,160,172,0.5)" }}>
        Note: Per-programme breakdown charts require batch-level data association and will be available in a future phase.
      </p>
    </div>
  );
}

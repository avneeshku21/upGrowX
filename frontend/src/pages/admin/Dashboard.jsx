import { Users, BookOpen, Layers, FileText, Clock, UserPlus, Award, ClipboardList, RefreshCw } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell, PieChart, Pie, Legend,
} from "recharts";
import StatCard    from "../../components/admin/StatCard";
import StatusBadge from "../../components/admin/StatusBadge";
import { useApi, ApiError } from "../../hooks/useApi";

const PIE_COLORS = ["#5541F8","#22C55E","#F59E0B","#EC4899","#06B6D4","#7B6CF6"];

const ACTIVITY_ICONS = {
  registration: UserPlus,
  application:  FileText,
  submission:   ClipboardList,
  certificate:  Award,
};

function timeAgo(iso) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1)  return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs  < 24) return `${hrs} hr ago`;
  return `${Math.floor(hrs / 24)} day(s) ago`;
}

function Spinner() {
  return (
    <div className="flex items-center justify-center py-12">
      <div className="w-6 h-6 rounded-full border-2 animate-spin"
        style={{ borderColor: "var(--primary)", borderTopColor: "transparent" }} />
    </div>
  );
}

export default function Dashboard() {
  const stats    = useApi("/admin/dashboard/stats");
  const trend    = useApi("/admin/dashboard/monthly-trend");
  const activity = useApi("/admin/dashboard/activity");
  const pending  = useApi("/admin/dashboard/pending");

  const s = stats.data   || {};
  const t = trend.data   || [];
  const a = activity.data || [];
  const p = pending.data  || [];

  const anyError = stats.error || trend.error || activity.error;

  return (
    <div className="flex flex-col gap-6">

      {anyError && (
        <ApiError
          message={anyError}
          onRetry={() => { stats.refetch(); trend.refetch(); activity.refetch(); pending.refetch(); }}
        />
      )}

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.loading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="rounded-[16px] border p-5 animate-pulse"
              style={{ background: "var(--surface)", borderColor: "var(--border)", height: 100 }} />
          ))
        ) : (
          <>
            <StatCard title="Total Students"       value={s.totalStudents       ?? 0} subtitle="Registered on platform"  icon={Users}    accentColor="var(--accent)" />
            <StatCard title="Active Enrollments"   value={s.activeEnrollments   ?? 0} subtitle="Currently enrolled"      icon={BookOpen} accentColor="#22C55E" />
            <StatCard title="Active Programmes"    value={s.activeProgrammes    ?? 0} subtitle="Programmes running now"  icon={Layers}   accentColor="#06B6D4" />
            <StatCard title="Pending Applications" value={s.pendingApplications ?? 0} subtitle="Awaiting review"         icon={FileText} accentColor="#F59E0B" />
          </>
        )}
      </div>

      {/* Charts row */}
      <div className="grid lg:grid-cols-5 gap-5">
        {/* Monthly trend */}
        <div className="lg:col-span-3 rounded-[16px] border p-5"
          style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
          <h3 className="font-heading font-semibold text-white text-sm mb-5">Student Registrations &amp; Enrollments</h3>
          {trend.loading ? <Spinner /> : t.length === 0 ? (
            <p className="text-xs text-center py-10" style={{ color: "var(--text-muted)" }}>
              No registration data for the last 6 months.
            </p>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={t} barGap={4}>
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

        {/* Programme breakdown placeholder */}
        <div className="lg:col-span-2 rounded-[16px] border p-5"
          style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
          <h3 className="font-heading font-semibold text-white text-sm mb-2">Quick Stats</h3>
          {stats.loading ? <Spinner /> : (
            <div className="flex flex-col gap-3 mt-3">
              {[
                { label: "Total Students",       val: s.totalStudents       ?? 0, color: "var(--accent)" },
                { label: "Active Enrollments",   val: s.activeEnrollments   ?? 0, color: "#22C55E" },
                { label: "Active Programmes",    val: s.activeProgrammes    ?? 0, color: "#06B6D4" },
                { label: "Pending Applications", val: s.pendingApplications ?? 0, color: "#F59E0B" },
              ].map(({ label, val, color }) => (
                <div key={label} className="flex items-center justify-between gap-3">
                  <span className="text-xs" style={{ color: "var(--text-muted)" }}>{label}</span>
                  <span className="text-sm font-bold font-heading" style={{ color }}>{val}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Activity + Pending */}
      <div className="grid lg:grid-cols-3 gap-5">
        {/* Recent activity */}
        <div className="lg:col-span-2 rounded-[16px] border p-5"
          style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
          <h3 className="font-heading font-semibold text-white text-sm mb-4">Recent Activity</h3>
          {activity.loading ? <Spinner /> : a.length === 0 ? (
            <p className="text-xs py-6 text-center" style={{ color: "var(--text-muted)" }}>No recent activity yet.</p>
          ) : (
            <div className="flex flex-col gap-3">
              {a.map((item) => {
                const Icon = ACTIVITY_ICONS[item.type] || Clock;
                return (
                  <div key={item.id} className="flex items-start gap-3">
                    <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                      style={{ background: "var(--tint-sm)" }}>
                      <Icon size={13} style={{ color: "var(--accent)" }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-white">{item.text}</p>
                      <p className="text-[10px] mt-0.5" style={{ color: "var(--text-muted)" }}>{timeAgo(item.time)}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Pending actions */}
        <div className="rounded-[16px] border p-5"
          style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
          <h3 className="font-heading font-semibold text-white text-sm mb-4">Pending Actions</h3>
          {pending.loading ? <Spinner /> : p.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-6">
              <div className="w-10 h-10 rounded-full flex items-center justify-center"
                style={{ background: "rgba(34,197,94,0.14)" }}>
                <Award size={18} style={{ color: "#22C55E" }} />
              </div>
              <p className="text-xs text-center" style={{ color: "var(--text-muted)" }}>All caught up!</p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {p.map((action) => (
                <div key={action.type} className="flex items-center justify-between gap-3 p-3 rounded-xl"
                  style={{ background: "var(--tint-xs)", border: "1px solid var(--border-tint)" }}>
                  <p className="text-xs text-white leading-tight">{action.label}</p>
                  <span className="shrink-0 text-sm font-bold font-heading" style={{ color: "var(--accent)" }}>
                    {action.count}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

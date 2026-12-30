import { Calendar, CheckCircle, XCircle, Clock } from "lucide-react";
import { useStudentStore } from "../../hooks/useStudentStore";

const STATUS_CFG = {
  Present: { icon: CheckCircle, color: "#22C55E", bg: "rgba(34,197,94,0.1)"    },
  Absent:  { icon: XCircle,     color: "var(--error)", bg: "rgba(239,68,68,0.1)" },
  Late:    { icon: Clock,       color: "#F59E0B",  bg: "rgba(245,158,11,0.1)"  },
};

export default function Attendance() {
  const { attendance, attendanceStats } = useStudentStore();

  return (
    <div className="flex flex-col gap-7 max-w-3xl">
      <div>
        <h1 className="font-heading font-bold text-xl" style={{ color: "var(--text)" }}>Attendance</h1>
        <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>Minimum 80% required for certification.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Overall",   value: `${attendanceStats.percentage}%`, color: attendanceStats.percentage >= 80 ? "#22C55E" : "var(--error)" },
          { label: "Present",   value: attendanceStats.present,          color: "#22C55E"        },
          { label: "Late",      value: attendanceStats.late,             color: "#F59E0B"        },
          { label: "Absent",    value: attendanceStats.absent,           color: "var(--error)"   },
        ].map(({ label, value, color }) => (
          <div key={label} className="card">
            <p className="font-heading font-bold text-2xl" style={{ color: "var(--text)" }}>{value}</p>
            <p className="text-xs" style={{ color }}>{label}</p>
          </div>
        ))}
      </div>

      {/* Eligibility bar */}
      <div className="card">
        <div className="flex justify-between text-xs mb-2" style={{ color: "var(--text-muted)" }}>
          <span>Attendance</span>
          <span style={{ color: attendanceStats.percentage >= 80 ? "#22C55E" : "var(--error)", fontWeight: 600 }}>
            {attendanceStats.percentage}% {attendanceStats.percentage >= 80 ? "✓ Eligible" : "⚠ Below minimum"}
          </span>
        </div>
        <div className="h-2.5 rounded-full overflow-hidden" style={{ background: "var(--border)" }}>
          <div className="h-full rounded-full" style={{ width: `${attendanceStats.percentage}%`, background: attendanceStats.percentage >= 80 ? "#22C55E" : "var(--error)" }} />
        </div>
        <p className="text-xs mt-2" style={{ color: "var(--text-muted)" }}>
          {attendanceStats.present + attendanceStats.late} attended of {attendanceStats.total} sessions
        </p>
      </div>

      {/* Record table */}
      <div className="rounded-[16px] border overflow-hidden" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ background: "var(--surface-raised)", borderBottom: "1px solid var(--border)" }}>
                {["Date", "Session", "Status"].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold" style={{ color: "var(--text-muted)" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {attendance.map((r, i) => {
                const cfg  = STATUS_CFG[r.status] || STATUS_CFG.Absent;
                const Icon = cfg.icon;
                return (
                  <tr key={i} style={{ borderBottom: "1px solid var(--border)" }} className="last:border-b-0">
                    <td className="px-4 py-3 text-xs whitespace-nowrap" style={{ color: "var(--text-muted)" }}>
                      {new Date(r.date).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" })}
                    </td>
                    <td className="px-4 py-3 text-xs" style={{ color: "var(--text)" }}>{r.session}</td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-semibold" style={{ background: cfg.bg, color: cfg.color }}>
                        <Icon size={11} /> {r.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

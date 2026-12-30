import { BookOpen, TrendingUp, CheckCircle, Clock } from "lucide-react";
import { useStudentStore } from "../../hooks/useStudentStore";

export default function MyProgrammes() {
  const { profile, myAssignments, certs } = useStudentStore();

  const completed = myAssignments.filter(a => a.submissions?.STU001?.status === "Completed").length;
  const total     = myAssignments.length;

  const modules = [
    { title: "HTML & CSS Fundamentals",        status: "Completed",   mark: 92 },
    { title: "JavaScript Essentials",           status: "Completed",   mark: 87 },
    { title: "React.js — Components & Hooks",   status: "In Progress", mark: null },
    { title: "Node.js & Express",               status: "In Progress", mark: null },
    { title: "MongoDB & Data Modelling",        status: "Upcoming",    mark: null },
    { title: "Full Stack Capstone Project",     status: "Upcoming",    mark: null },
  ];

  const STATUS = {
    "Completed":   { color: "#22C55E", bg: "rgba(34,197,94,0.1)"   },
    "In Progress": { color: "var(--accent)", bg: "var(--tint-sm)" },
    "Upcoming":    { color: "var(--text-muted)", bg: "var(--surface-raised)" },
  };

  return (
    <div className="flex flex-col gap-7 max-w-3xl">
      <div>
        <h1 className="font-heading font-bold text-xl" style={{ color: "var(--text)" }}>My Programmes</h1>
        <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>Track your learning progress.</p>
      </div>

      {/* Programme card */}
      <div className="card">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-5">
          <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0" style={{ background: "var(--tint-sm)" }}>
            <BookOpen size={22} style={{ color: "var(--accent)" }} />
          </div>
          <div className="flex-1">
            <p className="font-heading font-semibold text-base" style={{ color: "var(--text)" }}>{profile.programme}</p>
            <p className="text-sm" style={{ color: "var(--text-muted)" }}>{profile.batch} · Enrolled {new Date(profile.enrollDate).toLocaleDateString("en-IN", { month: "short", year: "numeric" })}</p>
          </div>
          <span className="px-3 py-1 rounded-lg text-xs font-semibold" style={{ background: "rgba(34,197,94,0.1)", color: "#22C55E" }}>{profile.status}</span>
        </div>

        {/* Progress */}
        <div className="mb-2">
          <div className="flex justify-between text-xs mb-1" style={{ color: "var(--text-muted)" }}>
            <span>Overall Progress</span>
            <span style={{ color: "var(--accent)", fontWeight: 600 }}>{profile.progress}%</span>
          </div>
          <div className="h-2 rounded-full overflow-hidden" style={{ background: "var(--border)" }}>
            <div className="h-full rounded-full" style={{ width: `${profile.progress}%`, background: "linear-gradient(90deg, var(--primary), var(--accent))" }} />
          </div>
        </div>

        <div className="flex gap-4 mt-4 text-xs" style={{ color: "var(--text-muted)" }}>
          <span className="flex items-center gap-1"><TrendingUp size={12} /> {profile.progress}% complete</span>
          <span className="flex items-center gap-1"><CheckCircle size={12} style={{ color: "#22C55E" }} /> {certs.length} certificates</span>
          <span className="flex items-center gap-1"><Clock size={12} /> {completed}/{total} assignments done</span>
        </div>
      </div>

      {/* Modules */}
      <div>
        <h2 className="font-heading font-semibold mb-4" style={{ color: "var(--text)" }}>Course Modules</h2>
        <div className="flex flex-col">
          {modules.map((m, i) => {
            const cfg = STATUS[m.status];
            return (
              <div key={m.title} className="flex items-center gap-4 py-3.5 border-b last:border-b-0" style={{ borderColor: "var(--border)" }}>
                <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 font-heading"
                  style={{ background: m.status === "Completed" ? "rgba(34,197,94,0.15)" : "var(--surface-raised)", color: m.status === "Completed" ? "#22C55E" : "var(--text-muted)" }}>
                  {m.status === "Completed" ? "✓" : i + 1}
                </div>
                <p className="flex-1 text-sm font-medium" style={{ color: "var(--text)" }}>{m.title}</p>
                {m.mark && <span className="text-xs font-semibold" style={{ color: "#22C55E" }}>{m.mark}/100</span>}
                <span className="px-2.5 py-1 rounded text-xs font-semibold shrink-0" style={{ background: cfg.bg, color: cfg.color }}>{m.status}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

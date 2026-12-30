import { Award, ExternalLink, Shield } from "lucide-react";
import { useStudentStore } from "../../hooks/useStudentStore";

const GRADE_COLOR = {
  Distinction: { color: "#F59E0B", bg: "rgba(245,158,11,0.1)" },
  Merit:       { color: "var(--accent)", bg: "var(--tint-sm)" },
  Pass:        { color: "#22C55E", bg: "rgba(34,197,94,0.1)"  },
};

export default function Certificates() {
  const { certs } = useStudentStore();

  return (
    <div className="flex flex-col gap-7 max-w-3xl">
      <div>
        <h1 className="font-heading font-bold text-xl" style={{ color: "var(--text)" }}>Certificates</h1>
        <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>{certs.length} certificate{certs.length !== 1 ? "s" : ""} earned so far.</p>
      </div>

      {certs.length === 0 ? (
        <div className="card flex flex-col items-center gap-3 py-16 text-center">
          <Award size={40} style={{ color: "var(--text-muted)" }} />
          <p className="font-semibold" style={{ color: "var(--text)" }}>No certificates yet</p>
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>Complete modules to earn certificates.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {certs.map((c) => {
            const grade = GRADE_COLOR[c.grade] || GRADE_COLOR.Pass;
            return (
              <div key={c.id} className="rounded-[18px] border p-6" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0" style={{ background: "rgba(16,185,129,0.12)" }}>
                    <Award size={22} style={{ color: "#10B981" }} />
                  </div>
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <p className="font-heading font-semibold text-base" style={{ color: "var(--text)" }}>{c.title}</p>
                      <span className="px-2.5 py-0.5 rounded text-xs font-semibold" style={{ background: grade.bg, color: grade.color }}>{c.grade}</span>
                    </div>
                    <p className="text-sm" style={{ color: "var(--text-muted)" }}>{c.programme}</p>
                    <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>
                      Issued {new Date(c.issuedOn).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
                    </p>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t flex flex-col sm:flex-row sm:items-center gap-3" style={{ borderColor: "var(--border)" }}>
                  <div className="flex items-center gap-2 text-xs flex-1" style={{ color: "var(--text-muted)" }}>
                    <Shield size={12} style={{ color: "var(--accent)" }} />
                    Verification ID: <span className="font-mono font-semibold" style={{ color: "var(--text)" }}>{c.verifyId}</span>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <a href={`/verify-certificate?id=${c.verifyId}`} target="_blank" rel="noreferrer" className="btn-secondary text-xs px-4 py-2">
                      <ExternalLink size={12} /> Verify
                    </a>
                    <button className="btn-primary text-xs px-4 py-2">
                      <Award size={12} /> Download
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="card" style={{ background: "linear-gradient(135deg, var(--tint-xs), var(--tint-xs))", borderColor: "var(--border-tint)" }}>
        <p className="text-sm" style={{ color: "var(--text)" }}>
          <span style={{ color: "var(--accent)", fontWeight: 600 }}>Pending certification?</span> Complete all required modules and clear the final assessment. Certificates are issued within 15–25 working days.
        </p>
      </div>
    </div>
  );
}

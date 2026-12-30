import { QrCode, Download } from "lucide-react";
import { useStudentStore } from "../../hooks/useStudentStore";

export default function IdCard() {
  const { profile } = useStudentStore();

  return (
    <div className="flex flex-col gap-7 max-w-sm">
      <div>
        <h1 className="font-heading font-bold text-xl" style={{ color: "var(--text)" }}>Student ID Card</h1>
        <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>Your official GrowMoreX student identity card.</p>
      </div>

      {/* ID Card */}
      <div
        className="rounded-[20px] overflow-hidden border select-none"
        style={{ background: "linear-gradient(135deg, #1a0f47 0%, #0E0916 100%)", borderColor: "var(--border-tint-hover)" }}
      >
        {/* Header stripe */}
        <div className="px-6 py-4 flex items-center justify-between" style={{ background: "var(--primary)" }}>
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold font-heading on-primary" style={{ background: "rgba(255,255,255,0.2)" }}>GM</span>
            <div>
              <p className="text-white font-heading font-semibold text-sm leading-tight">GrowMoreX</p>
              <p className="text-[10px]" style={{ color: "rgba(255,255,255,0.7)" }}>Institute of Skill Development</p>
            </div>
          </div>
          <span className="text-[10px] px-2 py-0.5 rounded font-semibold" style={{ background: "rgba(255,255,255,0.2)", color: "white" }}>STUDENT</span>
        </div>

        {/* Body */}
        <div className="px-6 py-5 flex items-center gap-5">
          {/* Avatar */}
          <div className="w-16 h-16 rounded-xl flex items-center justify-center text-2xl font-bold font-heading shrink-0" style={{ background: "var(--border-tint)", color: "#A592FF" }}>
            {profile.name.charAt(0)}
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-heading font-bold text-lg text-white leading-tight truncate">{profile.name}</p>
            <p className="text-xs mt-0.5" style={{ color: "rgba(255,255,255,0.65)" }}>{profile.course}</p>
            <p className="text-xs" style={{ color: "rgba(255,255,255,0.65)" }}>{profile.college}</p>
          </div>
        </div>

        {/* Details */}
        <div className="px-6 pb-5 flex flex-col gap-2">
          {[
            ["Student ID",   profile.studentId],
            ["Programme",    profile.programme],
            ["Batch",        profile.batch],
            ["Enrolled",     new Date(profile.enrollDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })],
          ].map(([label, value]) => (
            <div key={label} className="flex justify-between text-xs">
              <span style={{ color: "rgba(255,255,255,0.5)" }}>{label}</span>
              <span className="font-semibold text-white text-right truncate max-w-[55%]">{value}</span>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 flex items-center justify-between border-t" style={{ borderColor: "rgba(255,255,255,0.1)" }}>
          <p className="text-[10px]" style={{ color: "rgba(255,255,255,0.4)" }}>Valid for current academic year · growmorex.in</p>
          <QrCode size={24} style={{ color: "rgba(255,255,255,0.3)" }} />
        </div>
      </div>

      <button className="btn-secondary text-sm w-full">
        <Download size={15} /> Download ID Card (PDF)
      </button>

      <p className="text-xs text-center" style={{ color: "var(--text-muted)" }}>
        This is a digital ID card. For a printed copy, contact your batch coordinator.
      </p>
    </div>
  );
}


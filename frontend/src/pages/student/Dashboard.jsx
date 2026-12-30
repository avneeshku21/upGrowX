/**
 * Dashboard.jsx — Student portal home page.
 * Shows: welcome banner · streak · stats row · assignments ·
 *        announcements · mentor sessions.
 */

import { Link } from "react-router-dom";
import {
  Flame, TrendingUp, Calendar, ClipboardList,
  ArrowRight, CheckCircle, Clock, AlertCircle,
  Megaphone, Video, BookOpen, UserCheck, MessageCircle, CalendarClock,
} from "lucide-react";
import { useStudentStore } from "../../hooks/useStudentStore";
import { getSession } from "../../hooks/useStudentStore";

/* ── Helpers ──────────────────────────────────────────────────────── */
function daysUntil(dateStr) {
  if (!dateStr) return null;
  return Math.ceil((new Date(dateStr) - new Date()) / 86400000);
}

function submissionStatus(asg, studentId) {
  const sub = asg.submissions?.[studentId];
  if (!sub) return "Assigned";
  return sub.status;
}

const STATUS_PILL = {
  Assigned:      { bg: "var(--tint-sm)",  color: "var(--accent)",  label: "To Do"          },
  Submitted:     { bg: "rgba(6,182,212,0.12)",   color: "#06B6D4",        label: "Submitted"       },
  Completed:     { bg: "rgba(34,197,94,0.12)",   color: "#22C55E",        label: "Completed"       },
  "Needs Changes":{ bg: "rgba(239,68,68,0.12)",  color: "var(--error)",   label: "Needs Changes"  },
};

const ANN_ICON = {
  info:    { icon: Megaphone,    color: "var(--accent)"  },
  notice:  { icon: AlertCircle, color: "#F59E0B"         },
  warning: { icon: AlertCircle, color: "var(--error)"    },
};

/* ── Sub-components ───────────────────────────────────────────────── */
function StatCard({ icon: Icon, label, value, sub, color, to }) {
  const inner = (
    <div className="card flex flex-col gap-3 h-full" style={{ transition: "border-color .2s" }}>
      <div className="flex items-center justify-between">
        <span className="flex items-center justify-center w-10 h-10 rounded-xl" style={{ background: `${color}18` }}>
          <Icon size={19} style={{ color }} />
        </span>
        {to && <ArrowRight size={14} style={{ color: "var(--text-muted)" }} />}
      </div>
      <div>
        <p className="font-heading font-bold text-2xl" style={{ color: "var(--text)" }}>{value}</p>
        <p className="text-sm font-medium" style={{ color: "var(--text)" }}>{label}</p>
        {sub && <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>{sub}</p>}
      </div>
    </div>
  );
  return to ? (
    <Link
      to={to}
      onMouseEnter={(e) => { e.currentTarget.querySelector(".card").style.borderColor = `${color}50`; }}
      onMouseLeave={(e) => { e.currentTarget.querySelector(".card").style.borderColor = "var(--border)"; }}
    >
      {inner}
    </Link>
  ) : inner;
}

/* ── Page ─────────────────────────────────────────────────────────── */
export default function StudentDashboard() {
  const session = getSession();
  const {
    profile, myAssignments, attendance, attendanceStats,
    feeStats, streak, announcements, mentorSessions, certs,
  } = useStudentStore();

  const studentId = session?.id ?? "STU001";

  // Upcoming assignments (not yet completed)
  const upcoming = myAssignments
    .filter((a) => {
      const s = submissionStatus(a, studentId);
      return s !== "Completed";
    })
    .slice(0, 4);

  return (
    <div className="flex flex-col gap-7">

      {/* ── Welcome banner ─────────────────────────────────────────── */}
      <div
        className="rounded-[20px] border p-6 relative overflow-hidden"
        style={{ background: "linear-gradient(135deg, var(--tint-md), var(--tint-xs))", borderColor: "var(--border-tint)" }}
      >
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Flame size={18} style={{ color: streak >= 7 ? "#F59E0B" : "var(--accent)" }} />
              <span className="text-sm font-semibold" style={{ color: streak >= 7 ? "#F59E0B" : "var(--accent)" }}>
                {streak} day streak 🔥
              </span>
            </div>
            <h1 className="font-heading font-bold text-xl sm:text-2xl" style={{ color: "var(--text)" }}>
              Welcome back, {profile.name.split(" ")[0]}!
            </h1>
            <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>
              {profile.programme} · {profile.batch}
            </p>
          </div>

          <div className="flex flex-col gap-1.5 text-sm">
            <div className="flex items-center gap-2">
              <span className="text-[11px] px-2 py-0.5 rounded font-semibold" style={{ background: "var(--tint-md)", color: "var(--accent)" }}>
                ID: {profile.studentId}
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs" style={{ color: "var(--text-muted)" }}>
              <BookOpen size={12} style={{ color: "var(--accent)" }} />
              Enrolled: {new Date(profile.enrollDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
            </div>
          </div>
        </div>

        {/* Programme progress bar */}
        <div className="mt-5">
          <div className="flex justify-between text-xs mb-1.5" style={{ color: "var(--text-muted)" }}>
            <span>Programme Progress</span>
            <span style={{ color: "var(--accent)", fontWeight: 600 }}>{profile.progress}%</span>
          </div>
          <div className="h-2 rounded-full overflow-hidden" style={{ background: "var(--border)" }}>
            <div
              className="h-full rounded-full transition-all"
              style={{ width: `${profile.progress}%`, background: "linear-gradient(90deg, var(--primary), var(--accent))" }}
            />
          </div>
        </div>
      </div>

      {/* ── Stats row ─────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={TrendingUp}    label="Progress"     value={`${profile.progress}%`} sub="of programme"      color="var(--accent)"  to="/student/programmes"  />
        <StatCard icon={ClipboardList} label="Assignments"  value={upcoming.length}         sub="pending"           color="#F59E0B"  to="/student/assignments" />
        <StatCard icon={Calendar}      label="Attendance"   value={`${attendanceStats.percentage}%`} sub="this month" color="#22C55E" to="/student/attendance"  />
        <StatCard icon={Flame}         label="Day Streak"   value={streak}                  sub="consecutive days"  color="#EC4899"                           />
      </div>

      {/* ── Main two-column grid ───────────────────────────────────── */}
      <div className="grid lg:grid-cols-[1fr_380px] gap-6">

        {/* Left column */}
        <div className="flex flex-col gap-6">

          {/* Upcoming assignments */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-heading font-semibold" style={{ color: "var(--text)" }}>Upcoming Assignments</h2>
              <Link to="/student/assignments" className="text-xs flex items-center gap-1" style={{ color: "var(--accent)" }}>View all <ArrowRight size={12} /></Link>
            </div>
            {upcoming.length === 0 ? (
              <div className="card flex flex-col items-center gap-2 py-10 text-center">
                <CheckCircle size={32} style={{ color: "#22C55E" }} />
                <p className="font-semibold" style={{ color: "var(--text)" }}>All caught up!</p>
                <p className="text-sm" style={{ color: "var(--text-muted)" }}>No pending assignments.</p>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {upcoming.map((asg) => {
                  const st    = submissionStatus(asg, studentId);
                  const pill  = STATUS_PILL[st] || STATUS_PILL.Assigned;
                  const days  = daysUntil(asg.deadline);
                  const sub   = asg.submissions[studentId];
                  return (
                    <Link key={asg.id} to="/student/assignments">
                      <div
                        className="card flex items-start gap-4"
                        style={{ transition: "border-color .2s" }}
                        onMouseEnter={(e) => (e.currentTarget.style.borderColor = "var(--border-tint-hover)")}
                        onMouseLeave={(e) => (e.currentTarget.style.borderColor = "var(--border)")}
                      >
                        <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ background: "var(--tint-sm)" }}>
                          <ClipboardList size={16} style={{ color: "var(--accent)" }} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <p className="text-sm font-semibold truncate" style={{ color: "var(--text)" }}>{asg.title}</p>
                            <span className="px-2 py-0.5 rounded text-[10px] font-semibold shrink-0" style={{ background: pill.bg, color: pill.color }}>{pill.label}</span>
                          </div>
                          <p className="text-xs" style={{ color: "var(--text-muted)" }}>{asg.programme}</p>
                          {sub?.feedback && (
                            <p className="text-xs mt-1 italic" style={{ color: "var(--error)" }}>Feedback: {sub.feedback.slice(0, 60)}…</p>
                          )}
                        </div>
                        <div className="text-right shrink-0">
                          <div className="flex items-center gap-1 text-xs" style={{ color: days !== null && days < 2 ? "var(--error)" : "var(--text-muted)" }}>
                            <Clock size={11} />
                            {days === null ? "—" : days < 0 ? "Overdue" : days === 0 ? "Today" : `${days}d left`}
                          </div>
                          <p className="text-[10px] mt-0.5" style={{ color: "var(--text-muted)" }}>
                            {asg.totalMarks} marks
                          </p>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          {/* Mentor sessions */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-heading font-semibold" style={{ color: "var(--text)" }}>Upcoming Mentor Sessions</h2>
            </div>
            <div className="flex flex-col gap-3">
              {mentorSessions.map((s) => (
                <div key={s.id} className="card flex items-center gap-4">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ background: "rgba(6,182,212,0.12)" }}>
                    <Video size={16} style={{ color: "#06B6D4" }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold truncate" style={{ color: "var(--text)" }}>{s.title}</p>
                    <p className="text-xs" style={{ color: "var(--text-muted)" }}>with {s.mentor} · {s.duration}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs font-semibold" style={{ color: "var(--text)" }}>{new Date(s.date).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</p>
                    <p className="text-[10px]" style={{ color: "var(--text-muted)" }}>{s.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right column */}
        <div className="flex flex-col gap-6">

          {/* My Mentor */}
          <div>
            <h2 className="font-heading font-semibold mb-4" style={{ color: "var(--text)" }}>My Mentor</h2>
            {mentorSessions.length > 0 ? (
              <div
                className="rounded-[16px] border p-5 flex flex-col gap-4"
                style={{ background: "linear-gradient(135deg, var(--tint-sm), var(--tint-xs))", borderColor: "var(--border-tint)" }}
              >
                {/* Mentor identity */}
                <div className="flex items-center gap-3">
                  <div
                    className="w-12 h-12 rounded-full flex items-center justify-center text-base font-bold font-heading shrink-0"
                    style={{ background: "var(--accent)", color: "#171614" }}
                  >
                    {mentorSessions[0].mentor.split(" ").map(w => w[0]).join("").slice(0,2)}
                  </div>
                  <div>
                    <p className="text-sm font-semibold" style={{ color: "var(--text)" }}>{mentorSessions[0].mentor}</p>
                    <p className="text-xs" style={{ color: "var(--text-muted)" }}>Your dedicated 1:1 mentor</p>
                    <span
                      className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-full text-[10px] font-bold"
                      style={{ background: "var(--accent)", color: "#171614" }}
                    >
                      <UserCheck size={8} /> 1:1 Mentor
                    </span>
                  </div>
                </div>

                {/* Next session */}
                <div className="rounded-xl p-3 flex items-center gap-3" style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ background: "rgba(6,182,212,0.12)" }}>
                    <CalendarClock size={16} style={{ color: "#06B6D4" }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold truncate" style={{ color: "var(--text)" }}>Next: {mentorSessions[0].title}</p>
                    <p className="text-[11px] mt-0.5" style={{ color: "var(--text-muted)" }}>
                      {new Date(mentorSessions[0].date).toLocaleDateString("en-IN", { day: "numeric", month: "short" })} · {mentorSessions[0].time} · {mentorSessions[0].duration}
                    </p>
                  </div>
                </div>

                {/* Quick actions */}
                <div className="flex gap-2">
                  <a
                    href={mentorSessions[0].link}
                    target="_blank" rel="noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition-colors"
                    style={{ background: "var(--accent)", color: "#171614" }}
                  >
                    <Video size={12} /> Join Session
                  </a>
                  <button
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium border transition-colors"
                    style={{ borderColor: "var(--border-tint)", color: "var(--text-muted)", background: "transparent" }}
                    onClick={() => {}}
                  >
                    <MessageCircle size={12} /> Message
                  </button>
                </div>
              </div>
            ) : (
              <div className="card flex flex-col items-center gap-2 py-8 text-center">
                <UserCheck size={28} style={{ color: "var(--text-muted)" }} />
                <p className="text-sm font-semibold" style={{ color: "var(--text)" }}>Mentor not assigned yet</p>
                <p className="text-xs" style={{ color: "var(--text-muted)" }}>Your mentor will be assigned before Day 1.</p>
              </div>
            )}
          </div>

          {/* Announcements */}
          <div>
            <h2 className="font-heading font-semibold mb-4" style={{ color: "var(--text)" }}>Announcements</h2>
            <div className="flex flex-col gap-3">
              {announcements.map((ann) => {
                const { icon: Icon, color } = ANN_ICON[ann.type] || ANN_ICON.info;
                return (
                  <div key={ann.id} className="card flex gap-3">
                    <Icon size={16} className="shrink-0 mt-0.5" style={{ color }} />
                    <div>
                      <p className="text-sm font-semibold mb-0.5" style={{ color: "var(--text)" }}>{ann.title}</p>
                      <p className="text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>{ann.body}</p>
                      <p className="text-[10px] mt-1.5" style={{ color: "var(--text-muted)" }}>
                        {new Date(ann.date).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Certificates earned */}
          {certs.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-heading font-semibold" style={{ color: "var(--text)" }}>Certificates Earned</h2>
                <Link to="/student/certificates" className="text-xs flex items-center gap-1" style={{ color: "var(--accent)" }}>
                  View all <ArrowRight size={12} />
                </Link>
              </div>
              <div className="flex flex-col gap-3">
                {certs.slice(0, 2).map((c) => (
                  <div key={c.id} className="card flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ background: "rgba(16,185,129,0.12)" }}>
                      <CheckCircle size={16} style={{ color: "#10B981" }} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold truncate" style={{ color: "var(--text)" }}>{c.title}</p>
                      <p className="text-xs" style={{ color: "var(--text-muted)" }}>{c.grade} · {new Date(c.issuedOn).toLocaleDateString("en-IN", { month: "short", year: "numeric" })}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

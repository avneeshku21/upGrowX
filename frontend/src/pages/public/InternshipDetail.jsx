/**
 * InternshipDetail.jsx — Full public detail page for internship / summer training programmes.
 * Route: /internships/:id
 */

import { useParams, Link, useNavigate } from "react-router-dom";
import {
  MapPin, Clock, Calendar, Users, Award, ArrowLeft, ArrowRight,
  Briefcase, CheckCircle, BookOpen, Gift, FileText, Building2,
  Mail, Phone, Globe, AlertCircle, ChevronRight,
} from "lucide-react";
import { useProgrammesStore, isDeadlinePassed, daysUntil, deadlineProgress } from "../../hooks/useProgrammesStore";

/* ── Deadline progress bar ─────────────────────────────────────── */
function DeadlineBar({ postedAt, deadline, status }) {
  const days   = daysUntil(deadline);
  const pct    = deadlineProgress(postedAt, deadline);
  const passed = isDeadlinePassed(deadline);
  const isClosed = status === "Closed" || passed;

  let barColor   = "#22C55E";
  let daysLabel  = `${days} days left`;
  if (days === 0)   { barColor = "#F59E0B"; daysLabel = "Closes today"; }
  if (days < 0)     { barColor = "var(--error)"; daysLabel = "Deadline passed"; }
  if (isClosed)     { barColor = "var(--error)"; }

  return (
    <div>
      <div className="flex justify-between text-xs mb-1.5">
        <span style={{ color: "var(--text-muted)" }}>Application window</span>
        <span style={{ color: isClosed ? "var(--error)" : barColor, fontWeight: 600 }}>{daysLabel}</span>
      </div>
      <div className="h-1.5 w-full rounded-full overflow-hidden" style={{ background: "var(--border)" }}>
        <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: barColor }} />
      </div>
    </div>
  );
}

/* ── Section block ──────────────────────────────────────────────── */
function Section({ icon: Icon, title, children, iconColor = "var(--accent)" }) {
  return (
    <div className="pt-8 border-t first:border-t-0 first:pt-0" style={{ borderColor: "var(--border)" }}>
      <div className="flex items-center gap-2.5 mb-4">
        <span className="flex items-center justify-center w-8 h-8 rounded-lg flex-shrink-0"
          style={{ background: `${iconColor}18` }}>
          <Icon size={16} style={{ color: iconColor }} />
        </span>
        <h2 className="font-heading font-semibold text-white text-lg">{title}</h2>
      </div>
      {children}
    </div>
  );
}

/* ── List of bullet points ──────────────────────────────────────── */
function BulletList({ items, color = "var(--accent)" }) {
  if (!items?.length) return null;
  return (
    <ul className="flex flex-col gap-2.5">
      {items.map((item, i) => (
        <li key={i} className="flex items-start gap-3 text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>
          <CheckCircle size={14} style={{ color, marginTop: 3, flexShrink: 0 }} />
          {item}
        </li>
      ))}
    </ul>
  );
}

/* ── Selection process stepper ──────────────────────────────────── */
function SelectionStepper({ steps, currentStep }) {
  return (
    <ol className="flex flex-col gap-3">
      {steps.map((step, i) => {
        const isActive  = step === currentStep;
        const isPast    = currentStep ? steps.indexOf(currentStep) > i : false;
        return (
          <li key={step} className="flex items-center gap-3">
            <span
              className="flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold flex-shrink-0"
              style={
                isPast  ? { background: "#22C55E22", color: "#22C55E" }
                : isActive ? { background: "var(--primary)", color: "#fff" }
                : { background: "var(--surface-raised)", color: "var(--text-muted)" }
              }
            >
              {isPast ? "✓" : i + 1}
            </span>
            <span className="text-sm" style={{ color: isActive ? "var(--text)" : "var(--text-muted)", fontWeight: isActive ? 600 : 400 }}>
              {step}
            </span>
            {i < steps.length - 1 && (
              <div className="ml-auto w-4 flex-shrink-0">
                <ChevronRight size={12} style={{ color: "var(--border)" }} />
              </div>
            )}
          </li>
        );
      })}
    </ol>
  );
}

/* ── Info grid cell ─────────────────────────────────────────────── */
function InfoCell({ icon: Icon, label, value, color = "var(--accent)" }) {
  if (!value) return null;
  return (
    <div className="flex items-start gap-3 p-4 rounded-[14px] border" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
      <span className="flex items-center justify-center w-9 h-9 rounded-lg flex-shrink-0 mt-0.5" style={{ background: `${color}18` }}>
        <Icon size={16} style={{ color }} />
      </span>
      <div>
        <p className="text-xs mb-0.5" style={{ color: "var(--text-muted)" }}>{label}</p>
        <p className="text-sm font-semibold text-white">{value}</p>
      </div>
    </div>
  );
}

/* ── Main page ──────────────────────────────────────────────────── */
export default function InternshipDetail() {
  const { id }        = useParams();
  const navigate      = useNavigate();
  const { programmes, applications, student } = useProgrammesStore();

  const prog = programmes.find((p) => p.id === id);

  if (!prog) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center gap-4 px-4">
        <h2 className="font-heading text-xl font-semibold text-white">Programme Not Found</h2>
        <p className="text-sm" style={{ color: "var(--text-muted)" }}>This programme does not exist or may have been removed.</p>
        <Link to="/programmes" className="btn-primary">Browse Programmes</Link>
      </div>
    );
  }

  const isClosed       = prog.status === "Closed" || isDeadlinePassed(prog.applicationDeadline);
  const daysLeft       = daysUntil(prog.applicationDeadline);
  const selectedCount  = applications.filter((a) => a.programmeId === id && a.currentStep === "Selected").length;
  const isFull         = selectedCount >= prog.seats;
  const canApply       = !isClosed && !isFull && prog.status === "Open";

  const myApp = student
    ? applications.find((a) => a.programmeId === id && a.studentEmail === student.email)
    : null;

  /* Compensation display */
  const stipendText = prog.stipend?.type === "paid"
    ? `${prog.stipend.amount} ${prog.stipend.period === "monthly" ? "/ month" : "total"}`
    : "Unpaid";
  const feeText = prog.fee?.type === "paid" ? prog.fee.amount : "Free";

  return (
    <>
      {/* ── Page header ── */}
      <section className="border-b" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
        <div className="section-container py-8">
          <Link to="/internships"
            className="inline-flex items-center gap-1.5 text-sm mb-5 transition-colors"
            style={{ color: "var(--accent)" }}
            onMouseEnter={(e) => (e.currentTarget.style.color = "var(--text)")}
            onMouseLeave={(e) => (e.currentTarget.style.color = "var(--accent)")}>
            <ArrowLeft size={14} /> All Programmes
          </Link>

          <div className="flex flex-col sm:flex-row sm:items-start gap-5">
            {/* Logo placeholder */}
            <div className="flex-shrink-0 w-16 h-16 rounded-xl border flex items-center justify-center font-heading font-bold text-xl text-white"
              style={{ background: "var(--primary)", borderColor: "var(--border)" }}>
              {prog.organisation.charAt(0)}
            </div>

            <div className="flex-1 min-w-0">
              {/* Type + Mode badges */}
              <div className="flex flex-wrap gap-2 mb-3">
                <span className="px-2.5 py-1 rounded-lg text-xs font-semibold"
                  style={{ background: prog.type === "Summer Training" ? "rgba(245,158,11,0.15)" : "var(--tint-sm)",
                    color: prog.type === "Summer Training" ? "#F59E0B" : "var(--accent)" }}>
                  {prog.type}
                </span>
                <span className="px-2.5 py-1 rounded-lg text-xs font-semibold"
                  style={{ background: "rgba(6,182,212,0.12)", color: "#06B6D4" }}>
                  {prog.mode}
                </span>
                {isClosed && (
                  <span className="px-2.5 py-1 rounded-lg text-xs font-semibold"
                    style={{ background: "rgba(248,113,113,0.12)", color: "var(--error)" }}>
                    Applications Closed
                  </span>
                )}
              </div>

              <h1 className="font-heading font-bold text-2xl sm:text-3xl text-white leading-tight mb-1">
                {prog.title}
              </h1>
              <div className="flex flex-wrap items-center gap-3 text-sm mt-2" style={{ color: "var(--text-muted)" }}>
                <span className="flex items-center gap-1.5"><Building2 size={14} /> {prog.organisation}</span>
                {prog.location && <span className="flex items-center gap-1.5"><MapPin size={14} /> {prog.location}</span>}
                {prog.postedAt && (
                  <span className="flex items-center gap-1.5">
                    <Calendar size={14} /> Posted {new Date(prog.postedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Body ── */}
      <section className="section-padding" style={{ background: "var(--bg)" }}>
        <div className="section-container">
          <div className="grid lg:grid-cols-3 gap-10 items-start">

            {/* ── Main content (2/3) ── */}
            <div className="lg:col-span-2 flex flex-col gap-0">

              {/* Info grid */}
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-8">
                {prog.location   && <InfoCell icon={MapPin}   label="Location"   value={prog.location}   color="#06B6D4" />}
                {prog.duration   && <InfoCell icon={Clock}    label="Duration"   value={prog.duration}   color="var(--accent)" />}
                {prog.startDate  && <InfoCell icon={Calendar} label="Start Date" value={new Date(prog.startDate + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })} color="#22C55E" />}
                {prog.seats > 0  && <InfoCell icon={Users}    label="Seats"      value={`${prog.seats} available`} color="#F59E0B" />}
                {prog.applicationDeadline && <InfoCell icon={Calendar} label="Deadline" value={new Date(prog.applicationDeadline + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })} color="var(--error)" />}
                {prog.credits    && <InfoCell icon={Award}    label="Credits"    value={prog.credits}    color="#EC4899" />}
              </div>

              {/* Overview */}
              {prog.description && (
                <Section icon={BookOpen} title="Overview">
                  <p className="text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>{prog.description}</p>
                </Section>
              )}

              {/* What you'll do */}
              {prog.responsibilities?.length > 0 && (
                <Section icon={Briefcase} title="What You'll Do" iconColor="var(--accent)">
                  <BulletList items={prog.responsibilities} color="var(--primary)" />
                </Section>
              )}

              {/* Who can apply */}
              {prog.eligibility?.length > 0 && (
                <Section icon={CheckCircle} title="Who Can Apply" iconColor="#22C55E">
                  <BulletList items={prog.eligibility} color="#22C55E" />
                </Section>
              )}

              {/* Skills */}
              {prog.skills?.length > 0 && (
                <Section icon={Award} title="Skills" iconColor="var(--accent)">
                  <div className="flex flex-wrap gap-2">
                    {prog.skills.map((s) => (
                      <span key={s} className="px-3 py-1.5 rounded-lg text-xs font-medium"
                        style={{ background: "var(--tint-sm)", color: "var(--accent)" }}>
                        {s}
                      </span>
                    ))}
                  </div>
                </Section>
              )}

              {/* Benefits */}
              {prog.benefits?.length > 0 && (
                <Section icon={Gift} title="Benefits" iconColor="#F59E0B">
                  <BulletList items={prog.benefits} color="#F59E0B" />
                </Section>
              )}

              {/* Terms */}
              {prog.terms?.length > 0 && (
                <Section icon={FileText} title="Terms & Conditions" iconColor="#A0A0AC">
                  <BulletList items={prog.terms} color="#A0A0AC" />
                </Section>
              )}

              {/* Selection process */}
              {prog.selectionSteps?.length > 0 && (
                <Section icon={CheckCircle} title="How the Process Works" iconColor="#06B6D4">
                  <SelectionStepper steps={prog.selectionSteps} currentStep={myApp?.currentStep} />
                </Section>
              )}

              {/* About organisation */}
              {prog.orgDescription && (
                <Section icon={Building2} title={`About ${prog.organisation}`} iconColor="var(--text-muted)">
                  <p className="text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>{prog.orgDescription}</p>
                  {(prog.website || prog.contactEmail || prog.contactPhone) && (
                    <div className="flex flex-wrap gap-4 mt-4 text-xs" style={{ color: "var(--text-muted)" }}>
                      {prog.contactEmail && (
                        <a href={`mailto:${prog.contactEmail}`} className="flex items-center gap-1.5 transition-colors"
                          style={{ color: "var(--accent)" }}
                          onMouseEnter={(e) => (e.currentTarget.style.color = "var(--text)")}
                          onMouseLeave={(e) => (e.currentTarget.style.color = "var(--accent)")}>
                          <Mail size={12} /> {prog.contactEmail}
                        </a>
                      )}
                      {prog.contactPhone && (
                        <span className="flex items-center gap-1.5"><Phone size={12} /> {prog.contactPhone}</span>
                      )}
                      {prog.website && (
                        <a href={prog.website} target="_blank" rel="noreferrer"
                          className="flex items-center gap-1.5 transition-colors"
                          style={{ color: "var(--accent)" }}
                          onMouseEnter={(e) => (e.currentTarget.style.color = "var(--text)")}
                          onMouseLeave={(e) => (e.currentTarget.style.color = "var(--accent)")}>
                          <Globe size={12} /> Website
                        </a>
                      )}
                    </div>
                  )}
                </Section>
              )}
            </div>

            {/* ── Sidebar (1/3) ── */}
            <aside className="flex flex-col gap-4 lg:sticky lg:top-24">

              {/* Apply card */}
              <div className="rounded-[20px] border p-6 flex flex-col gap-5"
                style={{ background: "var(--surface)", borderColor: "var(--border)" }}>

                {/* Compensation */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-[12px] p-3 text-center border" style={{ background: "var(--surface-raised)", borderColor: "var(--border)" }}>
                    <p className="text-[10px] mb-1" style={{ color: "var(--text-muted)" }}>Stipend</p>
                    <p className="text-sm font-bold text-white">{stipendText}</p>
                  </div>
                  <div className="rounded-[12px] p-3 text-center border" style={{ background: "var(--surface-raised)", borderColor: "var(--border)" }}>
                    <p className="text-[10px] mb-1" style={{ color: "var(--text-muted)" }}>Programme Fee</p>
                    <p className="text-sm font-bold text-white">{feeText}</p>
                  </div>
                </div>

                {/* Deadline progress */}
                {prog.applicationDeadline && prog.postedAt && (
                  <DeadlineBar postedAt={prog.postedAt} deadline={prog.applicationDeadline} status={prog.status} />
                )}

                {/* My application status */}
                {myApp && (
                  <div className="rounded-[12px] p-3 border" style={{ background: "var(--tint-xs)", borderColor: "var(--border-tint)" }}>
                    <p className="text-xs text-white font-semibold mb-1">Your Application</p>
                    <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                      Status: <span style={{ color: "var(--accent)", fontWeight: 600 }}>{myApp.currentStep}</span>
                    </p>
                  </div>
                )}

                {/* Apply button */}
                {!myApp && (
                  isClosed || isFull ? (
                    <div className="flex flex-col items-center gap-2 py-3 rounded-[12px] text-center border"
                      style={{ background: "rgba(248,113,113,0.06)", borderColor: "rgba(248,113,113,0.2)" }}>
                      <AlertCircle size={18} style={{ color: "var(--error)" }} />
                      <p className="text-sm font-semibold" style={{ color: "var(--error)" }}>
                        {isFull ? "All seats filled" : "Applications closed"}
                      </p>
                      <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                        {isFull
                          ? "No more seats are available for this programme."
                          : "This programme is no longer accepting applications."}
                      </p>
                    </div>
                  ) : (
                    <Link to={`/internships/${id}/apply`} className="btn-primary w-full justify-center py-3">
                      Apply Now <ArrowRight size={15} />
                    </Link>
                  )
                )}

                {/* Deadline note */}
                {!isClosed && prog.applicationDeadline && (
                  <p className="text-xs text-center" style={{ color: "var(--text-muted)" }}>
                    Apply before{" "}
                    <span className="font-semibold text-white">
                      {new Date(prog.applicationDeadline + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
                    </span>
                  </p>
                )}
              </div>

              {/* Duration / mode quick facts */}
              <div className="card">
                <h3 className="font-heading font-semibold text-white text-sm mb-3">Quick Facts</h3>
                <div className="flex flex-col gap-2.5 text-sm">
                  {prog.duration && (
                    <div className="flex items-center gap-2" style={{ color: "var(--text-muted)" }}>
                      <Clock size={14} style={{ color: "var(--accent)", flexShrink: 0 }} />
                      Duration: <strong className="text-white ml-1">{prog.duration}</strong>
                    </div>
                  )}
                  {prog.mode && (
                    <div className="flex items-center gap-2" style={{ color: "var(--text-muted)" }}>
                      <Briefcase size={14} style={{ color: "var(--accent)", flexShrink: 0 }} />
                      Mode: <strong className="text-white ml-1">{prog.mode}</strong>
                    </div>
                  )}
                  {prog.department && (
                    <div className="flex items-center gap-2" style={{ color: "var(--text-muted)" }}>
                      <BookOpen size={14} style={{ color: "var(--accent)", flexShrink: 0 }} />
                      Field: <strong className="text-white ml-1">{prog.department}</strong>
                    </div>
                  )}
                </div>
              </div>
            </aside>

          </div>
        </div>
      </section>
    </>
  );
}

/**
 * Internships.jsx — Public listing for all Internship & Summer Training programmes.
 * Route: /internships
 */

import { useState } from "react";
import { Link } from "react-router-dom";
import { Search, MapPin, Clock, Calendar, ArrowRight, Briefcase, AlertCircle } from "lucide-react";
import PageHeader from "../../components/common/PageHeader";
import { useProgrammesStore, isDeadlinePassed, daysUntil } from "../../hooks/useProgrammesStore";

function ProgrammeCard({ prog }) {
  const isClosed = prog.status === "Closed" || isDeadlinePassed(prog.applicationDeadline);
  const days     = daysUntil(prog.applicationDeadline);
  const stipend  = prog.stipend?.type === "paid" ? prog.stipend.amount : "Unpaid";
  const fee      = prog.fee?.type === "paid" ? prog.fee.amount : "Free";

  return (
    <div
      className="card flex flex-col gap-4 group"
      style={{ transition: "border-color .2s, box-shadow .2s" }}
      onMouseEnter={(e) => { e.currentTarget.style.borderColor = "var(--border-tint-hover)"; e.currentTarget.style.boxShadow = "0 0 24px var(--tint-xs)"; }}
      onMouseLeave={(e) => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.boxShadow = "none"; }}
    >
      {/* Type + Closed badges */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex gap-2">
          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold"
            style={{ background: prog.type === "Summer Training" ? "rgba(245,158,11,0.15)" : "var(--tint-sm)",
              color: prog.type === "Summer Training" ? "#F59E0B" : "var(--accent)" }}>
            {prog.type}
          </span>
          {prog.mode && (
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold"
              style={{ background: "rgba(6,182,212,0.1)", color: "#06B6D4" }}>
              {prog.mode}
            </span>
          )}
        </div>
        {isClosed && (
          <span className="flex items-center gap-1 text-[10px] font-semibold"
            style={{ color: "var(--error)" }}>
            <AlertCircle size={10} /> Closed
          </span>
        )}
        {!isClosed && days !== null && (
          <span className="text-[10px] font-semibold"
            style={{ color: days === 0 ? "#F59E0B" : days < 3 ? "var(--error)" : "var(--text-muted)" }}>
            {days === 0 ? "Closes today" : `${days}d left`}
          </span>
        )}
      </div>

      {/* Title + org */}
      <div>
        <h3 className="font-heading font-semibold text-white text-base leading-snug mb-1">{prog.title}</h3>
        <p className="text-sm" style={{ color: "var(--text-muted)" }}>{prog.organisation}</p>
      </div>

      {/* Meta row */}
      <div className="flex flex-wrap gap-3 text-xs" style={{ color: "var(--text-muted)" }}>
        {prog.location && <span className="flex items-center gap-1"><MapPin size={11} /> {prog.location}</span>}
        {prog.duration && <span className="flex items-center gap-1"><Clock size={11} /> {prog.duration}</span>}
        {prog.startDate && <span className="flex items-center gap-1"><Calendar size={11} /> {new Date(prog.startDate + "T00:00:00").toLocaleDateString("en-IN", { month: "short", day: "numeric" })}</span>}
      </div>

      {/* Stipend + fee */}
      <div className="flex gap-3 text-xs">
        <span className="px-2.5 py-1 rounded-lg font-semibold"
          style={{ background: prog.stipend?.type === "paid" ? "rgba(34,197,94,0.1)" : "rgba(160,160,172,0.1)",
            color: prog.stipend?.type === "paid" ? "#22C55E" : "var(--text-muted)" }}>
          {prog.stipend?.type === "paid" ? `₹ ${prog.stipend.amount}` : "Unpaid"}
        </span>
        <span className="px-2.5 py-1 rounded-lg font-semibold"
          style={{ background: prog.fee?.type === "free" ? "rgba(34,197,94,0.1)" : "rgba(248,113,113,0.1)",
            color: prog.fee?.type === "free" ? "#22C55E" : "var(--error)" }}>
          {prog.fee?.type === "free" ? "Free" : fee}
        </span>
      </div>

      {/* CTA */}
      <div className="mt-auto pt-2">
        <Link to={`/internships/${prog.id}`}
          className="inline-flex items-center gap-1.5 text-sm font-medium transition-colors"
          style={{ color: "var(--accent)" }}
          onMouseEnter={(e) => (e.currentTarget.style.color = "var(--text)")}
          onMouseLeave={(e) => (e.currentTarget.style.color = "var(--accent)")}>
          {isClosed ? "View Details" : "Apply Now"} <ArrowRight size={13} />
        </Link>
      </div>
    </div>
  );
}

export default function Internships() {
  const { programmes } = useProgrammesStore();
  const [search, setSearch]   = useState("");
  const [type, setType]       = useState("All");
  const [status, setStatus]   = useState("All");

  // Only show Open or Closed programmes publicly (not Draft)
  const visible = programmes.filter((p) => p.status !== "Draft");

  const filtered = visible.filter((p) => {
    const q = search.toLowerCase();
    const matchQ = p.title.toLowerCase().includes(q) || p.organisation.toLowerCase().includes(q);
    const matchT = type   === "All" || p.type   === type;
    const matchS = status === "All" || (status === "Open" ? p.status === "Open" && !isDeadlinePassed(p.applicationDeadline) : true);
    return matchQ && matchT && matchS;
  });

  return (
    <>
      <PageHeader
        title="Internships & Summer Training"
        subtitle="Explore real-world opportunities — internships and summer training programmes across technology, design, marketing, and more."
        breadcrumb="Internships"
      />

      <section className="section-padding" style={{ background: "var(--bg)" }}>
        <div className="section-container">
          {/* Filters */}
          <div className="flex flex-col gap-3 mb-8">
            <div className="relative">
              <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: "var(--text-muted)" }} />
              <input value={search} onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by title or organisation…"
                className="input-field pl-10" />
            </div>
            <div className="flex flex-wrap gap-2">
              {["All", "Internship", "Summer Training"].map((t) => (
                <button key={t} onClick={() => setType(t)}
                  className="px-4 py-2 text-sm rounded-full border transition-all"
                  style={type === t ? { background: "var(--primary)", borderColor: "var(--primary)", color: "#fff" }
                    : { background: "transparent", borderColor: "var(--border)", color: "var(--text-muted)" }}>
                  {t}
                </button>
              ))}
              <button onClick={() => setStatus((s) => s === "Open" ? "All" : "Open")}
                className="px-4 py-2 text-sm rounded-full border transition-all"
                style={status === "Open" ? { background: "#22C55E22", borderColor: "#22C55E55", color: "#22C55E" }
                  : { background: "transparent", borderColor: "var(--border)", color: "var(--text-muted)" }}>
                Open only
              </button>
            </div>
          </div>

          <p className="text-sm mb-6" style={{ color: "var(--text-muted)" }}>
            {filtered.length === 0 ? "No programmes found." : `${filtered.length} programme${filtered.length !== 1 ? "s" : ""} found`}
          </p>

          {filtered.length > 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filtered.map((p) => <ProgrammeCard key={p.id} prog={p} />)}
            </div>
          ) : (
            <div className="text-center py-16">
              <p className="text-sm mb-4" style={{ color: "var(--text-muted)" }}>No programmes match your search.</p>
              <button onClick={() => { setSearch(""); setType("All"); setStatus("All"); }} className="btn-secondary text-sm">Clear Filters</button>
            </div>
          )}
        </div>
      </section>
    </>
  );
}

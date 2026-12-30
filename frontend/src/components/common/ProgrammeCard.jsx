import { Link } from "react-router-dom";
import { Clock, Tag, ArrowRight, Users, UserCheck } from "lucide-react";

const STATUS_STYLE = {
  Open:   { bg:"rgba(34,197,94,0.14)",   color:"#22C55E",         label:"Open"   },
  Closed: { bg:"rgba(248,113,113,0.12)", color:"var(--error)",    label:"Closed" },
  Draft:  { bg:"rgba(160,160,172,0.12)", color:"var(--text-muted)",label:"Draft"  },
};

export default function ProgrammeCard({ programme }) {
  const { id, title, category, duration, fee, shortDescription, skills=[], status="Open", organisation="" } = programme;
  const ss = STATUS_STYLE[status] || STATUS_STYLE.Open;
  const isOpen = status === "Open";

  return (
    <div
      className="card flex flex-col gap-4"
      style={{ transition:"border-color 0.2s, box-shadow 0.2s", opacity: status==="Draft"?0.6:1 }}
      onMouseEnter={e=>{e.currentTarget.style.borderColor="var(--border-tint-hover)";e.currentTarget.style.boxShadow="0 0 24px var(--tint-xs)";}}
      onMouseLeave={e=>{e.currentTarget.style.borderColor="var(--border)";e.currentTarget.style.boxShadow="none";}}
    >
      {/* Top row: category + status + mentor badge */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="px-2.5 py-0.5 rounded-full text-xs font-medium" style={{background:"var(--tint-sm)",color:"var(--accent)"}}>
            {category}
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold" style={{ background: "var(--accent)", color: "#171614" }}>
            <UserCheck size={9} /> 1:1 Mentor
          </span>
        </div>
        <span className="px-2 py-0.5 rounded text-[10px] font-bold" style={{background:ss.bg,color:ss.color}}>
          {ss.label}
        </span>
      </div>

      {/* Title + organisation + description */}
      <div>
        <h3 className="font-heading font-semibold text-white text-base leading-snug mb-0.5">{title}</h3>
        {organisation && <p className="text-xs mb-1.5" style={{color:"var(--accent)"}}>{organisation}</p>}
        <p className="text-sm leading-relaxed line-clamp-2" style={{color:"var(--text-muted)"}}>{shortDescription}</p>
      </div>

      {/* Meta */}
      <div className="flex flex-wrap gap-4 text-xs" style={{color:"var(--text-muted)"}}>
        <span className="flex items-center gap-1.5"><Clock size={12} style={{color:"var(--accent)"}}/>{duration}</span>
        <span className="flex items-center gap-1.5"><Tag size={12} style={{color:"var(--accent)"}}/>{fee}</span>
      </div>

      {/* Skills */}
      <div className="flex flex-wrap gap-1.5">
        {skills.slice(0,3).map(s=>(
          <span key={s} className="px-2 py-0.5 rounded text-xs" style={{background:"var(--bg-subtle)",color:"var(--text-muted)"}}>{s}</span>
        ))}
        {skills.length>3 && <span className="px-2 py-0.5 rounded text-xs" style={{background:"var(--bg-subtle)",color:"var(--text-muted)"}}>+{skills.length-3} more</span>}
      </div>

      {/* CTA */}
      <div className="mt-auto pt-2 flex items-center gap-3">
        {isOpen ? (
          <Link to={`/programmes/${id}#apply`} className="btn-primary text-xs px-4 py-2">
            Apply Now <ArrowRight size={12}/>
          </Link>
        ) : null}
        <Link
          to={`/programmes/${id}`}
          className="inline-flex items-center gap-1.5 text-sm font-medium transition-colors"
          style={{color:"var(--accent)"}}
          onMouseEnter={e=>(e.currentTarget.style.color="var(--text)")}
          onMouseLeave={e=>(e.currentTarget.style.color="var(--accent)")}
        >
          View Details <ArrowRight size={13}/>
        </Link>
      </div>
    </div>
  );
}

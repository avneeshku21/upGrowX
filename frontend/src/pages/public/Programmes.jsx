/**
 * Programmes.jsx — public listing page, fully data-driven from the content store.
 * Open programmes appear first. Filters: search (title/organisation), category, open-only.
 */
import { useState, useMemo } from "react";
import { Link }              from "react-router-dom";
import PageHeader            from "../../components/common/PageHeader";
import SectionHeading        from "../../components/common/SectionHeading";
import ProgrammeCard         from "../../components/common/ProgrammeCard";
import SearchBar             from "../../components/common/SearchBar";
import { useProgrammeContentStore, computeStatus, getDisplayFee } from "../../hooks/useProgrammeContentStore";

export default function Programmes() {
  const { programmes, applications, trainingTypes } = useProgrammeContentStore();
  const [search,     setSearch]     = useState("");
  const [activeType, setActiveType] = useState("all");
  const [openOnly,   setOpenOnly]   = useState(false);

  const visibleTypes = useMemo(
    () => [...trainingTypes].filter(t=>!t.hidden).sort((a,b)=>a.order-b.order),
    [trainingTypes]
  );

  /* Compute display objects from store data */
  const displayProgs = useMemo(() => {
    return programmes
      .filter(p => p.published)
      .map(p => {
        const status = computeStatus(p, applications);
        return {
          id:               p.id,
          typeId:           p.typeId || "internship",
          title:            p.title,
          organisation:     p.organisation || "",
          category:         p.category || "",
          duration:         p.duration || "",
          fee:              getDisplayFee(p),
          shortDescription: p.shortDescription || (p.overview || "").slice(0, 120),
          skills:           p.skillsRequired || p.skills || [],
          status,
        };
      })
      .sort((a, b) => {
        // Open first
        if (a.status === "Open" && b.status !== "Open") return -1;
        if (a.status !== "Open" && b.status === "Open") return  1;
        return 0;
      });
  }, [programmes, applications]);

  /* Filtered list */
  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return displayProgs.filter(p => {
      const matchSearch = !q ||
        p.title.toLowerCase().includes(q) ||
        p.organisation.toLowerCase().includes(q) ||
        p.skills.some(s => s.toLowerCase().includes(q));
      const matchType = activeType === "all" || p.typeId === activeType;
      const matchOpen = !openOnly || p.status === "Open";
      return matchSearch && matchType && matchOpen;
    });
  }, [displayProgs, search, activeType, openOnly]);

  return (
    <>
      <PageHeader
        title="Choose Your Training Programme"
        subtitle="Structured programmes across technology, design, business and more."
        breadcrumb="Programmes"
      />

      <section className="section-padding" style={{ background: "var(--bg)" }}>
        <div className="section-container">

          {/* Training-type tabs */}
          <div className="flex flex-wrap gap-2 mb-5">
            <TabBtn label="All" value="all" active={activeType} onClick={setActiveType} />
            {visibleTypes.map(t => (
              <TabBtn key={t.id} label={t.name} value={t.id} active={activeType} onClick={setActiveType} />
            ))}
          </div>

          {/* Search + open-only filter */}
          <div className="flex flex-col sm:flex-row gap-3 mb-6">
            <div className="flex-1">
              <SearchBar value={search} onChange={setSearch} placeholder="Search by title or organisation…" />
            </div>
            <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border cursor-pointer text-sm select-none shrink-0 transition-all"
              style={openOnly?{background:"rgba(34,197,94,0.12)",borderColor:"#22C55E",color:"#22C55E"}:{borderColor:"var(--border)",color:"var(--text-muted)"}}>
              <input type="checkbox" checked={openOnly} onChange={e=>setOpenOnly(e.target.checked)}
                className="w-4 h-4" style={{accentColor:"#22C55E"}}/>
              Open only
            </label>
          </div>

          <p className="text-sm mb-6" style={{ color: "var(--text-muted)" }}>
            {filtered.length === 0 ? "No programmes match your filters." : `Showing ${filtered.length} programme${filtered.length!==1?"s":""}`}
          </p>

          {filtered.length > 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filtered.map(p => <ProgrammeCard key={p.id} programme={p} />)}
            </div>
          ) : (
            <div className="text-center py-16">
              <p className="text-sm mb-4" style={{ color: "var(--text-muted)" }}>No programmes match your filters.</p>
              <button onClick={() => { setSearch(""); setActiveType("all"); setOpenOnly(false); }}
                className="btn-secondary text-sm">Clear Filters</button>
            </div>
          )}
        </div>
      </section>

      <section className="py-16 border-t" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
        <div className="section-container text-center">
          <SectionHeading title="Not sure which programme to choose?" subtitle="Contact us and our team will help you find the right fit." centered />
          <Link to="/contact" className="btn-primary">Get in Touch</Link>
        </div>
      </section>
    </>
  );
}

function TabBtn({ label, value, active, onClick }) {
  const on = active === value;
  return (
    <button onClick={() => onClick(value)}
      className="px-4 py-2 rounded-xl text-sm font-medium transition-all border"
      style={on?{background:"var(--primary)",color:"#fff",borderColor:"var(--primary)"}:{background:"transparent",color:"var(--text-muted)",borderColor:"var(--border)"}}
      onMouseEnter={e=>{if(!on){e.currentTarget.style.borderColor="var(--accent)";e.currentTarget.style.color="var(--accent)";}}}
      onMouseLeave={e=>{if(!on){e.currentTarget.style.borderColor="var(--border)";e.currentTarget.style.color="var(--text-muted)";}}}
    >{label}</button>
  );
}

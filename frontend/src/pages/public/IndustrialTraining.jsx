import { Link } from "react-router-dom";
import { CheckCircle, Clock, Calendar, Layers } from "lucide-react";
import PageHeader    from "../../components/common/PageHeader";
import SectionHeading from "../../components/common/SectionHeading";

const PROGRAMMES = [
  { title: "Software Development",      duration: "6-8 Weeks",  description: "Work alongside professional developers on live codebases — covering version control, agile workflows, and production-grade code.", skills: ["Git","Agile","React.js","Node.js","Code Review"] },
  { title: "Data Analytics & BI",        duration: "6 Weeks",   description: "Analyse real business datasets, build dashboards, and present insights to simulated stakeholder panels using industry-standard tools.", skills: ["SQL","Power BI","Excel","Python","Storytelling"] },
  { title: "Digital Marketing & SEO",    duration: "6 Weeks",   description: "Run live marketing campaigns, perform SEO audits, and measure ROI across channels in a supervised industry environment.", skills: ["SEO","Google Ads","Analytics","Content","Email"] },
  { title: "Embedded Systems & IoT",     duration: "8 Weeks",   description: "Prototype IoT devices, write firmware, and integrate sensors with cloud dashboards under the guidance of hardware engineers.", skills: ["Arduino","Raspberry Pi","C/C++","MQTT","AWS IoT"] },
];

export default function IndustrialTraining() {
  return (
    <>
      <PageHeader title="Industrial Training" subtitle="Gain real-world industry exposure with mentorship from working professionals on live projects." breadcrumb="Industrial Training" />

      <section className="section-padding" style={{ background: "var(--bg)" }}>
        <div className="section-container">
          <div className="grid lg:grid-cols-2 gap-12 items-start">
            <div>
              <SectionHeading title="What is Industrial Training?" subtitle="A supervised, full-duration programme where you work on industry projects alongside professionals." />
              <p className="text-sm leading-relaxed mb-5" style={{ color: "var(--text-muted)" }}>
                Industrial training bridges the gap between academic knowledge and professional practice. Over 6–12 weeks you contribute to real projects, attend stand-up meetings, and produce deliverables reviewed by industry mentors — all while building a verifiable experience record.
              </p>
              <ul className="flex flex-col gap-3">
                {["Work on real, production-grade industry projects","Daily stand-ups and code / work reviews with mentors","Exposure to professional tools, workflows, and culture","Verified certificate + LinkedIn-ready experience letter"].map((p) => (
                  <li key={p} className="flex items-start gap-3 text-sm" style={{ color: "var(--text-muted)" }}>
                    <CheckCircle size={14} style={{ color: "var(--accent)", marginTop: 2, flexShrink: 0 }} /> {p}
                  </li>
                ))}
              </ul>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[[Clock,"Duration","6-12 Weeks"],[Calendar,"Schedule","Full-time / Part-time"],[Layers,"Format","Online / Hybrid"],[CheckCircle,"Certificate","On Completion"]].map(([Icon, label, value]) => (
                <div key={label} className="card">
                  <Icon size={20} style={{ color: "var(--accent)", marginBottom: 12 }} />
                  <p className="text-xs mb-1" style={{ color: "var(--text-muted)" }}>{label}</p>
                  <p className="text-sm font-medium text-white">{value}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="section-padding" style={{ background: "var(--surface)" }}>
        <div className="section-container">
          <SectionHeading title="Available Industrial Training Programmes" subtitle="Choose a domain that matches your academic stream and professional ambitions." centered />
          <div className="grid sm:grid-cols-2 gap-5">
            {PROGRAMMES.map((prog) => (
              <div key={prog.title} className="card">
                <div className="flex items-start justify-between gap-3 mb-3">
                  <h3 className="font-heading font-semibold text-white text-base">{prog.title}</h3>
                  <span className="text-xs whitespace-nowrap rounded px-2 py-0.5 shrink-0" style={{ background: "var(--tint-sm)", color: "var(--accent)" }}>{prog.duration}</span>
                </div>
                <p className="text-sm leading-relaxed mb-4" style={{ color: "var(--text-muted)" }}>{prog.description}</p>
                <div className="flex flex-wrap gap-1.5">
                  {prog.skills.map((s) => <span key={s} className="px-2 py-0.5 rounded text-xs" style={{ background: "rgba(255,255,255,0.05)", color: "var(--text-muted)" }}>{s}</span>)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-padding" style={{ background: "var(--bg)" }}>
        <div className="section-container">
          <SectionHeading title="Your Journey in Industrial Training" centered />
          <div className="grid sm:grid-cols-3 gap-5">
            {[["01","Onboarding & Orientation","Get introduced to the team, tools, and project scope. Set your learning goals with your assigned mentor."],["02","Active Project Work","Contribute daily to your assigned project — writing code, analysing data, or creating deliverables reviewed by industry professionals."],["03","Completion & Certification","Present your work, receive feedback, and earn a verified certificate plus an experience letter for your resume."]].map(([step, title, desc]) => (
              <div key={step} className="card">
                <span className="font-heading font-bold text-5xl block mb-4 leading-none select-none" style={{ color: "var(--tint-sm)" }}>{step}</span>
                <h3 className="font-heading font-semibold text-white text-sm mb-2">{title}</h3>
                <p className="text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-14 border-t text-center" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
        <div className="section-container">
          <h2 className="font-heading font-semibold text-white text-2xl mb-3">Ready for Industrial Training?</h2>
          <p className="text-sm mb-6 max-w-md mx-auto" style={{ color: "var(--text-muted)" }}>Apply now or send an enquiry to learn about available batches and eligibility criteria.</p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Link to="/programmes" className="btn-primary">Enroll Now</Link>
            <Link to="/contact"    className="btn-secondary">Send Enquiry</Link>
          </div>
        </div>
      </section>
    </>
  );
}

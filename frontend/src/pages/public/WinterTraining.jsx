import { Link } from "react-router-dom";
import { CheckCircle, Clock, Calendar, Layers } from "lucide-react";
import PageHeader    from "../../components/common/PageHeader";
import SectionHeading from "../../components/common/SectionHeading";

const PROGRAMMES = [
  { title: "Full Stack Web Development", duration: "4-5 Weeks", description: "Master HTML, CSS, JavaScript, React.js, and Node.js over a focused winter sprint with daily project reviews.", skills: ["HTML & CSS","JavaScript","React.js","Node.js","REST APIs"] },
  { title: "Python and Machine Learning", duration: "4 Weeks",  description: "Hands-on introduction to Python, data wrangling, and basic ML models with real-world dataset assignments.",    skills: ["Python","Pandas","Scikit-learn","NumPy","Matplotlib"] },
  { title: "Mobile App Development",      duration: "4-5 Weeks", description: "Build cross-platform mobile applications using React Native with live device testing and UI polish sessions.",   skills: ["React Native","JavaScript","Expo","API Integration"] },
  { title: "Cybersecurity Fundamentals",  duration: "3-4 Weeks", description: "Covers network security, ethical hacking basics, and vulnerability assessment with CTF-style lab exercises.",   skills: ["Networking","Linux","Kali Tools","OWASP","Reports"] },
];

export default function WinterTraining() {
  return (
    <>
      <PageHeader title="Winter Training" subtitle="Make your winter break count with structured, project-based training built for real outcomes." breadcrumb="Winter Training" />

      <section className="section-padding" style={{ background: "var(--bg)" }}>
        <div className="section-container">
          <div className="grid lg:grid-cols-2 gap-12 items-start">
            <div>
              <SectionHeading title="What is Winter Training?" subtitle="Compact, outcome-driven courses designed to maximise learning during the winter semester break." />
              <p className="text-sm leading-relaxed mb-5" style={{ color: "var(--text-muted)" }}>
                Winter training provides a structured daily schedule with guided project work and focused mentorship over 3–5 weeks. You finish with a portfolio-ready project and a verified certificate to show recruiters.
              </p>
              <ul className="flex flex-col gap-3">
                {["Structured daily schedule with clear milestones","Mentor-reviewed project work from day one","Skill-focused curriculum aligned to current job roles","Certificate issued on successful project submission"].map((p) => (
                  <li key={p} className="flex items-start gap-3 text-sm" style={{ color: "var(--text-muted)" }}>
                    <CheckCircle size={14} style={{ color: "var(--accent)", marginTop: 2, flexShrink: 0 }} /> {p}
                  </li>
                ))}
              </ul>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[[Clock,"Duration","3-5 Weeks"],[Calendar,"Schedule","Daily Sessions"],[Layers,"Format","Online / Hybrid"],[CheckCircle,"Certificate","On Completion"]].map(([Icon, label, value]) => (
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
          <SectionHeading title="Available Winter Training Programmes" subtitle="Choose a programme that fits your academic background and career goals." centered />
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
          <SectionHeading title="How Project-Based Training Works" centered />
          <div className="grid sm:grid-cols-3 gap-5">
            {[["01","Learn the Concepts","Attend daily sessions covering the core skills and tools of your chosen programme."],["02","Work on Your Project","Apply what you learn by building a real project guided by your mentor throughout."],["03","Present and Certify","Submit your completed project for review and earn your programme certificate."]].map(([step, title, desc]) => (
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
          <h2 className="font-heading font-semibold text-white text-2xl mb-3">Interested in Winter Training?</h2>
          <p className="text-sm mb-6 max-w-md mx-auto" style={{ color: "var(--text-muted)" }}>Register or send an enquiry to find out about current and upcoming winter training batches.</p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Link to="/programmes" className="btn-primary">Enroll Now</Link>
            <Link to="/contact"    className="btn-secondary">Send Enquiry</Link>
          </div>
        </div>
      </section>
    </>
  );
}

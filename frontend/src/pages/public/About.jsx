/**
 * About.jsx — GrowMoreX About Us page.
 * Sections: Intro · Objectives · Vision · Mission · Core Values · Closing CTA
 * Uses scroll-triggered fade-up animations via IntersectionObserver.
 */

import { useRef, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  BookOpen, Wrench, Briefcase, TrendingUp, Users, Cpu,
  Rocket, RefreshCw, Eye, Target, Shield, Star,
  Lightbulb, Globe, ArrowRight, CheckCircle, Quote,
  Sparkles, Zap,
} from "lucide-react";
import PageHeader from "../../components/common/PageHeader";

/* ══════════════════════════════════════════════════════════════════
   CONTENT DATA — edit here without touching JSX
   ══════════════════════════════════════════════════════════════════ */

const OBJECTIVES = [
  { n: "01", icon: BookOpen,    color: "var(--accent)", title: "Quality Education",       desc: "Promote accessible, meaningful, and quality learning opportunities for every student." },
  { n: "02", icon: Wrench,      color: "var(--accent)", title: "Skill Development",       desc: "Help students develop technical and professional skills relevant to today's industry." },
  { n: "03", icon: Briefcase,   color: "#06B6D4", title: "Practical Experience",    desc: "Provide hands-on learning through internships, assignments, and real-world projects." },
  { n: "04", icon: TrendingUp,  color: "#22C55E", title: "Career Readiness",        desc: "Prepare students for professional environments through practical exposure and career-focused development." },
  { n: "05", icon: Users,       color: "#EC4899", title: "Industry Connection",     desc: "Build meaningful connections between students, professionals, institutions, and businesses." },
  { n: "06", icon: Cpu,         color: "#F59E0B", title: "Innovation & Technology", desc: "Encourage students to explore emerging technologies, creative thinking, and problem-solving." },
  { n: "07", icon: Rocket,      color: "#EF4444", title: "Entrepreneurship",        desc: "Support innovative ideas and encourage students to develop an entrepreneurial mindset." },
  { n: "08", icon: RefreshCw,   color: "#10B981", title: "Continuous Growth",       desc: "Create opportunities for lifelong learning and ongoing professional development." },
];

const MISSION_POINTS = [
  "Providing accessible and affordable skill development opportunities.",
  "Delivering structured internship and practical training programmes.",
  "Encouraging project-based learning and real-world problem-solving.",
  "Promoting technical knowledge, creativity, and innovation.",
  "Connecting students with industry-relevant skills and opportunities.",
  "Supporting students in developing communication, teamwork, and professional skills.",
  "Encouraging entrepreneurship and independent thinking.",
  "Building meaningful relationships with educational institutions and businesses.",
  "Maintaining transparency, quality, and trust in everything we do.",
  "Helping learners become confident, capable, and career-ready professionals.",
];

const VALUES = [
  { icon: Shield,     color: "var(--accent)", title: "Integrity",     desc: "Be honest, transparent, and responsible in every interaction and commitment." },
  { icon: Star,       color: "#F59E0B", title: "Quality",       desc: "Maintain consistently high standards in learning, training, and service delivery." },
  { icon: Lightbulb,  color: "#06B6D4", title: "Innovation",    desc: "Encourage new ideas, creative solutions, and forward-thinking approaches." },
  { icon: Globe,      color: "#22C55E", title: "Accessibility",  desc: "Make meaningful learning opportunities available to more students everywhere." },
  { icon: TrendingUp, color: "var(--accent)", title: "Growth",        desc: "Believe in continuous improvement, lifelong learning, and personal development." },
  { icon: Users,      color: "#EC4899", title: "Collaboration",  desc: "Grow together through teamwork, shared knowledge, and mutual respect." },
];

/* ══════════════════════════════════════════════════════════════════
   ANIMATION HOOK + WRAPPER
   ══════════════════════════════════════════════════════════════════ */

function useFadeInUp(threshold = 0.08) {
  const ref = useRef(null);
  const [vis, setVis] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setVis(true); return; }
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setVis(true); obs.disconnect(); } },
      { threshold }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return { ref, vis };
}

function FadeUp({ children, delay = 0, className = "", style: extra = {} }) {
  const { ref, vis } = useFadeInUp();
  return (
    <div
      ref={ref}
      className={className}
      style={{
        ...extra,
        opacity:    vis ? 1 : 0,
        transform:  vis ? "translateY(0)" : "translateY(28px)",
        transition: `opacity 0.65s ease ${delay}ms, transform 0.65s ease ${delay}ms`,
      }}
    >
      {children}
    </div>
  );
}

/* Gradient text helper */
function G({ children, from = "var(--accent)", to = "var(--accent)" }) {
  return (
    <span style={{ background: `linear-gradient(90deg,${from},${to})`, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
      {children}
    </span>
  );
}

/* Small label badge */
function SectionLabel({ icon: Icon, text, color = "var(--accent)" }) {
  return (
    <span
      className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold tracking-[0.14em] uppercase border mb-5"
      style={{ background: `${color}18`, borderColor: `${color}35`, color }}
    >
      <Icon size={11} /> {text}
    </span>
  );
}

/* ══════════════════════════════════════════════════════════════════
   SECTION 1 — ABOUT INTRO
   ══════════════════════════════════════════════════════════════════ */

function AboutIntroSection() {
  const highlights = [
    { label: "Practical Training",      color: "var(--accent)" },
    { label: "Real-World Projects",     color: "#22C55E" },
    { label: "Career Development",      color: "#F59E0B" },
    { label: "Industry Mentorship",     color: "#06B6D4" },
  ];

  return (
    <section className="section-padding" style={{ background: "var(--bg)" }}>
      <div className="section-container">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-start">

          {/* Left — intro text */}
          <div>
            <FadeUp delay={0}>
              <SectionLabel icon={Sparkles} text="About GrowMoreX" />
              <h2 className="font-heading font-bold text-3xl sm:text-4xl leading-tight tracking-tight text-white mb-6">
                More Than Learning, A Step Towards{" "}
                <G from="var(--accent)" to="#22C55E">Your Future.</G>
              </h2>
            </FadeUp>

            <FadeUp delay={80}>
              <p className="text-base leading-[1.8] mb-5" style={{ color: "var(--text-muted)" }}>
                GrowMoreX is built with a simple belief: every student deserves the opportunity to learn, develop practical skills, and move closer to their career goals.
              </p>
              <p className="text-base leading-[1.8] mb-5" style={{ color: "var(--text-muted)" }}>
                We aim to bridge the gap between academic knowledge and real-world industry requirements through practical training, structured internship programmes, project-based learning, and professional development.
              </p>
              <p className="text-base leading-[1.8]" style={{ color: "var(--text-muted)" }}>
                Our goal is to create an environment where students can explore their interests, improve their abilities, gain experience, and become more confident about their future.
              </p>
            </FadeUp>
          </div>

          {/* Right — quote card + highlights */}
          <FadeUp delay={160}>
            <div
              className="rounded-[22px] border overflow-hidden"
              style={{ background: "var(--surface)", borderColor: "var(--border-tint)" }}
            >
              {/* Gradient top stripe */}
              <div className="h-[3px]" style={{ background: "linear-gradient(90deg,var(--accent),var(--accent),#22C55E)" }} />

              <div className="p-7">
                {/* Decorative quote */}
                <div className="mb-5" style={{ color: "var(--border-tint)" }}>
                  <Quote size={48} />
                </div>

                <p className="font-heading font-semibold text-lg text-white leading-snug mb-6">
                  Education is the foundation. Skills are the structure. Experience is what makes it real.
                </p>

                <div className="h-px mb-6" style={{ background: "var(--border)" }} />

                {/* Highlight pills */}
                <p className="text-xs font-semibold tracking-widest uppercase mb-4" style={{ color: "var(--text-muted)" }}>
                  What We Focus On
                </p>
                <div className="flex flex-wrap gap-2">
                  {highlights.map(({ label, color }) => (
                    <span
                      key={label}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold border"
                      style={{ background: `${color}14`, borderColor: `${color}35`, color }}
                    >
                      {label}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </FadeUp>

        </div>
      </div>
    </section>
  );
}

/* ══════════════════════════════════════════════════════════════════
   SECTION 2 — OBJECTIVES
   ══════════════════════════════════════════════════════════════════ */

function ObjectivesSection() {
  return (
    <section className="section-padding" style={{ background: "var(--surface)" }}>
      <div className="section-container">

        <FadeUp delay={0} className="text-center mb-12">
          <SectionLabel icon={Target} text="Our Objectives" color="#22C55E" />
          <h2 className="font-heading font-bold text-3xl sm:text-4xl text-white tracking-tight leading-tight">
            What We <G from="#22C55E" to="var(--accent)">Aim to Achieve</G>
          </h2>
          <p className="text-base mt-4 max-w-xl mx-auto leading-relaxed" style={{ color: "var(--text-muted)" }}>
            Eight guiding objectives that shape every programme, resource, and decision at GrowMoreX.
          </p>
        </FadeUp>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {OBJECTIVES.map(({ n, icon: Icon, color, title, desc }, i) => (
            <FadeUp key={title} delay={80 + i * 60}>
              <div
                className="rounded-[18px] border p-5 h-full flex flex-col gap-4"
                style={{ background: "var(--bg)", borderColor: "var(--border)", transition: "border-color .25s, transform .25s, box-shadow .25s" }}
                onMouseEnter={(e) => { e.currentTarget.style.borderColor = `${color}50`; e.currentTarget.style.transform = "translateY(-3px)"; e.currentTarget.style.boxShadow = `0 12px 32px ${color}18`; }}
                onMouseLeave={(e) => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "none"; }}
              >
                {/* Number + icon row */}
                <div className="flex items-center justify-between">
                  <span className="font-heading font-bold text-2xl leading-none select-none" style={{ color: `${color}30` }}>{n}</span>
                  <span className="flex items-center justify-center w-9 h-9 rounded-xl" style={{ background: `${color}18` }}>
                    <Icon size={17} style={{ color }} />
                  </span>
                </div>
                <div>
                  <h3 className="font-heading font-semibold text-white text-sm mb-2">{title}</h3>
                  <p className="text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>{desc}</p>
                </div>
              </div>
            </FadeUp>
          ))}
        </div>

      </div>
    </section>
  );
}

/* ══════════════════════════════════════════════════════════════════
   SECTION 3 — VISION
   ══════════════════════════════════════════════════════════════════ */

function VisionSection() {
  return (
    <section
      className="section-padding"
      style={{ background: "radial-gradient(ellipse 85% 60% at 50% 0%, var(--tint-sm) 0%, var(--bg) 65%)" }}
    >
      <div className="section-container">
        <div
          className="rounded-[24px] border overflow-hidden"
          style={{ borderColor: "var(--border-tint)", background: "var(--surface)" }}
        >
          {/* Top gradient bar */}
          <div className="h-[3px]" style={{ background: "linear-gradient(90deg,var(--accent) 0%,var(--accent) 50%,#22C55E 100%)" }} />

          <div className="grid lg:grid-cols-[1fr_52%] gap-0">

            {/* Left — heading */}
            <FadeUp delay={0} className="p-8 lg:p-12 flex flex-col justify-center border-b lg:border-b-0 lg:border-r" style={{ borderColor: "var(--tint-sm)" }}>
              <SectionLabel icon={Eye} text="Our Vision" color="var(--accent)" />
              <h2 className="font-heading font-bold text-3xl sm:text-[2.1rem] leading-snug text-white mb-0">
                Creating Opportunities for a{" "}
                <G from="var(--accent)" to="#22C55E">Better Tomorrow.</G>
              </h2>
            </FadeUp>

            {/* Right — body paragraphs */}
            <FadeUp delay={120} className="p-8 lg:p-12 flex flex-col gap-5">
              {[
                "Our vision is to become a trusted platform for education, practical learning, and professional development.",
                "We aspire to create an ecosystem where students can access quality learning, gain meaningful experience, explore emerging technologies, and develop the confidence to succeed in a competitive world.",
                "We want to contribute to a future where opportunities are accessible, skills are valued, and every learner has the chance to achieve their potential.",
              ].map((para, i) => (
                <p key={i} className="text-base leading-[1.8]" style={{ color: "var(--text-muted)" }}>{para}</p>
              ))}
            </FadeUp>

          </div>
        </div>
      </div>
    </section>
  );
}

/* ══════════════════════════════════════════════════════════════════
   SECTION 4 — MISSION
   ══════════════════════════════════════════════════════════════════ */

function MissionSection() {
  return (
    <section className="section-padding" style={{ background: "var(--surface)" }}>
      <div className="section-container">
        <div className="grid lg:grid-cols-[42%_1fr] gap-12 items-start">

          {/* Left — heading + intro */}
          <FadeUp delay={0}>
            <SectionLabel icon={Target} text="Our Mission" color="#EC4899" />
            <h2 className="font-heading font-bold text-3xl sm:text-4xl leading-snug text-white mb-5">
              Empowering Students Through{" "}
              <G from="#EC4899" to="var(--accent)">Learning, Skills &amp; Opportunities.</G>
            </h2>
            <p className="text-base leading-[1.8] mb-6" style={{ color: "var(--text-muted)" }}>
              Our mission is to make learning more practical, accessible, and meaningful.
            </p>
            <p className="text-sm font-semibold tracking-widest uppercase mb-2" style={{ color: "var(--text-muted)" }}>
              We are committed to:
            </p>
          </FadeUp>

          {/* Right — mission points grid */}
          <div className="grid sm:grid-cols-2 gap-3">
            {MISSION_POINTS.map((point, i) => (
              <FadeUp key={i} delay={80 + i * 45}>
                <div
                  className="flex items-start gap-3 p-4 rounded-[14px] border h-full"
                  style={{ background: "var(--bg)", borderColor: "var(--border)", transition: "border-color .25s, background .25s" }}
                  onMouseEnter={(e) => { e.currentTarget.style.borderColor = "var(--border-tint-hover)"; e.currentTarget.style.background = "var(--tint-xs)"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.background = "var(--bg)"; }}
                >
                  <CheckCircle size={15} className="flex-shrink-0 mt-0.5" style={{ color: "var(--accent)" }} />
                  <p className="text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>{point}</p>
                </div>
              </FadeUp>
            ))}
          </div>

        </div>
      </div>
    </section>
  );
}

/* ══════════════════════════════════════════════════════════════════
   SECTION 5 — CORE VALUES
   ══════════════════════════════════════════════════════════════════ */

function CoreValuesSection() {
  return (
    <section className="section-padding" style={{ background: "var(--bg)" }}>
      <div className="section-container">

        <FadeUp delay={0} className="text-center mb-12">
          <SectionLabel icon={Star} text="Our Core Values" color="#F59E0B" />
          <h2 className="font-heading font-bold text-3xl sm:text-4xl text-white tracking-tight leading-tight">
            The Principles That{" "}
            <G from="#F59E0B" to="var(--accent)">Guide Us</G>
          </h2>
          <p className="text-base mt-4 max-w-lg mx-auto leading-relaxed" style={{ color: "var(--text-muted)" }}>
            Six values that define how we work, how we treat our students, and what we stand for.
          </p>
        </FadeUp>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {VALUES.map(({ icon: Icon, color, title, desc }, i) => (
            <FadeUp key={title} delay={80 + i * 70}>
              <div
                className="rounded-[18px] border p-6 flex flex-col gap-4 h-full"
                style={{ background: "var(--surface)", borderColor: "var(--border)", transition: "border-color .25s, transform .25s, box-shadow .25s" }}
                onMouseEnter={(e) => { e.currentTarget.style.borderColor = `${color}50`; e.currentTarget.style.transform = "translateY(-3px)"; e.currentTarget.style.boxShadow = `0 12px 32px ${color}18`; }}
                onMouseLeave={(e) => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "none"; }}
              >
                {/* Icon bubble */}
                <span
                  className="flex items-center justify-center w-12 h-12 rounded-xl self-start"
                  style={{ background: `${color}18` }}
                >
                  <Icon size={22} style={{ color }} />
                </span>

                {/* Top accent bar on hover via border trick */}
                <div>
                  <h3 className="font-heading font-bold text-white text-base mb-2">{title}</h3>
                  <p className="text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>{desc}</p>
                </div>

                {/* Color dot indicator */}
                <div className="mt-auto pt-2 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full" style={{ background: color }} />
                  <span className="text-[11px] font-semibold tracking-wider uppercase" style={{ color }}>
                    {title}
                  </span>
                </div>
              </div>
            </FadeUp>
          ))}
        </div>

      </div>
    </section>
  );
}

/* ══════════════════════════════════════════════════════════════════
   SECTION 6 — CLOSING CTA
   ══════════════════════════════════════════════════════════════════ */

function ClosingSection() {
  return (
    <section
      className="always-dark py-24 text-center relative overflow-hidden"
      style={{ background: "var(--gradient-hero)" }}
    >
      {/* Radial glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ background: "radial-gradient(ellipse 55% 65% at 50% 100%, var(--tint-xl) 0%, transparent 70%)" }}
      />

      <div className="section-container relative z-10">
        <FadeUp delay={0}>
          <span
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold tracking-[0.14em] uppercase border mb-7"
            style={{ background: "var(--tint-md)", borderColor: "var(--border-tint)", color: "var(--accent)" }}
          >
            <Zap size={11} /> Our Tagline
          </span>

          <h2
            className="font-heading font-bold text-4xl sm:text-5xl lg:text-6xl leading-tight tracking-tight mb-5"
            style={{
              background:           "linear-gradient(90deg, #FFFFFF 0%, var(--accent) 45%, #22C55E 80%, #FFFFFF 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor:  "transparent",
              backgroundClip:       "text",
            }}
          >
            Learn. Grow. Build Your Future.
          </h2>

          <p className="text-lg max-w-lg mx-auto mb-10 leading-relaxed" style={{ color: "var(--text-muted)" }}>
            Join GrowMoreX today and take your first step towards a confident, skill-driven, career-ready future.
          </p>

          <div className="flex flex-wrap gap-3 justify-center">
            <Link to="/programmes" className="btn-primary px-7 py-3">
              Explore Programmes <ArrowRight size={15} />
            </Link>
            <Link to="/contact" className="btn-secondary px-7 py-3">
              Get in Touch
            </Link>
          </div>
        </FadeUp>
      </div>
    </section>
  );
}

/* ══════════════════════════════════════════════════════════════════
   PAGE EXPORT
   ══════════════════════════════════════════════════════════════════ */

export default function About() {
  return (
    <>
      <PageHeader
        title="About GrowMoreX"
        subtitle="Learn who we are, what drives us, and how we approach education, skill development, and career growth."
        breadcrumb="About Us"
      />
      <AboutIntroSection />
      <ObjectivesSection />
      <VisionSection />
      <MissionSection />
      <CoreValuesSection />
      <ClosingSection />
    </>
  );
}



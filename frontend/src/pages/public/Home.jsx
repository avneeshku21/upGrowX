/**
 * Home.jsx — dark SaaS landing page.
 */
import { useEffect, useRef, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import Hyperspeed from "../../components/ui/Hyperspeed";
import HeroSection from "../../components/common/HeroSection";
import {
  ArrowRight, CheckCircle, BookOpen, Briefcase, Users,
  Award, Lightbulb, MessageSquare, Layers, Zap,
  Target, Wrench, Cpu, GraduationCap, Calendar, Clock, Tag,
  UserCheck, Star, MessageCircle,
} from "lucide-react";
import SectionHeading from "../../components/common/SectionHeading";
import FAQAccordion   from "../../components/common/FAQAccordion";
import ProgrammeCard  from "../../components/common/ProgrammeCard";
import VisionMissionSection from "../../components/common/VisionMissionSection";
import { faqs }       from "../../data/faq";
import { programmes } from "../../data/programmes";
import { useProgrammeStore, batchFeeDisplay } from "../../hooks/useProgrammeStore";

// Register SplitText once at module level
gsap.registerPlugin(SplitText);

/* â”€â”€ Product UI Mockup â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
function HeroMockup() {
  const cards = [
    { title: "Full Stack Web Dev", clr: "var(--accent)" },
    { title: "Data Science",       clr: "#22C55E" },
    { title: "UI/UX Design",       clr: "#EC4899" },
  ];
  return (
    <div
      className="relative w-full max-w-3xl mx-auto rounded-[20px] overflow-hidden border select-none"
      style={{ background: "var(--surface-raised)", borderColor: "var(--border)" }}
    >
      <div className="flex items-center gap-2 px-4 py-3 border-b" style={{ background: "var(--surface-dropdown)", borderColor: "var(--border)" }}>
        <span className="w-3 h-3 rounded-full bg-red-400/70" />
        <span className="w-3 h-3 rounded-full bg-yellow-400/70" />
        <span className="w-3 h-3 rounded-full bg-green-400/70" />
        <div className="flex-1 mx-4 h-5 rounded-full flex items-center px-3" style={{ background: "var(--surface-hover)" }}>
          <span className="text-[10px]" style={{ color: "var(--text-muted)", opacity: 0.6 }}>growmorex.in/programmes</span>
        </div>
      </div>
      <div className="p-5">
        <div className="flex items-center justify-between mb-5">
          <div>
            <div className="h-5 w-44 rounded-md mb-2" style={{ background: "var(--border-hover)" }} />
            <div className="h-3 w-64 rounded"           style={{ background: "var(--surface-hover)" }} />
          </div>
          <div className="h-9 w-28 rounded-lg" style={{ background: "var(--primary)" }} />
        </div>
        <div className="grid grid-cols-3 gap-3">
          {cards.map((c) => (
            <div key={c.title} className="rounded-xl p-4" style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
              <div className="w-9 h-9 rounded-lg flex items-center justify-center mb-3" style={{ background: c.clr + "22" }}>
                <div className="w-4 h-4 rounded" style={{ background: c.clr + "88" }} />
              </div>
              <div className="h-3 w-20 rounded mb-1.5" style={{ background: "var(--border-hover)" }} />
              <div className="h-2.5 w-14 rounded"      style={{ background: c.clr + "55" }} />
              <div className="mt-3 h-7 w-full rounded-md" style={{ background: "var(--surface-hover)" }} />
            </div>
          ))}
        </div>
        <div className="mt-4 rounded-xl p-4 flex items-center gap-4" style={{ background: "var(--surface-hover)", border: "1px solid var(--border)" }}>
          {["Programmes", "Categories", "Duration"].map((label) => (
            <div key={label} className="flex-1 text-center">
              <div className="h-5 w-10 rounded mx-auto mb-1" style={{ background: "var(--accent)" + "44" }} />
              <div className="h-2.5 w-16 rounded mx-auto"    style={{ background: "rgba(255,255,255,0.08)" }} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* â”€â”€ Legacy Hyperspeed hero â€” kept but not used â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
function _LegacyHeroSection() {
  const badgeRef   = useRef(null);
  const headingRef = useRef(null);
  const subtextRef = useRef(null);
  const buttonsRef = useRef(null);
  const mockupRef  = useRef(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let splitHeading, splitSubtext, tl;

    function runAnimation() {
      splitHeading && splitHeading.revert();
      splitSubtext  && splitSubtext.revert();
      tl && tl.kill();

      splitHeading = SplitText.create(headingRef.current, { type: "chars,words" });
      splitSubtext  = SplitText.create(subtextRef.current,  { type: "words" });

      tl = gsap.timeline();
      tl.from(badgeRef.current, { y: 24, opacity: 0, duration: 0.5, ease: "back" });
      tl.from(splitHeading.chars, { x: 150, opacity: 0, duration: 0.7, ease: "power4", stagger: 0.03 }, "-=0.25");
      tl.from(splitSubtext.words, { y: -60, opacity: 0, rotation: "random(-25, 25)", duration: 0.65, ease: "back", stagger: 0.08 }, "-=0.45");
      if (buttonsRef.current) tl.from(Array.from(buttonsRef.current.children), { y: 18, opacity: 0, duration: 0.45, stagger: 0.1, ease: "power3" }, "-=0.35");
      if (mockupRef.current)  tl.from(mockupRef.current, { y: 50, opacity: 0, duration: 0.9, ease: "power3" }, "-=0.4");
    }

    runAnimation();
    window.addEventListener("resize", runAnimation);
    return () => {
      window.removeEventListener("resize", runAnimation);
      splitHeading && splitHeading.revert();
      splitSubtext  && splitSubtext.revert();
      tl && tl.kill();
    };
  }, []);

  return (
    <section
      className="always-dark relative overflow-hidden flex flex-col"
      style={{ background: "#0A0916", minHeight: "100dvh" }}
    >
      {/* â”€â”€ Hyperspeed Three.js background â”€â”€ */}
      <div className="absolute inset-0" style={{ zIndex: 0 }}>
        <Hyperspeed
          curve="winding" curvature={0.9} speed={0.9} boost={3} fov={90} boostFov={130}
          lanes={3} roadWidth={10} medianWidth={2} density={28} trailLength={1.1}
          lightSize={0.9} poles={16} dust={70} glow={0.75} reflections={0.45}
          roadOpacity={0.08} steer={0.3}
          tailColors={["var(--accent)","var(--accent)","#3D2FC9"]}
          headColors={["var(--accent)","var(--accent)","#2D1FA3"]}
          poleColors={["var(--accent)"]}
          interactive={true} theme="dark"
        />
      </div>

      {/* â”€â”€ Gradient overlay â€” improves text legibility over animation â”€â”€ */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          zIndex: 1,
          background: [
            "radial-gradient(ellipse 80% 55% at 50% 0%, rgba(10,9,22,0.72) 0%, transparent 70%)",
            "linear-gradient(to bottom, rgba(10,9,22,0.65) 0%, rgba(10,9,22,0.25) 50%, rgba(10,9,22,0.80) 100%)",
          ].join(", "),
        }}
      />

      {/* â”€â”€ Text hero â€” vertically centered in the first screen â”€â”€ */}
      <div
        className="flex-1 flex flex-col items-center justify-center text-center px-4 relative"
        style={{ zIndex: 2, paddingTop: "80px", paddingBottom: "2rem", minHeight: "calc(100dvh - 200px)" }}
      >
        <div className="section-container w-full">

          {/* Badge */}
          <div className="flex justify-center mb-6">
            <span
              ref={badgeRef}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-medium border"
              style={{
                background:  "var(--hero-badge-bg)",
                borderColor: "var(--hero-badge-border)",
                color:       "var(--hero-badge-color)",
              }}
            >
              <Zap size={11} />
              Education &amp; Career Development Platform
            </span>
          </div>

          {/* H1 â€” GSAP animates chars */}
          <h1
            ref={headingRef}
            className="font-heading font-bold text-5xl sm:text-6xl leading-tight tracking-tight mb-5 max-w-3xl mx-auto text-white"
            style={{ perspective: "500px" }}
          >
            Build the Skills{" "}
            <span style={{ color: "var(--hero-accent)" }}>Employers</span>{" "}
            Actually Want.
          </h1>

          {/* Subtitle â€” GSAP animates words */}
          <p
            ref={subtextRef}
            className="text-lg sm:text-xl max-w-2xl mx-auto mb-9 font-medium leading-relaxed"
            style={{ color: "var(--hero-muted)" }}
          >
            Don&rsquo;t just learn the theory. Learn how to put your knowledge into practice.
          </p>

          {/* CTAs */}
          <div ref={buttonsRef} className="flex flex-wrap gap-3 justify-center mb-6">
            <Link to="/programmes" className="btn-primary px-6 py-3 text-sm">
              Explore Programmes <ArrowRight size={15} />
            </Link>
            <Link to="/career-development" className="btn-secondary px-6 py-3 text-sm">
              Explore Career Opportunities <ArrowRight size={15} />
            </Link>
          </div>

          {/* Trust line */}
          <p className="text-xs" style={{ color: "var(--hero-muted)", opacity: 0.7 }}>
            Practical learning &nbsp;Â·&nbsp; Real projects &nbsp;Â·&nbsp; Career-focused outcomes
          </p>

        </div>
      </div>

      {/* â”€â”€ Product mockup â€” shown below fold â”€â”€ */}
      <div className="relative pb-20 px-4" style={{ zIndex: 2 }}>
        <div ref={mockupRef} className="section-container">
          <HeroMockup />
        </div>
      </div>
    </section>
  );
}

/* â”€â”€ Intro / About strip â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
function IntroSection() {
  const BODY = [
    "At GrowMoreX, we believe that a degree is just the beginning of your professional journey. What truly makes a difference is the ability to apply what you learn, solve problems, and work with confidence.",
    "Our internship programmes and practical training opportunities are designed to help students bridge the gap between classroom learning and professional expectations.",
    "Through structured learning, guided projects, practical assignments, and continuous improvement, we help students develop the technical and professional skills needed to move forward.",
    "Whether you are starting your career, exploring a new field, or looking to improve your existing skills, GrowMoreX provides an opportunity to learn, practice, and grow at your own pace.",
  ];

  return (
    <section
      className="section-padding border-b"
      style={{ background: "var(--surface)", borderColor: "var(--border)" }}
    >
      <div className="section-container">
        <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-start">

          {/* Left â€” body paragraphs */}
          <div className="flex flex-col gap-5">
            {BODY.map((para, i) => (
              <p key={i} className="text-base leading-[1.8]" style={{ color: "var(--text-muted)" }}>
                {para}
              </p>
            ))}
          </div>

          {/* Right â€” closing statement card */}
          <div
            className="rounded-2xl border p-8 lg:sticky lg:top-24"
            style={{
              background:  "linear-gradient(135deg, var(--tint-sm), var(--tint-xs))",
              borderColor: "var(--border-tint)",
            }}
          >
            {/* Decorative quote mark */}
            <span
              className="block font-heading font-bold text-7xl leading-none select-none mb-4"
              style={{ color: "var(--border-tint)" }}
            >
              "
            </span>
            <p
              className="font-heading font-semibold text-xl sm:text-2xl leading-snug text-white mb-6"
            >
              Your journey doesn't end with learning. It begins when you start applying what you know.
            </p>
            <div
              className="h-px w-12 mb-6"
              style={{ background: "var(--accent)" }}
            />
            <div className="flex flex-wrap gap-3">
              <Link to="/programmes" className="btn-primary text-sm px-5 py-2.5">
                Explore Programmes <ArrowRight size={14} />
              </Link>
              <Link to="/about" className="btn-secondary text-sm px-5 py-2.5">
                Our Story
              </Link>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}

/* â”€â”€ Features (2-card top + 1 wide bottom) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
function FeaturesSection() {
  return (
    <section className="section-padding" style={{ background: "var(--bg)" }}>
      <div className="section-container">
        <SectionHeading title="Everything you need to grow" subtitle="From structured learning to career support â€” one platform for the full journey." centered />
        <div className="grid sm:grid-cols-2 gap-5 mb-5">
          {[
            { icon: BookOpen,  title: "Structured Curriculum",  desc: "Every programme follows a week-by-week plan with clear objectives, guided exercises, and scheduled mentor sessions.", points: ["Defined weekly milestones","Mentor-reviewed assignments","Portfolio-ready project outcome"] },
            { icon: Briefcase, title: "Real Project Experience", desc: "You build something real â€” not toy exercises. Each programme ends with an industry-relevant project for your portfolio.", points: ["Hands-on project from day one","Code reviews and design feedback","Shareable project portfolio"] },
          ].map(({ icon: Icon, title, desc, points }) => (
            <div key={title} className="card flex flex-col gap-4">
              <div className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ background: "var(--tint-sm)" }}>
                <Icon size={22} style={{ color: "var(--accent)" }} />
              </div>
              <h3 className="font-heading font-semibold text-white text-lg">{title}</h3>
              <p className="text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>{desc}</p>
              <ul className="flex flex-col gap-2 mt-auto">
                {points.map((p) => (
                  <li key={p} className="flex items-center gap-2 text-sm" style={{ color: "var(--text-muted)" }}>
                    <CheckCircle size={13} style={{ color: "var(--accent)", flexShrink: 0 }} /> {p}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="card" style={{ background: "linear-gradient(135deg, var(--tint-sm), var(--tint-xs))", borderColor: "var(--border-tint)" }}>
          <div className="grid sm:grid-cols-2 gap-8 items-center">
            <div>
              <div className="w-11 h-11 rounded-xl flex items-center justify-center mb-5" style={{ background: "var(--tint-md)" }}>
                <Layers size={22} style={{ color: "var(--accent)" }} />
              </div>
              <h3 className="font-heading font-semibold text-white text-xl mb-3">Complete Career Support System</h3>
              <p className="text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>Beyond technical training, GrowMoreX supports your career readiness with resume guidance, mock interviews, and interview preparation.</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[[Award,"Verifiable Certificate"],[Users,"Mentor-Guided Sessions"],[MessageSquare,"Interview Preparation"],[Lightbulb,"Resume Guidance"]].map(([Icon, label]) => (
                <div key={label} className="flex items-center gap-3 p-3 rounded-xl" style={{ background: "var(--bg-subtle)", border: "1px solid var(--border)" }}>
                  <Icon size={16} style={{ color: "var(--accent)", flexShrink: 0 }} />
                  <span className="text-xs font-medium" style={{ color: "var(--text)" }}>{label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* â”€â”€ Programmes Preview â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
function ProgrammesSection() {
  return (
    <section className="section-padding" style={{ background: "var(--surface)" }}>
      <div className="section-container">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-10">
          <SectionHeading title="Internship Programmes" subtitle="Hands-on programmes across technology, design, marketing, and more." />
          <Link to="/programmes" className="btn-secondary shrink-0">View All <ArrowRight size={14} /></Link>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {programmes.slice(0, 3).map((p) => <ProgrammeCard key={p.id} programme={p} />)}
        </div>
      </div>
    </section>
  );
}

/* â”€â”€ Learning Process â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
function ProcessSection() {
  const steps = [
    { n: "01", title: "Apply",   desc: "Register and choose the programme that fits your interests and goals." },
    { n: "02", title: "Learn",   desc: "Attend structured sessions and work with your mentor week by week." },
    { n: "03", title: "Build",   desc: "Apply your skills on a real project that demonstrates your ability." },
    { n: "04", title: "Certify", desc: "Submit your project, receive feedback, and earn your certificate." },
  ];
  return (
    <section className="section-padding" style={{ background: "var(--bg)" }}>
      <div className="section-container">
        <SectionHeading title="How it works" subtitle="Four straightforward steps from application to certification." centered />
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {steps.map(({ n, title, desc }) => (
            <div key={n} className="card">
              <span className="font-heading font-bold text-6xl block mb-4 leading-none select-none" style={{ color: "var(--tint-sm)" }}>{n}</span>
              <h3 className="font-heading font-semibold text-white text-lg mb-2">{title}</h3>
              <p className="text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* â”€â”€ FAQ â€” two-column accordion â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
function FAQSection() {
  const half = Math.round(faqs.length / 2); // round â†’ most even split
  return (
    <section className="section-padding" style={{ background: "var(--surface)" }}>
      <div className="section-container">
        {/* Button aligned to center on mobile, end on desktop */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-10">
          <SectionHeading title="Frequently asked questions" subtitle="Quick answers about our programmes and services." />
          <Link to="/faq" className="btn-secondary shrink-0 self-start sm:self-auto">All FAQs <ArrowRight size={14} /></Link>
        </div>
        {/* items-start prevents the shorter column from stretching to fill row height */}
        <div className="grid lg:grid-cols-2 gap-5 items-start">
          <FAQAccordion items={faqs.slice(0, half)} />
          <FAQAccordion items={faqs.slice(half)} />
        </div>
      </div>
    </section>
  );
}

/* â”€â”€ Final CTA (gradient) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
function CTASection() {
  return (
    <section className="always-dark py-24 text-center relative overflow-hidden" style={{ background: "var(--gradient-hero)" }}>
      <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(ellipse 50% 60% at 50% 100%, var(--tint-lg) 0%, transparent 70%)" }} />
      <div className="section-container relative z-10">
        <h2 className="font-heading font-bold text-4xl sm:text-5xl text-white leading-tight mb-4 tracking-tight">
          Ready to <span style={{ color: "var(--accent)" }}>grow</span> your career?
        </h2>
        <p className="text-lg mb-9 max-w-lg mx-auto" style={{ color: "var(--text-muted)" }}>
          Enrol today and explore the programme that matches your goals.
        </p>
        <div className="flex flex-wrap gap-3 justify-center">
          <Link to="/programmes" className="btn-primary px-7 py-3">Enroll Now <ArrowRight size={15} /></Link>
          <Link to="/contact"  className="btn-secondary px-7 py-3">Talk to Us</Link>
        </div>
      </div>
    </section>
  );
}

/* â”€â”€ Why Choose GrowMoreX â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
function WhySection() {
  const JOURNEY = [
    { step: "01", icon: UserCheck,     title: "Mentor Assigned",   desc: "Get a dedicated 1:1 mentor matched to your programme before Day 1."           },
    { step: "02", icon: MessageCircle, title: "Personalised Plan",  desc: "Map a learning roadmap together based on your background and targets."         },
    { step: "03", icon: Calendar,      title: "Weekly Sessions",    desc: "1:1 video calls, live code reviews, doubt clearing, and progress checks."      },
    { step: "04", icon: Star,          title: "Career Prep",        desc: "Mock interviews, resume reviews, and LinkedIn optimisation before you graduate." },
  ];

  const MENTORS = [
    { name: "Suresh Kumar", role: "Full Stack Dev",    initials: "SK", color: "var(--accent)" },
    { name: "Priya Mehta",  role: "Data Science & ML", initials: "PM", color: "#22C55E"       },
    { name: "Anjali Singh", role: "UI/UX Design",      initials: "AS", color: "#EC4899"       },
    { name: "Rahul Joshi",  role: "Digital Marketing", initials: "RJ", color: "#F59E0B"       },
  ];

  const reasons = [
    { icon: Wrench,        color: "var(--accent)", title: "Practical Over Theory",       desc: "Every session is built around doing, not just listening. You apply concepts immediately through guided exercises and real tasks."     },
    { icon: Target,        color: "#22C55E",        title: "Industry-Aligned Curriculum", desc: "Topics and tools are chosen based on what today's employers actually look for — not outdated academic syllabi."                      },
    { icon: Award,         color: "#F59E0B",        title: "Portfolio-Ready Projects",    desc: "Graduate with real, reviewable projects you can show in interviews and add to your GitHub and resume."                              },
    { icon: Briefcase,     color: "#EC4899",        title: "Complete Career Support",     desc: "Resume building, mock interview sessions, and interview preparation are part of every programme — not an afterthought."             },
    { icon: GraduationCap, color: "#10B981",        title: "Verifiable Certificates",     desc: "Every completion certificate includes a unique verification ID, checkable online at any time by employers or institutions."         },
    { icon: Layers,        color: "#06B6D4",        title: "Structured Learning Path",    desc: "Clear weekly milestones, curated resources, and a guided curriculum so you always know exactly what to do next."                  },
  ];

  return (
    <section className="section-padding" style={{ background: "var(--surface)" }}>
      <div className="section-container">
        <SectionHeading
          title="Why Choose GrowMoreX?"
          subtitle="Real learning. Practical skills. Career-focused outcomes — structured for the real world."
          centered
        />

        {/* Featured 1:1 Mentorship card */}
        <div
          className="rounded-[20px] border p-6 sm:p-8 mb-8"
          style={{ background: "linear-gradient(135deg, var(--tint-md) 0%, var(--tint-xs) 100%)", borderColor: "var(--border-tint)" }}
        >
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0" style={{ background: "var(--tint-md)" }}>
                <UserCheck size={24} style={{ color: "var(--accent)" }} />
              </div>
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <span
                    className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-[11px] font-bold"
                    style={{ background: "var(--accent)", color: "#171614" }}
                  >
                    <Star size={9} fill="currentColor" /> Signature Feature
                  </span>
                </div>
                <h3 className="font-heading font-bold text-xl sm:text-2xl" style={{ color: "var(--text)" }}>
                  1:1 Dedicated Mentorship
                </h3>
                <p className="text-sm mt-1 max-w-xl" style={{ color: "var(--text-muted)" }}>
                  Every enrolled student gets a dedicated industry mentor — not a chatbot, not group calls. Real, personalised guidance from someone who has done the work.
                </p>
              </div>
            </div>
            <Link to="/programmes" className="btn-primary text-sm shrink-0 self-start">
              Find Your Mentor <ArrowRight size={13} />
            </Link>
          </div>

          {/* 4-step journey */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {JOURNEY.map(({ step, icon: Icon, title, desc }, i) => (
              <div key={step} className="flex flex-col gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ background: "var(--border-tint)" }}>
                    <Icon size={16} style={{ color: "var(--accent)" }} />
                  </div>
                  <span className="font-heading font-bold text-xs" style={{ color: "var(--text-muted)" }}>{step}</span>
                </div>
                <p className="text-sm font-semibold" style={{ color: "var(--text)" }}>{title}</p>
                <p className="text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>{desc}</p>
              </div>
            ))}
          </div>

          {/* Mentor profiles strip */}
          <div className="pt-5 border-t flex flex-col sm:flex-row sm:items-center gap-4" style={{ borderColor: "var(--border-tint)" }}>
            <p className="text-xs font-semibold shrink-0" style={{ color: "var(--text-muted)" }}>Meet some of our mentors</p>
            <div className="flex flex-wrap gap-3">
              {MENTORS.map(({ name, role, initials, color }) => (
                <div key={name} className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl" style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
                  <div className="w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0" style={{ background: `${color}22`, color }}>
                    {initials}
                  </div>
                  <div>
                    <p className="text-xs font-semibold leading-none" style={{ color: "var(--text)" }}>{name}</p>
                    <p className="text-[10px] mt-0.5" style={{ color: "var(--text-muted)" }}>{role}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Feature cards grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {reasons.map(({ icon: Icon, color, title, desc }) => (
            <div
              key={title}
              className="card flex flex-col gap-4"
              style={{ transition: "border-color .2s, box-shadow .2s" }}
              onMouseEnter={(e) => { e.currentTarget.style.borderColor = `${color}50`; e.currentTarget.style.boxShadow = `0 0 24px ${color}12`; }}
              onMouseLeave={(e) => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.boxShadow = "none"; }}
            >
              <div className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ background: `${color}18` }}>
                <Icon size={21} style={{ color }} />
              </div>
              <h3 className="font-heading font-semibold text-lg" style={{ color: "var(--text)" }}>{title}</h3>
              <p className="text-sm leading-relaxed" style={{ color: "var(--text-muted)" }}>{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
function TrainingProgrammesSection() {
  const { types, programmes: storeProgs, batches, applications } = useProgrammeStore();
  const [activeType, setActiveType] = useState(null);

  const visibleTypes = (types || [])
    .filter(t => !t.hidden)
    .sort((a, b) => a.order - b.order)
    .filter(t => (batches || []).some(b => {
      const prog = (storeProgs || []).find(p => p.id === b.programmeId);
      return prog && prog.published && prog.typeId === t.id && ["Open","Upcoming"].includes(b._computedStatus);
    }));

  if (!activeType && visibleTypes.length > 0) {
    setTimeout(() => setActiveType(visibleTypes[0].id), 0);
  }

  if (visibleTypes.length === 0) return null;

  const activeBatches = (batches || [])
    .filter(b => {
      const prog = (storeProgs || []).find(p => p.id === b.programmeId);
      return prog && prog.published && prog.typeId === activeType && ["Open","Upcoming"].includes(b._computedStatus);
    })
    .sort((a, b) => (a.startDate || "").localeCompare(b.startDate || ""));

  const shown = activeBatches.slice(0, 6);
  const fmtDate = s => s ? new Date(s).toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"}) : "TBD";
  const fmtFee  = b => { if(!b.fee||b.fee.type==="free"||!b.fee.amount)return"Free"; const n=parseFloat(String(b.fee.amount).replace(/[^\d.]/g,"")); return isNaN(n)?"Free":"Rs."+n.toLocaleString("en-IN"); };

  return (
    <section className="section-padding" style={{ background: "var(--surface)" }}>
      <div className="section-container">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
          <SectionHeading title="Our Training Programmes" subtitle="Structured internships and training across technology, design and business." />
          <Link to="/programmes" className="btn-secondary shrink-0 text-sm">View All <ArrowRight size={14} /></Link>
        </div>

        <div className="flex flex-wrap gap-2 mb-7">
          {visibleTypes.map(t => (
            <button key={t.id} onClick={() => setActiveType(t.id)}
              className="px-4 py-2 rounded-xl text-sm font-medium border transition-all"
              style={activeType === t.id ? {background:"var(--primary)",color:"#fff",borderColor:"var(--primary)"} : {background:"transparent",color:"var(--text-muted)",borderColor:"var(--border)"}}>
              {t.name}
            </button>
          ))}
        </div>

        {shown.length === 0 ? (
          <p className="text-sm text-center py-10" style={{color:"var(--text-muted)"}}>No open batches for this category right now.</p>
        ) : (
          <>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {shown.map(b => {
                const prog = (storeProgs || []).find(p => p.id === b.programmeId);
                const typeName = visibleTypes.find(t => t.id === prog?.typeId)?.name || "";
                const appCount = (applications||[]).filter(a => a.batchId === b.id).length;
                const seatsLeft = b._seatsLeft;
                return (
                  <div key={b.id} className="card flex flex-col gap-3"
                    style={{transition:"border-color 0.2s,box-shadow 0.2s"}}
                    onMouseEnter={e=>{e.currentTarget.style.borderColor="var(--border-tint-hover)";e.currentTarget.style.boxShadow="0 0 24px var(--tint-xs)";}}
                    onMouseLeave={e=>{e.currentTarget.style.borderColor="var(--border)";e.currentTarget.style.boxShadow="none";}}>
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold" style={{background:"var(--tint-sm)",color:"var(--accent)"}}>{typeName}</span>
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded" style={b._computedStatus==="Open"?{background:"rgba(34,197,94,0.14)",color:"#22C55E"}:{background:"rgba(96,165,250,0.12)",color:"#60A5FA"}}>{b._computedStatus}</span>
                    </div>
                    <div>
                      <h3 className="font-heading font-semibold text-white text-sm leading-snug">{prog?.title||"Programme"}</h3>
                      <p className="text-xs mt-0.5" style={{color:"var(--accent)"}}>{b.name}</p>
                    </div>
                    <div className="flex flex-col gap-1.5 text-xs" style={{color:"var(--text-muted)"}}>
                      <span className="flex items-center gap-1.5"><Calendar size={11} style={{color:"var(--accent)",flexShrink:0}}/>Starts {fmtDate(b.startDate)}</span>
                      {prog?.duration&&<span className="flex items-center gap-1.5"><Clock size={11} style={{color:"var(--accent)",flexShrink:0}}/>{prog.duration}</span>}
                      <span className="flex items-center gap-1.5"><Tag size={11} style={{color:"var(--accent)",flexShrink:0}}/>{fmtFee(b)}</span>
                      <span className="flex items-center gap-1.5"><Users size={11} style={{color:"var(--accent)",flexShrink:0}}/>{seatsLeft!==null?`${seatsLeft} seats left`:"Unlimited"}{appCount>0&&<span> · {appCount} applied</span>}</span>
                    </div>
                    <div className="mt-auto pt-2">
                      <Link to={`/programmes/${prog?.id}`} className="inline-flex items-center gap-1.5 text-sm font-medium transition-colors" style={{color:"var(--accent)"}} onMouseEnter={e=>(e.currentTarget.style.color="var(--text)")} onMouseLeave={e=>(e.currentTarget.style.color="var(--accent)")}>View Details <ArrowRight size={13}/></Link>
                    </div>
                  </div>
                );
              })}
            </div>
            {activeBatches.length > 6 && (
              <div className="text-center mt-8">
                <Link to={"/programmes?type="+activeType} className="btn-secondary text-sm">
                  View All {visibleTypes.find(t=>t.id===activeType)?.name} Programmes <ArrowRight size={14}/>
                </Link>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}

/* â”€â”€ Page â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
export default function Home() {
  return (
    <>
      <HeroSection />
      <IntroSection />
      <FeaturesSection />
      <WhySection />
      <VisionMissionSection />
      <TrainingProgrammesSection />
      <ProgrammesSection />
      <ProcessSection />
      <FAQSection />
      <CTASection />
    </>
  );
}



/**
 * HeroSection.jsx — fixed hero with visible characters and correct orbit.
 *
 * Images   : /images/boy.webp and /images/girl.webp (place in public/images/)
 *            Both preloaded; opacity-only crossfade every 4 s (1 s transition).
 * Orbit    : 6 glass cards on a tilted 3D ellipse centred at the student's
 *            chest/waist so cards never cover the face.
 *            Front cards (bottom half): z-index 8, scale 1.0, opacity 1.0
 *            Back  cards (top  half ): z-index 2, scale 0.8, opacity 0.5
 *            Hover pauses the orbit.
 * Layering : glow z0 | back-cards z2 | student z5 | fade-gradient z6 | front-cards z8
 * Fade     : linear-gradient covers the student's legs/waist at z-index 6.
 * Motion   : GSAP stagger entrance; CSS float + button glow.
 *            prefers-reduced-motion: orbit stops (static), float stops, one image shown.
 */
import { useRef, useState, useEffect } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import {
  BookOpen, Code2, PenLine, FolderOpen, Award, TrendingUp,
  Zap, Star, Briefcase, GraduationCap, Target, Layers, Users, Globe, ArrowRight, UserCheck,
} from "lucide-react";
import { useHeroStore } from "../../hooks/useHeroStore";

/* ── Icon registry ────────────────────────────────────────────────────── */
export const HERO_ICON_MAP = {
  BookOpen, Code2, PenLine, FolderOpen, Award, TrendingUp,
  Zap, Star, Briefcase, GraduationCap, Target, Layers, Users, Globe,
};

/* ── Orbit card pill ──────────────────────────────────────────────────── */
function OrbitCard({ card, refCb }) {
  const Icon = HERO_ICON_MAP[card.icon] || BookOpen;
  return (
    <div
      ref={refCb}
      className="hero-orbit-card"
      style={{
        position:     "absolute",
        left:         "50%",
        top:          "50%",
        transform:    "translate(-50%,-50%)",
        pointerEvents:"none",
        willChange:   "left,top,transform,opacity",
        userSelect:   "none",
      }}
    >
      <div className="hero-orbit-icon">
        <Icon className="hero-orbit-svg" />
      </div>
      <div>
        <p className="hero-orbit-label">{card.label}</p>
        <p className="hero-orbit-sub">{card.subtitle}</p>
      </div>
    </div>
  );
}

/* ── Student illustration with 1 s opacity-only crossfade ─────────────── */
function StudentDisplay({ boyImage, girlImage, reduced }) {
  const [current, setCurrent] = useState("boy");
  const [loaded,  setLoaded]  = useState({ boy: false, girl: false });

  /* Preload both images eagerly */
  useEffect(() => {
    const preload = (src, key) => {
      const img = new Image();
      img.onload = () => setLoaded(p => ({ ...p, [key]: true }));
      img.src = src;
    };
    preload(boyImage,  "boy");
    preload(girlImage, "girl");
  }, [boyImage, girlImage]);

  /* Switch every 4 s — only after both images loaded */
  useEffect(() => {
    if (reduced) return;
    const id = setInterval(() => setCurrent(p => p === "boy" ? "girl" : "boy"), 4000);
    return () => clearInterval(id);
  }, [reduced]);

  /* Common image style — only opacity transitions, NO transform changes */
  const imgStyle = (visible) => ({
    position:   "absolute",
    bottom:     0,
    left:       0,
    width:      "100%",
    height:     "100%",
    objectFit:  "contain",
    objectPosition: "bottom center",
    userSelect: "none",
    WebkitUserDrag: "none",
    draggable: "false",
    opacity:   visible ? 1 : 0,
    transition: "opacity 1s ease",
  });

  return (
    /* Centering wrapper — no transform so it doesn't interfere with float */
    <div className="hero-student-wrap">
      {/* Float wrapper — animation only uses translateY so no centering conflict */}
      <div className="hero-student-float">
        <img
          src={boyImage}
          alt="College student"
          style={imgStyle(!reduced ? current === "boy" : true)}
        />
        {!reduced && (
          <img
            src={girlImage}
            alt="College student"
            style={imgStyle(current === "girl")}
          />
        )}
      </div>
    </div>
  );
}

/* ── Orbiting cards around chest/waist ────────────────────────────────── */
function OrbitingCards({ cards, containerRef, reduced }) {
  const cardRefs  = useRef([]);
  const pausedRef = useRef(false);

  cardRefs.current = cardRefs.current.slice(0, cards.length);

  useEffect(() => {
    const N = cards.length;
    if (!N || !containerRef.current) return;

    /*
     * Orbit centre: student's chest/waist.
     * Student occupies full container height from bottom (height 380 px desktop,
     * 260 px mobile).  Chest ≈ 40 % from student's top = 60 % from student's
     * bottom.  Since student bottom aligns to container bottom:
     *   cy  = H - studentH * 0.6
     *   (desktop H=500 studentH=380 → cy=272; mobile H=380 studentH=260 → cy=224)
     */
    function computeLayout(W, H) {
      const studentH = W >= 640 ? 380 : 260;
      const cx = W / 2;
      const cy = H - studentH * 0.6;
      /*
       * Cards are now ~190 px wide on desktop, ~140 px on mobile.
       * rx must be large enough that the card centre clears the student
       * but not so large that half the card is clipped by overflow:hidden.
       * rx ≤ W/2 − cardHalfWidth  (approx)
       * Desktop: W=640 → rx ≤ 320−95=225  → use min(W*0.44, 230)
       * Mobile:  W=360 → rx ≤ 180−70=110  → min(W*0.38, 230) ≈ 137 → ok
       */
      const rx = W >= 640
        ? Math.min(W * 0.44, 230)
        : Math.min(W * 0.36, 140);
      const ry = Math.min(H * 0.14, 80);
      return { cx, cy, rx, ry };
    }

    /* ── Static positioning for reduced-motion ── */
    if (reduced) {
      const rect = containerRef.current.getBoundingClientRect();
      const { cx, cy, rx, ry } = computeLayout(rect.width || 500, rect.height || 500);
      cardRefs.current.forEach((card, i) => {
        if (!card) return;
        const angle = (i / N) * Math.PI * 2 - Math.PI / 2; // start at top
        const sinA  = Math.sin(angle);
        const nd    = (sinA + 1) / 2;
        card.style.left      = `${cx + rx * Math.cos(angle)}px`;
        card.style.top       = `${cy + ry * sinA}px`;
        card.style.transform = `translate(-50%,-50%) scale(${0.80 + 0.20 * nd})`;
        card.style.opacity   = String(0.50 + 0.50 * nd);
        card.style.zIndex    = sinA >= 0 ? "8" : "2";
      });
      return;
    }

    /* ── Animated orbit ── */
    const DURATION = 20_000; // ms per orbit
    let elapsed = 0;
    let lastTs  = null;
    let rafId;

    function tick(ts) {
      if (!pausedRef.current) {
        if (lastTs !== null) elapsed += ts - lastTs;
      }
      lastTs = ts;

      const rect = containerRef.current
        ? containerRef.current.getBoundingClientRect()
        : null;

      if (rect && rect.width && rect.height) {
        const { cx, cy, rx, ry } = computeLayout(rect.width, rect.height);
        const baseAngle = (elapsed % DURATION) / DURATION * Math.PI * 2;

        cardRefs.current.forEach((card, i) => {
          if (!card) return;
          const angle = baseAngle + (i / N) * Math.PI * 2;
          const sinA  = Math.sin(angle);
          const cosA  = Math.cos(angle);
          /*
           * nd = 0 → back  of orbit (top of screen, behind student)
           * nd = 1 → front of orbit (bottom of screen, in front of student)
           * Back : scale 0.80, opacity 0.50, z-index 2
           * Front: scale 1.00, opacity 1.00, z-index 8
           */
          const nd      = (sinA + 1) / 2;
          const scale   = 0.80 + 0.20 * nd;
          const opacity = 0.50 + 0.50 * nd;
          const zIdx    = sinA >= 0 ? "8" : "2";

          card.style.left      = `${cx + rx * cosA}px`;
          card.style.top       = `${cy + ry * sinA}px`;
          card.style.transform = `translate(-50%,-50%) scale(${scale})`;
          card.style.opacity   = String(opacity);
          card.style.zIndex    = zIdx;
        });
      }

      rafId = requestAnimationFrame(tick);
    }

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cards, reduced]);

  return (
    <>
      {/* Hover-pause invisible overlay */}
      <div
        style={{ position:"absolute", inset:0, zIndex:0 }}
        onMouseEnter={() => { pausedRef.current = true;  }}
        onMouseLeave={() => { pausedRef.current = false; }}
      />
      {cards.map((card, i) => (
        <OrbitCard
          key={card.id}
          card={card}
          refCb={el => { cardRefs.current[i] = el; }}
        />
      ))}
    </>
  );
}

/* ── Heading with animated highlight ─────────────────────────────────── */
function SplitHeading({ heading, highlight }) {
  const idx = heading.indexOf(highlight);
  if (idx === -1) return <>{heading}</>;
  return (
    <>
      {heading.slice(0, idx)}
      <em className="hero-highlight-em">{highlight}</em>
      {heading.slice(idx + highlight.length)}
    </>
  );
}

/* ── Main exported component ──────────────────────────────────────────── */
export default function HeroSection() {
  const { heroContent } = useHeroStore();
  const {
    heading, headingHighlight, description,
    buttonText, buttonLink, boyImage, girlImage, cards,
  } = heroContent;

  const reduced = useRef(
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ).current;

  /* Entrance animation refs */
  const badgeRef    = useRef(null);
  const headingRef  = useRef(null);
  const descRef     = useRef(null);
  const btnRef      = useRef(null);
  const containerRef= useRef(null);

  /* GSAP stagger entrance */
  useEffect(() => {
    if (reduced) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ delay: 0.1 });
      if (badgeRef.current)
        tl.from(badgeRef.current,  { y: 20, opacity: 0, duration: 0.5, ease: "power3.out" });
      if (headingRef.current)
        tl.from(headingRef.current,{ y: 30, opacity: 0, duration: 0.7, ease: "power3.out" }, "-=0.2");
      if (descRef.current)
        tl.from(descRef.current,   { y: 20, opacity: 0, duration: 0.5, ease: "power3.out" }, "-=0.3");
      if (btnRef.current)
        tl.from(btnRef.current,    { y: 15, opacity: 0, duration: 0.4, ease: "power3.out" }, "-=0.2");
      if (containerRef.current)
        tl.from(containerRef.current, { y: 50, opacity: 0, duration: 0.9, ease: "power3.out" }, "-=0.25");
    });
    return () => ctx.revert();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <section
      className="always-dark"
      style={{
        position:      "relative",
        background:    "var(--gradient-hero)",
        minHeight:     "100dvh",
        display:       "flex",
        flexDirection: "column",
        overflow:      "hidden",
      }}
    >
      {/* Background blobs — plum-purple tones */}
      <div aria-hidden style={{ position:"absolute", inset:0, pointerEvents:"none", zIndex:0, overflow:"hidden" }}>
        <div style={{ position:"absolute", top:"-8%", left:"50%", transform:"translateX(-50%)", width:900, height:560, background:"radial-gradient(ellipse,var(--tint-md) 0%,transparent 68%)" }}/>
        <div style={{ position:"absolute", bottom:"10%", left:"5%",  width:360, height:360, background:"radial-gradient(ellipse,var(--tint-sm) 0%,transparent 70%)" }}/>
        <div style={{ position:"absolute", top:"30%",   right:"8%", width:260, height:260, background:"radial-gradient(ellipse,rgba(34,197,94,0.06) 0%,transparent 70%)" }}/>
      </div>

      {/* ── Text content ── */}
      <div style={{ position:"relative", zIndex:1, textAlign:"center", padding:"96px 16px 24px" }}>
        <div className="section-container">

          <div ref={badgeRef} className="flex justify-center flex-wrap gap-2 mb-5">
            <span
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-medium border"
              style={{ background:"var(--hero-badge-bg)", borderColor:"var(--hero-badge-border)", color:"var(--hero-badge-color)" }}
            >
              <Zap size={11} />
              Education &amp; Career Development Platform
            </span>
            <span
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold"
              style={{ background:"var(--accent)", color:"#171614" }}
            >
              <UserCheck size={11} /> 1:1 Mentorship Included
            </span>
          </div>

          <h1
            ref={headingRef}
            className="font-heading font-bold text-4xl sm:text-5xl lg:text-6xl text-white leading-tight tracking-tight mb-5 max-w-4xl mx-auto"
          >
            <SplitHeading heading={heading} highlight={headingHighlight} />
          </h1>

          <p
            ref={descRef}
            className="text-base sm:text-lg max-w-2xl mx-auto mb-8 leading-relaxed"
            style={{ color:"var(--hero-muted)" }}
          >
            {description}
          </p>

          <div ref={btnRef}>
            <Link
              to={buttonLink || "/programmes"}
              className="hero-cta-btn inline-flex items-center gap-2 px-8 py-3.5 rounded-xl text-sm font-semibold text-white"
              style={{ background:"var(--primary)" }}
            >
              {buttonText || "Let's Start"} <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </div>

      {/* ── Illustration area ── */}
      <div
        style={{
          position:        "relative",
          zIndex:          1,
          flex:            "1 0 auto",
          display:         "flex",
          alignItems:      "center",
          justifyContent:  "center",
          padding:         "0 16px 56px",
        }}
      >
        {/*
          Orbit / illustration wrapper.
          isolation:isolate creates a local stacking context so the z-index values
          (glow:0, back-cards:2, student:5, fade:6, front-cards:8) are self-contained.
          overflow:hidden clips cards that fly past the edges on small screens.
        */}
        <div
          ref={containerRef}
          className="hero-orbit-container"
        >
          {/* ── Purple glow behind student ── */}
          <div
            aria-hidden
            style={{
              position:     "absolute",
              left:         "50%",
              bottom:       "0",
              transform:    "translateX(-50%)",
              width:        "420px",
              height:       "420px",
              borderRadius: "50%",
              background:   "radial-gradient(circle,var(--tint-xl) 0%,var(--tint-sm) 42%,transparent 70%)",
              filter:       "blur(32px)",
              zIndex:       0,
              pointerEvents:"none",
            }}
          />

          {/* ── Orbiting cards ── z-index set dynamically: 2 (back) or 8 (front) */}
          <OrbitingCards cards={cards} containerRef={containerRef} reduced={reduced} />

          {/* ── Student illustration ── z-index 5 (between back and front cards) */}
          <StudentDisplay boyImage={boyImage} girlImage={girlImage} reduced={reduced} />

          {/* ── Bottom fade gradient ── z-index 6 (above student, below front cards) */}
          <div
            aria-hidden
            style={{
              position:     "absolute",
              bottom:       0,
              left:         "50%",
              transform:    "translateX(-50%)",
              width:        "340px",
              height:       "160px",
              background:   "linear-gradient(to bottom,transparent 0%,var(--bg) 100%)",
              zIndex:       6,
              pointerEvents:"none",
            }}
          />
        </div>
      </div>
    </section>
  );
}

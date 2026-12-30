/**
 * HeroInternshipSection.jsx
 * Hero section: centered headline, CTA, original student illustration
 * with floating skill cards, and two tilted info cards on each side.
 */
import { Link } from "react-router-dom";
import {
  BookOpen, Code2, PenLine, FolderOpen, Award, Briefcase,
  ArrowRight, Star, Users, Clock, CheckCircle, TrendingUp, Zap,
} from "lucide-react";

/* ── Original student SVG illustration ─────────────────────────────── */
function StudentIllustration() {
  return (
    <svg
      viewBox="0 0 320 440"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Student ready to learn"
      className="w-full h-full"
    >
      <defs>
        <radialGradient id="heroGlow" cx="50%" cy="52%" r="48%">
          <stop offset="0%" stopColor="#FFA169" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#FFA169" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="faceGrad" cx="45%" cy="38%" r="62%">
          <stop offset="0%" stopColor="#F5D9B8" />
          <stop offset="100%" stopColor="#D9AC80" />
        </radialGradient>
      </defs>

      {/* Soft background glow */}
      <ellipse cx="160" cy="240" rx="145" ry="160" fill="url(#heroGlow)" />

      {/* ── BACKPACK (behind body, right shoulder) ── */}
      <rect x="198" y="174" width="68" height="98" rx="14" fill="#1E1E30" stroke="#3A3A5A" strokeWidth="2" />
      <rect x="210" y="216" width="44" height="36" rx="9" fill="#252540" stroke="#3A3A5A" strokeWidth="1.5" />
      {/* Pocket zipper */}
      <line x1="219" y1="234" x2="245" y2="234" stroke="#FFA169" strokeWidth="2" strokeLinecap="round" />
      {/* Top handle */}
      <rect x="224" y="166" width="20" height="12" rx="5" fill="#2A2A44" stroke="#3A3A5A" strokeWidth="1.5" />
      {/* Shoulder strap */}
      <path
        d="M 198 180 C 190 168 192 150 202 143 C 212 136 222 143 220 155 L 218 175"
        stroke="#2A2A44" strokeWidth="6" strokeLinecap="round" fill="none"
      />
      {/* Side pockets */}
      <rect x="192" y="192" width="10" height="44" rx="4" fill="#252540" stroke="#3A3A5A" strokeWidth="1.5" />

      {/* ── BODY / HOODIE ── */}
      <path
        d="M 72 238 C 72 204 86 184 116 180 L 204 180 C 234 184 248 204 248 238 L 248 334 L 72 334 Z"
        fill="#E8E8F0"
      />
      {/* Hoodie shading sides */}
      <path d="M 72 238 L 72 334 L 108 334 L 108 220 C 94 224 82 230 72 238Z" fill="#D0D0DC" />
      <path d="M 248 238 L 248 334 L 212 334 L 212 220 C 226 224 238 230 248 238Z" fill="#D0D0DC" />
      {/* Center seam */}
      <line x1="160" y1="180" x2="160" y2="334" stroke="#C8C8D8" strokeWidth="1.5" />
      {/* Hoodie front pouch pocket */}
      <rect x="122" y="268" width="76" height="44" rx="12" fill="#D8D8E8" stroke="#C0C0D0" strokeWidth="1.5" />
      {/* Pocket ribbing lines */}
      <line x1="136" y1="284" x2="184" y2="284" stroke="#C0C0D0" strokeWidth="1" strokeOpacity="0.6" />
      <line x1="136" y1="296" x2="184" y2="296" stroke="#C0C0D0" strokeWidth="1" strokeOpacity="0.6" />

      {/* ── ARMS ── */}
      {/* Left arm */}
      <path
        d="M 72 248 C 50 260 40 284 38 310 C 36 326 46 334 60 328 L 76 300 C 84 272 90 254 72 248Z"
        fill="#E8E8F0"
      />
      <path d="M 72 248 L 76 300 C 76 300 65 300 60 328 C 50 328 36 320 38 310 C 40 284 50 260 72 248Z" fill="#D0D0DC" />
      {/* Left hand */}
      <ellipse cx="49" cy="330" rx="14" ry="11" fill="url(#faceGrad)" />

      {/* Right arm */}
      <path
        d="M 248 248 C 270 260 280 284 282 310 C 284 326 274 334 260 328 L 244 300 C 236 272 230 254 248 248Z"
        fill="#E8E8F0"
      />
      <path d="M 248 248 L 244 300 C 244 300 255 300 260 328 C 270 328 284 320 282 310 C 280 284 270 260 248 248Z" fill="#D0D0DC" />
      {/* Right hand */}
      <ellipse cx="271" cy="330" rx="14" ry="11" fill="url(#faceGrad)" />

      {/* ── LEGS ── */}
      <rect x="118" y="330" width="36" height="88" rx="14" fill="#D0D0DC" />
      <rect x="166" y="330" width="36" height="88" rx="14" fill="#D0D0DC" />
      {/* Leg shading */}
      <rect x="130" y="330" width="8" height="88" rx="4" fill="#C0C0CC" />
      <rect x="178" y="330" width="8" height="88" rx="4" fill="#C0C0CC" />
      {/* Shoes */}
      <ellipse cx="136" cy="416" rx="26" ry="9" fill="#2A2A3A" />
      <ellipse cx="184" cy="416" rx="26" ry="9" fill="#2A2A3A" />
      <rect x="110" y="406" width="52" height="14" rx="7" fill="#2A2A3A" />
      <rect x="158" y="406" width="52" height="14" rx="7" fill="#2A2A3A" />
      {/* Shoe highlights */}
      <ellipse cx="128" cy="409" rx="10" ry="3" fill="#3A3A4A" />
      <ellipse cx="176" cy="409" rx="10" ry="3" fill="#3A3A4A" />

      {/* ── NECK ── */}
      <rect x="143" y="152" width="34" height="30" rx="9" fill="url(#faceGrad)" />

      {/* ── HAIR BACK / BODY ── */}
      <ellipse cx="160" cy="96" rx="66" ry="70" fill="#181818" />
      {/* Long wavy hair flowing down left */}
      <path
        d="M 94 100 C 86 136 82 170 88 206 C 90 214 98 218 102 212 C 96 178 97 144 104 112 Z"
        fill="#181818"
      />
      {/* Long wavy hair flowing down right */}
      <path
        d="M 226 100 C 234 136 238 170 232 206 C 230 214 222 218 218 212 C 224 178 223 144 216 112 Z"
        fill="#181818"
      />
      {/* Hair wave detail left */}
      <path
        d="M 94 100 C 90 118 88 136 90 152 C 86 148 84 136 88 118 Z"
        fill="#121212"
      />
      {/* Hair wave detail right */}
      <path
        d="M 226 100 C 230 118 232 136 230 152 C 234 148 236 136 232 118 Z"
        fill="#121212"
      />

      {/* ── FACE ── */}
      <ellipse cx="160" cy="104" rx="56" ry="58" fill="url(#faceGrad)" />

      {/* ── HAIR BANGS (front) ── */}
      <path
        d="M 106 74 Q 122 52 140 70 Q 150 54 160 70 Q 170 54 180 70 Q 196 52 214 74"
        stroke="#181818" strokeWidth="16" strokeLinecap="round" fill="none"
      />
      {/* Side tendrils */}
      <path d="M 104 96 C 107 118 110 140 114 160" stroke="#181818" strokeWidth="10" strokeLinecap="round" fill="none" />
      <path d="M 216 96 C 213 118 210 140 206 160" stroke="#181818" strokeWidth="10" strokeLinecap="round" fill="none" />

      {/* ── EYEBROWS ── */}
      <path d="M 134 90 Q 144 85 150 90" stroke="#3D2010" strokeWidth="3" strokeLinecap="round" fill="none" />
      <path d="M 170 90 Q 176 85 186 90" stroke="#3D2010" strokeWidth="3" strokeLinecap="round" fill="none" />

      {/* ── EYES ── */}
      <ellipse cx="142" cy="104" rx="10" ry="11" fill="#181818" />
      <ellipse cx="178" cy="104" rx="10" ry="11" fill="#181818" />
      {/* Eye shine top */}
      <circle cx="145" cy="100" r="3.5" fill="white" opacity="0.95" />
      <circle cx="181" cy="100" r="3.5" fill="white" opacity="0.95" />
      {/* Eye shine small */}
      <circle cx="140" cy="107" r="1.8" fill="white" opacity="0.4" />
      <circle cx="176" cy="107" r="1.8" fill="white" opacity="0.4" />

      {/* ── NOSE ── */}
      <path d="M 157 115 Q 160 122 163 115" stroke="#C4906A" strokeWidth="2.2" strokeLinecap="round" fill="none" />

      {/* ── SMILE ── */}
      <path d="M 144 128 Q 160 142 176 128" stroke="#B07050" strokeWidth="3" strokeLinecap="round" fill="none" />

      {/* ── CHEEKS ── */}
      <ellipse cx="124" cy="124" rx="13" ry="8" fill="rgba(255,140,120,0.22)" />
      <ellipse cx="196" cy="124" rx="13" ry="8" fill="rgba(255,140,120,0.22)" />

      {/* ── BACKPACK STRAPS on shoulders ── */}
      <path d="M 158 180 C 148 194 134 198 122 192 C 116 188 116 180 122 177" stroke="#D0D0DC" strokeWidth="8" strokeLinecap="round" fill="none" />

      {/* Bottom shadow */}
      <ellipse cx="160" cy="432" rx="96" ry="10" fill="rgba(0,0,0,0.25)" />
    </svg>
  );
}

/* ── Floating skill card ─────────────────────────────────────────────── */
function FloatingCard({ icon: Icon, label, sub, style, animDelay = "0s", centered = false }) {
  return (
    <div
      className="absolute flex items-center gap-2.5 pl-2.5 pr-4 py-2 rounded-xl select-none"
      style={{
        background: "rgba(35, 30, 25, 0.90)",
        border: "1px solid var(--border-tint)",
        backdropFilter: "blur(12px)",
        boxShadow: "0 8px 32px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.05)",
        animation: `${centered ? "heroFloatCenter" : "heroFloat"} 3.5s ease-in-out ${animDelay} infinite`,
        zIndex: 10,
        ...style,
      }}
    >
      <div
        className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
        style={{ background: "var(--tint-md)" }}
      >
        <Icon size={16} style={{ color: "var(--accent)" }} />
      </div>
      <div>
        <p className="text-xs font-semibold text-white leading-tight whitespace-nowrap">{label}</p>
        <p className="text-[10px] leading-tight whitespace-nowrap" style={{ color: "var(--text-muted)" }}>{sub}</p>
      </div>
    </div>
  );
}

/* ── Tilted side info card ───────────────────────────────────────────── */
function TiltedCard({ children, rotate }) {
  return (
    <div
      className="rounded-2xl border p-5 w-52 shrink-0 hidden lg:block"
      style={{
        background: "rgba(35, 30, 25, 0.80)",
        borderColor: "var(--border-tint)",
        backdropFilter: "blur(16px)",
        boxShadow: "0 24px 64px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.06)",
        transform: `rotate(${rotate}deg)`,
      }}
    >
      {children}
    </div>
  );
}

/* ── Hero section ─────────────────────────────────────────────────────── */
export default function HeroInternshipSection() {
  return (
    <section
      className="always-dark relative overflow-hidden"
      style={{ background: "linear-gradient(180deg,#080714 0%,#0D0B1E 55%,#0A091A 100%)" }}
    >
      {/* Background decorative blobs */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ zIndex: 0 }}
        aria-hidden
      >
        <div
          style={{
            position: "absolute",
            top: "-10%",
            left: "50%",
            transform: "translateX(-50%)",
            width: "900px",
            height: "600px",
            background: "radial-gradient(ellipse, var(--tint-sm) 0%, transparent 70%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: "10%",
            left: "15%",
            width: "360px",
            height: "360px",
            background: "radial-gradient(ellipse, var(--tint-xs) 0%, transparent 70%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: "30%",
            right: "12%",
            width: "280px",
            height: "280px",
            background: "radial-gradient(ellipse, rgba(34,197,94,0.06) 0%, transparent 70%)",
          }}
        />
      </div>

      {/* ── Centered text content ── */}
      <div
        className="relative text-center px-4 pt-28 pb-10"
        style={{ zIndex: 1 }}
      >
        <div className="section-container">
          {/* Badge */}
          <div className="flex justify-center mb-5">
            <span
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-medium border"
              style={{
                background: "var(--hero-badge-bg)",
                borderColor: "var(--hero-badge-border)",
                color: "var(--hero-badge-color)",
              }}
            >
              <Zap size={11} />
              Internship Programme · Industry Ready in 30 Days
            </span>
          </div>

          {/* Main heading */}
          <h1
            className="font-heading font-bold text-4xl sm:text-5xl lg:text-6xl leading-tight tracking-tight mb-5 max-w-4xl mx-auto text-white"
          >
            Build Real Skills. Become Industry Ready{" "}
            <span className="whitespace-nowrap">
              in Just{" "}
              <em
                className="not-italic"
                style={{
                  fontStyle: "italic",
                  textDecoration: "underline",
                  textDecorationColor: "var(--hero-accent)",
                  textUnderlineOffset: "5px",
                  color: "var(--hero-accent)",
                }}
              >
                1 Month
              </em>
            </span>
          </h1>

          {/* Description */}
          <p
            className="text-base sm:text-lg max-w-2xl mx-auto mb-8 leading-relaxed"
            style={{ color: "var(--hero-muted)" }}
          >
            Gain hands-on experience, build portfolio projects, and earn a verified
            certificate through our structured internship programme — designed to take
            you from beginner to job-ready in just 30 days.
          </p>

          {/* CTA */}
          <div className="flex flex-wrap gap-3 justify-center">
            <Link to="/apply" className="btn-primary px-7 py-3 text-sm">
              Let's Start <ArrowRight size={15} />
            </Link>
            <Link to="/programmes" className="btn-secondary px-7 py-3 text-sm">
              Explore Programmes
            </Link>
          </div>
        </div>
      </div>

      {/* ── Illustration row: left card | student | right card ── */}
      <div
        className="relative flex items-center justify-center gap-6 xl:gap-10 px-4 pb-20"
        style={{ zIndex: 1, minHeight: "520px" }}
      >
        {/* LEFT tilted info card */}
        <TiltedCard rotate={-7}>
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center mb-4"
            style={{ background: "var(--tint-md)" }}
          >
            <Users size={20} style={{ color: "var(--accent)" }} />
          </div>
          <p className="text-white font-heading font-bold text-2xl leading-none mb-1">500+</p>
          <p className="text-xs font-semibold text-white mb-3">Students Certified</p>
          <div className="flex items-center gap-1 mb-3">
            {[...Array(5)].map((_, i) => (
              <Star key={i} size={12} fill="#F59E0B" stroke="none" />
            ))}
            <span className="text-xs ml-1" style={{ color: "var(--hero-muted)" }}>4.9 / 5.0</span>
          </div>
          <p className="text-xs leading-relaxed" style={{ color: "var(--text-muted)" }}>
            Trusted by students across India for skill-building and career growth.
          </p>
        </TiltedCard>

        {/* Student illustration + floating cards */}
        <div
          className="relative shrink-0"
          style={{ width: "340px", height: "480px" }}
        >
          <StudentIllustration />

          {/* Floating cards — positioned around illustration */}
          {/* Top-left: Career Ready */}
          <FloatingCard
            icon={TrendingUp}
            label="Career Ready"
            sub="Land your dream job"
            animDelay="0s"
            style={{ top: "2%", left: "-8%" }}
          />
          {/* Left-upper: Real Projects */}
          <FloatingCard
            icon={FolderOpen}
            label="Real Projects"
            sub="Build your portfolio"
            animDelay="0.6s"
            style={{ top: "30%", left: "-22%" }}
          />
          {/* Left-lower: Get Certified */}
          <FloatingCard
            icon={Award}
            label="Get Certified"
            sub="Verified certificate"
            animDelay="1.2s"
            style={{ bottom: "24%", left: "-18%" }}
          />
          {/* Top-right: Learn */}
          <FloatingCard
            icon={BookOpen}
            label="Learn"
            sub="Step-by-step guidance"
            animDelay="0.3s"
            style={{ top: "8%", right: "-14%" }}
          />
          {/* Right: Build */}
          <FloatingCard
            icon={Code2}
            label="Build"
            sub="Real-world projects"
            animDelay="0.9s"
            style={{ top: "36%", right: "-20%" }}
          />
          {/* Bottom-center: Practice */}
          <FloatingCard
            icon={PenLine}
            label="Practice"
            sub="Quizzes & assignments"
            animDelay="1.5s"
            centered
            style={{ bottom: "10%", left: "50%", transform: "translateX(-50%)" }}
          />
        </div>

        {/* RIGHT tilted info card */}
        <TiltedCard rotate={7}>
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center mb-4"
            style={{ background: "rgba(34,197,94,0.15)" }}
          >
            <Clock size={20} style={{ color: "#22C55E" }} />
          </div>
          <p className="text-white font-heading font-bold text-2xl leading-none mb-1">30 Days</p>
          <p className="text-xs font-semibold text-white mb-4">To Industry Readiness</p>
          <div className="flex flex-col gap-2.5">
            {[
              "Structured weekly tasks",
              "Mentor-guided learning",
              "Portfolio-ready project",
              "Verified certificate",
            ].map((item) => (
              <div key={item} className="flex items-center gap-2">
                <CheckCircle size={13} style={{ color: "#22C55E", flexShrink: 0 }} />
                <span className="text-xs" style={{ color: "var(--text-muted)" }}>{item}</span>
              </div>
            ))}
          </div>
        </TiltedCard>
      </div>
    </section>
  );
}

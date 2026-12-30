/**
 * useHeroStore.js
 * localStorage store for the editable homepage hero section.
 * Key: "gm-hero-content"
 *
 * Images:  place boy.webp and girl.webp in /public  → served as /boy.webp and /girl.webp
 * Security: same gm-admin-role guard as other stores.
 */
import { useState, useCallback } from "react";

const HERO_KEY = "gm-hero-content";

function getRole()    { return typeof window !== "undefined" ? localStorage.getItem("gm-admin-role") : null; }
function isAnyAdmin() { const r = getRole(); return r === "superadmin" || r === "it-team"; }

export const DEFAULT_HERO = {
  heading:          "Build Real Skills. Become Industry Ready with GrowMoreX",
  headingHighlight: "Industry Ready",
  description:
    "Join our structured internship programmes, work on real projects, and earn a verified certificate — from beginner to job-ready in just weeks.",
  buttonText: "Let's Start",
  buttonLink: "/programmes",
  boyImage:   "/images/boy.webp",
  girlImage:  "/images/girl.webp",
  cards: [
    { id: "c1", icon: "BookOpen",   label: "Learn",         subtitle: "Step-by-step guidance"   },
    { id: "c2", icon: "Code2",      label: "Build",         subtitle: "Real-world projects"      },
    { id: "c3", icon: "PenLine",    label: "Practice",      subtitle: "Quizzes & assignments"    },
    { id: "c4", icon: "FolderOpen", label: "Real Projects", subtitle: "Build your portfolio"     },
    { id: "c5", icon: "Award",      label: "Get Certified", subtitle: "Verified certificate"     },
    { id: "c6", icon: "TrendingUp", label: "Career Ready",  subtitle: "Land your dream job"      },
  ],
};

function load() {
  try {
    const raw = localStorage.getItem(HERO_KEY);
    if (!raw) return DEFAULT_HERO;
    const stored = JSON.parse(raw);
    // Migrate old default paths (/boy.webp → /images/boy.webp)
    if (stored.boyImage  === "/boy.webp")  stored.boyImage  = "/images/boy.webp";
    if (stored.girlImage === "/girl.webp") stored.girlImage = "/images/girl.webp";
    return { ...DEFAULT_HERO, ...stored };
  } catch {
    return DEFAULT_HERO;
  }
}

export function useHeroStore() {
  const [heroContent, setHeroRaw] = useState(load);

  const updateHero = useCallback((patch) => {
    if (!isAnyAdmin()) return;
    setHeroRaw((prev) => {
      const next = { ...prev, ...patch };
      localStorage.setItem(HERO_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  return {
    heroContent,
    updateHero,
    isSuperAdmin: getRole() === "superadmin",
    isAdmin:      isAnyAdmin(),
  };
}


import type { CustomStyle, ThemeId, TransitionId } from "./types";

export type Theme = {
  id: ThemeId;
  dark: boolean;
  bg: string; // css background of the canvas
  orbs: string[]; // ambient light orb colors (hex)
  orbAlpha: number; // 0..1
  grid: "dots" | "lines" | "none";
  gridColor: string;
  text: string;
  sub: string;
  accent: string;
  accent2: string;
  power: string; // highlighted word color (captions + emphasis)
  danger: string;
  success: string;
  card: { bg: string; border: string; shadow: string; radius: number; blur: boolean };
  button: string; // css gradient for CTA / badges
  buttonText: string;
  head: { family: string; weight: number; upper: boolean; tracking: string };
  body: string;
  mono: string;
  caption: { style: "pill" | "bare" | "box"; bg: string; text: string; active: string };
  transition: TransitionId;
  glow: boolean;
};

const JAKARTA = `"Plus Jakarta Sans", Inter, sans-serif`;
const INTER = `Inter, sans-serif`;
const MONO = `"JetBrains Mono", monospace`;
const SOFT = "0 1px 1px rgba(15,23,42,0.04), 0 6px 12px rgba(15,23,42,0.05), 0 20px 40px rgba(15,23,42,0.08), 0 48px 90px rgba(15,23,42,0.10)";
const DARK = "0 20px 60px rgba(0,0,0,0.55), 0 2px 6px rgba(0,0,0,0.4)";

export const THEMES: Record<ThemeId, Theme> = {
  "luxury-white-gold": {
    id: "luxury-white-gold", dark: false,
    bg: "linear-gradient(180deg,#FFFFFF 0%,#FBFCFE 50%,#F6F8FC 100%)",
    orbs: ["#2563EB", "#D97706", "#1E3A8A"], orbAlpha: 0.11, grid: "dots", gridColor: "rgba(15,23,42,0.06)",
    text: "#0B1533", sub: "#475569", accent: "#1D4ED8", accent2: "#D97706", power: "#B45309", danger: "#DC2626", success: "#059669",
    card: { bg: "rgba(255,255,255,0.9)", border: "1px solid rgba(15,23,42,0.08)", shadow: SOFT, radius: 40, blur: false },
    button: "linear-gradient(135deg,#1D4ED8 0%,#1E3A8A 100%)", buttonText: "#FFFFFF",
    head: { family: JAKARTA, weight: 800, upper: false, tracking: "-0.035em" }, body: INTER, mono: MONO,
    caption: { style: "pill", bg: "rgba(11,21,51,0.92)", text: "#FFFFFF", active: "#FBBF24" },
    transition: "zoom", glow: false,
  },
  "apple-minimal": {
    id: "apple-minimal", dark: false,
    bg: "linear-gradient(180deg,#F5F5F7 0%,#FFFFFF 100%)",
    orbs: ["#A1A1AA", "#E4E4E7"], orbAlpha: 0.14, grid: "none", gridColor: "transparent",
    text: "#1D1D1F", sub: "#6E6E73", accent: "#0071E3", accent2: "#1D1D1F", power: "#0071E3", danger: "#FF3B30", success: "#34C759",
    card: { bg: "#FFFFFF", border: "1px solid rgba(0,0,0,0.06)", shadow: "0 4px 14px rgba(0,0,0,0.05), 0 30px 60px rgba(0,0,0,0.08)", radius: 44, blur: false },
    button: "linear-gradient(180deg,#1D1D1F,#000000)", buttonText: "#FFFFFF",
    head: { family: JAKARTA, weight: 800, upper: false, tracking: "-0.045em" }, body: INTER, mono: MONO,
    caption: { style: "bare", bg: "transparent", text: "#1D1D1F", active: "#0071E3" },
    transition: "blur-fade", glow: false,
  },
  "viral-dark-neon": {
    id: "viral-dark-neon", dark: true,
    bg: "radial-gradient(ellipse at 50% 0%,#1B1F3B 0%,#0B0D17 55%,#05060B 100%)",
    orbs: ["#22D3EE", "#A855F7", "#6366F1"], orbAlpha: 0.22, grid: "lines", gridColor: "rgba(148,163,255,0.07)",
    text: "#F8FAFC", sub: "#A5B4FC", accent: "#22D3EE", accent2: "#A855F7", power: "#22D3EE", danger: "#F43F5E", success: "#4ADE80",
    card: { bg: "rgba(17,20,40,0.72)", border: "1px solid rgba(165,180,252,0.18)", shadow: DARK, radius: 36, blur: true },
    button: "linear-gradient(135deg,#22D3EE 0%,#A855F7 100%)", buttonText: "#05060B",
    head: { family: JAKARTA, weight: 800, upper: true, tracking: "-0.02em" }, body: INTER, mono: MONO,
    caption: { style: "box", bg: "rgba(5,6,11,0.8)", text: "#F8FAFC", active: "#22D3EE" },
    transition: "slide-up", glow: true,
  },
  "bold-creator": {
    id: "bold-creator", dark: true,
    bg: "linear-gradient(180deg,#0A0A0A 0%,#111111 100%)",
    orbs: ["#FACC15", "#FDE047"], orbAlpha: 0.1, grid: "lines", gridColor: "rgba(250,204,21,0.06)",
    text: "#FFFFFF", sub: "#D4D4D4", accent: "#FACC15", accent2: "#FFFFFF", power: "#FACC15", danger: "#EF4444", success: "#FACC15",
    card: { bg: "#171717", border: "3px solid #FACC15", shadow: "10px 10px 0 #FACC15", radius: 20, blur: false },
    button: "linear-gradient(135deg,#FACC15,#EAB308)", buttonText: "#0A0A0A",
    head: { family: JAKARTA, weight: 800, upper: true, tracking: "-0.03em" }, body: INTER, mono: MONO,
    caption: { style: "box", bg: "#FACC15", text: "#0A0A0A", active: "#B91C1C" },
    transition: "wipe", glow: false,
  },
  "festive-premium": {
    id: "festive-premium", dark: true,
    bg: "radial-gradient(ellipse at 50% 20%,#3B0A12 0%,#1A0508 60%,#0D0204 100%)",
    orbs: ["#F59E0B", "#DC2626", "#FDE68A"], orbAlpha: 0.2, grid: "dots", gridColor: "rgba(253,230,138,0.07)",
    text: "#FFF7ED", sub: "#FCD9A8", accent: "#F59E0B", accent2: "#DC2626", power: "#FBBF24", danger: "#F87171", success: "#34D399",
    card: { bg: "rgba(60,12,20,0.7)", border: "1px solid rgba(251,191,36,0.35)", shadow: "0 20px 60px rgba(0,0,0,0.5), 0 0 40px rgba(245,158,11,0.12)", radius: 40, blur: true },
    button: "linear-gradient(135deg,#FBBF24 0%,#D97706 100%)", buttonText: "#1A0508",
    head: { family: JAKARTA, weight: 800, upper: false, tracking: "-0.03em" }, body: INTER, mono: MONO,
    caption: { style: "pill", bg: "rgba(26,5,8,0.85)", text: "#FFF7ED", active: "#FBBF24" },
    transition: "zoom", glow: true,
  },
  "saas-glass": {
    id: "saas-glass", dark: false,
    bg: "linear-gradient(160deg,#EEF2FF 0%,#F8FAFC 45%,#ECFEFF 100%)",
    orbs: ["#6366F1", "#06B6D4", "#8B5CF6"], orbAlpha: 0.2, grid: "dots", gridColor: "rgba(79,70,229,0.08)",
    text: "#111827", sub: "#4B5563", accent: "#4F46E5", accent2: "#06B6D4", power: "#4F46E5", danger: "#E11D48", success: "#10B981",
    card: { bg: "rgba(255,255,255,0.55)", border: "1px solid rgba(255,255,255,0.8)", shadow: "0 8px 32px rgba(79,70,229,0.12), inset 0 1px 0 rgba(255,255,255,0.9)", radius: 36, blur: true },
    button: "linear-gradient(135deg,#4F46E5 0%,#06B6D4 100%)", buttonText: "#FFFFFF",
    head: { family: JAKARTA, weight: 800, upper: false, tracking: "-0.035em" }, body: INTER, mono: MONO,
    caption: { style: "pill", bg: "rgba(255,255,255,0.85)", text: "#111827", active: "#4F46E5" },
    transition: "slide-left", glow: false,
  },
  "sunset-pop": {
    id: "sunset-pop", dark: false,
    bg: "linear-gradient(170deg,#FFF1E6 0%,#FFE4EC 50%,#F3E8FF 100%)",
    orbs: ["#FB7185", "#F97316", "#A855F7"], orbAlpha: 0.22, grid: "none", gridColor: "transparent",
    text: "#2A0E2E", sub: "#6B3A5E", accent: "#E11D74", accent2: "#F97316", power: "#E11D74", danger: "#DC2626", success: "#16A34A",
    card: { bg: "rgba(255,255,255,0.78)", border: "1px solid rgba(225,29,116,0.12)", shadow: "0 18px 50px rgba(225,29,116,0.14)", radius: 48, blur: true },
    button: "linear-gradient(135deg,#F97316 0%,#E11D74 60%,#A855F7 100%)", buttonText: "#FFFFFF",
    head: { family: JAKARTA, weight: 800, upper: false, tracking: "-0.04em" }, body: INTER, mono: MONO,
    caption: { style: "box", bg: "#2A0E2E", text: "#FFFFFF", active: "#FDBA74" },
    transition: "slide-up", glow: false,
  },
  "emerald-fintech": {
    id: "emerald-fintech", dark: true,
    bg: "radial-gradient(ellipse at 30% 10%,#053B2F 0%,#03211B 55%,#010F0C 100%)",
    orbs: ["#10B981", "#34D399", "#0EA5E9"], orbAlpha: 0.18, grid: "lines", gridColor: "rgba(52,211,153,0.07)",
    text: "#ECFDF5", sub: "#A7F3D0", accent: "#34D399", accent2: "#0EA5E9", power: "#6EE7B7", danger: "#FB7185", success: "#34D399",
    card: { bg: "rgba(6,48,38,0.68)", border: "1px solid rgba(52,211,153,0.22)", shadow: DARK, radius: 32, blur: true },
    button: "linear-gradient(135deg,#34D399 0%,#059669 100%)", buttonText: "#022C22",
    head: { family: JAKARTA, weight: 800, upper: false, tracking: "-0.03em" }, body: INTER, mono: MONO,
    caption: { style: "pill", bg: "rgba(1,15,12,0.85)", text: "#ECFDF5", active: "#6EE7B7" },
    transition: "blur-fade", glow: true,
  },
};

export const THEME_IDS = Object.keys(THEMES) as ThemeId[];

/** "auto" or missing → stable pick from the slug, so each new reel gets a different look. */
export const resolveTheme = (id: string | undefined, slug: string): Theme => {
  if (id && id !== "auto" && id in THEMES) return THEMES[id as ThemeId];
  let h = 0;
  for (const ch of slug) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return THEMES[THEME_IDS[h % THEME_IDS.length]];
};

// ---------- custom style: the user's own colors / font feel / mood on top of a base theme ----------
const lum = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const x = v / 255;
    return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const rgba = (hex: string, a: number) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};

const FONTS: Record<NonNullable<CustomStyle["font"]>, { family: string; weight: number; tracking: string }> = {
  bold: { family: JAKARTA, weight: 800, tracking: "-0.035em" },
  clean: { family: INTER, weight: 700, tracking: "-0.03em" },
  tech: { family: MONO, weight: 800, tracking: "-0.02em" },
  classic: { family: `Georgia, "Times New Roman", "DejaVu Serif", serif`, weight: 700, tracking: "-0.01em" },
};

export const applyStyle = (base: Theme, st?: CustomStyle): Theme => {
  if (!st) return base;
  const t: Theme = { ...base, card: { ...base.card }, head: { ...base.head }, caption: { ...base.caption } };
  if (st.background) {
    const b = Array.isArray(st.background) ? st.background : [st.background];
    t.bg = b.length === 1 ? b[0] : `linear-gradient(170deg,${b.map((c, i) => `${c} ${Math.round((i / (b.length - 1)) * 100)}%`).join(",")})`;
    const avg = b.reduce((a, c) => a + lum(c), 0) / b.length;
    t.dark = avg < 0.3;
    if (!st.text) t.text = t.dark ? "#F8FAFC" : "#0F172A";
    if (!st.subtext) t.sub = t.dark ? "rgba(248,250,252,0.72)" : "rgba(15,23,42,0.68)";
    if (!st.cards) t.card = t.dark
      ? { bg: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.14)", shadow: "0 20px 60px rgba(0,0,0,0.45)", radius: base.card.radius, blur: true }
      : { bg: "rgba(255,255,255,0.82)", border: "1px solid rgba(15,23,42,0.08)", shadow: SOFT, radius: base.card.radius, blur: true };
    t.gridColor = t.dark ? "rgba(255,255,255,0.06)" : "rgba(15,23,42,0.06)";
  }
  if (st.text) t.text = st.text;
  if (st.subtext) t.sub = st.subtext;
  if (st.accent) {
    t.accent = st.accent;
    t.power = st.highlight ?? st.accent;
    t.caption.active = st.highlight ?? st.accent;
    t.orbs = [st.accent, st.accent2 ?? st.accent, st.highlight ?? st.accent];
    t.button = `linear-gradient(135deg,${st.accent} 0%,${st.accent2 ?? st.accent} 100%)`;
    t.buttonText = lum(st.accent) > 0.45 ? "#0A0A0A" : "#FFFFFF";
  }
  if (st.accent2) t.accent2 = st.accent2;
  if (st.highlight) { t.power = st.highlight; t.caption.active = st.highlight; }
  if (st.font) Object.assign(t.head, FONTS[st.font]);
  if (st.uppercase !== undefined) t.head.upper = st.uppercase;
  if (st.cards) {
    const a = t.accent;
    const r = st.corners === "sharp" ? 12 : st.corners === "round" ? 48 : base.card.radius;
    t.card = {
      glass: { bg: t.dark ? "rgba(255,255,255,0.07)" : "rgba(255,255,255,0.55)", border: `1px solid ${t.dark ? "rgba(255,255,255,0.16)" : "rgba(255,255,255,0.85)"}`, shadow: t.dark ? DARK : `0 8px 32px ${rgba(a, 0.14)}`, radius: r, blur: true },
      solid: { bg: t.dark ? "#16181F" : "#FFFFFF", border: `1px solid ${t.dark ? "rgba(255,255,255,0.08)" : "rgba(15,23,42,0.06)"}`, shadow: t.dark ? DARK : SOFT, radius: r, blur: false },
      outline: { bg: "transparent", border: `2px solid ${rgba(a, 0.6)}`, shadow: "none", radius: r, blur: false },
      brutal: { bg: t.dark ? "#141414" : "#FFFFFF", border: `3px solid ${a}`, shadow: `10px 10px 0 ${a}`, radius: Math.min(r, 20), blur: false },
    }[st.cards];
  } else if (st.corners) t.card.radius = st.corners === "sharp" ? 12 : st.corners === "round" ? 48 : t.card.radius;
  if (st.glow !== undefined) t.glow = st.glow;
  if (st.pattern) t.grid = st.pattern;
  if (st.captions) {
    t.caption.style = st.captions;
    t.caption.bg = st.captions === "bare" ? "transparent" : t.dark ? "rgba(0,0,0,0.72)" : st.captions === "box" ? t.text : "rgba(255,255,255,0.9)";
    t.caption.text = st.captions === "bare" ? t.text : t.dark || st.captions === "box" ? "#FFFFFF" : t.text;
  } else if (st.background || st.text) {
    if (t.caption.style === "bare") t.caption.text = t.text;
  }
  if (st.transition) t.transition = st.transition;
  return t;
};

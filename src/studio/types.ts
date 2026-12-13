// Reel config types. The JSON source of truth for Claude is
// .claude/skills/viral-reel-creator/references/schema.json — keep both in sync.

export type ThemeId =
  | "luxury-white-gold"
  | "apple-minimal"
  | "viral-dark-neon"
  | "bold-creator"
  | "festive-premium"
  | "saas-glass"
  | "sunset-pop"
  | "emerald-fintech";

export type TransitionId = "slide-up" | "slide-left" | "zoom" | "blur-fade" | "wipe" | "none";

export type IconName =
  | "sparkles" | "zap" | "rocket" | "star" | "heart" | "shield" | "clock" | "gift" | "tag" | "percent"
  | "check" | "x" | "trending-up" | "users" | "phone" | "globe" | "smartphone" | "laptop" | "coffee"
  | "shopping-bag" | "truck" | "wallet" | "chart" | "message" | "camera" | "map-pin" | "calendar"
  | "graduation-cap" | "dumbbell" | "home" | "car" | "utensils" | "scissors" | "stethoscope" | "code"
  | "bot" | "flame" | "crown" | "lock" | "bell" | "target" | "lightbulb" | "award" | "music";

type Base = {
  /** Spoken / subtitle line. Wrap power words in *stars* to highlight them. */
  say?: string;
  /** Seconds. Omit for auto pacing from the `say` length. */
  duration?: number;
  transition?: TransitionId;
};

export type HookSlam = Base & { type: "hook-slam"; kicker?: string; text: string; emphasis?: string; icon?: IconName };
export type ProblemCallout = Base & {
  type: "problem-callout";
  title: string;
  myth?: string;
  truth?: string;
  stat?: { value: number; prefix?: string; suffix?: string; label: string };
};
export type FeatureCards = Base & {
  type: "feature-cards";
  title: string;
  layout?: "bento" | "list" | "pills";
  items: { icon?: IconName; title: string; text?: string }[];
};
export type MockupShowcase = Base & {
  type: "mockup-showcase";
  title: string;
  subtitle?: string;
  device?: "phone" | "laptop";
  image?: string;
  screen?: { appName?: string; metrics?: { label: string; value: string }[]; rows?: string[] };
};
export type OfferPriceReveal = Base & {
  type: "offer-price-reveal";
  label?: string;
  oldPrice?: string;
  newPrice: string;
  note?: string;
  badge?: string;
  urgency?: string;
};
export type StepsTimeline = Base & { type: "steps-timeline"; title: string; steps: { title: string; text?: string }[] };
export type CtaOutro = Base & {
  type: "cta-outro";
  headline: string;
  cta?: string;
  keyword?: string;
  website?: string;
  whatsapp?: string;
  handle?: string;
};

export type SceneConfig = HookSlam | ProblemCallout | FeatureCards | MockupShowcase | OfferPriceReveal | StepsTimeline | CtaOutro;
export type SceneType = SceneConfig["type"];

/** The user's own look, layered on top of `theme`. All hex colors are #RRGGBB. Every field optional. */
export type CustomStyle = {
  background?: string | string[]; // 1 color = flat, 2-3 = gradient. Dark/light mode is derived from it.
  text?: string;
  subtext?: string;
  accent?: string; // buttons, icons, glow, progress bar
  accent2?: string; // second gradient color
  highlight?: string; // *power* words + active caption word
  font?: "bold" | "clean" | "tech" | "classic";
  uppercase?: boolean;
  cards?: "glass" | "solid" | "outline" | "brutal";
  corners?: "sharp" | "soft" | "round";
  glow?: boolean;
  pattern?: "dots" | "lines" | "none";
  captions?: "pill" | "box" | "bare";
  transition?: TransitionId;
};

export type ReelConfig = {
  $schema?: string;
  slug: string;
  title?: string;
  theme?: ThemeId | "auto";
  style?: CustomStyle;
  fps?: 30 | 60;
  language?: "hinglish" | "english" | "hindi";
  brand?: { name: string; website?: string; whatsapp?: string; handle?: string; logo?: string };
  topBar?: { text?: string; badge?: string } | false;
  captions?: boolean;
  progressBar?: boolean;
  transition?: TransitionId;
  audio?: { bgm?: string; bgmVolume?: number; voiceover?: string; voiceoverVolume?: number; sfx?: string; sfxVolume?: number };
  scenes: SceneConfig[];
};

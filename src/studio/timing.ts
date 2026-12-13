import type { ReelConfig, SceneConfig } from "./types";

/** Instagram Reels safe area on the 1080x1920 authoring canvas (x2 at 4K). */
export const SAFE = { top: 230, bottom: 470, left: 72, right: 150 };
export const W = 1080, H = 1920;
export const CONTENT_W = W - SAFE.left - SAFE.right; // 858
export const CX = SAFE.left + CONTENT_W / 2; // content centre x

export const splitWords = (s?: string) => (s ?? "").replace(/\s+/g, " ").trim().split(" ").filter(Boolean);

const MIN: Record<SceneConfig["type"], number> = {
  "hook-slam": 2.4, "problem-callout": 3, "feature-cards": 3, "mockup-showcase": 3.2,
  "offer-price-reveal": 3.6, "steps-timeline": 3, "cta-outro": 4,
};

/** Gap between a scene's start and its voice clip, and the tail after it (seconds). */
export const VO_LEAD = 0.25, VO_TAIL = 0.45;

export const sceneSeconds = (sc: SceneConfig, voice?: number): number => {
  if (voice) return Math.max(sc.duration ?? 0, VO_LEAD + voice + VO_TAIL, sc.type === "hook-slam" ? 1.6 : 2.2);
  if (sc.duration) return sc.duration;
  const speech = splitWords(sc.say).length * 0.34 + 0.7;
  let min = MIN[sc.type];
  if (sc.type === "feature-cards") min = 1.6 + sc.items.length * 0.55;
  if (sc.type === "steps-timeline") min = 1.6 + sc.steps.length * 0.75;
  return Math.min(8, Math.max(min, speech));
};

export type CapWord = { w: string; power: boolean; start: number; end: number }; // frames, absolute
export type CapLine = { start: number; end: number; words: CapWord[] };
export type Timeline = {
  fps: number;
  total: number;
  overlap: number;
  scenes: { start: number; end: number }[];
  lines: CapLine[];
};

export const buildTimeline = (cfg: ReelConfig): Timeline => {
  const fps = cfg.fps ?? 30;
  const overlap = Math.round(fps * 0.4);
  let t = 0;
  const scenes = cfg.scenes.map((sc, i) => {
    const d = Math.round(sceneSeconds(sc, cfg.voiceClips?.[i]?.seconds) * fps);
    const r = { start: t, end: t + d };
    t += d;
    return r;
  });
  const lines: CapLine[] = [];
  cfg.scenes.forEach((sc, i) => {
    const ws = splitWords(sc.say);
    if (!ws.length) return;
    const vo = cfg.voiceClips?.[i]?.seconds;
    const a = scenes[i].start + Math.round(fps * (vo ? VO_LEAD : 0.18));
    const b = vo ? a + Math.round(fps * vo) : scenes[i].end - Math.round(fps * 0.22);
    const weights = ws.map((w) => w.replace(/\*/g, "").length + 2.5);
    const sum = weights.reduce((x, y) => x + y, 0);
    let cur = a;
    const words: CapWord[] = ws.map((raw, k) => {
      const len = ((b - a) * weights[k]) / sum;
      const w = { w: raw.replace(/\*/g, ""), power: false, start: Math.round(cur), end: Math.round(cur + len) };
      cur += len;
      return w;
    });
    // fix multi-word *power phrases*: everything between an opening and closing star
    let open = false;
    ws.forEach((raw, k) => {
      const opens = raw.startsWith("*"), closes = /\*[.,!?]*$/.test(raw) && !(opens && raw.length === 1);
      if (opens) open = true;
      if (open) words[k].power = true;
      if (closes) open = false;
    });
    // chunk into caption lines of ≤3 words (or ≤18 chars), breaking after punctuation
    let line: CapWord[] = [];
    const flush = () => {
      if (line.length) lines.push({ start: line[0].start, end: line[line.length - 1].end, words: line });
      line = [];
    };
    words.forEach((w) => {
      const chars = line.reduce((n, x) => n + x.w.length + 1, 0) + w.w.length;
      if (line.length >= 3 || (line.length && chars > 18)) flush();
      line.push(w);
      if (/[.,!?…]$/.test(w.w)) flush();
    });
    flush();
  });
  return { fps, total: t, overlap, scenes, lines };
};

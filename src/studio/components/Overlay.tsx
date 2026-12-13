import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { pop, useReel, useTheme } from "../ctx";
import { SAFE } from "../timing";
import type { Timeline } from "../timing";

/** Thin top progress bar (retention cue). */
export const ProgressBar: React.FC = () => {
  const t = useTheme();
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return (
    <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 9, background: t.dark ? "rgba(255,255,255,0.08)" : "rgba(15,23,42,0.06)" }}>
      <div style={{ width: `${(f / (durationInFrames - 1)) * 100}%`, height: "100%", background: t.button, boxShadow: t.glow ? `0 0 16px ${t.accent}` : undefined, borderRadius: "0 6px 6px 0" }} />
    </div>
  );
};

/** Optional persistent brand pill inside the top safe zone. */
export const TopBar: React.FC<{ text: string; badge?: string }> = ({ text, badge }) => {
  const t = useTheme();
  const { fps } = useReel();
  const f = useCurrentFrame();
  const e = pop(f, 4, fps);
  const pulse = 0.5 + 0.5 * Math.sin((f / fps) * Math.PI * 1.8);
  return (
    <div style={{ position: "absolute", top: SAFE.top - 100, left: SAFE.left, right: SAFE.right - 60, height: 72, opacity: e, transform: `translateY(${(1 - e) * -30}px)`, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 14 }}>
      <div style={{ height: 64, padding: "0 26px", borderRadius: 32, display: "flex", alignItems: "center", background: t.card.bg, border: t.card.border, boxShadow: t.card.shadow, backdropFilter: t.card.blur ? "blur(18px)" : undefined, fontFamily: t.mono, fontWeight: 700, fontSize: 24, color: t.text, whiteSpace: "nowrap", overflow: "hidden" }}>{text}</div>
      {badge && (
        <div style={{ height: 56, padding: "0 22px", borderRadius: 28, display: "flex", alignItems: "center", gap: 10, background: t.button, color: t.buttonText, fontFamily: t.body, fontWeight: 800, fontSize: 21, letterSpacing: "0.06em", whiteSpace: "nowrap", boxShadow: `0 0 0 ${3 + pulse * 6}px ${t.accent}22, 0 8px 20px ${t.accent}44` }}>
          {badge.toUpperCase()}
        </div>
      )}
    </div>
  );
};

/** Word-by-word highlight captions (agency style), positioned above the IG caption overlay. */
export const Captions: React.FC<{ tl: Timeline }> = ({ tl }) => {
  const t = useTheme();
  const f = useCurrentFrame();
  const { fps } = useReel();
  const idx = tl.lines.findIndex((l, i) => f >= l.start - 2 && (tl.lines[i + 1] ? f < tl.lines[i + 1].start - 2 : f < l.end + fps * 0.4));
  if (idx < 0) return null;
  const line = tl.lines[idx];
  const e = pop(f, line.start - 2, fps, { damping: 17, stiffness: 200 });
  const box = t.caption.style;
  return (
    <div style={{ position: "absolute", left: SAFE.left - 20, right: SAFE.right - 40, bottom: SAFE.bottom - 150, display: "flex", justifyContent: "center" }}>
      <div
        style={{
          display: "flex", columnGap: 26, rowGap: 4, flexWrap: "wrap", justifyContent: "center", alignItems: "baseline",
          padding: box === "bare" ? 0 : "16px 34px 20px",
          borderRadius: box === "pill" ? 60 : 18,
          background: t.caption.bg,
          boxShadow: box === "bare" ? undefined : "0 14px 40px rgba(0,0,0,0.25)",
          backdropFilter: box === "pill" ? "blur(14px)" : undefined,
          transform: `translateY(${(1 - e) * 26}px) scale(${0.92 + e * 0.08}) rotate(${box === "box" ? -1.2 : 0}deg)`,
          opacity: e,
          fontFamily: t.head.family, fontWeight: 800, fontSize: 60, letterSpacing: "-0.02em", lineHeight: 1.1,
          textTransform: t.head.upper ? "uppercase" : "none",
        }}
      >
        {line.words.map((w, i) => {
          const active = f >= w.start && f < w.end + 1;
          const said = f >= w.start;
          const k = active ? 1.07 : 1;
          const col = w.power || active ? t.caption.active : t.caption.text;
          return (
            <span key={i} style={{ display: "inline-block", color: col, opacity: said ? 1 : 0.5, transform: `scale(${k}) translateY(${active ? -3 : 0}px)`, textShadow: box === "bare" ? `0 2px 18px ${t.dark ? "#000" : "#fff"}` : active && t.glow ? `0 0 24px ${t.caption.active}` : undefined }}>
              {w.w}
            </span>
          );
        })}
      </div>
    </div>
  );
};

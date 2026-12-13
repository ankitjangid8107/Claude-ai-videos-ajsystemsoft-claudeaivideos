import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ramp, useTheme } from "../ctx";
import type { TransitionId } from "../types";

/** Enter/exit transition wrapper. Mounted for [start-ov, end+ov]; enters over 2*ov frames, exits over the last 2*ov. */
export const SceneFrame: React.FC<{ len: number; ov: number; first: boolean; last: boolean; tr: TransitionId; children: React.ReactNode }> = ({ len, ov, first, last, tr, children }) => {
  const f = useCurrentFrame();
  const t = useTheme();
  const i = first ? 1 : ramp(f, 0, ov * 2); // 0→1 entering
  const o = last ? 0 : ramp(f, len - ov * 2, len); // 0→1 leaving
  let style: React.CSSProperties = {};
  let op = Math.min(first ? 1 : ramp(f, 0, ov * 1.4), last ? 1 : 1 - ramp(f, len - ov * 1.2, len));
  switch (tr) {
    case "slide-up":
      style = { transform: `translateY(${(1 - i) * 420 - o * 420}px) scale(${0.96 + 0.04 * i})` };
      break;
    case "slide-left":
      style = { transform: `translateX(${(1 - i) * 1080 - o * 1080}px)` };
      op = 1;
      break;
    case "zoom":
      style = { transform: `scale(${(0.82 + 0.18 * i) * (1 + o * 0.35)})` };
      break;
    case "blur-fade":
      style = { filter: `blur(${(1 - i) * 26 + o * 26}px)`, transform: `scale(${1.04 - 0.04 * i})` };
      break;
    case "wipe":
      style = { clipPath: `inset(0 0 0 ${o * 100}%)` };
      op = 1;
      if (!first) style.clipPath = `inset(0 ${(1 - i) * 100}% 0 ${o * 100}%)`;
      break;
    case "none":
      op = 1;
      break;
  }
  const flash = !first && tr !== "none" ? 1 - Math.abs(ramp(f, 0, ov * 2) * 2 - 1) : 0;
  return (
    <AbsoluteFill style={{ opacity: op }}>
      <AbsoluteFill style={{ ...style, transformOrigin: "50% 45%" }}>{children}</AbsoluteFill>
      {flash > 0.02 && tr === "wipe" && (
        <div style={{ position: "absolute", top: 0, bottom: 0, width: 18, left: `${(1 - i) * 100}%`, marginLeft: -9, background: t.accent, boxShadow: `0 0 40px ${t.accent}` }} />
      )}
    </AbsoluteFill>
  );
};

import React, { createContext, useContext } from "react";
import { spring, interpolate, Easing, useCurrentFrame } from "remotion";
import type { Theme } from "./themes";
import { THEMES } from "./themes";
import type { ReelConfig } from "./types";

export const ThemeCtx = createContext<Theme>(THEMES["luxury-white-gold"]);
export const useTheme = () => useContext(ThemeCtx);

export const ReelCtx = createContext<{ cfg: ReelConfig; fps: number }>({ cfg: { slug: "x", scenes: [] }, fps: 30 });
export const useReel = () => useContext(ReelCtx);

/** Scene clock: frames since the scene's nominal start (negative during the entry overlap) + its length. */
export const SceneClock = createContext<{ offset: number; dur: number }>({ offset: 0, dur: 90 });
export const useScene = () => {
  const { offset, dur } = useContext(SceneClock);
  const { fps } = useReel();
  return { f: useCurrentFrame() - offset, dur, fps };
};

export const pop = (f: number, at: number, fps: number, o: { damping?: number; stiffness?: number; mass?: number } = {}) =>
  spring({ frame: f - at, fps, config: { damping: o.damping ?? 15, stiffness: o.stiffness ?? 160, mass: o.mass ?? 0.85 } });

export const ramp = (f: number, a: number, b: number, from = 0, to = 1) =>
  interpolate(f, [a, b], [from, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.22, 1, 0.36, 1) });

export const rnd = (seed: number) => {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};

/** seconds → frames helper bound to the reel fps */
export const useS = () => {
  const { fps } = useReel();
  return (s: number) => Math.round(s * fps);
};

export { React };

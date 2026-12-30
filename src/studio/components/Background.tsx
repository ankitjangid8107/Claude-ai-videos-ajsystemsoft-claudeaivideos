import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { rnd, useReel, useTheme } from "../ctx";

const hexA = (hex: string, a: number) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
};

/** Ambient theme background: gradient + drifting light orbs + moving micro-grid + floating particles. */
export const StudioBackground: React.FC = () => {
  const t = useTheme();
  const { fps } = useReel();
  const s = useCurrentFrame() / fps;
  const orbs = [0, 1, 2, 3].map((i) => ({ c: t.orbs[i % t.orbs.length], x: [0.18, 0.85, 0.3, 0.75][i], y: [0.15, 0.45, 0.82, 0.95][i], r: [760, 640, 700, 520][i] }));
  return (
    <AbsoluteFill style={{ background: t.bg, overflow: "hidden" }}>
      {orbs.map((o, i) => {
        const cx = (o.x + Math.sin(s * 0.35 + i * 1.7) * 0.12) * 1080;
        const cy = (o.y + Math.cos(s * 0.28 + i * 2.1) * 0.06) * 1920;
        return (
          <div key={i} style={{ position: "absolute", left: cx - o.r, top: cy - o.r, width: o.r * 2, height: o.r * 2, borderRadius: "50%", background: `radial-gradient(circle, ${hexA(o.c, t.orbAlpha)} 0%, ${hexA(o.c, t.orbAlpha * 0.45)} 38%, ${hexA(o.c, 0)} 70%)` }} />
        );
      })}
      {t.grid !== "none" && (
        <AbsoluteFill
          style={{
            backgroundImage:
              t.grid === "dots"
                ? `radial-gradient(${t.gridColor} 1.6px, transparent 1.8px)`
                : `linear-gradient(${t.gridColor} 1px, transparent 1px), linear-gradient(90deg, ${t.gridColor} 1px, transparent 1px)`,
            backgroundSize: t.grid === "dots" ? "36px 36px" : "72px 72px",
            backgroundPosition: `${(s * 6) % 72}px ${(s * 10) % 72}px`,
            maskImage: "radial-gradient(ellipse at 50% 45%, #000 25%, transparent 88%)",
            WebkitMaskImage: "radial-gradient(ellipse at 50% 45%, #000 25%, transparent 88%)",
          }}
        />
      )}
      {Array.from({ length: 22 }).map((_, i) => {
        const r = 4 + rnd(i + 3) * 14;
        const y = ((rnd(i + 40) * 2100 - s * (18 + rnd(i + 9) * 40)) % 2100 + 2100) % 2100 - 90;
        const x = rnd(i + 70) * 1080 + Math.sin(s * 0.6 + i) * 18;
        const tw = 0.4 + 0.6 * Math.abs(Math.sin(s * 1.1 + i));
        const c = t.orbs[i % t.orbs.length];
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: r, height: r, borderRadius: "50%", background: hexA(c, (t.dark ? 0.55 : 0.3) * tw), boxShadow: t.glow ? `0 0 ${r * 2}px ${hexA(c, 0.6 * tw)}` : undefined }} />;
      })}
    </AbsoluteFill>
  );
};

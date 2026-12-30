import React from "react";
import { pop, ramp, useScene, useTheme } from "../ctx";
import { Icon, fit, strip } from "../ui";
import type { HookSlam as T } from "../types";
import { Stage, Pill } from "./Stage";

/** 0–2.5s pattern interrupt: burst ring, word-by-word slam, emphasis word bounce + underline, micro-zoom. */
export const HookSlam: React.FC<{ s: T }> = ({ s }) => {
  const th = useTheme();
  const { f, dur, fps } = useScene();
  const words = s.text.split(/\s+/).filter(Boolean);
  const emph = (s.emphasis ?? "").toLowerCase().split(/\s+/).filter(Boolean);
  const isEmph = (w: string) => w.startsWith("*") || w.endsWith("*") || emph.includes(strip(w).toLowerCase().replace(/[^\p{L}\p{N}₹$%]/gu, ""));
  const step = Math.max(2, Math.round(fps * 0.11));
  const size = fit(s.text, 140, 22, 0.5);
  const emphIdx = Math.max(0, words.findIndex(isEmph));
  const emphAt = 6 + emphIdx * step;
  const shake = f > emphAt && f < emphAt + 9 ? (1 - (f - emphAt) / 9) * 0.9 : 0;
  const ring = ramp(f, 0, fps * 0.7);
  const ic = pop(f, 0, fps, { damping: 10, stiffness: 180 });
  const kick = pop(f, 2, fps);
  let open = false;
  return (
    <>
      <div style={{ position: "absolute", left: 500 - 700 * ring, top: 860 - 700 * ring, width: 1400 * ring, height: 1400 * ring, borderRadius: "50%", border: `${10 * (1 - ring)}px solid ${th.accent}`, opacity: 1 - ring }} />
      <Stage zoom={1 + ramp(f, 0, dur, 0, 0.07)} shake={shake} gap={44}>
        {s.icon && (
          <div style={{ width: 150, height: 150, borderRadius: 44, background: th.button, display: "grid", placeItems: "center", transform: `scale(${ic}) rotate(${(1 - ic) * -40 + Math.sin(f / 9) * 4}deg)`, boxShadow: `0 20px 50px ${th.accent}55` }}>
            <Icon name={s.icon} size={78} color={th.buttonText} />
          </div>
        )}
        {s.kicker && (
          <div style={{ opacity: kick, transform: `translateY(${(1 - kick) * -40}px)` }}>
            <Pill bg={th.dark ? "rgba(255,255,255,0.1)" : "rgba(15,23,42,0.06)"} color={th.sub}>{s.kicker}</Pill>
          </div>
        )}
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: size * 0.26, rowGap: 6, fontFamily: th.head.family, fontWeight: th.head.weight, fontSize: size, lineHeight: 1.02, letterSpacing: th.head.tracking, textTransform: th.head.upper ? "uppercase" : "none", color: th.text, textAlign: "center" }}>
          {words.map((w, i) => {
            const at = 6 + i * step;
            const p = pop(f, at, fps, { damping: 12, stiffness: 210 });
            if (w.startsWith("*")) open = true;
            const e = open || isEmph(w);
            if (w.endsWith("*")) open = false;
            const ul = ramp(f, at + 4, at + 14);
            return (
              <span key={i} style={{ position: "relative", display: "inline-block", opacity: Math.min(1, p * 1.4), color: e ? th.power : th.text, transform: `scale(${e ? 2.1 - 1.0 * p + (p > 0.98 ? 0.06 * Math.sin((f - at) / 3) * Math.exp(-(f - at) / 20) : 0) : 1.7 - 0.7 * p})`, filter: `blur(${(1 - Math.min(1, p)) * 12}px)`, textShadow: e && th.glow ? `0 0 40px ${th.power}aa` : undefined }}>
                {strip(w)}
                {e && <span style={{ position: "absolute", left: 0, bottom: -size * 0.06, height: size * 0.11, width: `${ul * 100}%`, borderRadius: 20, background: th.button, opacity: 0.85 }} />}
              </span>
            );
          })}
        </div>
      </Stage>
    </>
  );
};

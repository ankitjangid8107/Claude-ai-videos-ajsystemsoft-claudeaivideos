import React from "react";
import { pop, ramp, useScene, useTheme } from "../ctx";
import { Card, Headline, fit } from "../ui";
import type { StepsTimeline as T } from "../types";
import { Stage } from "./Stage";

/** Fast numbered 2–4 step breakdown with a drawing connector line. */
export const StepsTimeline: React.FC<{ s: T }> = ({ s }) => {
  const th = useTheme();
  const { f, dur, fps } = useScene();
  const steps = s.steps.slice(0, 4);
  const head = pop(f, 0, fps);
  const gap = Math.min(fps * 0.55, (dur * 0.65) / steps.length);
  const at = (i: number) => fps * 0.3 + i * gap;
  const line = ramp(f, at(0), at(steps.length - 1) + fps * 0.2);
  const rowH = 190;
  return (
    <Stage gap={44}>
      <div style={{ opacity: head, transform: `translateY(${(1 - head) * -60}px)` }}>
        <Headline text={s.title} size={fit(s.title, 82, 24)} />
      </div>
      <div style={{ position: "relative", width: 820 }}>
        <div style={{ position: "absolute", left: 50, top: 50, width: 6, height: (steps.length - 1) * (rowH + 22) * line, borderRadius: 4, background: th.button }} />
        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          {steps.map((st, i) => {
            const p = pop(f, at(i), fps, { damping: 13 });
            const active = f >= at(i) && (i === steps.length - 1 || f < at(i + 1));
            return (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 28, height: rowH }}>
                <div style={{ width: 106, height: 106, flex: "none", borderRadius: 53, background: th.button, color: th.buttonText, display: "grid", placeItems: "center", fontFamily: th.mono, fontWeight: 800, fontSize: 52, transform: `scale(${p * (active ? 1.08 : 1)})`, boxShadow: active ? `0 0 0 10px ${th.accent}22, 0 14px 30px ${th.accent}55` : `0 10px 24px ${th.accent}33`, zIndex: 1 }}>
                  {i + 1}
                </div>
                <Card style={{ flex: 1, padding: "28px 32px", opacity: p, transform: `translateX(${(1 - p) * 260}px)` }}>
                  <div style={{ fontFamily: th.head.family, fontWeight: 800, fontSize: fit(st.title, 42, 22), color: th.text, letterSpacing: "-0.02em" }}>{st.title}</div>
                  {st.text && <div style={{ fontFamily: th.body, fontWeight: 600, fontSize: 27, color: th.sub, marginTop: 8 }}>{st.text}</div>}
                </Card>
              </div>
            );
          })}
        </div>
      </div>
    </Stage>
  );
};

import React from "react";
import { Img, staticFile } from "remotion";
import { pop, ramp, useScene, useTheme } from "../ctx";
import { Headline, Rich, fit } from "../ui";
import type { MockupShowcase as T } from "../types";
import { Stage } from "./Stage";

const AutoScreen: React.FC<{ s: T; f: number; fps: number }> = ({ s, f, fps }) => {
  const th = useTheme();
  const sc = s.screen ?? {};
  const metrics = (sc.metrics ?? [{ label: "Orders", value: "1,248" }, { label: "Growth", value: "+38%" }]).slice(0, 2);
  const rows = (sc.rows ?? ["New order received", "Payment confirmed", "Customer review ★★★★★"]).slice(0, 4);
  const bars = [0.45, 0.7, 0.55, 0.85, 0.65, 1];
  return (
    <div style={{ position: "absolute", inset: 0, background: th.dark ? "#0B0F1A" : "#F8FAFC", padding: "70px 26px 26px", display: "flex", flexDirection: "column", gap: 18, fontFamily: th.body }}>
      <div style={{ fontWeight: 800, fontSize: 30, color: th.dark ? "#fff" : "#0F172A" }}>{sc.appName ?? s.title.replace(/\*/g, "")}</div>
      <div style={{ display: "flex", gap: 12 }}>
        {metrics.map((m, i) => {
          const p = pop(f, fps * (0.5 + i * 0.2), fps);
          return (
            <div key={i} style={{ flex: 1, borderRadius: 20, padding: "16px 16px", background: i === 0 ? th.button : th.dark ? "#161C2C" : "#fff", color: i === 0 ? th.buttonText : th.dark ? "#fff" : "#0F172A", opacity: p, transform: `translateY(${(1 - p) * 40}px)`, boxShadow: "0 6px 16px rgba(0,0,0,0.08)" }}>
              <div style={{ fontSize: 18, fontWeight: 600, opacity: 0.8 }}>{m.label}</div>
              <div style={{ fontFamily: th.mono, fontSize: 34, fontWeight: 800, marginTop: 4 }}>{m.value}</div>
            </div>
          );
        })}
      </div>
      <div style={{ height: 170, borderRadius: 20, background: th.dark ? "#161C2C" : "#fff", padding: 18, display: "flex", alignItems: "flex-end", gap: 12, boxShadow: "0 6px 16px rgba(0,0,0,0.06)" }}>
        {bars.map((b, i) => (
          <div key={i} style={{ flex: 1, height: `${b * 100 * ramp(f, fps * (0.6 + i * 0.08), fps * (1.2 + i * 0.08))}%`, borderRadius: 8, background: i === bars.length - 1 ? th.accent : `${th.accent}55` }} />
        ))}
      </div>
      {rows.map((r, i) => {
        const p = pop(f, fps * (0.9 + i * 0.18), fps);
        return (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 16px", borderRadius: 16, background: th.dark ? "#161C2C" : "#fff", opacity: p, transform: `translateX(${(1 - p) * 80}px)`, fontSize: 20, fontWeight: 600, color: th.dark ? "#E2E8F0" : "#334155" }}>
            <span style={{ width: 14, height: 14, borderRadius: 7, background: th.success, flex: "none" }} />
            {r}
          </div>
        );
      })}
    </div>
  );
};

/** Floating phone / laptop UI showcase with 3D entrance, idle float and specular sweep. */
export const MockupShowcase: React.FC<{ s: T }> = ({ s }) => {
  const th = useTheme();
  const { f, fps } = useScene();
  const laptop = s.device === "laptop";
  const head = pop(f, 0, fps);
  const dev = pop(f, fps * 0.2, fps, { damping: 16, stiffness: 120 });
  const float = Math.sin(f / (fps * 0.6)) * 12;
  const W = laptop ? 820 : 400, H = laptop ? 520 : 800;
  const sweep = ((f / fps) * 0.5) % 1;
  const screen = s.image ? <Img src={staticFile(s.image)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "top" }} /> : <AutoScreen s={s} f={f} fps={fps} />;
  return (
    <Stage gap={34}>
      <div style={{ opacity: head, transform: `translateY(${(1 - head) * -60}px)`, textAlign: "center" }}>
        <Headline text={s.title} size={fit(s.title, 78, 26)} />
        {s.subtitle && <div style={{ fontFamily: th.body, fontWeight: 600, fontSize: 34, color: th.sub, marginTop: 14 }}><Rich text={s.subtitle} /></div>}
      </div>
      <div style={{ perspective: 1600 }}>
        <div style={{ transform: `translateY(${(1 - dev) * 500 + float}px) rotateX(${(1 - dev) * 30 + 4}deg) rotateY(${Math.sin(f / (fps * 1.4)) * 6}deg)`, opacity: Math.min(1, dev * 1.5) }}>
          <div style={{ position: "relative", width: W, height: H, borderRadius: laptop ? 26 : 70, background: "#0B0B0F", padding: laptop ? 18 : 16, boxShadow: `0 60px 120px rgba(0,0,0,0.35), 0 0 0 2px ${th.dark ? "#2A2F45" : "#D4D4D8"}${th.glow ? `, 0 0 80px ${th.accent}44` : ""}` }}>
            <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: laptop ? 12 : 56, overflow: "hidden" }}>
              {screen}
              {!laptop && <div style={{ position: "absolute", top: 16, left: "50%", marginLeft: -70, width: 140, height: 38, borderRadius: 20, background: "#0B0B0F" }} />}
              <div style={{ position: "absolute", top: "-20%", bottom: "-20%", width: "30%", left: `${-40 + sweep * 160}%`, transform: "skewX(-18deg)", background: "linear-gradient(90deg,rgba(255,255,255,0),rgba(255,255,255,0.25),rgba(255,255,255,0))" }} />
            </div>
          </div>
          {laptop && <div style={{ width: W + 140, height: 30, margin: "0 -70px", borderRadius: "0 0 24px 24px", background: "linear-gradient(180deg,#D4D4D8,#A1A1AA)" }} />}
        </div>
      </div>
    </Stage>
  );
};

import React from "react";
import { pop, useScene, useTheme } from "../ctx";
import { Card, Headline, Icon, fit } from "../ui";
import type { FeatureCards as T } from "../types";
import { Stage } from "./Stage";

/** Bento grid / list rows / pill badges with staggered spring entrances. */
export const FeatureCards: React.FC<{ s: T }> = ({ s }) => {
  const th = useTheme();
  const { f, dur, fps } = useScene();
  const items = s.items.slice(0, 6);
  const layout = s.layout ?? (items.length <= 4 ? "bento" : "list");
  const head = pop(f, 0, fps);
  const gap = Math.min(fps * 0.32, (dur * 0.55) / items.length);
  const at = (i: number) => fps * 0.25 + i * gap;
  const iconTile = (name: T["items"][number]["icon"], size: number) => (
    <div style={{ width: size, height: size, flex: "none", borderRadius: size * 0.3, background: th.button, display: "grid", placeItems: "center", boxShadow: `0 10px 26px ${th.accent}44` }}>
      <Icon name={name} size={size * 0.52} color={th.buttonText} />
    </div>
  );
  return (
    <Stage gap={40}>
      <div style={{ opacity: head, transform: `translateY(${(1 - head) * -60}px)` }}>
        <Headline text={s.title} size={fit(s.title, 82, 26)} />
      </div>
      {layout === "bento" && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 22, width: 840 }}>
          {items.map((it, i) => {
            const p = pop(f, at(i), fps, { damping: 14 });
            const wide = items.length % 2 === 1 && i === 0;
            return (
              <Card key={i} accent={i === 0} style={{ gridColumn: wide ? "span 2" : undefined, padding: "34px 32px", minHeight: wide ? 220 : 280, display: "flex", flexDirection: wide ? "row" : "column", alignItems: wide ? "center" : "flex-start", gap: 22, opacity: p, transform: `translateY(${(1 - p) * 160}px) rotate(${(1 - p) * (i % 2 ? 6 : -6)}deg) scale(${0.85 + 0.15 * p})` }}>
                {iconTile(it.icon, 84)}
                <div>
                  <div style={{ fontFamily: th.head.family, fontWeight: 800, fontSize: fit(it.title, 42, 16), color: th.text, letterSpacing: "-0.02em", lineHeight: 1.1 }}>{it.title}</div>
                  {it.text && <div style={{ fontFamily: th.body, fontWeight: 600, fontSize: 28, color: th.sub, marginTop: 10, lineHeight: 1.25 }}>{it.text}</div>}
                </div>
              </Card>
            );
          })}
        </div>
      )}
      {layout === "list" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 18, width: 820 }}>
          {items.map((it, i) => {
            const p = pop(f, at(i), fps, { damping: 15 });
            return (
              <Card key={i} style={{ padding: "22px 28px", display: "flex", alignItems: "center", gap: 24, opacity: p, transform: `translateX(${(1 - p) * (i % 2 ? 300 : -300)}px)` }}>
                {iconTile(it.icon, 72)}
                <div>
                  <div style={{ fontFamily: th.head.family, fontWeight: 800, fontSize: fit(it.title, 40, 24), color: th.text, letterSpacing: "-0.02em" }}>{it.title}</div>
                  {it.text && <div style={{ fontFamily: th.body, fontWeight: 600, fontSize: 26, color: th.sub, marginTop: 4 }}>{it.text}</div>}
                </div>
              </Card>
            );
          })}
        </div>
      )}
      {layout === "pills" && (
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 20, width: 840 }}>
          {items.map((it, i) => {
            const p = pop(f, at(i), fps, { damping: 11, stiffness: 200 });
            return (
              <Card key={i} style={{ borderRadius: 80, padding: "16px 32px 16px 16px", display: "flex", alignItems: "center", gap: 18, opacity: p, transform: `scale(${p})` }}>
                {iconTile(it.icon, 64)}
                <span style={{ fontFamily: th.body, fontWeight: 800, fontSize: 36, color: th.text }}>{it.title}</span>
              </Card>
            );
          })}
        </div>
      )}
    </Stage>
  );
};

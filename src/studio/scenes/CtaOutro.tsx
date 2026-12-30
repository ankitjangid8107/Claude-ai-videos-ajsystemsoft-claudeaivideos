import React from "react";
import { Img, staticFile } from "remotion";
import { pop, ramp, useReel, useScene, useTheme } from "../ctx";
import { Card, Headline, Icon, fit } from "../ui";
import type { CtaOutro as T } from "../types";
import { Stage } from "./Stage";

/** Brand logo, headline, pulsing CTA button with tap cursor, DM keyword, website + WhatsApp rows. */
export const CtaOutro: React.FC<{ s: T }> = ({ s }) => {
  const th = useTheme();
  const { cfg } = useReel();
  const { f, fps } = useScene();
  const b = cfg.brand;
  const website = s.website ?? b?.website;
  const whatsapp = s.whatsapp ?? b?.whatsapp;
  const handle = s.handle ?? b?.handle;
  const logo = pop(f, 0, fps, { damping: 11 });
  const head = pop(f, fps * 0.2, fps);
  const btn = pop(f, fps * 0.5, fps, { damping: 10 });
  const pulse = 0.5 + 0.5 * Math.sin((f / fps) * Math.PI * 2.2);
  const tap = (f - fps * 1.3) % (fps * 1.6);
  const press = tap > 0 && tap < fps * 0.25 ? Math.sin((tap / (fps * 0.25)) * Math.PI) : 0;
  const rows = [website && { icon: "globe" as const, t: website }, whatsapp && { icon: "message" as const, t: `WhatsApp ${whatsapp}` }, handle && { icon: "camera" as const, t: handle }].filter(Boolean) as { icon: "globe" | "message" | "camera"; t: string }[];
  const initials = (b?.name ?? cfg.slug).split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
  return (
    <Stage gap={34}>
      <div style={{ transform: `scale(${logo}) rotate(${(1 - logo) * 30}deg)` }}>
        {b?.logo ? (
          <Img src={staticFile(b.logo)} style={{ width: 190, height: 190, objectFit: "contain", borderRadius: 40 }} />
        ) : (
          <div style={{ width: 170, height: 170, borderRadius: 50, background: th.button, display: "grid", placeItems: "center", fontFamily: th.head.family, fontWeight: 800, fontSize: 76, color: th.buttonText, boxShadow: `0 20px 50px ${th.accent}55` }}>{initials}</div>
        )}
      </div>
      {b?.name && <div style={{ opacity: head, fontFamily: th.body, fontWeight: 800, fontSize: 34, letterSpacing: "0.16em", color: th.sub, textTransform: "uppercase" }}>{b.name}</div>}
      <div style={{ opacity: head, transform: `translateY(${(1 - head) * 50}px)` }}>
        <Headline text={s.headline} size={fit(s.headline, 84, 24)} />
      </div>
      {(s.cta || s.keyword) && (
        <div style={{ position: "relative", transform: `scale(${btn * (1 - press * 0.06)})` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "30px 54px", borderRadius: 80, background: th.button, color: th.buttonText, fontFamily: th.head.family, fontWeight: 800, fontSize: fit(s.cta ?? `DM "${s.keyword}"`, 50, 20), letterSpacing: "-0.01em", whiteSpace: "nowrap", boxShadow: `0 0 0 ${4 + pulse * 12}px ${th.accent}2A, 0 20px 44px ${th.accent}55` }}>
            {s.cta ?? `DM "${s.keyword}"`}
            <span style={{ display: "inline-block", transform: `translateX(${Math.sin(f / 4) * 8}px)` }}><Icon name="zap" size={44} color={th.buttonText} /></span>
          </div>
          <div style={{ position: "absolute", right: 30, bottom: -60, opacity: ramp(f, fps * 1.1, fps * 1.3), transform: `scale(${1 - press * 0.2}) rotate(-15deg)` }}>
            <svg width="70" height="80" viewBox="0 0 24 28"><path d="M8 2v14l3-3 2.5 6 3-1.3-2.5-5.7H18z" fill="#fff" stroke="#111" strokeWidth="1.4" strokeLinejoin="round" /></svg>
          </div>
        </div>
      )}
      {s.cta && s.keyword && (
        <div style={{ opacity: ramp(f, fps * 0.8, fps * 1.1), fontFamily: th.body, fontWeight: 700, fontSize: 34, color: th.sub }}>
          Comment <span style={{ fontFamily: th.mono, fontWeight: 800, color: th.power }}>"{s.keyword}"</span> & get details
        </div>
      )}
      <div style={{ display: "flex", flexDirection: "column", gap: 14, width: 760 }}>
        {rows.map((r, i) => {
          const p = pop(f, fps * (0.7 + i * 0.15), fps);
          return (
            <Card key={i} style={{ padding: "18px 26px", display: "flex", alignItems: "center", gap: 18, opacity: p, transform: `translateY(${(1 - p) * 60}px)` }}>
              <Icon name={r.icon} size={38} color={th.accent} />
              <span style={{ fontFamily: th.mono, fontWeight: 700, fontSize: fit(r.t, 34, 26), color: th.text }}>{r.t}</span>
            </Card>
          );
        })}
      </div>
    </Stage>
  );
};

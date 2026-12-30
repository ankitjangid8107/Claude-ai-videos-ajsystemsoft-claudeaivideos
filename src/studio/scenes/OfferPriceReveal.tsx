import React from "react";
import { pop, ramp, rnd, useScene, useTheme } from "../ctx";
import { Card, Icon, Rich, fit } from "../ui";
import type { OfferPriceReveal as T } from "../types";
import { Stage, Pill } from "./Stage";

/** Original price strike-through → slam of the offer price with burst, rotating badge stamp and urgency tag. */
export const OfferPriceReveal: React.FC<{ s: T }> = ({ s }) => {
  const th = useTheme();
  const { f, fps } = useScene();
  const lab = pop(f, 0, fps);
  const oldIn = pop(f, fps * 0.15, fps);
  const strikeAt = fps * 0.7;
  const strike = ramp(f, strikeAt, strikeAt + fps * 0.3);
  const slamAt = s.oldPrice ? strikeAt + fps * 0.35 : fps * 0.3;
  const slam = pop(f, slamAt, fps, { damping: 9, stiffness: 190 });
  const burst = ramp(f, slamAt, slamAt + fps * 0.8);
  const badge = pop(f, slamAt + fps * 0.35, fps, { damping: 10 });
  const note = pop(f, slamAt + fps * 0.55, fps);
  const urg = pop(f, slamAt + fps * 0.8, fps);
  const pulse = 0.5 + 0.5 * Math.sin((f / fps) * Math.PI * 2.4);
  const big = fit(s.newPrice, 230, 6, 0.4);
  return (
    <Stage gap={30}>
      {s.label && (
        <div style={{ opacity: lab, transform: `translateY(${(1 - lab) * -50}px)` }}>
          <Pill bg={th.button} color={th.buttonText}><Icon name="gift" size={30} color={th.buttonText} /> {s.label}</Pill>
        </div>
      )}
      {s.oldPrice && (
        <div style={{ position: "relative", opacity: oldIn * (1 - strike * 0.35), transform: `scale(${1 - strike * 0.15})`, fontFamily: th.mono, fontWeight: 800, fontSize: fit(s.oldPrice, 110, 8), color: th.sub, letterSpacing: "-0.04em" }}>
          {s.oldPrice}
          <div style={{ position: "absolute", left: -10, top: "50%", height: 12, width: `${strike * 108}%`, borderRadius: 8, background: th.danger, transform: "rotate(-8deg)", boxShadow: `0 4px 14px ${th.danger}66` }} />
        </div>
      )}
      <div style={{ position: "relative" }}>
        {burst > 0 && burst < 1 && Array.from({ length: 20 }).map((_, i) => {
          const a = (i / 20) * Math.PI * 2 + rnd(i) * 0.3, r = 80 + burst * (260 + rnd(i + 7) * 200);
          return <div key={i} style={{ position: "absolute", left: "50%", top: "50%", width: 16, height: 16, marginLeft: -8, marginTop: -8, borderRadius: i % 3 ? 8 : 3, background: i % 2 ? th.accent : th.accent2, transform: `translate(${Math.cos(a) * r}px, ${Math.sin(a) * r * 0.8}px) rotate(${burst * 360}deg)`, opacity: 1 - burst }} />;
        })}
        <Card accent style={{ padding: "40px 70px", textAlign: "center", opacity: Math.min(1, slam * 1.3), transform: `scale(${0.3 + 0.7 * slam}) rotate(${(1 - slam) * -8}deg)`, boxShadow: `${th.card.shadow}, 0 0 ${50 + pulse * 40}px ${th.accent}44` }}>
          <div style={{ fontFamily: th.mono, fontWeight: 800, fontSize: big, lineHeight: 1, letterSpacing: "-0.06em", background: th.button, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", WebkitTextFillColor: "transparent", paddingBottom: 6 }}>
            {s.newPrice}
          </div>
        </Card>
        {s.badge && (
          <div style={{ position: "absolute", right: -50, top: -60, width: 170, height: 170, borderRadius: "50%", background: th.danger, color: "#fff", display: "grid", placeItems: "center", textAlign: "center", fontFamily: th.head.family, fontWeight: 800, fontSize: fit(s.badge, 38, 8, 0.6), lineHeight: 1.0, padding: 16, transform: `scale(${badge}) rotate(${-18 + (1 - badge) * -120 + Math.sin(f / 10) * 3}deg)`, boxShadow: `0 14px 34px ${th.danger}66`, border: "5px solid rgba(255,255,255,0.85)" }}>
            {s.badge}
          </div>
        )}
      </div>
      {s.note && (
        <div style={{ opacity: note, transform: `translateY(${(1 - note) * 50}px)`, fontFamily: th.head.family, fontWeight: 800, fontSize: fit(s.note, 54, 24), color: th.text, textAlign: "center", letterSpacing: "-0.02em", maxWidth: 820 }}>
          <Rich text={s.note} />
        </div>
      )}
      {s.urgency && (
        <div style={{ opacity: urg, transform: `scale(${0.8 + 0.2 * urg})` }}>
          <Pill bg={`${th.danger}1F`} color={th.danger} style={{ boxShadow: `0 0 0 ${2 + pulse * 6}px ${th.danger}22`, fontSize: 26 }}>
            <Icon name="clock" size={30} color={th.danger} /> {s.urgency}
          </Pill>
        </div>
      )}
    </Stage>
  );
};

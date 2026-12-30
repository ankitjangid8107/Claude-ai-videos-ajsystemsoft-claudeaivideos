import React from "react";
import { pop, ramp, useScene, useTheme } from "../ctx";
import { Card, Headline, Icon, Rich, fit } from "../ui";
import type { ProblemCallout as T } from "../types";
import { Stage, Pill } from "./Stage";

/** Pain point / myth-buster: title, animated stat counter, myth card that gets struck through, truth card. */
export const ProblemCallout: React.FC<{ s: T }> = ({ s }) => {
  const th = useTheme();
  const { f, dur, fps } = useScene();
  const tTitle = pop(f, 0, fps);
  const tStat = pop(f, fps * 0.35, fps);
  const strikeAt = s.stat ? dur * 0.45 : dur * 0.3;
  const mythIn = pop(f, fps * 0.3, fps);
  const strike = ramp(f, strikeAt, strikeAt + fps * 0.35);
  const truthIn = pop(f, strikeAt + fps * 0.4, fps, { damping: 13 });
  const count = s.stat ? s.stat.value * ramp(f, fps * 0.35, fps * 1.5) : 0;
  const dec = s.stat && !Number.isInteger(s.stat.value) ? 1 : 0;
  const shake = f > strikeAt && f < strikeAt + 10 ? Math.sin(f * 2.2) * 8 * (1 - (f - strikeAt) / 10) : 0;
  return (
    <Stage gap={40}>
      <div style={{ opacity: tTitle, transform: `translateY(${(1 - tTitle) * -50}px)` }}>
        <Pill bg={`${th.danger}22`} color={th.danger}><Icon name="flame" size={30} color={th.danger} /> Reality check</Pill>
      </div>
      <div style={{ opacity: tTitle, transform: `scale(${0.85 + 0.15 * tTitle})` }}>
        <Headline text={s.title} size={fit(s.title, 88, 26)} />
      </div>
      {s.stat && (
        <div style={{ opacity: tStat, transform: `scale(${0.7 + 0.3 * tStat})`, textAlign: "center" }}>
          <div style={{ fontFamily: th.mono, fontWeight: 800, fontSize: 190, lineHeight: 1, letterSpacing: "-0.06em", color: th.danger, textShadow: th.glow ? `0 0 50px ${th.danger}88` : undefined }}>
            {s.stat.prefix ?? ""}{count.toFixed(dec)}{s.stat.suffix ?? ""}
          </div>
          <div style={{ fontFamily: th.body, fontWeight: 700, fontSize: 36, color: th.sub, marginTop: 10 }}>{s.stat.label}</div>
        </div>
      )}
      {s.myth && (
        <Card style={{ width: 800, padding: "34px 40px", display: "flex", alignItems: "center", gap: 24, opacity: mythIn * (1 - strike * 0.45), transform: `translateX(${(1 - mythIn) * -300 + shake}px) rotate(${-1.5 * strike}deg)` }}>
          <div style={{ width: 72, height: 72, flex: "none", borderRadius: 22, background: `${th.danger}22`, display: "grid", placeItems: "center" }}><Icon name="x" size={44} color={th.danger} stroke={3.4} /></div>
          <div style={{ position: "relative", fontFamily: th.body, fontWeight: 700, fontSize: fit(s.myth, 44, 34), color: th.text, lineHeight: 1.15 }}>
            {s.myth}
            <div style={{ position: "absolute", left: -6, top: "52%", height: 8, width: `${strike * 104}%`, background: th.danger, borderRadius: 6, transform: "rotate(-2deg)" }} />
          </div>
        </Card>
      )}
      {s.truth && (
        <Card accent style={{ width: 800, padding: "34px 40px", display: "flex", alignItems: "center", gap: 24, opacity: truthIn, transform: `translateY(${(1 - truthIn) * 140}px) scale(${0.9 + 0.1 * truthIn})` }}>
          <div style={{ width: 72, height: 72, flex: "none", borderRadius: 22, background: th.button, display: "grid", placeItems: "center" }}><Icon name="check" size={44} color={th.buttonText} stroke={3.4} /></div>
          <div style={{ fontFamily: th.head.family, fontWeight: 800, fontSize: fit(s.truth, 48, 30), color: th.text, lineHeight: 1.12, letterSpacing: "-0.02em" }}><Rich text={s.truth} /></div>
        </Card>
      )}
    </Stage>
  );
};

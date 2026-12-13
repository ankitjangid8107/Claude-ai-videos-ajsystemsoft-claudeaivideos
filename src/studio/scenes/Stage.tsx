import React from "react";
import { AbsoluteFill } from "remotion";
import { SAFE, CONTENT_W } from "../timing";

/** Content area that respects Reels safe zones (right icon rail, bottom caption overlay, top UI). */
export const Stage: React.FC<{ children: React.ReactNode; zoom?: number; shake?: number; gap?: number; justify?: React.CSSProperties["justifyContent"] }> = ({ children, zoom = 1, shake = 0, gap = 36, justify = "center" }) => (
  <AbsoluteFill>
    <div
      style={{
        position: "absolute", left: SAFE.left, top: SAFE.top + 10, width: CONTENT_W, height: 1920 - SAFE.top - SAFE.bottom - 30,
        display: "flex", flexDirection: "column", alignItems: "center", justifyContent: justify, gap,
        transform: `scale(${zoom}) translate(${Math.sin(shake * 40) * shake * 14}px, ${Math.cos(shake * 33) * shake * 10}px)`,
      }}
    >
      {children}
    </div>
  </AbsoluteFill>
);

export const Pill: React.FC<{ children: React.ReactNode; bg: string; color: string; style?: React.CSSProperties }> = ({ children, bg, color, style }) => (
  <div style={{ display: "inline-flex", alignItems: "center", gap: 12, padding: "14px 30px", borderRadius: 60, background: bg, color, fontFamily: `Inter, sans-serif`, fontWeight: 800, fontSize: 28, letterSpacing: "0.12em", textTransform: "uppercase", whiteSpace: "nowrap", ...style }}>
    {children}
  </div>
);

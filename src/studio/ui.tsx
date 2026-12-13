import React from "react";
import * as L from "lucide-react";
import type { IconName } from "./types";
import { useTheme } from "./ctx";

const ICONS: Record<IconName, L.LucideIcon> = {
  sparkles: L.Sparkles, zap: L.Zap, rocket: L.Rocket, star: L.Star, heart: L.Heart, shield: L.ShieldCheck, clock: L.Clock,
  gift: L.Gift, tag: L.Tag, percent: L.Percent, check: L.Check, x: L.X, "trending-up": L.TrendingUp, users: L.Users,
  phone: L.Phone, globe: L.Globe, smartphone: L.Smartphone, laptop: L.Laptop, coffee: L.Coffee, "shopping-bag": L.ShoppingBag,
  truck: L.Truck, wallet: L.Wallet, chart: L.ChartColumn, message: L.MessageCircle, camera: L.Camera, "map-pin": L.MapPin,
  calendar: L.Calendar, "graduation-cap": L.GraduationCap, dumbbell: L.Dumbbell, home: L.House, car: L.Car,
  utensils: L.Utensils, scissors: L.Scissors, stethoscope: L.Stethoscope, code: L.Code, bot: L.Bot, flame: L.Flame,
  crown: L.Crown, lock: L.Lock, bell: L.Bell, target: L.Target, lightbulb: L.Lightbulb, award: L.Award, music: L.Music,
};

export const Icon: React.FC<{ name?: IconName; size?: number; color?: string; stroke?: number }> = ({ name, size = 40, color, stroke = 2.4 }) => {
  const C = (name && ICONS[name]) || L.Sparkles;
  return <C size={size} color={color} strokeWidth={stroke} />;
};

/** Text with *starred* parts drawn in the theme power color. */
export const Rich: React.FC<{ text: string; color?: string; glow?: boolean }> = ({ text, color, glow }) => {
  const t = useTheme();
  const parts = text.split(/(\*[^*]+\*)/g).filter(Boolean);
  return (
    <>
      {parts.map((p, i) =>
        p.startsWith("*") ? (
          <span key={i} style={{ color: color ?? t.power, textShadow: glow || t.glow ? `0 0 28px ${color ?? t.power}88` : undefined }}>
            {p.slice(1, -1)}
          </span>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </>
  );
};

export const strip = (s: string) => s.replace(/\*/g, "");

export const Card: React.FC<{ style?: React.CSSProperties; children?: React.ReactNode; accent?: boolean }> = ({ style, children, accent }) => {
  const t = useTheme();
  return (
    <div
      style={{
        position: "relative",
        background: t.card.bg,
        border: accent ? `2px solid ${t.accent}` : t.card.border,
        borderRadius: t.card.radius,
        boxShadow: t.card.shadow,
        backdropFilter: t.card.blur ? "blur(22px) saturate(1.5)" : undefined,
        WebkitBackdropFilter: t.card.blur ? "blur(22px) saturate(1.5)" : undefined,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

export const Headline: React.FC<{ text: string; size?: number; style?: React.CSSProperties; align?: "left" | "center" }> = ({ text, size = 84, style, align = "center" }) => {
  const t = useTheme();
  return (
    <div
      style={{
        fontFamily: t.head.family,
        fontWeight: t.head.weight,
        fontSize: size,
        lineHeight: 1.04,
        letterSpacing: t.head.tracking,
        textTransform: t.head.upper ? "uppercase" : "none",
        color: t.text,
        textAlign: align,
        ...style,
      }}
    >
      <Rich text={text} />
    </div>
  );
};

/** Auto-shrink font size for long strings so text never overflows the safe area. */
export const fit = (text: string, base: number, maxChars: number, min = 0.55) => {
  const n = strip(text).length;
  return n <= maxChars ? base : Math.max(base * min, (base * maxChars) / n);
};

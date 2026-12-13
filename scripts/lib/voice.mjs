// Shared voiceover helpers (ElevenLabs). Clips live in public/voice/<slug>/ with a manifest.json.
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { ROOT } from "./validate.mjs";

export const PRESETS = { male: "nPczCjzI2devNBz1zQrb", female: "EXAVITQu4vr4xnAQ5Lt8" }; // ElevenLabs default voices (Brian, Sarah)

export const voiceDir = (slug) => path.join(ROOT, "public", "voice", slug);

/** What gets spoken per scene: `narration`, else `say` without the *stars*. */
export const voiceTexts = (cfg) => cfg.scenes.map((s) => (s.narration ?? s.say ?? "").replace(/\*/g, "").replace(/\s+/g, " ").trim());

export const voiceSettings = (cfg) => {
  const v = cfg.voice ?? {};
  const id = v.voice && !PRESETS[v.voice] ? v.voice : PRESETS[v.voice] ?? process.env.ELEVENLABS_VOICE_ID ?? PRESETS.male;
  return {
    voiceId: id,
    model: v.model ?? "eleven_multilingual_v2",
    settings: { stability: v.stability ?? 0.45, similarity_boost: v.similarity ?? 0.8, style: v.style ?? 0.3, use_speaker_boost: true, speed: v.speed ?? 1.05 },
  };
};

export const clipHash = (text, s, mock = false) => createHash("sha1").update(JSON.stringify([text, s.voiceId, s.model, s.settings, mock])).digest("hex").slice(0, 12);

/** Clips for the render, only if every scene's clip matches the current text + settings. */
export function loadClips(cfg, slug) {
  if (cfg.voice?.enabled === false) return undefined;
  const mf = path.join(voiceDir(slug), "manifest.json");
  if (!existsSync(mf)) return undefined;
  const m = JSON.parse(readFileSync(mf, "utf8"));
  const s = voiceSettings(cfg);
  const texts = voiceTexts(cfg);
  const clips = texts.map((t, i) => {
    const c = m.clips?.[i];
    if (!t) return null;
    if (!c || (c.hash !== clipHash(t, s, false) && c.hash !== clipHash(t, s, true))) return undefined;
    if (!existsSync(path.join(voiceDir(slug), c.file))) return undefined;
    return { src: `voice/${slug}/${c.file}`, seconds: c.seconds };
  });
  if (clips.some((c) => c === undefined)) return undefined;
  return clips;
}

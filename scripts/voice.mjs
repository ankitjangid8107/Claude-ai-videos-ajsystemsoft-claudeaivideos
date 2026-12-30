#!/usr/bin/env node
// Generate the AI voiceover for a reel with ElevenLabs (one clip per scene, cached by text).
//   node scripts/voice.mjs <slug|path> [--mock]
// Needs ELEVENLABS_API_KEY (env). Optional ELEVENLABS_VOICE_ID = default voice.
// No key → prints a note and exits 0; the reel then renders without voice.
// --mock → silent test clips sized like real speech (no API call, no credits).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { ROOT, validateFile } from "./lib/validate.mjs";
import { clipHash, voiceDir, voiceSettings, voiceTexts } from "./lib/voice.mjs";

const args = process.argv.slice(2);
const mock = args.includes("--mock");
const target = args.find((a) => !a.startsWith("--"));
const yellow = (s) => `\x1b[33m${s}\x1b[0m`, green = (s) => `\x1b[32m${s}\x1b[0m`, red = (s) => `\x1b[31m${s}\x1b[0m`;
if (!target) { console.log("Usage: node scripts/voice.mjs <slug|path> [--mock]"); process.exit(1); }
const file = existsSync(target) ? path.resolve(target) : path.join(ROOT, "videos", `${target.replace(/\.json$/, "")}.json`);
const { cfg, errors } = validateFile(file);
if (errors.length) { console.error(red(`✖ ${errors.join("\n  ")}`)); process.exit(1); }
const slug = cfg.slug;
const key = process.env.ELEVENLABS_API_KEY?.trim();

if (cfg.voice?.enabled === false) { console.log("Voice disabled in config (voice.enabled=false) — skipping."); process.exit(0); }
if (!key && !mock) { console.log(yellow("ℹ No ELEVENLABS_API_KEY — no voiceover; the reel renders with captions only.")); process.exit(0); }

const CLI = path.join(ROOT, "node_modules/@remotion/cli/remotion-cli.js");
const probe = (f) => Number(execFileSync(process.execPath, [CLI, "ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f], { cwd: ROOT }).toString().trim());

const s = voiceSettings(cfg);
const texts = voiceTexts(cfg);
const dir = voiceDir(slug);
mkdirSync(dir, { recursive: true });
const mf = path.join(dir, "manifest.json");
const old = existsSync(mf) ? JSON.parse(readFileSync(mf, "utf8")) : { clips: [] };
const clips = [];
let chars = 0;

async function tts(text, i) {
  const url = `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(s.voiceId)}?output_format=mp3_44100_128`;
  const body = { text, model_id: s.model, voice_settings: s.settings };
  if (s.model === "eleven_multilingual_v2") { // smoother flow between scenes
    if (texts[i - 1]) body.previous_text = texts[i - 1];
    if (texts[i + 1]) body.next_text = texts[i + 1];
  }
  for (let a = 1; a <= 4; a++) {
    const r = await fetch(url, { method: "POST", headers: { "xi-api-key": key, "Content-Type": "application/json", Accept: "audio/mpeg" }, body: JSON.stringify(body) });
    if (r.ok) return Buffer.from(await r.arrayBuffer());
    const msg = (await r.text()).slice(0, 300);
    if (r.status === 401) throw new Error(`ElevenLabs rejected the API key (401). Check the ELEVENLABS_API_KEY secret. ${msg}`);
    if (r.status === 402 || /quota|credits/i.test(msg)) throw new Error(`ElevenLabs credits/quota finished. ${msg}`);
    if (r.status === 404 || r.status === 400) throw new Error(`ElevenLabs error ${r.status} (check voice ID "${s.voiceId}" / model "${s.model}"). ${msg}`);
    console.log(yellow(`  scene ${i + 1}: HTTP ${r.status}, retry ${a}/3`));
    await new Promise((res) => setTimeout(res, 2000 * a));
  }
  throw new Error("ElevenLabs did not respond after 4 tries.");
}

try {
  for (const [i, text] of texts.entries()) {
    if (!text) { clips.push(null); continue; }
    const hash = clipHash(text, s, mock);
    const prev = old.clips?.[i];
    const name = `${String(i + 1).padStart(2, "0")}-${hash}.${mock ? "wav" : "mp3"}`;
    if (prev?.hash === hash && existsSync(path.join(dir, prev.file))) { clips.push(prev); console.log(`  scene ${i + 1}: cached`); continue; }
    const out = path.join(dir, name);
    if (mock) {
      const sec = (text.split(" ").length * 0.38 + 0.3).toFixed(2);
      execFileSync(process.execPath, [CLI, "ffmpeg", "-hide_banner", "-v", "error", "-y", "-f", "lavfi", "-i", `sine=frequency=180:duration=${sec}`, "-af", "volume=0.05", out], { cwd: ROOT });
    } else {
      writeFileSync(out, await tts(text, i));
      chars += text.length;
    }
    const seconds = Math.round(probe(out) * 100) / 100;
    clips.push({ file: name, hash, seconds, text });
    console.log(`  scene ${i + 1}: ${seconds}s  "${text.slice(0, 60)}"`);
  }
} catch (e) {
  console.error(red(`✖ Voice failed: ${e.message}\n  The reel will render without voice.`));
  process.exit(2);
}
writeFileSync(mf, JSON.stringify({ slug, voiceId: s.voiceId, model: s.model, mock, clips }, null, 2));
console.log(green(`✔ Voiceover ready (${clips.filter(Boolean).length} clips${mock ? ", MOCK" : `, ${chars} new characters used`}) → public/voice/${slug}/`));

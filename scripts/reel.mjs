#!/usr/bin/env node
// Reel Studio CLI — one command per step. Usage:
//   node scripts/reel.mjs <validate|stills|preview|hd|4k|list> [slug|path] [--seconds=N]
// slug defaults to the newest file in videos/.  slug "christmas" = the original Christmas offer reel.
import { readdirSync, statSync, existsSync, mkdirSync, writeFileSync, rmSync, mkdtempSync } from "node:fs";
import { execFileSync, spawn } from "node:child_process";
import os from "node:os";
import path from "node:path";
import { validateFile, ROOT } from "./lib/validate.mjs";
import { loadClips } from "./lib/voice.mjs";

const [cmd = "help", target, ...flags] = process.argv.slice(2);
const flag = (k) => flags.concat(target?.startsWith("--") ? [target] : []).find((f) => f.startsWith(`--${k}=`))?.split("=")[1];
const VIDEOS = path.join(ROOT, "videos");
const red = (s) => `\x1b[31m${s}\x1b[0m`, green = (s) => `\x1b[32m${s}\x1b[0m`, yellow = (s) => `\x1b[33m${s}\x1b[0m`;

function resolveTarget(t) {
  if (t && !t.startsWith("--")) {
    if (t === "christmas") return { legacy: true, slug: "christmas" };
    const file = existsSync(t) ? path.resolve(t) : path.join(VIDEOS, `${t.replace(/\.json$/, "")}.json`);
    if (!existsSync(file)) die(`Config not found: ${file}\n  → save Claude's JSON as videos/<slug>.json`);
    return { file, slug: path.basename(file, ".json") };
  }
  const files = existsSync(VIDEOS) ? readdirSync(VIDEOS).filter((f) => f.endsWith(".json")) : [];
  if (!files.length) die("No configs in videos/. Save Claude's JSON as videos/<slug>.json first.");
  const newest = files.map((f) => path.join(VIDEOS, f)).sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs)[0];
  return { file: newest, slug: path.basename(newest, ".json") };
}
function die(msg) { console.error(red(`✖ ${msg}`)); process.exit(1); }

function validate(file, quiet = false) {
  const { cfg, errors, warnings } = validateFile(file);
  warnings.forEach((w) => console.log(yellow(`⚠ ${w}`)));
  if (errors.length) {
    console.error(red(`✖ ${path.relative(ROOT, file)} has ${errors.length} error(s):`));
    errors.forEach((e) => console.error(red(`   - ${e}`)));
    console.error("  → Fix the fields above (or paste these errors back to Claude) and run again.");
    process.exit(1);
  }
  if (!quiet) console.log(green(`✔ ${path.relative(ROOT, file)} is valid — ${cfg.scenes.length} scenes, theme: ${cfg.theme ?? "auto"}`));
  return cfg;
}

// keep in sync with src/studio/timing.ts → sceneSeconds()
const MIN = { "hook-slam": 2.4, "problem-callout": 3, "feature-cards": 3, "mockup-showcase": 3.2, "offer-price-reveal": 3.6, "steps-timeline": 3, "cta-outro": 4 };
const secs = (s, vo) => {
  if (vo) return Math.max(s.duration ?? 0, 0.25 + vo + 0.45, s.type === "hook-slam" ? 1.6 : 2.2);
  if (s.duration) return s.duration;
  const speech = (s.say ?? "").trim().split(/\s+/).filter(Boolean).length * 0.34 + 0.7;
  let min = MIN[s.type];
  if (s.type === "feature-cards") min = 1.6 + s.items.length * 0.55;
  if (s.type === "steps-timeline") min = 1.6 + s.steps.length * 0.75;
  return Math.min(8, Math.max(min, speech));
};

const ffmpeg = (args) => execFileSync(process.execPath, [path.join(ROOT, "node_modules/@remotion/cli/remotion-cli.js"), "ffmpeg", "-hide_banner", "-v", "error", "-y", ...args], { stdio: "inherit", cwd: ROOT });

async function render({ legacy, file, slug }, scale, label) {
  const { bundle } = await import("@remotion/bundler");
  const { renderMedia, selectComposition } = await import("@remotion/renderer");
  const { enableTailwind } = await import("@remotion/tailwind");
  const cfg = legacy ? null : withVoice(validate(file), slug);
  const id = legacy ? "AJReel" : "Reel";
  const inputProps = cfg ? { config: cfg } : {};
  const out = path.join(ROOT, "output", legacy ? `christmas-offer-${label}.mp4` : `${slug}-${label}.mp4`);
  mkdirSync(path.dirname(out), { recursive: true });
  console.log(`▶ Bundling…`);
  const serveUrl = await bundle({ entryPoint: path.join(ROOT, "src/index.ts"), webpackOverride: (c) => enableTailwind(c) });
  const comp = await selectComposition({ serveUrl, id, inputProps });
  const maxSec = Number(flag("seconds") || 0);
  const total = maxSec ? Math.min(comp.durationInFrames, Math.round(maxSec * comp.fps)) : comp.durationInFrames;
  const CH = scale > 1 ? 90 : 240; // fresh Chromium per chunk keeps 4K renders stable
  const conc = Math.max(1, Math.min(8, Math.floor(os.cpus().length / (scale > 1 ? 2 : 1))));
  const work = mkdtempSync(path.join(os.tmpdir(), "reel-"));
  const common = { composition: comp, serveUrl, inputProps, scale, concurrency: conc, timeoutInMilliseconds: 120000, chromiumOptions: { enableMultiProcessOnLinux: true }, overwrite: true };
  console.log(`▶ ${id} ${comp.width * scale}x${comp.height * scale} @${comp.fps}fps, ${total} frames (${(total / comp.fps).toFixed(1)}s) → ${path.relative(ROOT, out)}`);
  const files = [];
  const t0 = Date.now();
  for (let s = 0, i = 0; s < total; s += CH, i++) {
    const e = Math.min(total - 1, s + CH - 1);
    const f = path.join(work, `c${String(i).padStart(3, "0")}.mp4`);
    let ok = false;
    for (let a = 1; a <= 4 && !ok; a++) {
      try {
        await renderMedia({ ...common, codec: "h264", pixelFormat: "yuv420p", crf: scale > 1 ? 16 : 18, x264Preset: "medium", frameRange: [s, e], muted: true, outputLocation: f });
        ok = true;
      } catch (err) {
        console.log(yellow(`  chunk ${i} attempt ${a} failed: ${String(err.message).split("\n")[0]}`));
      }
    }
    if (!ok) die("Render failed. Run `npm run check` and try again.");
    files.push(f);
    console.log(`  ${Math.round(((e + 1) / total) * 100)}%  (${Math.round((Date.now() - t0) / 1000)}s)`);
  }
  const list = path.join(work, "list.txt");
  writeFileSync(list, files.map((f) => `file '${f.replace(/\\/g, "/")}'`).join("\n"));
  const dur = (total / comp.fps).toFixed(3);
  let audio = null;
  if (legacy) audio = path.join(ROOT, "public/voiceover.mp3");
  else if (cfg.voiceClips || (cfg.audio && (cfg.audio.bgm || cfg.audio.voiceover || cfg.audio.sfx))) {
    audio = path.join(work, "audio.aac");
    await renderMedia({ ...common, codec: "aac", frameRange: [0, total - 1], outputLocation: audio });
  }
  if (audio) ffmpeg(["-f", "concat", "-safe", "0", "-i", list, "-i", audio, "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-t", dur, "-movflags", "+faststart", out]);
  else ffmpeg(["-f", "concat", "-safe", "0", "-i", list, "-c", "copy", "-movflags", "+faststart", out]);
  rmSync(work, { recursive: true, force: true });
  console.log(green(`✔ Done in ${Math.round((Date.now() - t0) / 1000)}s → ${out}`));
}

/** Attach generated ElevenLabs clips (public/voice/<slug>/) if they match the config. */
function withVoice(cfg, slug) {
  const clips = loadClips(cfg, slug);
  if (clips) console.log(green(`🎙 Using voiceover: ${clips.filter(Boolean).length} clips from public/voice/${slug}/`));
  return clips ? { ...cfg, voiceClips: clips } : cfg;
}

async function stills(t) {
  const { bundle } = await import("@remotion/bundler");
  const { renderStill, selectComposition } = await import("@remotion/renderer");
  const { enableTailwind } = await import("@remotion/tailwind");
  const cfg = withVoice(validate(t.file), t.slug);
  const fps = cfg.fps ?? 30;
  const dir = path.join(ROOT, "previews", t.slug);
  mkdirSync(dir, { recursive: true });
  const serveUrl = await bundle({ entryPoint: path.join(ROOT, "src/index.ts"), webpackOverride: (c) => enableTailwind(c) });
  const comp = await selectComposition({ serveUrl, id: "Reel", inputProps: { config: cfg } });
  let start = 0;
  for (const [i, s] of cfg.scenes.entries()) {
    const d = Math.round(secs(s, cfg.voiceClips?.[i]?.seconds) * fps);
    const frame = Math.min(comp.durationInFrames - 1, start + Math.round(d * 0.72));
    const out = path.join(dir, `${i + 1}-${s.type}.png`);
    await renderStill({ composition: comp, serveUrl, inputProps: { config: cfg }, frame, output: out, imageFormat: "png" });
    console.log(`  ${path.relative(ROOT, out)}`);
    start += d;
  }
  console.log(green(`✔ Stills in ${path.relative(ROOT, dir)}/`));
}

const HELP = `Reel Studio
  npm run validate -- <slug>   check videos/<slug>.json
  npm run stills   -- <slug>   1 PNG per scene into previews/<slug>/
  npm run preview  -- <slug>   open Remotion Studio (live preview)
  npm run render:hd -- <slug>  1080x1920 test render → output/<slug>-hd.mp4
  npm run render:4k -- <slug>  2160x3840 final render → output/<slug>-4k.mp4
  (slug optional = newest file in videos/;  slug "christmas" = original Christmas reel)`;

switch (cmd) {
  case "validate": {
    const t = target && !target.startsWith("--") ? [resolveTarget(target)] : readdirSync(VIDEOS).filter((f) => f.endsWith(".json")).map((f) => ({ file: path.join(VIDEOS, f) }));
    t.forEach((x) => x.file && validate(x.file));
    break;
  }
  case "list":
    readdirSync(VIDEOS).filter((f) => f.endsWith(".json")).forEach((f) => console.log(" ", f.replace(".json", "")));
    break;
  case "stills": await stills(resolveTarget(target)); break;
  case "preview": {
    const t = resolveTarget(target);
    let props = [];
    if (!t.legacy) {
      const p = path.join(os.tmpdir(), `reel-props-${t.slug}.json`);
      writeFileSync(p, JSON.stringify({ config: withVoice(validate(t.file), t.slug) }));
      props = [`--props=${p}`];
    }
    const args = [path.join(ROOT, "node_modules/@remotion/cli/remotion-cli.js"), "studio", "src/index.ts", ...props];
    console.log(t.legacy ? "Opening Studio → pick AJReel" : "Opening Studio → pick the \"Reel\" composition");
    spawn(process.execPath, args, { stdio: "inherit", cwd: ROOT });
    break;
  }
  case "hd": await render(resolveTarget(target), 1, "hd"); break;
  case "4k": await render(resolveTarget(target), 2, "4k"); break;
  default: console.log(HELP);
}

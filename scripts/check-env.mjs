#!/usr/bin/env node
// Verifies everything the reel studio needs, with a 1-line fix for anything missing.
import { existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
let bad = 0;
const ok = (m) => console.log(`\x1b[32m✔\x1b[0m ${m}`);
const no = (m, fix) => { bad++; console.log(`\x1b[31m✖\x1b[0m ${m}\n   → ${fix}`); };

const major = Number(process.versions.node.split(".")[0]);
major >= 18 ? ok(`Node ${process.versions.node}`) : no(`Node ${process.versions.node} is too old`, "Install Node 20 or 22 LTS from https://nodejs.org");

const mods = path.join(ROOT, "node_modules");
if (!existsSync(path.join(mods, "remotion")) || !existsSync(path.join(mods, "@remotion/renderer"))) {
  no("npm packages not installed", "Run: npm run setup");
} else {
  ok("npm packages installed");
  try {
    const cli = path.join(mods, "@remotion/cli/remotion-cli.js");
    execFileSync(process.execPath, [cli, "ffmpeg", "-version"], { stdio: "ignore" });
    ok("FFmpeg (bundled with Remotion)");
  } catch {
    no("Remotion's bundled FFmpeg failed to start", "Run: npm run setup   (re-installs the compositor for your OS)");
  }
  const shell = path.join(mods, ".remotion/chrome-headless-shell");
  existsSync(shell) ? ok("Headless Chromium") : no("Headless Chromium not downloaded", "Run: npx remotion browser ensure");
}
existsSync(path.join(ROOT, "public/fonts")) ? ok("Bundled fonts") : no("public/fonts missing", "Re-download the repo (fonts are committed)");
existsSync(path.join(ROOT, "videos")) ? ok("videos/ folder") : no("videos/ folder missing", "Create a folder named videos and save configs there");

console.log(bad ? `\n${bad} problem(s) found.` : "\nAll good. Next: npm run render:hd -- <slug>");
process.exit(bad ? 1 : 0);

#!/usr/bin/env node
// Builds web/reel-studio.html: one self-contained page (phone Reel Studio).
// Inlines the icon paths (from lucide-react) and the MP4 muxer (mp4-muxer, MIT). Run: node web/build.mjs
import { readFileSync, writeFileSync, existsSync, mkdtempSync } from "node:fs";
import { execSync } from "node:child_process";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(DIR, "..");
const MAP = { sparkles: "sparkles", zap: "zap", rocket: "rocket", star: "star", heart: "heart", shield: "shield-check", clock: "clock", gift: "gift", tag: "tag", percent: "percent", check: "check", x: "x", "trending-up": "trending-up", users: "users", phone: "phone", globe: "globe", smartphone: "smartphone", laptop: "laptop", coffee: "coffee", "shopping-bag": "shopping-bag", truck: "truck", wallet: "wallet", chart: "chart-column", message: "message-circle", camera: "camera", "map-pin": "map-pin", calendar: "calendar", "graduation-cap": "graduation-cap", dumbbell: "dumbbell", home: "house", car: "car", utensils: "utensils", scissors: "scissors", stethoscope: "stethoscope", code: "code", bot: "bot", flame: "flame", crown: "crown", lock: "lock", bell: "bell", target: "target", lightbulb: "lightbulb", award: "award", music: "music" };

// lucide node → one SVG path string on a 24 grid (Path2D can draw it)
const toPath = (tag, a) => {
  const n = (k) => Number(a[k] ?? 0);
  if (tag === "path") return a.d;
  if (tag === "circle") { const [cx, cy, r] = [n("cx"), n("cy"), n("r")]; return `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`; }
  if (tag === "ellipse") { const [cx, cy, rx, ry] = [n("cx"), n("cy"), n("rx"), n("ry")]; return `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0`; }
  if (tag === "line") return `M${n("x1")} ${n("y1")}L${n("x2")} ${n("y2")}`;
  if (tag === "polyline" || tag === "polygon") return "M" + a.points.trim().split(/[\s,]+/).reduce((s, v, i) => s + (i % 2 ? "," : i ? "L" : "") + v, "") + (tag === "polygon" ? "Z" : "");
  if (tag === "rect") { const [x, y, w, h, r] = [n("x"), n("y"), n("width"), n("height"), Number(a.rx ?? a.ry ?? 0)]; return r ? `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${-(w - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${-r}v${-(h - 2 * r)}a${r} ${r} 0 0 1 ${r} ${-r}z` : `M${x} ${y}h${w}v${h}h${-w}z`; }
  throw new Error("icon tag " + tag);
};
const icons = {};
for (const [k, f] of Object.entries(MAP)) {
  const dir = path.join(ROOT, "node_modules/lucide-react/dist/esm/icons");
  let src = readFileSync(path.join(dir, `${f}.mjs`), "utf8");
  const alias = src.match(/export \{ default \} from '\.\/([\w-]+)\.mjs'/);
  if (alias) src = readFileSync(path.join(dir, `${alias[1]}.mjs`), "utf8");
  const obj = src.match(/const __iconData = (\{[\s\S]*?\n\});/);
  if (!obj) throw new Error(`icon ${f}: unknown lucide file format`);
  icons[k] = Function(`return ${obj[1]}`)().node.map(([t, a]) => toPath(t, a));
}

let muxer = path.join(ROOT, "node_modules/mp4-muxer/build/mp4-muxer.js");
if (!existsSync(muxer)) {
  const tmp = mkdtempSync(path.join(os.tmpdir(), "mux-"));
  execSync("npm pack mp4-muxer@5.1.3 --silent", { cwd: tmp });
  execSync("tar xzf mp4-muxer-5.1.3.tgz", { cwd: tmp });
  muxer = path.join(tmp, "package/build/mp4-muxer.js");
}

let html = readFileSync(path.join(DIR, "src/studio.html"), "utf8");
const js = readFileSync(path.join(DIR, "src/studio.js"), "utf8");
html = html
  .replace("/*@MUXER@*/", () => `/* mp4-muxer 5.1.3 (MIT, Vanilagy) */\n${readFileSync(muxer, "utf8")}`)
  .replace("/*@ICONS@*/", () => `const ICON_PATHS=${JSON.stringify(icons)};`)
  .replace("/*@APP@*/", () => js);
writeFileSync(path.join(DIR, "reel-studio.html"), html);
console.log(`✔ web/reel-studio.html (${Math.round(html.length / 1024)} KB)`);

// Zero-dependency validator for videos/<slug>.json against the reel JSON schema.
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
export const SCHEMA_PATH = path.join(ROOT, ".claude/skills/viral-reel-creator/references/schema.json");

const typeOf = (v) => (Array.isArray(v) ? "array" : v === null ? "null" : typeof v);

function check(v, s, p, errs) {
  if (s.oneOf) {
    const disc = s.oneOf.filter((b) => b.properties?.type?.const !== undefined);
    if (disc.length === s.oneOf.length && typeOf(v) === "object") {
      const b = disc.find((x) => x.properties.type.const === v.type);
      if (!b) return errs.push(`${p}.type: "${v.type}" is not one of ${disc.map((x) => x.properties.type.const).join(", ")}`);
      return check(v, b, p, errs);
    }
    const ok = s.oneOf.some((b) => { const e = []; check(v, b, p, e); return !e.length; });
    if (!ok) errs.push(`${p}: does not match any allowed form`);
    return;
  }
  if ("const" in s && v !== s.const) return errs.push(`${p}: must be ${JSON.stringify(s.const)}`);
  if (s.enum && !s.enum.includes(v)) return errs.push(`${p}: "${v}" must be one of: ${s.enum.join(", ")}`);
  if (s.type) {
    const t = typeOf(v);
    const want = s.type === "integer" ? "number" : s.type;
    if (t !== want) return errs.push(`${p}: expected ${s.type}, got ${t}`);
  }
  if (typeof v === "string") {
    if (s.minLength && v.length < s.minLength) errs.push(`${p}: too short`);
    if (s.maxLength && v.replace(/\*/g, "").length > s.maxLength) errs.push(`${p}: too long (${v.length}/${s.maxLength} chars) → shorten it`);
    if (s.pattern && !new RegExp(s.pattern).test(v)) errs.push(`${p}: must match ${s.pattern}`);
  }
  if (typeof v === "number") {
    if (s.minimum !== undefined && v < s.minimum) errs.push(`${p}: must be ≥ ${s.minimum}`);
    if (s.maximum !== undefined && v > s.maximum) errs.push(`${p}: must be ≤ ${s.maximum}`);
  }
  if (Array.isArray(v)) {
    if (s.minItems && v.length < s.minItems) errs.push(`${p}: needs at least ${s.minItems} items`);
    if (s.maxItems && v.length > s.maxItems) errs.push(`${p}: at most ${s.maxItems} items`);
    if (s.items) v.forEach((x, i) => check(x, s.items, `${p}[${i}]`, errs));
  }
  if (typeOf(v) === "object" && (s.properties || s.required)) {
    for (const r of s.required ?? []) if (!(r in v)) errs.push(`${p}.${r}: required`);
    for (const [k, x] of Object.entries(v)) {
      if (s.properties?.[k]) check(x, s.properties[k], `${p}.${k}`, errs);
      else if (s.additionalProperties === false) errs.push(`${p}.${k}: unknown field (typo?)`);
    }
  }
}

/** Returns { cfg, errors[], warnings[] } */
export function validateFile(file) {
  const errors = [], warnings = [];
  let cfg;
  try {
    cfg = JSON.parse(readFileSync(file, "utf8"));
  } catch (e) {
    return { cfg: null, errors: [`Invalid JSON: ${e.message}`], warnings };
  }
  const schema = JSON.parse(readFileSync(SCHEMA_PATH, "utf8"));
  check(cfg, schema, "config", errors);
  if (errors.length) return { cfg, errors, warnings };
  const slug = path.basename(file).replace(/\.json$/, "");
  if (cfg.slug !== slug) errors.push(`config.slug "${cfg.slug}" must equal the file name "${slug}"`);
  const pub = (rel, where) => { if (rel && !existsSync(path.join(ROOT, "public", rel))) errors.push(`${where}: file public/${rel} not found (put it in public/ or remove the field)`); };
  pub(cfg.brand?.logo, "config.brand.logo");
  pub(cfg.audio?.bgm, "config.audio.bgm"); pub(cfg.audio?.voiceover, "config.audio.voiceover"); pub(cfg.audio?.sfx, "config.audio.sfx");
  cfg.scenes.forEach((s, i) => s.type === "mockup-showcase" && pub(s.image, `config.scenes[${i}].image`));
  if (cfg.scenes[0].type !== "hook-slam") warnings.push("first scene should be hook-slam (0–2.5s scroll stopper)");
  if (cfg.scenes.at(-1).type !== "cta-outro") warnings.push("last scene should be cta-outro");
  return { cfg, errors, warnings };
}

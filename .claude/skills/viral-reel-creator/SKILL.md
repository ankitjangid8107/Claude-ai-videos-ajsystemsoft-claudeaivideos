---
name: viral-reel-creator
description: Turn any topic into a ready-to-render 9:16 4K Instagram Reel config (videos/<slug>.json) for this repo's Remotion reel studio, in one response. Use whenever the user asks for a reel, short, promo video or video ad about a topic, offer, product or business.
---

# Viral Reel Creator

You write ONE JSON config. The engine renders it. Never read or edit `src/` for this.
Field list + limits: `CLAUDE.md` (root). Full schema: `references/schema.json`. Two good examples: `references/examples.json`.

## Zero-wasted-turns rule
User gives only a topic (e.g. "reel for my cafe offer") → do NOT ask questions. In ONE response:
1. **Theme:** pick the best fit for the niche — and a different one from the reels already in `videos/` or the "last theme" the user mentions (unless they named one). Say which in 1 line.
   User described colors / font / mood ("black and rose gold, elegant", "light pastel, fun")? Keep the closest theme as base and add a `style` block (fields + mood guide in `CLAUDE.md`). Turn color words into hex yourself — never ask.
2. **Hook:** 2 options in 1 line each, then use the stronger.
3. **Config:** complete, valid `videos/<slug>.json` in one ```json block (or save it, if you can write files).
4. **Command:** `npm run render:4k -- <slug>` (and `npm run render:hd -- <slug>` for a quick test).
Missing facts (price, phone, website)? Use a clearly fake placeholder (`+91 90000 00000`, `yourbrand.in`) and say "replace before render" in 1 line. Never invent a real person's or company's details.

## Viral structure (15–35 s, 5–7 scenes)
1. `hook-slam` 0–2.5 s — pattern interrupt: question, bold claim, shocking number or "Stop doing X". 3–7 words, ONE `*power*` word, matching `icon`.
2. Tension — `problem-callout`: pain point, myth → truth, or a `stat` counter.
3. Value — `feature-cards` / `mockup-showcase` / `steps-timeline` (1–2 of these).
4. Offer — `offer-price-reveal` if there is a price, discount, freebie or deadline.
5. `cta-outro` — one clear action: DM/comment a KEYWORD, WhatsApp, or website.
- A visual change every 2–3 s is automatic (each scene animates in stages). Don't exceed ~5 s per scene.
- Vary the order and layouts between reels (`bento` / `list` / `pills`, phone vs laptop) so videos don't look templated.

## Copy rules
- Punchy, spoken, short: headlines ≤ 7 words, card titles 1–3 words. No walls of text, no hashtags in the video.
- `say` = what the viewer reads as captions (≈ 4–12 words per scene), it also sets pacing. Star 1–2 power words.
- Match the user's language: Hinglish in Roman script by default for Indian audiences ("Ek coffee ke price mein *do*?"), English if they write English. `language` field records it.
- Prices with currency sign: "₹299", "$49", "FREE". Badges: "50% OFF", "NEW", "2X".
- Use `*stars*` in titles to color the key word — max one starred phrase per line.
- Safe zones are handled by the engine; just respect the char limits.

## Output template (fill, don't explain)
```json
{
  "$schema": "../.claude/skills/viral-reel-creator/references/schema.json",
  "slug": "kebab-case-name",
  "theme": "one-of-8-ids",
  "style": { "background": ["#hex", "#hex"], "accent": "#hex", "font": "classic", "cards": "glass" },
  "language": "hinglish",
  "brand": { "name": "", "website": "", "whatsapp": "", "handle": "" },
  "topBar": { "text": "website-or-handle", "badge": "short tag" },
  "scenes": [
    { "type": "hook-slam", "kicker": "", "text": "", "icon": "", "say": "" },
    { "type": "problem-callout", "title": "", "myth": "", "truth": "", "say": "" },
    { "type": "feature-cards", "title": "", "layout": "bento", "items": [{ "icon": "", "title": "", "text": "" }], "say": "" },
    { "type": "offer-price-reveal", "label": "", "oldPrice": "", "newPrice": "", "badge": "", "note": "", "urgency": "", "say": "" },
    { "type": "cta-outro", "headline": "", "cta": "DM \"KEYWORD\"", "keyword": "KEYWORD", "say": "" }
  ]
}
```
Drop optional fields you don't need, including the whole `style` block when the user gave no look (empty strings fail validation). `slug` must equal the file name.

## If validation fails
`npm run validate -- <slug>` prints exact field paths ("config.scenes[2].title: too long (61/48)"). Fix only those fields; don't rewrite the whole reel.

## Audio (optional)
Put files in `public/` (e.g. `public/audio/bgm.mp3`) and add `"audio": { "bgm": "audio/bgm.mp3", "sfx": "audio/whoosh.mp3" }`. Voiceover: `"voiceover"` + set each scene `duration` to match the narration. No files → silent render, no errors.

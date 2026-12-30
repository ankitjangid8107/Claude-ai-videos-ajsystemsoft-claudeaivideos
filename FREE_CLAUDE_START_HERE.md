# Free Claude account? Start here (3 steps, ~2 messages)

**No PC? Use `PHONE_START_HERE.md` instead** (everything runs in the phone's browser).

You don't need a paid plan. Claude only writes a small JSON file; your computer renders the 4K video.

## Step 0 — one-time setup on your computer
Install **Node.js 20 or 22 LTS** (https://nodejs.org). Then:
- **Windows:** double-click `render-windows.bat` (first run installs everything).
- **Mac:** open Terminal in this folder → `bash render-mac.sh`
- or run `npm run setup` yourself.

## Step 1 — give Claude the brain (3 small files)
In a new claude.ai chat, upload ONLY these (or connect this repo in a Project):
1. `CLAUDE.md`
2. `.claude/skills/viral-reel-creator/SKILL.md`
3. `.claude/skills/viral-reel-creator/references/schema.json` *(optional, helps avoid errors)*

Don't upload `src/` or anything else — it wastes your free messages.

## Step 2 — paste this prompt (change the 3 lines in < >)
```
Follow CLAUDE.md + SKILL.md exactly. Zero questions, one response.
Topic: <your topic, e.g. "Diwali 30% off offer for my saree shop in Jaipur, WhatsApp +91 9xxxx xxxxx">
Style: <your look in plain words, e.g. "black + rose gold, elegant serif, glowing glass cards" — or "you choose">
Last theme I used: <theme name, or none>
Give me the theme, hook and the full videos/<slug>.json in one code block.
```
Your style words become a `style` block (your own colors, font feel, cards, glow) on top of the closest theme.
Next video? Same chat, just send a new Topic + Style line — no need to upload again.

## Step 3 — save and render
1. Copy Claude's JSON into a new file `videos/<slug>.json` (the `slug` inside must match the file name).
2. Double-click `render-windows.bat` (or `bash render-mac.sh`) → press Enter to pick the newest file → choose **4K**.
3. Your video: `output/<slug>-4k.mp4` (2160×3840, ready for Instagram Reels).

Error while rendering? The tool prints the exact field to fix — paste that line back to Claude.
Want a different look? Tell Claude: "same reel, style: white + green, techy font" or "same reel, theme viral-dark-neon".

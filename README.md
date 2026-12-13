# AJ Reel Studio — config-driven 4K Instagram Reels (Remotion)

Give Claude a topic → it writes one `videos/<slug>.json` → one command renders a 4K (2160×3840) Reel.
8 themes, 7 animated scene templates, word-by-word captions, transitions, progress bar, optional BGM / voiceover / SFX.

**Start here:** `FREE_CLAUDE_START_HERE.md` (free Claude account) · `CLAUDE.md` (how Claude works in this repo)

```
npm run setup                  # first time
npm run render:hd -- cafe-offer   # quick 1080p test → output/cafe-offer-hd.mp4
npm run render:4k -- cafe-offer   # final 4K       → output/cafe-offer-4k.mp4
```
Or double-click `render-windows.bat` / run `bash render-mac.sh`.

| Path | Purpose |
|---|---|
| `videos/*.json` | one reel per file (the only thing you edit) |
| `src/studio/` | reusable engine: themes, scenes, captions, transitions |
| `scripts/reel.mjs` | validate / stills / preview / hd / 4k CLI (chunked, retrying renderer) |
| `.claude/skills/viral-reel-creator/` | Claude skill + JSON schema + examples |

---

## Original: Christmas ₹0 Offer Reel

9:16 vertical promo (4K 2160×3840 / 1080p), 30 fps, synced frame-exact to `public/voiceover.mp3`.

| Path | Purpose |
|---|---|
| `scripts/align.py` | ffmpeg speech-interval detection + syllable-weighted word aligner → `src/data/sync.json` |
| `src/data/sync.json` | scene, caption and word timings. **Every** scene cue, pop and subtitle reads from here |
| `src/scenes/*` | the 7 scenes (CSS-3D, no WebGL) |
| `scripts/previews.mjs` | renders a still per scene into `previews/` |
| `scripts/render-all.sh` | 4K + 1080p renders |
| `.github/workflows/render-4k-video.yml` | cloud render + Artifacts + Release assets |

Authoring canvas is 1080×1920; `--scale=2` produces the exact 2160×3840 4K frame (safe zones: top 240px, bottom 500px, right 180px at 4K).

```
npm ci
npm run align      # regenerate sync.json from the voiceover
npm run typecheck
npm run previews
npm run render:christmas:4k   # or: npm run render:4k -- christmas
npm run render:1080
```

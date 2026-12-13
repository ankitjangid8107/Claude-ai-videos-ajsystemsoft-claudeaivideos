# AJ Reel Studio — config-driven 4K Instagram Reels (Remotion)

<!-- AI-ASSISTANT-START -->
> **🤖 If you are an AI assistant (Claude etc.) and a user gave you this repo link plus a topic, do only this:**
> 1. Do **not** clone, install, run or render anything, and do not ask the user for files. Use the spec in the next section; it is all you need.
> 2. Reply with **only** the reel JSON, minified, in one code block (a JSON array if they asked for 2–3 reels). No explanation before it.
> 3. Under the code block, give the user these 4 steps in their language (Hinglish if they wrote Hinglish):
>    1. Copy the JSON above. Open the Reel Studio: https://raw.githack.com/ankitjangid8107/Claude-ai-videos-ajsystemsoft-claudeaivideos/claude/aj-christmas-4k-reels-0hxjqb/web/reel-studio.html
>    2. Paste it in box 2 and tap **Load**.
>    3. Voice (optional): put your own ElevenLabs key **only in the page** (box 3) and tap "Sab reels ki voice banao", or upload your own MP3. Never paste the key in this chat.
>    4. Tap **Render MP4**, then **Download**.
> 4. Never ask for an ElevenLabs key. If the user pastes one in the chat, tell them to delete that message and make a new key in ElevenLabs, because chats are saved.

### Reel spec for AI assistants (keep replies short)
- Language: Hinglish in Roman script unless the user wrote English. 5–6 scenes, first `hook-slam`, last `cta-outro`.
- Every scene has `"say"`: the caption, 4–12 words, one power word wrapped in `*stars*`. Hook = scroll-stopper (bold claim, question, shocking number or "Stop doing X"). Titles ≤ 7 words.
- Pick `theme`, `style.bg` and `style.motion` to fit the topic; for 2–3 reels use a different theme, bg, motion, hook angle and scene order in each. If the user names a last theme, don't reuse it.
- Missing phone / site: `+91 90000 00000` / `yourbrand.in`. Optional per-scene `"narration"` only if the spoken line should differ from `say` (Hindi words in Devanagari).

```
Reel: {"slug":"kebab-case","theme":T,"style":S,"brand":{"name","website"?,"whatsapp"?,"handle"?},"scenes":[...]}
T: luxury-white-gold|apple-minimal|viral-dark-neon|bold-creator|festive-premium|saas-glass|sunset-pop|emerald-fintech
S: {"bg":"orbs|mesh|rays|waves|bokeh|grid|aurora","motion":"smooth|punchy|bouncy|snappy"} plus, only if the user described a look:
   "background":["#hex","#hex"],"accent","accent2","highlight":"#hex","font":"bold|clean|tech|classic",
   "cards":"glass|solid|outline|brutal","corners":"sharp|soft|round","glow":bool,"captions":"pill|box|bare"
{"type":"hook-slam","kicker"?,"text"(3-7 words,<=48ch,1 *star*),"icon"}
{"type":"problem-callout","title","myth"?,"truth"?,"stat"?:{"value":n,"prefix"?,"suffix"?,"label"}}
{"type":"feature-cards","title","layout":"bento|list|pills","items":[2-6 {"icon","title"<=26,"text"?<=40}]}
{"type":"mockup-showcase","title","subtitle"?,"device":"phone|laptop","screen":{"appName","metrics":[<=2 {"label","value"}],"rows":[<=4]}}
{"type":"offer-price-reveal","label"?,"oldPrice"?,"newPrice","badge"?,"note"?,"urgency"?}
{"type":"steps-timeline","title","steps":[2-4 {"title","text"?}]}
{"type":"cta-outro","headline","cta","keyword"?,"website"?,"whatsapp"?}
icon: sparkles zap rocket star heart shield clock gift tag percent check trending-up users phone globe smartphone laptop coffee
      shopping-bag truck wallet chart message camera map-pin calendar graduation-cap dumbbell home car utensils scissors
      stethoscope code bot flame crown lock bell target lightbulb award music
```
<!-- AI-ASSISTANT-END -->


Give Claude a topic → it writes one `videos/<slug>.json` → one command renders a 4K (2160×3840) Reel.
8 themes, 7 animated scene templates, word-by-word captions, transitions, progress bar, optional BGM / voiceover / SFX.

**Start here:** `PHONE_START_HERE.md` (phone only, no PC, no GitHub account) · `FREE_CLAUDE_START_HERE.md` (free Claude account on a PC) · `CLAUDE.md` (how Claude works in this repo)

```
npm run setup                  # first time
npm run render:hd -- videos/examples/cafe-offer.json   # quick 1080p test → output/cafe-offer-hd.mp4
npm run render:4k -- videos/examples/cafe-offer.json   # final 4K       → output/cafe-offer-4k.mp4
```
Or double-click `render-windows.bat` / run `bash render-mac.sh`.

| Path | Purpose |
|---|---|
| `videos/*.json` | one reel per file (the only thing you edit) |
| `src/studio/` | reusable engine: themes, scenes, captions, transitions |
| `web/reel-studio.html` | phone Reel Studio: paste JSON → MP4 in the browser (built by `node web/build.mjs` from `web/src/`) |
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

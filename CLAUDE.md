# AJ Reel Studio — Claude instructions (read this first, keep it cheap)

Config-driven 4K Instagram Reel engine (Remotion + React). **One reel = one JSON file in `videos/`.**
The animation code is finished and reusable. Your job is only to write the config.

## Phone users (no PC) — read this first
If the user is on a phone, has no PC, or only gave you the GitHub link + a topic: follow the "If you are an AI assistant" block at the top of README.md. Reply with only the minified reel JSON and the 4 Reel Studio steps. Don't clone, install or render. Never ask for an ElevenLabs key; it goes only into the Reel Studio page. `style.bg` / `style.motion` only change the phone studio's look.

## Low-token workflow (MANDATORY)
1. Do **NOT** open or scan `src/`, `scripts/`, `public/` or `node_modules/`. Never rewrite animation/render code to make a video.
2. Read only: this file + `.claude/skills/viral-reel-creator/SKILL.md`
   (open `references/schema.json` or `references/examples.json` only if a field is unclear).
3. When the user gives a topic, answer in ONE response: theme pick + hook + full script + `videos/<slug>.json` + the render command.
4. If you can write files: save `videos/<slug>.json`, run `npm run validate -- <slug>`, fix any errors, then `npm run render:hd -- <slug>` (or `render:4k`).
   If you can't (claude.ai chat): print the JSON in one code block and tell the user where to save it.
5. Pick a **different theme every time** unless the user names one: check the `theme` of existing files in `videos/` and avoid the most recent ones.

## Themes (`"theme"`)
| id | look | best for |
|---|---|---|
| `luxury-white-gold` | bright white, royal blue + gold (Apple/Stripe) | premium services, agencies, real estate |
| `apple-minimal` | light gray/white, black type, soft shadows | product launches, tech, clean brands |
| `viral-dark-neon` | charcoal, cyan/purple glow, ALL CAPS | AI, tech, gaming, bold launches |
| `bold-creator` | black + yellow, hard shadows | fitness, creators, tips, motivation |
| `festive-premium` | deep red/gold glow | festivals, Diwali/Christmas/sale offers |
| `saas-glass` | frosted glass, indigo/cyan, dot grid | SaaS, apps, dashboards, B2B |
| `sunset-pop` | peach→pink→lilac gradient | cafes, food, fashion, beauty, lifestyle |
| `emerald-fintech` | dark green glow | finance, health, education, trust |
| `auto` | stable pick from the slug | when you truly don't care |

## Custom style (`"style"`) — when the user describes their own look
Pick the closest theme as base, then add `style` to override it. All optional; hex = `#RRGGBB`.
`background` 1 hex (flat) or 2–3 (gradient; dark/light text auto) · `text` · `subtext` · `accent` (buttons/icons/glow) · `accent2` · `highlight` (*power* words) ·
`font` bold|clean|tech|classic(serif, elegant) · `uppercase` · `cards` glass|solid|outline|brutal · `corners` sharp|soft|round · `glow` · `pattern` dots|lines|none · `captions` pill|box|bare · `transition`.
Mood → values: luxury = dark bg + gold/rose accent + classic + glass · playful = light pastel + round + pill · techy = dark + neon + tech + lines · minimal = white + one accent + clean + solid · bold = black/yellow + brutal + uppercase.
Example: `"style": { "background": ["#140B10","#24121C"], "accent": "#E8A598", "font": "classic", "cards": "glass", "glow": true }` (see `videos/examples/salon-bridal-glow.json`).

## Scene types (combine in any order, 4–8 scenes, ~15–35 s total)
| type | required | optional |
|---|---|---|
| `hook-slam` (always first) | `text` ≤48 | `kicker` ≤24, `emphasis`, `icon` |
| `problem-callout` | `title` ≤52 | `myth` ≤48 (gets struck out), `truth` ≤52, `stat {value,prefix,suffix,label}` |
| `feature-cards` | `title`, `items[2–6] {title ≤26, text ≤40, icon}` | `layout`: bento / list / pills |
| `mockup-showcase` | `title` | `subtitle`, `device` phone/laptop, `image` (public/ path) or `screen {appName, metrics[≤2], rows[≤4]}` |
| `offer-price-reveal` | `newPrice` ≤12 | `label`, `oldPrice` (struck), `badge` ≤12, `note`, `urgency` |
| `steps-timeline` | `title`, `steps[2–4] {title ≤28, text ≤40}` | |
| `cta-outro` (always last) | `headline` ≤48 | `cta` ≤26, `keyword`, `website`, `whatsapp`, `handle` |

Every scene also takes: `say` (subtitle line, ≤90 chars, word-by-word captions), `duration` (s, optional — auto-paced), `transition` (`slide-up|slide-left|zoom|blur-fade|wipe|none`).
Wrap power words in `*stars*` in any text or `say` → highlighted color + caption pop.
Icons: sparkles zap rocket star heart shield clock gift tag percent check x trending-up users phone globe smartphone laptop coffee shopping-bag truck wallet chart message camera map-pin calendar graduation-cap dumbbell home car utensils scissors stethoscope code bot flame crown lock bell target lightbulb award music

## Top-level fields
`slug` (= file name, kebab-case) · `theme` · `style` · `fps` 30|60 · `language` · `brand {name, website, whatsapp, handle, logo}` ·
`topBar {text, badge}` or `false` · `captions` · `progressBar` · `transition` · `audio {bgm, voiceover, sfx, *Volume}` (paths inside `public/`; all optional — renders silent without them).

## Commands (`<slug>` optional → newest file in videos/)
```
npm run setup                 # first time only: install + browser + env check
npm run check                 # env check with 1-line fixes
npm run validate -- <slug>    # schema check before render
npm run stills   -- <slug>    # 1 PNG per scene → previews/<slug>/
npm run preview  -- <slug>    # live Remotion Studio
npm run render:hd -- <slug>   # 1080x1920 test → output/<slug>-hd.mp4
npm run render:4k -- <slug>   # 2160x3840 final → output/<slug>-4k.mp4
```
Double-click alternatives: `render-windows.bat` (Windows) / `render-mac.sh` (Mac/Linux).
Original Christmas reel: `npm run render:hd -- christmas` / `npm run render:4k -- christmas` (also `render:christmas:4k`, CI workflow unchanged).

## Only if the user asks to change the engine itself
Engine lives in `src/studio/` (themes.ts, timing.ts, scenes/*). Keep `types.ts` and `references/schema.json` in sync, never touch `src/scenes/` (Christmas reel), run `npm run typecheck`.

#!/usr/bin/env bash
# AJ Reel Studio launcher (Mac/Linux): bash render-mac.sh [slug] [hd|4k|stills]
cd "$(dirname "$0")" || exit 1
command -v node >/dev/null || { echo "✖ Node.js not found → install Node 20/22 LTS from https://nodejs.org"; exit 1; }
if [ ! -d node_modules/remotion ]; then echo "First run: installing packages…"; npm run setup || exit 1; fi
SLUG="$1"; MODE="$2"
if [ -z "$SLUG" ]; then
  echo "Reels in videos/:"; node scripts/reel.mjs list
  read -r -p "Slug to render (Enter = newest file): " SLUG
fi
if [ -z "$MODE" ]; then
  read -r -p "1 = HD test, 2 = 4K final, 3 = stills (Enter = 4K): " Q
  case "$Q" in 1) MODE=hd;; 3) MODE=stills;; *) MODE=4k;; esac
fi
node scripts/reel.mjs "$MODE" $SLUG && { echo "Done → output/"; [ "$(uname)" = "Darwin" ] && open output; }

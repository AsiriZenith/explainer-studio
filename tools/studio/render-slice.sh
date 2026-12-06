#!/usr/bin/env bash
# Render an episode / slice built by `studio build`: stage -> bundle -> video render -> audio-only render -> mux (video copied, audio replaced).
# Why two passes: in the full render (with font delayRender retries) VO can come out late, while the audio-only render is
# frame-exact (verified by cross-correlation, REPORT-004). Optional STEMS=1 also renders vo / bgm / sfx audio separately
# (renders/stems/<name>.<stem>.wav) for the level measurements (tools/studio/measure_audio.py).
# TEMP/TMP stay on the repo's drive (.cache/tmp) and are cleaned afterwards (REPORT-007-feedback; C: is nearly full).
# Usage: bash tools/studio/render-slice.sh <episode id> [composition=Episode] [output name=slice.mp4]   (output -> <episode>/renders/)
#   legacy v2 slice: bash tools/studio/render-slice.sh ep01-load-balancer Ep01Slice ep01-slice-v2.mp4   (sets REMOTION_LEGACY=1)
set -euo pipefail
cd "$(dirname "$0")/../.."
REPO=$(pwd)
export TEMP="$REPO/.cache/tmp" TMP="$REPO/.cache/tmp" TMPDIR="$REPO/.cache/tmp"
mkdir -p "$TEMP"
trap 'rm -rf "$REPO/.cache/tmp"/* 2>/dev/null || true' EXIT
EPISODE=${1:?usage: render-slice.sh <episode id> [composition] [output name]}
COMP=${2:-Episode}
NAME=${3:-slice.mp4}
EP=$(node -e "import('./tools/lib/episodes-dir.mjs').then(m=>console.log(m.episodeDir(process.argv[1])))" "$EPISODE")
[ "$COMP" = "Ep01Slice" ] && export REMOTION_LEGACY=1
node tools/studio/stage.mjs "$EPISODE"
cd packages/studio
export EPISODE
PUB="$EP/build/public"
npx remotion bundle src/index.ts --out-dir="$EP/build/bundle" --public-dir="$PUB"
npx remotion render "$EP/build/bundle" "$COMP" "$EP/build/_video.mp4" --concurrency=4 --timeout=90000
npx remotion render "$EP/build/bundle" "$COMP" "$EP/build/_audio.wav" --codec=wav --timeout=90000
mkdir -p "$EP/renders"
ffmpeg -hide_banner -loglevel error -y -i "$EP/build/_video.mp4" -i "$EP/build/_audio.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest "$EP/renders/$NAME"
rm -f "$EP/build/_video.mp4" "$EP/build/_audio.wav"
if [ "${STEMS:-0}" = "1" ]; then
  mkdir -p "$EP/renders/stems"
  BASE="${NAME%.mp4}"
  for STEM in vo bgm sfx; do
    echo "{\"stem\":\"$STEM\"}" > "$TEMP/stem-$STEM.json"
    npx remotion render "$EP/build/bundle" "$COMP" "$EP/renders/stems/$BASE.$STEM.wav" --codec=wav --props="$TEMP/stem-$STEM.json" --timeout=90000
  done
fi
ffprobe -v error -show_entries stream=codec_name,width,height,nb_frames:format=duration -of compact "$EP/renders/$NAME"

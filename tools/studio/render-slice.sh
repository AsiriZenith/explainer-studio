#!/usr/bin/env bash
# Render an episode's slice: stage -> bundle -> video render -> audio-only render -> mux (video copied, audio replaced).
# Why two passes: in the full render (with font delayRender retries) S08's VO came out 13f late, while the
# audio-only render is frame-exact (verified by cross-correlation against the WAVs). See REPORT-004.
# Usage: bash tools/studio/render-slice.sh <episode id> [composition=Ep01Slice] [output name=slice.mp4]   (output -> <episode>/renders/)
set -euo pipefail
cd "$(dirname "$0")/../.."
EPISODE=${1:?usage: render-slice.sh <episode id> [composition] [output name]}
COMP=${2:-Ep01Slice}
NAME=${3:-slice.mp4}
EP=$(node -e "import('./tools/lib/episodes-dir.mjs').then(m=>console.log(m.episodeDir(process.argv[1])))" "$EPISODE")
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
ffprobe -v error -show_entries stream=codec_name,width,height,nb_frames:format=duration -of compact "$EP/renders/$NAME"

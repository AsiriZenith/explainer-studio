#!/usr/bin/env bash
# Render the TASK-004 slice: bundle → video render → audio-only render → mux (video copied, audio replaced).
# Why two passes: in the full render (with font delayRender retries) S08's VO came out 13f late, while the
# audio-only render is frame-exact (verified by cross-correlation against the WAVs). See REPORT-004.
set -euo pipefail
cd "$(dirname "$0")"
COMP=${1:-Ep01Slice}
OUT=${2:-out/ep01-slice.mp4}
mkdir -p public && rm -rf public/audio && cp -r ../_kit/public/audio public/audio   # kit audio -> this project's public/
npx remotion bundle src/index.ts --out-dir=out/bundle
npx remotion render out/bundle "$COMP" out/_video.mp4 --concurrency=4 --timeout=90000
npx remotion render out/bundle "$COMP" out/_audio.wav --codec=wav --timeout=90000
ffmpeg -hide_banner -loglevel error -y -i out/_video.mp4 -i out/_audio.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest "$OUT"
rm -f out/_video.mp4 out/_audio.wav
ffprobe -v error -show_entries stream=codec_name,width,height,nb_frames:format=duration -of compact "$OUT"

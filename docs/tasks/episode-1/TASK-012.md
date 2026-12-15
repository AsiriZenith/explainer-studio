# TASK-012 — EP01 polish: subtitles, intro noise, BGM level on the final mix, legibility

**Type:** fixes + re-render + export v3. **Prerequisite:** `docs/reports/REPORT-011-feedback.md`. Run in `explainer-studio`.
**Output:** `ep01-load-balancer-v3.mp4` (+ YouTube files in `renders/final/youtube/`), `docs/reports/REPORT-012.md`
**Gate:** stop — the user watches v3 in PotPlayer.

## 0. Commit
Commit the pending TASK-011 work (+ REPORT-011-feedback, TASK-012) as "TASK-011: EP01 complete — kit components,
full cut v2". No push.

## 1. P0 — subtitles (REPORT-011-feedback P0.1)
- `studio export` writes the SRT to `renders/final/youtube/captions-vN.en.srt` (name must not start with the MP4's base name).
  Same for chapters/thumbnails? Keep those where they are; only subtitle files move.
- Move the existing `ep01-load-balancer-v1.srt` and `-v2.srt` into `renders/final/youtube/` with the new naming.
- Verify: no `*.srt`/`*.ass`/`*.vtt` sharing a video's base name anywhere in `renders/final/`.
  Document in HANDOVER.md: "burned-in captions are in the video; the SRT is only for YouTube".

## 2. P0 — audio (REPORT-011-feedback P0.2, P0.3)
- Change the audio QA to measure **on the final mastered mix** (after loudness normalisation), using VO spans from
  `scenes.json`: (a) BGM-only windows ≈ −30 LUFS (±1.5), (b) BGM under VO ≈ −42 LUFS, margin VO−BGM ≥ 28 dB,
  (c) no window without VO louder than −20 LUFS momentary (400 ms), (d) intro section ≥ 8 dB below the episode's VO loudness.
  `render` prints `QA FAIL` if any is violated.
- Tune `BED` levels (rest + duck) so these hold after the master gain; **swell −10 dB** (or a softer riser) — S02 is
  where 0:24–0:26 was too loud. Other SFX unchanged unless (c) fails.
- Report a before/after table (v2 vs v3) for: intro 0:23–0:30 momentary max, BGM-only windows, BGM under VO, VO level.

## 3. Visual polish (accepted suggestions)
- **Phone legibility:** raise minimum sizes ≈ 1.4× for 503 chips, queue readout, `bigger`/`w1` badges, RR pointer list,
  client IPs, cart/✗ chips, health ✓/✗ pips, `heartbeat`/`missed n/2`, `handled n`/`active n` counters. Check every
  scene at 640×360 (contact sheet) — all labels must be readable.
- **S03:** parked graph keeps the clients visible (scale/reposition); no node off-screen.
- **S14:** no empty checkbox rows — each row (box + text) appears when its sentence is spoken.
- **S11:** both trade-off cells reveal on "The trade-off is".
- **S06–S09:** first motion (camera focus or first request) on the first sentence — no static opening > 3 s.
- **Chapter 06 tint:** new hue clearly distinct from 02 (cool/neutral, no coral/red/orange); update the hue strip.
- Think-holds unchanged (3 s).

## 4. Render + export v3
Rebuild, render (cache: only changed scenes + audio), QA (must pass), export **v3 only with BGM A** (`calm-lofi-ambient`;
no B variant this time — saves ~12 min). Independent review only for the changed items (not the whole episode).

## Report sections
`## Subtitles` · `## Audio levels (v2 vs v3, final mix)` · `## Visual fixes` (before/after stills at 640×360) ·
`## For you to verify` (exact timestamps: 0:24–0:30 intro, a BGM-only gap, S03, S14, S11 trade-off, S06–S09 openings) · `## Cleanup`

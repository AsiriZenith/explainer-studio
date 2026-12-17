# LESSONS-EP02 — rules that came out of EP02 (rule — why). Read together with LESSONS-EP01.md

## Visuals
- **Preview a new visual with the voice before judging it** (TASK-021: two variants, both with narration) — a diagram that looks fine silent can be unreadable at speaking pace.
- **Fresh-eyes check:** give a subagent only frames (every 2–5 s) and ask it to explain the topic in 5 sentences. If it cannot, the picture fails, not the viewer. It finds confusion points (unnamed dots, counters caught mid-tick) the author no longer sees.
- **Judge sharpness only on full-size renders.** `--draft` is half size, CRF 30; haze came from key light, grain, vignette, chapter wash and ≈ 0.45-opacity content. `look: crisp` (now the default) fixes it.
- **A miss or a server that only left the pool is not a failure:** neutral grey marker / `LEFT`, coral stays for real failure only.
- A view that shows an exception to a rule (8 points for the weighted server) must tag it on screen ("2× points") and remove derived totals that would contradict the narration.
- Pie/ring scenes: keep labels off hatching; a counter must sit above badges, not under them. Cells that appear before they are spoken are a deliberate trade-off — say so in the report.

- **Captions off (TASK-026B):** EP02 v2 has no burned-in captions; the SRT (same as v1, built from the words) is the only caption source. A v1 made before TASK-029 used the Remotion audio mixer: re-export with `STUDIO_AUDIO_ENGINE=remotion` to keep audio bit-identical (took ≈ 30 min total).

## Voice and time
- **Trimming words does not lower wpm; speed and pauses do.** wpm is a rate. One voice setting for the whole episode.
- Kokoro `sentence_pause` needs `pause_per_sentence: true`. Changing one sentence means re-running `voice`, then `align` + `build`; a changed S13 shifts every later audio offset, so the final audio master re-runs (≈ 7–25 min).
- Empty-stage lint (3–4.5 s) still lists ≈ 25 spots in EP02; they are accepted warnings, not new regressions.

## Process
- Approval first: `storyboard/APPROVED` written by the user; the final build and render only after that.
- Reports end with **For you to verify** (absolute paths) and **Cleanup** (sizes listed before deleting).
- Chapter list in `episode.yaml` creates chapter cards; a recap without a card is added by hand in `upload.md` (≥ 10 s).
- Review frames at 640×360 every 5 s are enough for a final pass; mid-animation frames (chapter title morphing into the header) look like bugs but are not — check at 1080p before fixing.

## Render engine
- **Font-load `delayRender` stalls (28 s) were a stale timer, not a slow load** (TASK-029 follow-up): Remotion drops a module-level handle from its list, so `continueRender` does not clear the timeout. `kit/theme/fonts.ts` clears it by hand (`dropLeftoverTimer`). Any new module-level `delayRender` needs the same care. Remotion reloads a render tab about every 100 frames; a stall shows only in tabs that outlive the timeout.
- The audio master comes from the ffmpeg mixer (`tools/studio/audio-mix.mjs`), 44 s instead of 15 min; `--audio-engine remotion` is the fallback. Draft is full size.

## Companion guide and site
- Guides are written in chat as `companion\<slug>-guide.md` + SVG figures; `studio guide` builds PDF/HTML with embedded fonts only (no system fonts); `studio publish-guide` copies it into the static site `uncodedev-guides` (own git repo, push by the user).
- Site: https://uncodedev-org.github.io/ ; episode page `/epNN/`. Link goes on description line 2, in the pinned comment, and the outro pill ("Free PDF guide ↓", timed `until` option).
- The guide PDF is not byte-stable (creation date): git shows it modified after each publish.
- Thumbnails: text-overlay mode on a user-supplied picture (`background` in `thumbnails.json`); AI-made text is never used. Keep a second variant for Test & Compare.
- Arrows `→` are drawn as SVG in guides; the embedded Latin subsets lack the glyph.

## Project files to re-upload
`LESSONS-EP02.md` (new), `ENGINE-CAPABILITIES.md`, `HANDOVER.md`, `VOICE.md`, `PROJECT-CONTEXT.md` (EP02 status).

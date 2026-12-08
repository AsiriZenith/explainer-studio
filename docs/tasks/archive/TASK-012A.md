# TASK-012A — EP01 outro: replace the "next episode" teaser with a like / share / subscribe CTA

**Type:** content + small kit change + re-render. **Prerequisite:** TASK-012 done; new `audio/S15.mp3` present
(user generates it from the new script). Run in `explainer-studio`.
**Output:** new S15 spec + Outro CTA variant, `ep01-load-balancer-v4.mp4` (or next version), `docs/reports/REPORT-012A.md`
**Gate:** stop — the user watches the last ~30 s.

## Decision (user, 2026-12-08)
The episode must not promise a specific next episode yet. S15 becomes a **call to action**.
- New narration (already in `script/S15-next.md`, 39 words):
  "That's load balancing, from one overloaded server to a setup that survives failures. If this helped, give it a like,
  share it with a friend who's preparing for interviews, and subscribe for more system design. See you next time."
- Old teaser audio moved to `audio/source/S15-teaser*.mp3` — do not use.

## Steps
0. Commit pending TASK-012 work + REPORT-012-feedback + this task as "TASK-012: subtitles, audio on final mix,
   legibility → v3". No push. Apply any music-level note from the user (REPORT-012-feedback Q1) before rendering.
1. If `audio/S15.mp3` is missing, stop and ask the user (they may have saved it as `S15-new.mp3` → copy it to `audio/S15.mp3`).
   `intake` + `align` S15.
2. **Outro CTA variant** in the kit (extend the existing `Outro` / GlowOrbIntro `outro` variant; same look as the intro card):
   series line "System Design · Interview Prep", title **"Thanks for watching"**, three pills that land **on their
   words**: 👍-style thumb icon + "Like" (on "like"), share-arrow icon + "Share" (on "share"), bell icon + "Subscribe"
   (on "subscribe"). Generic line icons drawn in SVG — **no YouTube logo, no YouTube-red subscribe button, no
   platform branding.** Subscribe pill may get one soft emphasis pulse (≤1, not a slam). True still at the end,
   last ~0.5 s fades to black.
3. New S15 spec (word anchors; `title` "Outro"); SFX: the existing swell at the card's entrance **at the reduced
   level from TASK-012**, a soft pop per pill. Captions on. Chapter: none. Remove "Next episode / Consistent Hashing"
   everywhere in S15 (also `chapters.txt` must not name it). Update `storyboard/S15-next.md` + REVIEW.md S15 section;
   `storyboard/APPROVED` stays `all` (the user approved this change).
3b. **Older items** (REPORT-012-feedback Q2): S14 row 1 must not overlap the "RECAP" header; S08 camera push must
   keep the `report` tag inside the frame; S09 "Better: keep sessions in a shared store" note wraps without an orphan
   word; S09 moving `B` tag must not pass over cart `B`; S03 `queue 0/4` readout and `bigger` badge legible at 640×360.
4. Rebuild, render (only S03, S08, S09, S14, S15 + audio should re-render), QA (TASK-012 audio rules must still pass), export the next version.

## Report sections
`## S15` (timeline: words → pill frames) · `## Audio QA` · `## For you to verify` (last 30 s timestamps, mp4 path) · `## Cleanup`

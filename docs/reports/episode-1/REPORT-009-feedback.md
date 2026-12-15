# REPORT-009 — Creative director feedback & decisions
Date: 2026-12-06 · Status: **approved** (BGM choice pending the user's ear)

| # | Question | Decision |
|---|---|---|
| 1 | `storyboard/APPROVED` | **Created** (by Claude in chat, on the user's go-ahead) with `S02`, `S04`, `S08`. |
| 2 | BGM bed | **User likes `calm-lofi-ambient` and the old `g-eazy-nba-type`.** EP01 primary: `calm-lofi-ambient` (fix the quiet-intro dip at every loop seam); TASK-011 exports an **A/B audio variant** with `g-eazy-nba-type` (video chunks cached, only the audio pass differs) so the user picks by ear. |
| 3 | Amend 8a4e411 message | **No** — don't rewrite history; the report already maps it to TASK-008. |
| 4 | Commit TASK-009 | **Yes**, "TASK-009: chunked render + cache, audio master, calm BGM, export" (+ this file, TASK-010/011). No push. |

## EP01 audio arrived (user, 2026-12-06)
- The user generated VO for the remaining 12 scenes; they were saved in `audio/source/`. Claude copied
  `S01, S03, S05–S07, S09–S15 .mp3` into `audio/` (originals kept in `source/`).
- `audio/source/S04.mp3` is a **new S04 take** (30.4 s vs 34.1 s for the slice's `S04.wav`); there is no new S08.
  Which S04 to use is a user decision (see TASK-010 step 1). Voice consistency across all 15 scenes matters.
- Measured (pre-intake): S07 = 28.9 s for 38 words (~79 wpm) — suspiciously slow; check for extra/changed words
  or long pauses in alignment. Others 98–158 wpm. All −18.6…−19.3 LUFS (consistent).
- Proposed for deletion (user OK given): old slice renders `renders\ep01-slice-v1/v2/studio/v3.mp4` and `renders\qa\v*`
  once the first full cut exists (TASK-011).

## S06 / S07 re-takes (user, 2026-12-06)
- The user listened to every scene and found errors in S06 and S07; re-generated them (`source/S06-new.mp3` 22.1 s,
  `source/S07-new.mp3` 14.2 s → ~152 / ~161 wpm, −19.5 / −19.0 LUFS). Claude copied them to `audio/S06.mp3`,
  `audio/S07.mp3`; the rejected takes are kept as `source/S06-rejected.mp3`, `source/S07-rejected.mp3`.
- This resolves the S07 "suspiciously slow" note. Alignment in TASK-010 still checks both.

## User answers (2026-12-06, before TASK-010)
- **S04 take: use the OLD slice take** (`audio/S04.wav`, 34.1 s). The new `audio/source/S04.mp3` stays unused.
- **Voice:** EP01 stays on Higgsfield. For the next episodes the user will switch to another tool with a similar
  voice (unhappy with Higgsfield quality/credit usage). `episode.yaml` voice: `tool: Higgsfield`, voice/settings `TBD`.
  The pipeline (intake/align) is tool-agnostic; a later task may evaluate options (licence must allow YouTube monetisation).

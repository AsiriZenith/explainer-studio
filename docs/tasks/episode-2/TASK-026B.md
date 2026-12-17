# TASK-026B — EP02: remove the burned-in captions → v2 (nothing else changes)

Status: todo — run next · Depends on: REPORT-026, REPORT-027B · Report: `docs/reports/episode-2/REPORT-026B.md`
Numbering: EP02 follow-up, lives in `episode-2/` with a letter (like TASK-027B). TASK-030+ stay with EP03.

Read first: `CLAUDE.md`, `docs/README.md`, `docs/claude-project/LESSONS-EP02.md`, **`docs/reports/episode-1/REPORT-027B.md`**
(the same change on EP01; reuse its method and its findings), every `docs/reports/**/REPORT-*-feedback.md` (newest wins).

## Goal

The user decided (2026-12-17) that EP02 also has **no** captions burned into the picture, same as EP01 v10. Viewers get captions only
from the YouTube CC track. Produce **v2** = v1 with the on-screen sentence captions removed. EP02 goes live **Wed 23 Dec 2026**.

**Change nothing else.** Same script, voice, timing, visuals (HashZones etc.), pills, sfx, music, audio mix, look, scene lengths,
chapter times. If anything else would have to change, stop and ask in the report.

## Step 1 — captions off

`D:\my-works\video-lab\explainer-episodes\ep02-consistent-hashing\storyboard\`: `captions: on` → `captions: off` in S01, S03–S13
(12 files; S02 has none). Leave `karaoke:` as is. `storyboard/APPROVED` only if the build needs it.

## Step 2 — build, render, export v2

1. `build` (non-draft): all story checks pass; report any check whose result changed.
2. `render --explain-cache --dry-run` first, report MISS list. **Audio must stay identical to v1**: find out which mixer made v1
   (manifest / REPORT-026). If it was the old Remotion mixer, render and export with `STUDIO_AUDIO_ENGINE=remotion`
   (REPORT-027B: `export` runs its own render, so set it there too).
3. Prove: audio stream md5 v1 vs v2 (or decoded diff 0), same duration and frame count, loudness.
4. Still pairs v1 vs v2 at 6 timestamps (one per chapter incl. Recap and outro): only the caption band differs and it is empty.
5. `export` → `renders\final\ep02-consistent-hashing-v2.mp4`, `youtube\captions-v2.en.srt`, `chapters.txt`, thumbnails, manifest.
   SRT must be identical to `captions-v1.en.srt`; `chapters.txt` identical to v1.

## Step 3 — upload package (`renders\final\youtube\upload.md`)

- File names → v2. Remove "the video already has burned-in captions".
- Schedule: **Wednesday 23 Dec 2026, 10:00 AM ET = 8:30 PM Sri Lanka** (series is now Wednesday + Sunday, user 2026-12-16).
  Fix the "Sunday" wording and the "Upload by Saturday" line.
- Credits: same as EP01 v10 upload.md — one line in the description
  (`Narration: Kokoro TTS · Music & sound effects: CC0 from Freesound`), full list in "Credits archive (not in description)".
- Playlist: `System Design Explained`. AI use: No (same reasoning as EP01).
- End screen: video element "Best for viewer" (EP01 exists now) upper right + Subscribe below it, last 20 s, right side only —
  check against the v2 outro that nothing covers the pills/name.
- Thumbnail stays `thumbnail-1.png` (the user may replace it with a ChatGPT image later, like EP01).

## Step 4 — docs, commit, cleanup

`docs/README.md` row for TASK-026B; LESSONS-EP02 note. Commit `TASK-026B: ...`, do not push.
Do **not** delete v1 (list sizes only); leave unrelated uncommitted files out of the commit.

## REPORT-026B must include

1. Files changed, one storyboard diff. 2. Build/cache result, which mixer was used and why.
3. Audio-identical proof, duration/frames, SRT diff, chapters diff.
4. **For you to verify** (absolute Windows paths): v2 mp4, still pairs, `upload.md`. 5. Cleanup (sizes). 6. Questions.

Gate: stop. The user watches a few spots of v2, then uploads EP02 on YouTube (scheduled Wed 23 Dec, 8:30 PM SL).

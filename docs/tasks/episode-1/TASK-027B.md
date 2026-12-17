# TASK-027B — EP01: remove the burned-in captions → v10 (nothing else changes)

Status: todo — run next · Depends on: REPORT-027 · Report: `docs/reports/episode-1/REPORT-027B.md`
Numbering: EP01 follow-up to TASK-027, so it lives in `episode-1/` with a letter (like TASK-002A/004B). TASK-030+ stay with EP03.

Read first: `CLAUDE.md`, `docs/README.md`, `docs/claude-project/LESSONS-EP01.md`, `docs/reports/episode-1/REPORT-027.md`,
every `docs/reports/**/REPORT-*-feedback.md` (newest wins).

## Goal

The user decided (2026-12-17) that EP01 should **not** have captions burned into the picture. Viewers get captions only from the
YouTube CC track (`captions-*.en.srt`, uploaded separately). Produce **v10** = v9 with the on-screen sentence captions removed.

**Change nothing else.** Same script, voice, timing, visuals, pills, sfx, music, audio mix, look (`classic`), scene lengths and chapter
times. If removing captions would force any other change (a lint, an empty-stage check, layout), stop and ask in the report instead
of changing it.

## Step 1 — turn captions off

1. Every EP01 scene spec in
   `D:\my-works\video-lab\explainer-episodes\ep01-load-balancer\storyboard\S*.md`: `captions: on` → `captions: off`
   (list each file you changed). Leave `karaoke:` lists as they are (they only style captions), unless the build rejects them with
   captions off; then report it.
2. Check there is no other place that draws the narration text on screen (episode-level default, `SceneRenderer`, `HoldAwareCaptions`).
   Other on-screen text (titles, labels, pills, "Pause & think" cue, question cards, outro card) **stays**.
3. Do not change the kit default (`captions: OnOff.default('on')`) — other episodes keep their own setting.
4. Update `storyboard/APPROVED` only if the build requires it (keep `all`) and say so in the report.

## Step 2 — build, render, export v10

1. `build` (non-draft): all story checks pass. Report any check that changed result because captions are gone.
2. `render --explain-cache --dry-run` first, report which scenes MISS (expected: all scenes with captions; audio should HIT).
   Then render.
3. Confirm the **audio is unchanged**: compare v9 vs v10 audio (loudness / duration; ideally identical hash of the audio stream or
   mixed master). Video duration must equal v9 (6:19 / same frame count).
4. Compare stills v9 vs v10 at the same timestamps (S03, S06, S09, S12, S14, S15 outro at ≈ 6:11): only the caption band
   (y 880–1040) differs, and it is now empty.
5. `export` → `renders\final\ep01-load-balancer-v10.mp4`, `youtube\captions-v10.en.srt`, `chapters.txt`, thumbnails, manifest.
   - The SRT must still be generated (from the words), and its text and timings must be **identical to `captions-v9.en.srt`**
     (diff them; report the result).
   - `chapters.txt` must be identical to v9.

## Step 3 — upload package (`renders\final\youtube\upload.md`)

- File names → v10 (video + `captions-v10.en.srt`). Remove the sentence "The video already has burned-in captions".
- Thumbnail: the user's chosen thumbnail is `youtube\thumbnail-4-one-server.png` (ChatGPT image, "1 SERVER?"). Make it the
  recommended one in the Thumbnail section; keep the other three listed.
- Credits block in the description: the user removed it on YouTube. Replace it in upload.md with one line:
  `Narration: Kokoro TTS · Music & sound effects: CC0 from Freesound` and keep the full credit list (with links) in a separate
  "Credits archive (not in description)" section of upload.md, for Content ID disputes.
- Playlist: `System Design Explained` (order: Date published, oldest). Add to the Settings section.
- Add a short section **"Re-upload (v9 → v10)"**: the v9 video is already uploaded and scheduled (private) on YouTube; YouTube cannot
  replace a video file, so the user uploads v10 as a new video, copies all settings, uses *End screen → Import from video* from the v9
  video, schedules v10 for Sun 20 Dec 2026 20:30 Sri Lanka time, and only then deletes the v9 video on YouTube.

## Step 4 — docs, commit, cleanup

1. `docs/README.md`: TASK-027B row (episode-1). Add to `LESSONS-EP01.md`: decide burned-in captions vs CC before the first upload.
2. Series default note in `docs/README.md` (or wherever series defaults live): **new episodes have burned-in captions off**
   (CC .srt only) — write it as the user's decision 2026-12-17 and flag it as a question for EP02 (EP02 v1 still has burned-in
   captions; do NOT re-render EP02 in this task).
3. Commit `TASK-027B: ...`. Do not push.
4. Cleanup: **do not delete v8 or v9** in this task (the user deletes them after the YouTube re-upload). List sizes only.

## REPORT-027B must include

1. Files changed (list) and the exact diff of one storyboard file.
2. Build/lint results; cache result (which scenes re-rendered).
3. Audio unchanged proof, duration/frame count v9 vs v10, SRT diff v9 vs v10, chapters diff.
4. **For you to verify** (absolute Windows paths): v10 mp4, the v9/v10 still pairs, `upload.md`.
5. Cleanup list (sizes only). 6. Questions.

Gate: stop. The user watches a few spots of v10 (start, S09, outro) and then re-uploads on YouTube.

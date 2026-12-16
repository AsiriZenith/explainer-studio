# TASK-026 — EP02 final: build, full render, export, upload package

Status: todo — run after the user writes `storyboard/APPROVED` · Depends on: REPORT-025
Report: `docs/reports/episode-2/REPORT-026.md`

Read first: `CLAUDE.md`, `docs/README.md`, `docs/reports/episode-2/REPORT-025.md`, every `docs/reports/**/REPORT-*-feedback.md` (newest wins).

## Decisions (user, on REPORT-025)

Fill in before running (Claude chat defaults in brackets):
- Scenes approved: `storyboard/APPROVED` = `all` [required; the user writes it].
- Guides site URL: **https://uncodedev-org.github.io/** (live, confirmed 2026-12-16); EP02 link **https://uncodedev-org.github.io/ep02/**.
- S13 pill on "Want to go deeper": [keep].
- Thumbnail: [`thumbnail-1.png` "CONSISTENT HASHING" as the main one; `thumbnail-2.png` kept for a later A/B test with YouTube's Test & Compare].
- Title: [1. "Consistent Hashing Explained Simply | System Design Interview"].

## Step 1 — final build + render

1. Check `storyboard/APPROVED` exists; stop and report if not.
2. `build` (no `--draft`): all story checks pass; lints listed.
3. `render` (full size, cache; reuse the TASK-025 chunks). Audio QA on the final mix as EP01 (−14 LUFS, true peak, BGM margins, VO offsets).
4. Independent review of the **changed parts only** (S03, S09, S10, S11, S13) + one full pass at 640×360 for anything broken. Fix only clear bugs.

## Step 2 — export

`export` → `renders\final\ep02-consistent-hashing-v1.mp4`, `chapters.txt` (≥ 3, each ≥ 10 s), `youtube\captions-v1.en.srt`
(not next to the mp4 with its base name), thumbnails, manifest.

## Step 3 — upload package

Update `renders\final\youtube\upload.md`: real chapter times, file names, the confirmed guide link on line 2 of the description and in the
pinned comment, the chosen title (others kept as alternatives), thumbnail choice. Run `python tools/studio.py publish-guide ep02-consistent-hashing`
so the site folder has the final PDF (commit in `uncodedev-guides`, no push).

## Step 4 — docs, commit, cleanup

1. `docs/README.md`: TASK-026 row; EP02 status = ready to upload; next episode starts at TASK-027 in `episode-3/`.
2. `docs/claude-project/`: add `LESSONS-EP02.md` (short, rule + reason, distilled from REPORT-019 … 026 and their feedback: e.g. preview with
   voice before judging a visual, fresh-eyes check, full-size for sharpness, trimming does not lower wpm, crisp look, neutral miss marker,
   companion guide workflow). List the Project files to re-upload.
3. Commit `TASK-026: ...`. Do not push.
4. Cleanup: `renders\review-task025\` clips, `renders\qa-look\`, `renders\dev\small-640-s10.png`, `ep02-consistent-hashing-draft-v2.mp4`
   after v1 exists (list with sizes first). Keep `renders\scenes\` until the upload is done.

## REPORT-026 must include

1. Story checks, lints, audio QA numbers, review findings.
2. Export files + chapters.
3. **For you to verify** (absolute Windows paths): final mp4 with timestamps worth a last look, `upload.md`, thumbnails, site folder.
4. **Cleanup** section. 5. Questions (e.g. publish date).

Gate: stop. The user uploads.

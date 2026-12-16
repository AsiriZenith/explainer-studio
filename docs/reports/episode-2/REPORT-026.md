# REPORT-026 — EP02 final: build, full render, export, upload package
Task: docs/tasks/episode-2/TASK-026.md · Date: 2026-12-16 · Status: done (ready to upload; nothing pushed)

## Summary
`storyboard/APPROVED` = `all` (found). Non-draft build passed, full-size render **7:04.5** (12 735 f), exported as `ep02-consistent-hashing-v1.mp4` (98 MB). Upload package and guide site folder updated, docs and lessons written.

## 1. Checks
- **Build:** `tsc` 0 errors, all story checks pass. Lints: 2 S01 label warnings (cart blocking, 0.1 s), 25 empty-stage warnings of 3.0–4.5 s (S01, S03–S07, S08–S11, S13) — same set as REPORT-025, none new.
- **Render:** 13/13 chunks, cached chunks reused where valid; total 457 s.
- **Audio QA:** final −14.1 LUFS / −1.6 dBTP; VO −13.9 LUFS; BGM alone −29.3…−29.6; BGM under VO −42.8 (margins 28.4–30.9 dB); no-VO momentary max −22.5 (at 0:31.6, intro S02 −22.5); VO offsets +0.14…+0.16 f.
- **Review:** fresh subagent, 85 frames at 640×360 (every 5 s). It explained the topic correctly. No overlapping/clipped text in S03, S09, S10, S11, S13 outro. Flagged items, all judged transient or intentional: "INTERVIEW CORNER" clipped at 5:05 (checked at 1080p: the chapter title is complete at 5:08 and morphs into the header ~5:09, the clipped look is mid-animation), dim caption mid-fade (5:25, 2:50), "What went wrong?" over a dimmed diagram (S01, intentional), chapter tint shifts (by design). Nothing fixed.

## 2. Export
`D:\my-works\video-lab\explainer-episodes\ep02-consistent-hashing\renders\final\`: `ep02-consistent-hashing-v1.mp4`, `chapters.txt` (7 chapters, all ≥ 10 s), `manifest.json`, 3 frame thumbnails, `youtube\captions-v1.en.srt` (128 cues, not next to the mp4), `youtube\thumbnail-1.png` / `-2.png`.
Chapters: 0:00 Intro · 0:34 The problem · 1:16 The ring · 2:18 Servers come and go · 3:24 Virtual nodes · 4:25 In the real world · 5:06 Interview corner. `upload.md` adds **6:08 Recap** by hand (the recap has no chapter card in `episode.yaml`).

## 3. Upload package
`upload.md` finalised: real chapter times, v1 file names, link `https://uncodedev-org.github.io/ep02/` on line 2 and in the pinned comment, title 1 chosen (others alternatives), thumbnail-1 chosen (thumbnail-2 for a later A/B). `publish-guide` run: final PDF in `D:\my-works\video-lab\uncodedev-guides\ep02\`, committed there (`3e22841`), not pushed.

## 4. Docs
`docs/README.md` TASK-026 row, EP02 = ready to upload, next = TASK-027 in `episode-3/`. New `docs/claude-project/LESSONS-EP02.md`. Re-upload to the Claude Project: `LESSONS-EP02.md` (new), `ENGINE-CAPABILITIES.md`, `HANDOVER.md`, `VOICE.md`, `PROJECT-CONTEXT.md`.

## For you to verify
1. Final video: `D:\my-works\video-lab\explainer-episodes\ep02-consistent-hashing\renders\final\ep02-consistent-hashing-v1.mp4` — look at 0:25 (S01 "What went wrong?"), 5:06–5:10 (chapter title morph), 6:41–7:04 (outro pill "Free PDF guide ↓" at ≈ 6:45, nothing at x ≥ 1200).
2. `D:\my-works\video-lab\explainer-episodes\ep02-consistent-hashing\renders\final\youtube\upload.md`
3. Thumbnails: `...\renders\final\youtube\thumbnail-1.png`, `thumbnail-2.png`
4. Site folder: `D:\my-works\video-lab\uncodedev-guides\ep02\` (push it so the PDF on the live site is the final one).

## Cleanup
Deleted (sizes listed first): `renders\review-task025\review-S03-S09-S10-S11-S13.mp4` (≈ 54 MB), `renders\qa-look\` 46 MB, `renders\dev\small-640-s10.png` 80 KB, `renders\ep02-consistent-hashing-draft-v2.mp4` 89 MB, my review frames (`review-task026\f`). Kept: `renders\scenes\` until upload is done, `review-task025\site\` screenshots.

## Questions
1. Publish date: the schedule in `upload.md` says Sunday 10:00 AM ET — confirm.
2. Push `uncodedev-guides` now (the live PDF is the older one)? I did not push.
3. Add a "Recap" chapter card to `episode.yaml` in future episodes, or keep adding it by hand?

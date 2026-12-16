# TASK-027 — EP01: "free PDF guide" line + pill in the outro (S15) → v9, upload package link

Status: todo — run next · Depends on: REPORT-026 · Report: `docs/reports/episode-1/REPORT-027.md`
Numbering: this task belongs to EP01 (user decision, 2026-12-16), so it lives in `episode-1/`. EP03 starts at **TASK-028** in `episode-3/`.

Read first: `CLAUDE.md`, `docs/README.md`, `docs/claude-project/LESSONS-EP01.md`, `docs/claude-project/LESSONS-EP02.md`,
`docs/reports/episode-2/REPORT-025.md` (the EP02 S13 outro change this task copies), every `docs/reports/**/REPORT-*-feedback.md` (newest wins).

## Goal

Like EP02, EP01 tells viewers about its free PDF guide before the like/share/subscribe ask. Only the end of the video changes.
EP01 is not uploaded yet (v8 is the upload candidate); this task produces **v9**. The EP01 guide itself is written later in Claude chat
and published to `https://uncodedev-org.github.io/ep01/`; this task does not write or publish the guide.

Decisions (user, 2026-12-16):
- Add the PDF guide mention at the end of EP01, same pattern as EP02 S13.
- This task is the user's approval of the S15 change: after the edit, update `storyboard/APPROVED` only if the build requires it
  (keep `all`), and say so in the report.
- EP01 keeps its own look (`classic`) and voice settings (Kokoro `af_heart`, speed 1.0, `sentence_pause 0.25`, no `pause_per_sentence`).
  Do not switch EP01 to `crisp`.

## Step 1 — script (S15)

`D:\my-works\video-lab\explainer-episodes\ep01-load-balancer\script\S15-next.md` — insert one sentence after the first sentence, so it reads:

> That's load balancing, from one overloaded server to a setup that survives failures. **Want to go deeper? Grab the free PDF guide, linked in the description.** If this helped, give it a like, share it with a friend who's preparing for interviews, and subscribe for more system design. See you next time.

Same wording as EP02 (one series pattern). Regenerate **S15 only** with `voice`, then `intake` + `align` for S15. Fix speech-check issues
with `asr:` / `say:` only if needed. Report wpm.

## Step 2 — storyboard (S15 spec)

In `storyboard\S15-next.md`, add the doc pill exactly like EP02 S13:
`- { icon: doc, label: "Free PDF guide ↓", at: "Want to go deeper", until: "give it a like" }` as the first action.
- Keep the Like · Share · Subscribe pills, sfx and `tail: 180` (outro ≥ 20 s for the end screen). Nothing at x ≥ 1200 (end-screen zone).
- Check the empty-stage lint for S15 (EP02 needed the pill on "Want to go deeper" to stay ≤ 4.5 s).
- Classic look: check the pill reads well on the classic outro (contrast, size ≥ 32 px effective).

## Step 3 — build, render, export v9

1. `build` (non-draft): all story checks pass.
2. `render --explain-cache --dry-run` first and report which scenes MISS. Expected: S15 + audio master; if other EP01 scenes MISS because
   shared kit files changed since v8 (TASK-024/025), say so and render them anyway (full EP01 render), then confirm visually that S01–S14
   look the same as v8 (classic): compare 5 stills v8 vs v9 (S03, S06, S09, S12, S14).
3. Audio QA on the final mix as EP01 (−14 LUFS, true peak, BGM margins, VO offsets).
4. `export` → `renders\final\ep01-load-balancer-v9.mp4`, `youtube\captions-v9.en.srt`, `chapters.txt` (chapter times before S15 must not
   change; check), thumbnails, manifest. Keep v8 until the upload is done; v6 and v7 may be deleted (list sizes first).

## Step 4 — upload package (`renders\final\youtube\upload.md`)

- File names → v9.
- Description line 2: `Free PDF guide: https://uncodedev-org.github.io/ep01/` (same pattern as EP02). Note in the file: **the guide page goes
  live after the EP01 guide is published — do not upload EP01 before that link works.**
- Pinned comment with the PDF link (EP02 pattern).
- Language / captions English (United States); schedule **Sunday 20 Dec 2026, 10:00 AM ET (8:30 PM Sri Lanka)**; EP02 follows a week later.
- Fix the old note from REPORT-018: chapter times in the description must match `chapters.txt`.

## Step 5 — docs, commit, cleanup

1. `docs/README.md`: TASK-027 row (episode-1), next task number TASK-028.
2. Commit `TASK-027: ...`. Do not push.
3. Cleanup: v6 / v7 files in `renders\final\` (+ their manifests, thumbnails, captions) after v9 exists — list sizes first.

## REPORT-027 must include

1. S15 script diff, wpm, alignment result.
2. Cache result (which scenes re-rendered and why) + v8 vs v9 still comparison.
3. Audio QA numbers, chapters check.
4. **For you to verify** (absolute Windows paths): v9 mp4 with the outro timestamp of the pill, the 5 comparison stills, `upload.md`.
5. **Cleanup** section. 6. Questions.

Gate: stop. The user watches the outro of v9. Next (Claude chat): write the EP01 guide, then `publish-guide ep01-load-balancer`.

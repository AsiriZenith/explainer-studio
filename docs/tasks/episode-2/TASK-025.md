# TASK-025 — EP02: last fixes, PDF guide line in the outro, guide build tool, upload package (site moved to a separate chat)

Status: done (REPORT-025) · Depends on: REPORT-024 · Report: `docs/reports/episode-2/REPORT-025.md`

Read first: `CLAUDE.md`, `docs/README.md`, `docs/claude-project/LESSONS-EP01.md`, `docs/reports/episode-2/REPORT-024.md`,
every `docs/reports/**/REPORT-*-feedback.md` (newest wins).

## Decisions (user, 2026-12-16, on REPORT-024)

- Draft v2 approved in look and feel: **`look: crisp` becomes the default for new episodes** (template + `studio new`); EP01 stays `classic`.
- Target audience: **US + Canada**. Keep US spelling; video + caption language "English (United States)".
- **Free PDF guide with every video**, hosted on **GitHub Pages**; the video tells viewers about it before the like/share/subscribe ask.
- REPORT-024 questions, decided by Claude chat as default (user may override in feedback):
  1. `pause_per_sentence` at 0.55: keep (user listens to 2:40 "toy ring" and 5:25 "more weight").
  2. S09: **drop the closing bar set** (26/27/47 after "more even"). Weighted bars appear only on the "twice the points" sentence,
     with a "2× points" label on Server 3's bar; at the end of S09 no totals are shown.
  3. `crisp` = default (above).

## Step 1 — EP02 fixes

1. S09 as decided above (+ `expect: arc_share` for the weighted beat still passes).
2. S13 outro: add one sentence **before** the like/share/subscribe ask, e.g. *"Want to go deeper? Grab the free PDF guide, linked in
   the description."* Show a pill "Free PDF guide ↓" landing on "PDF guide" (same pill style as the CTA pills; keep x ≥ 1200 free for
   the end screen). Regenerate S13 voice (same settings), intake, align.
3. REPORT-024 open items, clear ones only: S03 edge to the server that left fades with the card (no solid edge to a removed server);
   S03 "moved 3 / 4" counter must sit above (not behind) the badge pills; S11 last answer line keeps ≥ 24 px padding to the card
   bottom; S10 "Complexity" cell must not sit blank while the row is in focus. List anything left open.
4. Build (`--draft` is fine), render **only S03, S09, S11, S13 full size** for review → `renders\review-task025\`. Story checks pass.

## Step 2 — guide build tool (reusable)

`python tools/studio.py guide <episode>`: builds `<episode>\<slug>-guide.pdf` from `<episode>\companion\*-guide.md` (+ `companion\images\`).
- Markdown → HTML (pandoc if installed, else a Node markdown library) with a print CSS: **Source Sans 3** body, **JetBrains Mono**
  code (from `@fontsource`, embedded via `@font-face`, never system Inter), A4, brand colours (teal headings rule, violet accents).
- HTML → PDF with the Chrome that Remotion already uses (headless print). Also write the HTML (for the website).
- Reference style: the existing `D:\my-works\video-lab\explainer-episodes\ep02-consistent-hashing\consistent-hashing-guide.pdf`
  (made in Claude chat). Rebuild it with the tool; it must look the same or better (no letter-spacing gaps). Report page count.
- Document in `docs/HANDOVER.md` (companion guide section): the guide is written in Claude chat (beginner level, one everyday
  analogy, tiny hand-checkable numbers); Claude Code only builds and publishes it.

## Step 3 — GitHub Pages guides site: MOVED

The website (`D:\my-works\video-lab\uncodedev-guides\`) is built in a separate Claude chat (user decision, 2026-12-16).
Skip this step and do not create that folder. Keep `studio guide` (Step 2) writing the PDF + HTML into the episode folder only.

## Step 4 — upload package (`renders\final\youtube\upload.md` for EP02, draft until the final export)

- Title options (3), each ≤ 70 characters, search words first, honest (channel tone: no hype). Example direction:
  "Consistent Hashing Explained Simply | System Design Interview".
- Description: line 1–2 = one-sentence hook + **"Free PDF guide: <site>/ep02/"** (placeholder until the user confirms the URL),
  then summary, chapters (from `chapters.txt`), interview questions teaser, music credits (CC0 bed as EP01), channel links.
- Pinned comment text (PDF link + one question to viewers).
- Settings checklist: language English (United States), captions English (United States) from the SRT, not made for kids, category
  Education, tags (≤ 10), end screen (subscribe + EP01), playlist "System Design · Interview Prep".
- Schedule note: Sunday **10:00 AM ET** (= 8:30 PM Sri Lanka in US winter time, 7:30 PM in US summer time).
- Thumbnail: the user makes the background with an AI tool (prompt given in Claude chat); `thumbnails.json` gets a text-overlay
  mode on a supplied background image (`background: <path>`) so the logo and text are added by our tool, not by the AI.

## Step 5 — docs, commit, cleanup

1. `ENGINE-CAPABILITIES.md`, `HANDOVER.md`, `README.md` (TASK-025 row; next = user approves S03/S09/S11/S13 + writes
   `storyboard/APPROVED`, then TASK-026 = final render + export). Note which Project files to re-upload.
2. `tsc` 0, tests pass. Commit `TASK-025: ...` in `explainer-studio`. No push anywhere.
3. Cleanup: delete v1 leftovers `scenes-draft` (5.8 MB), `audio-draft` (75 MB), `qa-draft` (8.7 MB), `renders\dev\old-asr-task024\`
   (list with sizes first).

## REPORT-025 must include

1. Fixes done / open (one line each), S13 new sentence + wpm.
2. Guide tool: command, fonts embedded (`pdffonts` output), page count, any difference to the Claude-chat PDF.
4. Upload package path + the three title options.
5. **For you to verify** (absolute Windows paths): `renders\review-task025\` clips with timestamps, the rebuilt PDF, `upload.md`.
6. **Cleanup** section. 7. Questions.

Gate: stop. The user reviews the four scenes, writes `storyboard/APPROVED`, creates the GitHub repo/Pages, and confirms the site URL.

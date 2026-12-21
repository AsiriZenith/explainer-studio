# TASK-032 — EP01 remake v12: content-quality pass (restaurant story, quick check, calmer pace, Subscribe) → final

Status: todo (script approved by the user 2026-12-18; intro + outro clips on disk) · Depends on: REPORT-031 (outro fix, last-frame check), REPORT-028 · Report: `docs/reports/episode-1/REPORT-032.md`
Numbering: EP03's Gate C ran inside TASK-031 (REPORT-031-final), so TASK-032 is free and used here.
Read first: `CLAUDE.md`, `docs/README.md`, `docs/WORKFLOW.md`, `docs/claude-project/LESSONS-EP01.md`, `LESSONS-EP02.md`, `LESSONS-EP03.md`,
`docs/claude-project/ENGINE-CAPABILITIES.md`, the approved script `explainer-episodes\ep01-load-balancer\remake-v12\SCRIPT-DRAFT.md`.

## Goal

User decision (2026-12-18): remake EP01 before its premiere **Sun Dec 20, 8:30 PM Sri Lanka time**, applying the new content-quality style:
one anchor everyday story (restaurant, as in the PDF guide), problem first, one idea per scene, plain words before jargon, calm pace with
breathing rests, soft BGM, a mid-video quick check, a 3-point recap, a next-episode teaser, and the **Subscribe pill in the final scene**.
Visual style unchanged: `look: classic` (blue + green + black), same motion graphics. Deliver v12 + .srt + updated upload notes by **Sat Dec 19**.

## Do

Order: 1 → 4, then the kit changes in 8 and 9, then 5 (draft). **Stop after the draft** and report; run 6–7 only after the user approves the draft.

1. **Backup:** copy `script\` and `storyboard\` to `legacy\v11\` (keep v11 mp4/srt; delete nothing).
2. **Scripts:** write the approved (2026-12-18) `remake-v12\SCRIPT-DRAFT.md` into `script\S01…S16` (one file per scene). New scene **S10 Quick check**; old S10–S15
   become S11–S16 (rename script + storyboard files, ids, `chapter:` numbers unchanged by content: Health checks = ch 04 … Interview = ch 07).
   Keep `asr:` for L4/L7 (engine-x, H-A-Proxy) and add `asr:` where Whisper mishears (LESSONS-EP03).
3. **Voice:** Kokoro af_heart, speed 1.0; `sentence_pause` 0.25 → **0.35** (calmer). Pace check 120–170 wpm per scene.
4. **Storyboard / specs** (`captions: off` on every scene), reuse existing scene types only (no new kit component unless trivial):
   - Restaurant labels via `badges` on nodes at their first mention: server "waiter" (S01, S03), LB "host at the door" (S04).
   - S03: "EP 01" badge + timed "Free PDF guide ↓" pill on the welcome/PDF sentences (if `graph` has no pill overlay, use `stamp`/`badges`; say so).
   - Memory tags (short `stamp`/`sub`) on: S04 "decides who serves", S11 "are you okay?". S12 CompareTable gets the envelope / letter row.
   - **S10 Quick check:** `FlipCards` with one card + `holds` think-pause (90 f), no chapter (use `label: "Quick check"`).
   - S14 Interview: Q2 replaced by the sticky-session question (see draft).
   - S15 Recap: StepList checklist with **3** items.
   - S16 Outro: actions `doc` ("Free PDF guide ↓", `until: "give it a like"`), Like, Share, **Subscribe (bell, pulse)**; tail ≥ 20 s for the end screen.
   - **Breathing rests:** ≥ 1 s rest (`tail`) after each chapter's key idea; no "Pause & think" cue there.
   - Update every `at:` anchor to the new narration; `expect:` story checks must still pass (S09 keys_moved etc.).
5. `make --until draft`, fresh-eyes check on the whole draft (frames only) → `renders\review\fresh-eyes.md`, fix one round.
   Write `renders\review\watch.md` (restaurant labels, quick check, pace, outro pills).
6. Because the deadline is tight, the user may approve the draft by message instead of `storyboard/APPROVED`; then write `APPROVED` and
   `make --until final` → **v12** + `youtube\captions-v12.en.srt` + `chapters.txt` (new times). The outro last-frame check must pass
   (3 pills: Like · Share · Subscribe); save the frame in `renders\review\`.
7. Update `renders\final\youtube\upload.md`: file names v12, new chapters, description mentions the PDF guide link
   https://uncodedev-org.github.io/ep01/ and "Next: Consistent hashing (Wed Dec 23)". Note for the user: YouTube cannot swap the file of an
   uploaded video, so upload v12 as a new video, schedule it for Sun Dec 20 8:30 PM, and delete or make private the old scheduled v9 upload.
8. **Channel intro clip replaces the S02 episode card** (user, 2026-12-18): one intro for every episode, so no episode title, runtime or
   topic pills. Add `channel.branding.intro: clip` (schema + kit, Remotion `OffthreadVideo`/`Video`): plays
   `packages/kit/public/brand/intro/channel-intro.mp4` (user's final choice "v3": 1920×1080, 30 fps, 236 frames, 8.0 s; made in Gemini as a
   browser animation; network visible from frame 0, teal left / violet right, a teal→violet ring ≈ 380 px wide forms at frame centre ≈ 5 s and
   holds still to 8.0 s, no fade to black). Use **1.5 s → 8.0 s (≈ 6.5 s)**, props `clip_from`/`clip_to`. Clip audio low (or muted) under our
   `swell`. From ≈ 5.6 s fade/scale the real logo mark (`mark-noring.png`) into the ring, then the wordmark "UncodeDev" + tagline
   "The systems behind the code." below it, crisp (the AI clip has no text or logo, by design). Backups: `channel-intro-v1.*`, `-v2.*`.
   If the clip is missing at render time, fall back to the logo-only `sting` without the episode card, and say so.
   Episode number stays in S03 (welcome line + "EP 01" badge). Check stills at 1080p (logo centred in the ring, nothing clipped).
9. **Outro background clip** (user, 2026-12-18): the Outro card + pills stay our own (timed to the voice, crisp, Subscribe check), the
   stage behind them becomes `packages/kit/public/brand/outro/outro-loop.mp4` (300 frames, 30 fps, 10 s, silent, seamless loop checked:
   last→first frame SSIM 0.976; dim network, left/centre busy, right third almost empty). Add `background: clip` to the Outro (or branding)
   and loop it for the whole scene (≥ 25 s); do not dim it further. Right side stays free for YouTube end-screen elements.
   No clip on disk → current orb background.
10. Thumbnails: keep the v11 set unless the intro frame changed.

## Report
Short: Summary, Decisions, Problems, Questions, **Watch these** (`renders\review\index.html`), Cleanup (list v8–v11 sizes; delete nothing).
Also add `docs/claude-project/LESSONS-EP01.md` notes on the content-quality style (it becomes the default for EP04+).

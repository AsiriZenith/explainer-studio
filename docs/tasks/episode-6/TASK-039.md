# TASK-039: EP06 Why Distributed Systems Are Hard, v1: one pizza by phone, "one pizza, paid twice?" → draft, then final

Status: **done** (Gate C, final v1 11:45, 2026-12-29) · Asked by Asiri on 2026-12-28 · Model to follow: TASK-036 / REPORT-036 (EP05) · Report: `docs/reports/episode-6/REPORT-039.md` (Gate C part: `REPORT-039-final.md`)
**By starting this task Asiri approves the script and title** in `docs/tasks/episode-6/TASK-039-script.md`.
Read first: `CLAUDE.md`, `docs/README.md`, `docs/WORKFLOW.md`, `docs/claude-project/LESSONS-EP05.md` (newest rules, they win), `LESSONS-EP04.md`, `LESSONS-EP02.md` (§ v4 remake),
`docs/claude-project/ENGINE-CAPABILITIES.md`, `docs/tasks/episode-5/TASK-036.md`, `docs/reports/episode-5/REPORT-036.md` and `REPORT-036-final.md`,
and the script `docs/tasks/episode-6/TASK-039-script.md`: the source of truth for narration (verbatim) and on-screen notes (`> screen:` lines).
Look at `docs/tasks/episode-6/look/box-map-sample.png` before designing anything.

Run with `.venv\Scripts\python tools/studio.py …`. New episode id: `ep06-distributed-systems` (lands in `explainer-episodes\system-design\`).
Number 038 is used on the `shorts` branch.

## Goal
Script to draft in one run, made the way EP05 was made. 1,745 words of narration, 16 scenes, about 12 to 13 minutes. Asiri said 11 to 13 minutes is fine, so do not trim the script.
**What is new this time: Asiri wants box-shaped, attractive diagrams and a more attractive video**, in blue, green, black and purple, with other fitting colors. Still simple: one idea on screen at a time.

## Do
Order: 0 → 6 (Gate B, draft). **Stop after the draft** and report. Run 7 to 9 (Gate C) only after Asiri approves the draft
(`storyboard/APPROVED`, or approval by message: then write `APPROVED` yourself and say so in the report).

0. **Before anything else: a safe start.**
   - The folder must be on `master`. No night run and no other Claude Code session or render may be active. If one is, stop and tell Asiri.
   - On 2026-12-28 the working tree held unfinished work of AI lesson 6.1 (`RulesScroll`, `RuleShelves`, `Sitter…`, `KeyLists`, `DenyFirst`, `ScrollCut`, `CatSeven`, changes in `registry.ts`, `custom.ts`, `schema.ts`, `palette.ts`)
     and small changes in `docs/tasks/ai-course/night/` and `tools/night/night_run.py`. This task edits some of the same shared files, so keep the two apart:
     run the typecheck and the kit tests. If both pass, make **one local commit** of exactly that work, "WIP: AI lesson 6.1, unfinished (saved before EP06)". Asiri approves this one commit by starting the task.
     Do not finish, change or delete that work. If something fails, or if you find other uncommitted work, stop and ask.
1. **Scaffold:** `studio new ep06-distributed-systems`, then a short BRIEF.md from the script header. In `episode.yaml` copy EP05's settings:
   - `look: crisp`, voice block, channel block, intro clip `clip_from: 1.5` / `clip_to: 8.0`, the same BGM bed.
   - `title: Distributed Systems` · `guide_title: "Why Distributed Systems Are Hard: One Pizza, Paid Twice"` (also the YouTube title) · `target_minutes: 13`.
   - `guide_summary`: one sentence on ordering a pizza by phone when the line goes dead.
   - Chapters: 01 The line goes dead (S03) · 02 One box becomes four (S04) · 03 Three ways to get silence (S05) · 04 Half broken (S06) · 05 When failure spreads (S07) · 06 What a timeout really says (S08, S09) ·
     07 Same order, three answers (S11) · 08 Whose clock is right? (S12) · 09 Real world (S13) · 10 Interview (S14). S10 = `label: "Quick check"`, S15 = Recap (label only).
   - `CHAPTER_HUES` stops at 07. Add hues for 08, 09 and 10 in the same family (no coral, orange or red). EP01 to EP05 must not change.
2. **Scripts:** one file per scene, `script\S01…S16`, narration verbatim. `chapters.txt`: Hook (0:00), the ten chapters, plus Quick check and Recap by hand, as in EP05.
3. **Voice:** Kokoro `af_heart`, speed 1.0, `sentence_pause` 0.7, `pause_per_sentence: true`. List scenes above 180 wpm.
   - Start `lexicon.yaml` from EP05's. Check how these are spoken: idempotency ("eye-dem-POH-ten-see"), idempotent, Cloudflare, N T P (letters), skew, monolith, "2019" as a year, "live"/"read" in context.
   - Correct speech gets `asr:`, not a script change.
4. **Kit: two new components** (props-driven, deterministic, `resolveCustomProps`, `timeline()` hook, tests). The names are suggestions.
   - **(a) `ServiceMap`, the one fixed picture** (S04 to S09, S11, S12). Layout as in the sample: phone (left), Order (middle), Payment, Restaurant and Delivery (right column), curved lines between them.
     - Each service is a rounded, softly filled box with an icon, its name, one status line and its own small database. **Each keeps its place and its color for the whole video.**
     - What travels, what arrives, who knows what, loads and totals come from a small pure simulation (for example `services/simulate.ts`), never hand-placed.
     - It needs: the monolith that slides apart into four boxes (S04); `send` / `answer` packets that can be lost on the way (S05, S08); a service that is `slow` or `down`; an order that stops at a box (S06);
       a camera into the Order box with five servers and load bars, and slots that fill up (S07); a timer ring at Order (S08); a key tag on a packet and Payment's record book with a running total (S09);
       a status card per service that changes when a message arrives (S11); a clock per service and a short log list that re-sorts (S12); `reset{to?, text?}` as in `ReplicaFlow`.
     - A camera that moves gently to the boxes in use (as in `GraphCamera`, zoom ≤ 1.35); the other boxes dim but stay.
   - **(b) `PizzaCall`, the everyday picture** (S01, S03, S06 start, S07 end, S09 start, S11 start). Flat line shapes in the crisp style, no people: phone, pizza shop (oven, counter, card machine, kitchen), a call line that glows and breaks, a paper list with order 42.
     The phone and the Order box stand in the same places as in `ServiceMap`, so that "call line = network line" needs no explanation.
   - Reuse `custom/flowShared.tsx`, and parts of `ReplicaFlow` / `ShardFlow` where that is simple. Reuse without changes where possible: `FlipCards` (S10, S14), `StepList` (S15), `Outro` (S16).
   - S13 (the grid of server boxes) may be a small mode of `ServiceMap` or a component of its own.
   - **Look at full-size stills of every view before any full render.** If a view needs explaining, make it simpler.
5. **The look (Asiri's wish, 2026-12-28)**
   - Stage: near-black navy with one soft purple glow and one soft green glow behind the picture, both very weak and slow, as in the sample. No haze, no grain on text.
   - Service colors: **Order blue `#3b9dff` · Payment purple `#9b7bff` · Restaurant green `#2fd08a` · Delivery cyan `#22d3ee`**. The pizza is warm yellow `#ffd166`.
   - Meaning colors, always with a word or an icon as well: OK = light mint `#5ff0b4`; slow or waiting = amber `#ffc247`; **coral `#ff6b5e` only for a real failure** (lost packet, Payment down, overloaded server, the wrong $40).
     Amber means slow or waiting and nothing else. No other colors.
   - Boxes: 24 to 28 px corners, a fill of about 13% of their own color, a 3 to 5 px edge; only the active box glows. Body text on screen ≥ 28 px.
   - Movement carries the meaning: packets travel along the lines with a short trail, a lost packet breaks apart, boxes slide, bars grow. Nothing blinks or moves without a reason.
   - The sample shows colors, box style and layout. It is not a frame to copy pixel by pixel: improve it where the engine can do better.
   - These colors belong to the new components. Do not change the shared palette for older episodes.
6. **Storyboard, then Gate B draft.** `captions: off` on **every** scene. The `> screen:` lines say what each scene shows. In addition:
   - S01: phone, spinner, "Payment timed out", second tap, two "$20" notices. Tag "1 pizza, paid twice?". **Do not hint at the answer** (no keys, no lost packet). `lead` ≥ 15.
   - S02: channel intro clip exactly as EP05 (`props: {}`).
   - S03: badge "EP 06 · Distributed systems" (timed). **No PDF pill, no reference to other episodes, no "← EPnn"** anywhere in the video.
   - S05: the three failures break at three different places; at the end all three rows show the same "…" at Order.
   - S06: green light at three boxes, Payment coral; the order visibly stops at Payment.
   - S07: "toy numbers" on screen; the safe line at 200 stays visible while the bars pass it. The slow-Payment part is a clear second step (`reset`), and uses amber.
   - S08: four "maybe" cards; "timeout = I don't know" is the picture to remember. Hold it.
   - S09: first the right way (same key, total $20), then the wrong way (two keys, total $40). Label the second one "the wrong way". This answers the hook, so say it in words on screen: "2 taps, 2 keys, 2 payments".
   - S11: Restaurant's "pending" is amber, not coral: nothing failed.
   - S12: "toy numbers"; the log lines swap when Payment's clock is corrected by +3 s.
   - S13: "Cloudflare" as text only, **no logo**. "≈100%", "27 minutes", "July 2, 2019". Do not blame a person, and do not call it a network failure.
   - S10 and S14: `FlipCards`, "Pause & think" hold ≈ 90 f on S10. S15: `StepList` checklist with 3 items.
   - S16: `background: clip` (`outro-loop.mp4`), "Thanks for watching", timed "Free PDF guide ↓", Like, Share, **Subscribe (bell, pulse)**, `tail: 240`. The right side (x ≥ 1200) is free for the whole last 20 s.
   - **Story checks (`expect:`) that must pass:**
     - S05: request lost → Payment never sees it; answer lost → Payment did the work; Order knows nothing in all three.
     - S06: no order gets past Payment while it is down; the other three stay up.
     - S07: loads are 200, 250 and 333 (rounded), and their sum is 1,000 each time (3 × 333⅓).
     - S08: Payment holds "$20 charged" while Order has no answer.
     - S09: same key → one record, $20; two keys → two records, $40.
     - S11: Restaurant is "pending" until the message arrives, then all three agree.
     - S12: log times 10:00:05 (Order) and 10:00:03 (Payment); corrected 10:00:06, one second after the order.
   - The picture ends where the sentence ends. Breathing rests ≥ 1 s (`tail`) after each chapter's key idea.
   - `make ep06-distributed-systems --until draft`. Check the draft's date and length before reviewing it.
   - **Fresh-eyes check** on the whole draft (frames only, an independent subagent that has not seen the script). Can a newcomer say why the pizza was paid for twice, what a timeout means, and why three servers are worse off than five?
     Does each service keep its color and place? Is every frame simple, unclipped and readable at 1080p? Does it look attractive, and what looks flat or empty? Write `renders\review\fresh-eyes.md`, fix one round, re-render the changed scenes only.
   - `renders\review\watch.md`: `mm:ss — what to check` (hook, intro, badge, each `ServiceMap` scene, S09, quick check, clocks, Cloudflare grid, listen spots, pace > 180 wpm, outro).
   - Outro last-frame check, kit tests and typecheck pass. If a shared file was edited, compare a few stills of EP01 to EP05.
   - **PDF guide:** the source is in `docs\tasks\episode-6\guide\` (md, `images\`, PDF). **Use it only if the Guide status line below says "guide approved", or Asiri's message says so**; otherwise skip it and say so.
     Copy the md and `images\` into `companion\`, the PDF to the episode root, and run `publish-guide ep06-distributed-systems --keep-pdf`. Do not reword or rebuild it; the PDF in `uncodedev-guides` must be byte-identical. No commit and no push there.
   - Add TASK-039 and EP06 rows to `docs/README.md`.
   - **Stop. Report (REPORT-039.md) and wait for Asiri.**
7. **Gate C, final** (after approval): `make ep06-distributed-systems --until final` → `renders\final\ep06-distributed-systems-v1.mp4` + `renders\final\youtube\captions-v1.en.srt` + `chapters.txt`.
   Compare a few frames with the approved draft. Outro last-frame check passes. Audio −14 LUFS; true peak target −1.5 dBTP, report the measured value.
8. **`renders\final\youtube\upload.md`**, modelled on EP05's: title, file names, duration, chapters, description bullets, the source links from the end of the script (with "Further reading: Designing Distributed Systems, Brendan Burns (O'Reilly)"),
   playlist "System Design Explained", captions file, end screen = last 20 s (exact start time), pinned comment. Upload date: ask Asiri, it is not set yet.
   - Guide link https://uncodedev-org.github.io/ep06/: check it for HTTP 200; if it fails, put "push `uncodedev-guides`" at the top of the report.
   - Thumbnails: Asiri makes the pictures from `docs\tasks\episode-6\guide\thumbnail-prompts.md` and saves them in the episode's `youtube\` folder; the overlay settings are in that file. If none are there, say so and do not draw a default one.
9. Write `docs/claude-project/LESSONS-EP06.md`, add the new components and the service colors to `ENGINE-CAPABILITIES.md`, update the README rows.

**Guide status:** guide approved (Asiri, 2026-12-29).

## Rules
- Delete nothing (list sizes under Cleanup). Any new visual = kit component (props-driven, tested); no code in the episode folder.
- Do not touch the `ep01` to `ep05` episode folders or the AI course lessons.
- If the intro or outro clip is missing at render time, use the fallback and say so.
- Apart from the one commit in step 0, do not commit unless Asiri asks. Never push. Do not upload anything.

## Report
Short: Summary, Decisions, Problems, Questions, **Watch these** (`renders\review\index.html`), Cleanup (sizes; delete nothing).

## Gate B passed: run Gate C now (Asiri, 2026-12-29)
Run this section only when Asiri starts it: that is the approval of the 11:45 draft (REPORT-039), with the one change below. Asiri watched the draft: "it is good for me". Where this section differs from the steps above, this section wins.

1. **S06, on-screen tag only:** "all green ≠ all working" → **"healthy ≠ working"** (accent on "working"). The voice does not change, so no new voice take. Update the `> screen:` line in `docs/tasks/episode-6/TASK-039-script.md` and in `script\S06-half-broken.md`.
   Look at a full-size still, and check that the tag fits and its underline sits under the right word. Everything else stays as in the draft.
2. **S08 and S09 voice files stay as they are.** The 0.0 dB peaks are 1 and 2 single samples (checked 2026-12-29), so this is not audible clipping. Bring the final mix to a true peak of −1.5 dBTP or lower, and report the measured value.
3. Write `storyboard\APPROVED` with `all` and a line "approved by Asiri 2026-12-29 (REPORT-039 draft), S06 tag changed".
4. Run steps 7 to 9. No second draft is needed. Compare a few frames of the unchanged scenes with the draft. Take chapters, captions and the end-screen start from the final.
5. **Upload slot in `upload.md`:** Fri Jan 1 2027, 8:30 PM Sri Lanka time, unless Asiri's start message names another date.
6. **PDF guide:** if Asiri's start message says the guide is approved, do the "PDF guide" part of step 6 now and set the Guide status line to "guide approved". Otherwise skip it and say so at the top of the report.
7. After all checks pass, make **one local commit** of the EP06 work in `explainer-studio` ("TASK-039: EP06 …"), if Asiri's start message says so. Never push.
8. Report as `docs/reports/episode-6/REPORT-039-final.md`. Under "Watch these", list S06, S08 and S09 with their times in the final. Delete nothing and upload nothing.

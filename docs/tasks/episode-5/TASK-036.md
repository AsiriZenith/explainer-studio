# TASK-036 — EP05 Database Sharding v1: a shop's receipt drawers, "three databases, why is only one busy?" → final

Status: todo (script and title approved by Asiri 2026-12-23) · Depends on: REPORT-035 and REPORT-035-final (EP04, the model to follow) · Report: `docs/reports/episode-5/REPORT-036.md` (Gate C part: `REPORT-036-final.md`)
Read first: `CLAUDE.md`, `docs/README.md`, `docs/WORKFLOW.md`, `docs/claude-project/LESSONS-EP04.md` (newest rules, they win), `LESSONS-EP02.md` (§ v4 remake), `LESSONS-EP03.md` (§ v2 remake + pipeline traps),
`docs/claude-project/ENGINE-CAPABILITIES.md`, `docs/tasks/episode-4/TASK-035.md`, `docs/reports/episode-4/REPORT-035.md`,
and the **approved script `docs/tasks/episode-5/TASK-036-script.md`**: the source of truth for narration (verbatim) and on-screen notes (`> screen:` lines).

New episode folder: `D:\my-works\video-lab\explainer-episodes\ep05-database-sharding\` (does not exist yet).
Run with `.venv\Scripts\python tools/studio.py …` (the system Python has no kokoro-onnx).

## Goal

A new episode made the way EP04 was made; Asiri was happy with it, so match its quality and manner.
**One everyday picture: a shop's paper receipts in drawers.** Every idea starts with the drawers, moves to the app, then gets its name.
Same shop as EP04, customers Maya (4), Leo (5), Sam (6). The hook asks "3 databases, 1 busy?", and S05 answers it **in words on screen**.
≈ 1,430 words, about 9:45 to 10 minutes, 15 scenes. Look = `crisp`. **Visuals must stay VERY simple.**
Planned upload slot: **Tue Dec 29 2026, 8:30 PM Sri Lanka time**.

## Do

Order: 1 → 6 (Gate B, draft). **Stop after the draft** and report; run 7–9 (Gate C) only after Asiri approves the draft
(`storyboard/APPROVED`, or approval by message: then write `APPROVED` yourself and say so in the report).

1. **Scaffold:** `studio new ep05-database-sharding`, then a short BRIEF.md taken from the script header. In `episode.yaml` copy EP04's settings:
   - `look: crisp`, voice block, channel block, `branding.intro: clip` with `clip_from: 1.5` / `clip_to: 8.0`, the same BGM bed.
   - `title: Database Sharding` · `guide_title: "Your Database Is Full. Now What?"` (also the YouTube title) · `target_minutes: 10`.
   - `guide_summary`: one sentence on the receipt drawers.
   - Chapters: 01 One full drawer · 02 Split, don't copy · 03 The December mistake · 04 A better key · 05 Adding a drawer · 06 Real world · 07 Interview.
2. **Scripts:** write `TASK-036-script.md` into `script\S01…S15` (one file per scene, narration verbatim, US spelling).
   S01 Hook · S02 Channel intro (silent) · S03 One full drawer (ch 01) · S04 Split, don't copy (ch 02) · S05 The December mistake (ch 03) · S06 A better key (ch 04) ·
   S07 The price · S08 Quick check (no chapter, `label: "Quick check"`) · S09 Adding a drawer (ch 05) · S10 One job, two drawers · S11 Do this last ·
   S12 Real world (ch 06) · S13 Interview corner (ch 07) · S14 Recap (label only) · S15 Outro.
   - `chapters.txt` must read: Hook (0:00) · 01 One full drawer · 02 Split, don't copy · 03 The December mistake · 04 A better key · Quick check ·
     05 Adding a drawer · 06 Real world · 07 Interview · Recap. Add Hook, Quick check and Recap by hand, as in EP04.
3. **Voice:** Kokoro `af_heart`, speed 1.0, `sentence_pause` 0.7, `pause_per_sentence: true`. List scenes above 180 wpm in the report.
   - Start `lexicon.yaml` from EP04's (UncodeDev, 2010 / 2021 as years, a quote mark after a full stop). Check how these are spoken: shard, sharding, resharding, Vitess ("vih-TESS"), Notion.
   - Likely traps: "reads" / "writes" as nouns (Whisper may write "rights"), "put" and "split" in the past tense, "$" amounts are written as words.
     Correct speech gets `asr:`, not a script change.
4. **Kit: two new components** (props-driven, deterministic, `resolveCustomProps`, `timeline()` hook, tests). The names are suggestions.
   - **(a) `DrawerStory`, the shop picture** (S01, S03, S04, S05, S12). Flat line shapes in the crisp style, no people: a drawer with receipts and a label.
     Beats: a glow-in (end of S01); one drawer fills up, a line of receipts waits, then two copies just as full (S03); receipts deal out into three drawers and the labels
     change to Shard 1, 2, 3 on the same drawings (S04); drawers by month (S05); the 480-square grid that regroups (S12).
   - **(b) `ShardFlow`, the one fixed app picture** (S06, S07, S09–S11): App on the left, Shard 1, 2, 3 (later 4) on the right, each a card with its content and a load bar.
     Everything comes from a small pure simulation (for example `sharding/simulate.ts`), never hand-placed. It needs:
     - a shard key: `month`, `customer` (count off: `(n − 1) mod shards + 1`), or `folder` (`(n − 1) mod 12 + 1`, then a folder → drawer list);
     - write (an order goes to the shard its key gives; load bars count orders), a query to one shard, and a query to all shards with the slowest answer last;
     - add a shard with "count off again" or with "move folders", and a live counter "N of 12 moved";
     - a two-step job across two shards where the second shard goes dark, `both, or neither` in one database, a replica behind each shard, and `reset{to}` as in `ReplicaFlow`.
     - Reuse `custom/flowShared.tsx` (chips, name chips, tags) and parts of `ReplicaFlow` / `CountOff` where that is simple.
   - **Same places, new names:** drawers and shards sit in the same positions, so "drawer 3 = shard 3" needs no explanation.
   - Reuse without changes where possible: `FlipCards` (S08, S13), `StepList` (S14; maybe the S11 ladder), `Outro` (S15).
   - **Look at full-size stills of every view before any full render.** If a view needs explaining, make it simpler.
5. **Storyboard / specs:** `captions: off` on **every** scene.
   - S01: one full database splits into three; three load bars, two almost empty, the third full. Tag "3 databases, 1 busy?". **Do not hint at the answer:** no months, no dates on the data.
     The drawer glows in on the last line. `lead` ≥ 15.
   - S02: channel intro clip exactly as EP04 (`props: {}`).
   - S03: badge "EP 05 · Sharding" + timed "Free PDF guide ↓" pill; the stage is not empty during the welcome. Copies "← EP04", all three equally full. Tag "a copy of full is still full".
   - S04: "1,000 orders/s" → "about 3,000 orders/s" with "toy numbers"; "if spread evenly" stands out; the word "sharding" is on screen when it is said. Tag "copies = same data, shards = different data".
   - S05: Jan–Apr, May–Aug, Sep–Dec, equally full; the new "Dec" receipts all go to drawer 3. Name chips "hot shard", then "shard key: month". Tag "even data is not even work".
     Answer the hook in words, for example a second tag "all new orders went to one shard".
   - S06: count off 1-2-3; Maya 4 → 1, Leo 5 → 2, Sam 6 → 3; December orders land on all three; "my orders" goes to Shard 1 only. Name chip "shard key: customer"; tag "one customer, one drawer".
   - S07: "sales today?" goes to all three, the slowest answer comes last, then the total; then the side-by-side of the two questions. Tag "make the common question easy".
     The partial sums must add up to the total.
   - S08: `FlipCards` with one card, "Pause & think" hold ≈ 90 f, answer "All three".
   - S09: first "count off again" (÷3 → ÷4, "9 of 12 moved"), then a clear `reset`, then 12 folders, 4 per drawer; drawer 4 takes **folders 10, 11, 12** ("3 of 12 moved"); the small list updates.
     Name chip "resharding"; tag "move folders, not receipts". This is the densest scene: one idea on screen at a time.
   - S10: Maya's card $30 → $20, Shard 2 goes dark before Leo's +$10; "$10 ?" hangs between them; then the same job inside one database, "both, or neither". Tag "changes together, lives together".
     Label the first part "what if…" until the reset.
   - S11: ladder Faster queries → Cache "← EP03" → Bigger machine → Replicas "← EP04" → Sharding; then each shard gets a copy behind it. Tag "split for size, copy for safety".
     "A third of the customers lose their orders": Shard 2 dark, the other two keep working.
   - S12: YouTube: one database → replicas → shards, "2010 · Vitess"; Notion: 480 squares, "32 databases × 15" → "96 databases × 5", the 480 never changes. No logos.
     Do not write "zero downtime": Notion saw no reports of downtime, and the 2021 switch used five minutes of planned maintenance.
   - S13: 3 FlipCards (answer lines ≤ 2 lines each). S14: StepList checklist with **3** items.
   - S15: `background: clip` (`outro-loop.mp4`), card "Thanks for watching" + timed "Free PDF guide ↓", Like, Share, **Subscribe (bell, pulse)**. **`tail: 240`** (default from EP04 on).
     The right side (x ≥ 1200) is free for the whole last 20 s.
   - **Story checks (`expect:`) that must pass** (add them to `ShardFlow` / `DrawerStory`):
     - S05: before December all three drawers hold the same amount; every December order lands on Shard 3 and none on 1 or 2.
     - S06: Maya's, Leo's and Sam's orders land on 1, 2, 3; at the end the three loads are equal; "my orders" touches exactly one shard.
     - S07: the total appears only after all three answers, and equals their sum.
     - S09: count off again moves exactly 9 of 12; folders move exactly 3 of 12 (10, 11, 12); every drawer ends with 3 folders; no customer changes folder.
     - S10: at the crash Maya has $20 and Leo has no +$10; in the one-database version both change or neither does.
     - S12: 32 × 15 = 96 × 5 = 480 squares on screen.
   - Coral only for a real failure: the overloaded shard (S01, S05) and the dark shard (S10, S11). Moved items are not coral.
   - The picture must end where the sentence ends. Breathing rests ≥ 1 s (`tail`) after each chapter's key idea.
6. **Gate B, draft:** `make ep05-database-sharding --until draft`.
   - Check the draft's date and length before reviewing it (a failed `make` leaves an old file in place).
   - **Fresh-eyes visual check** on the whole draft (frames only, an independent subagent that has not seen the script): can a newcomer follow
     full drawer → split → hot shard → better key → the price → folders → two drawers, one job → do it last? Can they say why only one database was busy, and what moves when drawer 4 arrives?
     Is every frame simple, unclipped and readable at 1080p? Write `renders\review\fresh-eyes.md`, fix one round, re-render the changed scenes only.
   - `renders\review\watch.md`: `mm:ss — what to check` (hook, intro clip, EP/PDF pills, S05, each ShardFlow scene, quick check, Notion grid, listen spots, pace > 180 wpm, outro).
   - Outro last-frame check, kit tests and typecheck pass. EP01–EP04 scenes must not change: compare a few reference stills if a shared file was edited.
   - **PDF guide:** the source is in `docs\tasks\episode-5\guide\` (md, `images\`, PDF). **Use it only if this task says "guide approved" in the Guide status line below**; otherwise skip this step and say so.
     Copy the md and `images\` into the episode's `companion\`, copy the PDF to the episode root, and run `publish-guide ep05-database-sharding --keep-pdf`. Do not reword or rebuild it;
     check that the PDF in `uncodedev-guides` is byte-identical. No commit and no push in that repo: tell Asiri it is ready to push.
   - Add TASK-036 and EP05 rows to `docs/README.md`.
   - **Stop. Report (REPORT-036.md) and wait for Asiri.**
7. **Gate C, final** (after approval): `make ep05-database-sharding --until final` → `renders\final\ep05-database-sharding-v1.mp4`
   + `renders\final\youtube\captions-v1.en.srt` + `chapters.txt`. Compare a few frames with the approved draft. Outro last-frame check passes; frame saved in `renders\review\`.
   Audio −14 LUFS; true peak target −1.5 dBTP, report the measured value.
8. **`renders\final\youtube\upload.md`**, modelled on EP04's: title **"Your Database Is Full. Now What?"**, file names, duration, chapters, description bullets,
   the source links from the end of the script, playlist "System Design Explained", captions file, end screen = last 20 s (exact start time), pinned comment,
   schedule Tue Dec 29 2026, 8:30 PM Sri Lanka time. Do not promise a next topic (EP06 is not chosen).
   - Guide link https://uncodedev-org.github.io/ep05/: check it for HTTP 200; if it fails, put "push `uncodedev-guides`" at the top of the report.
   - Thumbnails: Asiri makes the pictures from `docs\tasks\episode-5\guide\thumbnail-prompts.md` and saves them in the episode's `youtube\` folder; the overlay settings are in that file. If none are there, say so and do not draw a default one.
9. Write `docs/claude-project/LESSONS-EP05.md`, add the new components to `ENGINE-CAPABILITIES.md`, update the README rows.

**Guide status:** guide approved (Asiri, 2026-12-23).

## Rules
- Delete nothing (list sizes under Cleanup). Any new visual = kit component (props-driven, tested); no code in the episode folder.
- Do not touch the `ep01` to `ep04` episode folders.
- If the intro/outro clip is missing at render time, use the fallback and say so.
- Do not commit unless Asiri asks; never push. Do not upload anything.

## Report
Short: Summary, Decisions, Problems, Questions, **Watch these** (`renders\review\index.html`), Cleanup (sizes; delete nothing).

## Gate B passed: run Gate C now (Asiri, 2026-12-23)
Run this section only when Asiri starts it: that is the approval of the 9:46 draft (REPORT-036), **with the changes below**. Where this section differs from the steps above, this section wins.
Why: Asiri wants no PDF mention at the start (it stays at the end, in the description and in the pinned comment), and every video must be complete on its own, without "we covered this in episode X".

1. **Narration, four scenes.** `docs/tasks/episode-5/TASK-036-script.md` is already updated. Copy the new narration and `> screen:` lines of **S03, S06, S09, S11** into `script\`, verbatim.
   Remove the old `asr:` lines of S03, S06 and S09, make new voice takes for these four scenes only, align again, and check them as before (new `asr:` only where the speech is correct).
   All other scenes keep their approved takes. S07 at 183 wpm stays as it is.
2. **Storyboard for those scenes** (every anchor that used an old phrase must be moved):
   - S03: remove the "Free PDF guide ↓" pill and its `pop`. `copies_at` and its `whoosh` move from "we made copies" to "make copies of the drawer". The note "← EP04" becomes "replicas", at "called replicas".
     Keep the "EP 05 · Sharding" badge. Check on stills that the welcome is not empty.
   - S06: no anchor uses the changed sentence; check the timing only.
   - S09: check that "count off again" and "one, two, three, four" still anchor correctly.
   - S11: the ladder note "← EP03" becomes "fast store", "← EP04" becomes "full copies". Check that both notes fit.
   - Search script and storyboard for "EP01" to "EP04", "episode one" to "episode four" and "last episode": nothing of that may be left in the narration or on screen.
   - S15 stays as it is, with its PDF line and pill.
3. All story checks, kit tests and typecheck pass. Look at full-size stills of the four scenes.
4. Write `storyboard\APPROVED` with `all` and a line "approved by Asiri 2026-12-23 (REPORT-036 draft), without early PDF mention and episode references".
5. Run steps 7–9. No second draft is needed. Compare a few frames of the unchanged scenes with the draft. The length will change by a few seconds: take chapters, captions and the end-screen start from the final.
6. **`upload.md`:** the PDF link is in the description and in the pinned comment. The description must not say that other episodes are needed first.
7. **PDF guide:** the md, `images\` and PDF in `docs\tasks\episode-5\guide\` were updated on 2026-12-23 (episode references removed). If Asiri's start message says the guide is approved, do the "PDF guide" part of step 6 now with these files, and set the Guide status line to "guide approved".
   `uncodedev-guides\ep05\` already holds an **older** copy of the PDF: replace it, and check that it is byte-identical to the one in `docs\tasks\episode-5\guide\`.
8. **`LESSONS-EP05.md`, defaults from EP05 on:** no PDF mention or pill at the start of a video (only in the outro, the description and the pinned comment); every video is complete on its own: explain a term in a few words where it is needed, never "we covered this in episode X", no "← EPnn" labels. A light "to go deeper, watch our video on X" is fine once in a while, at most once in a video.
   Update `docs/tasks/TEMPLATE-gate-*.md` if they ask for the early PDF pill or for links to earlier episodes.
9. Report as `docs/reports/episode-5/REPORT-036-final.md`. Under "Watch these", list the four changed scenes with their times in the final. Delete nothing, no commit, no push, no upload.

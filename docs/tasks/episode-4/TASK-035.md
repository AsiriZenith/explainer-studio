# TASK-035 — EP04 Database Replication v1: one class notebook (Maya writes, Leo and Sam copy), "where is order 10?" → final

Status: todo (script and title approved by Asiri 2026-12-23) · Depends on: REPORT-034 and REPORT-034-final (EP03 v2, the model to follow), REPORT-033 · Report: `docs/reports/episode-4/REPORT-035.md` (Gate C part: `REPORT-035-final.md`)
**Do not start while the EP03 final (TASK-034 Gate C) is still running:** this task changes the shared kit. Check that `docs/reports/episode-3/REPORT-034-final.md` exists; if it does not, stop and tell Asiri.
Read first: `CLAUDE.md`, `docs/README.md`, `docs/WORKFLOW.md`, `docs/claude-project/LESSONS-EP01.md`, `LESSONS-EP02.md` (§ v4 remake), `LESSONS-EP03.md` (§ v2 remake + pipeline traps),
`docs/claude-project/ENGINE-CAPABILITIES.md`, `docs/tasks/episode-3/TASK-034.md`, `docs/reports/episode-3/REPORT-034.md`,
and the **approved script `docs/tasks/episode-4/TASK-035-script.md`**: the source of truth for narration (verbatim) and on-screen notes (`> screen:` lines).

New episode folder: `D:\my-works\video-lab\explainer-episodes\ep04-database-replication\` (does not exist yet).
Run with `.venv\Scripts\python tools/studio.py …` (the system Python has no kokoro-onnx).

## Goal

A new episode made the way EP01 v12, EP02 v4 and EP03 v2 were made; Asiri was happy with those, so match their quality and manner.
**One everyday picture: a class notebook.** Maya writes, Leo and Sam copy line by line. Every idea starts in class, moves to the app, then gets its name.
One example: a shop's orders 1 to 10. The hook asks "where is order 10?", and S09 answers it.
≈ 1,390 words, about 9 to 9.5 minutes, 15 scenes. Look = `crisp`. **Visuals must stay VERY simple.**
Planned upload slot: **Sun Dec 27 2026, 8:30 PM Sri Lanka time**.

## Do

Order: 1 → 6 (Gate B, draft). **Stop after the draft** and report; run 7–9 (Gate C) only after Asiri approves the draft
(`storyboard/APPROVED`, or approval by message: then write `APPROVED` yourself and say so in the report).

1. **Scaffold:** `studio new ep04-database-replication`, then a short BRIEF.md taken from the script header. In `episode.yaml` copy EP03 v2's settings:
   - `look: crisp`, voice block, channel block, `branding.intro: clip` with `clip_from: 1.5` / `clip_to: 8.0`, the same BGM bed.
   - `title: Database Replication` · `guide_title: "What Happens When Your Database Dies?"` (also the YouTube title) · `target_minutes: 9`.
   - `guide_summary`: one sentence on the notebook story.
   - Chapters: 01 One notebook · 02 Copy every line · 03 One line behind · 04 Wait or don't wait · 05 The primary dies · 06 Real world · 07 Interview.
2. **Scripts:** write `TASK-035-script.md` into `script\S01…S15` (one file per scene, narration verbatim, US spelling).
   S01 Hook · S02 Channel intro (silent) · S03 One notebook (ch 01) · S04 Copy every line (ch 02) · S05 More readers · S06 One line behind (ch 03) ·
   S07 Wait, or don't wait? (ch 04) · S08 Quick check (no chapter, `label: "Quick check"`) · S09 The primary dies (ch 05) · S10 Two writers ·
   S11 Not a backup · S12 Real world (ch 06) · S13 Interview corner (ch 07) · S14 Recap (label only) · S15 Outro.
   - `chapters.txt` must read: Hook (0:00) · 01 One notebook · 02 Copy every line · 03 One line behind · 04 Wait or don't wait · Quick check ·
     05 The primary dies · 06 Real world · 07 Interview · Recap. `export` lists only scenes with a `chapter:`, so add the rest by hand as in EP03 v2.
3. **Voice:** Kokoro `af_heart`, speed 1.0, `sentence_pause` 0.7, `pause_per_sentence: true`. About 173 wpm is the target; list scenes above 180 wpm in the report.
   - Lexicon: keep UncodeDev; add PostgreSQL, MySQL and RDS ("R D S" as letters) and check how each one is spoken.
   - Likely traps: "read" in the past tense (S06 "You just read a copy" must sound like "red"), "reads" / "writes" as nouns, "asynchronous", "synchronous".
     Whisper may write "rights" for "writes": correct speech gets `asr:`, not a script change.
4. **Kit: two new components** (props-driven, deterministic, `resolveCustomProps`, `timeline()` hook, tests). The names are suggestions.
   - **(a) `NotebookStory`, the class picture.** Flat line shapes in the crisp style, no people: a notebook with ruled lines and a name label (Maya, Leo, Sam).
     Views: a glow-in (end of S01), one notebook with many readers waiting, then it fades out (S03), and `copy` (S04): Maya's line appears, travels to Leo and Sam,
     then the labels change to Primary, Replica 1, Replica 2 on the same drawings.
   - **(b) `ReplicaFlow`, the one fixed app picture** for S05–S07 and S09–S11: App on the left, Primary on top, Replica 1 and Replica 2 below. Each database is a card
     with its order rows. The rows come from a small pure simulation (for example `replication/simulate.ts`), never hand-placed. It needs:
     - write (app → primary → replicas, with a lag per replica) and read (app → a chosen database, served or "not there yet");
     - when "saved ✓" appears: `async` (at once), `sync` (after both replies), `one` (after the first reply); a replica that goes quiet, so a sync write hangs;
     - crash, promote (the Primary label moves), catch up from the new primary, a network cut, votes, delete-all, and `reset`.
     - Timed memory tags, name chips and corner pills, as in `CacheFlow`. Reuse its parts where that is simple.
   - Reuse without changes where possible: `FlipCards` (S08, S13), `StepList` (S14), `Outro` (S15), the cards look from `FridgeStory` (S12).
   - **Look at full-size stills of every view before any full render.** If a view needs explaining, make it simpler.
5. **Storyboard / specs:** `captions: off` on **every** scene.
   - S01: rows 1–10, the database goes dark, clock 2:00 → 2:01, the shop is back with rows 1–9 and a dashed gap at 10, "Order 10 confirmed ✓" stays.
     Tag "where is order 10?". **Do not hint at the answer:** no second database on screen. The notebook glows in on the last line. `lead` ≥ 15 (LESSONS-EP03).
   - S02: channel intro clip exactly as EP03 v2 (`props: {}`).
   - S03: badge "EP 04 · Replication" + timed "Free PDF guide ↓" pill on the welcome/PDF sentences; the stage is not empty during the welcome.
     Second half: App servers "← EP01", Cache "← EP03", one Database with a ring around it. Tag "one copy = one big risk".
   - S04: orders 1, 2, 3 arrive in the same order in all three; tag "one writes, the others copy". The word "replication" is on screen when it is said.
   - S05: "1,000 reads/s" → "3,000 reads/s" with "toy numbers"; the write arrow stays single and reaches the replicas as copies; tag "more reads, not more writes".
   - S06: the "my orders" page is empty, refresh, order 10 appears; then the user's read arrow turns to the primary; name chip "replica lag"; tag "just wrote it? read from the primary".
   - S07: three short beats with `reset` between them: async, sync (Replica 2 goes quiet, the write hangs), wait for one. Name chips "asynchronous" and "synchronous"
     appear when spoken; tags "don't wait = fast" and "wait = safe".
   - S08: `FlipCards` with one card, "Pause & think" hold ≈ 90 f, answer "No, one replica has it".
   - S09: pings without an answer; Replica 1 = 1–9, Replica 2 = 1–8; steps 1 notice, 2 choose, 3 switch as spoken; the Primary label moves to Replica 1; Replica 2 catches up row 9;
     the dark old primary keeps the only row 10. Name chip "failover"; tag "the most complete copy takes over".
   - S10: this is a "what if", so start it with a clear `reset` and a small "what if…" label, or viewers will mix it up with S09. Network cut, two Primary labels,
     order 10 = shoe on one side and hat on the other; then votes "2 of 3 ✓", the old one is shut out **before** the new one writes, and it returns as a replica.
     Name chip "split brain"; tag "only one writer".
   - S11: delete-all empties the primary, then both replicas; a separate "Backup · last night" card keeps its rows; tag "copies copy mistakes too".
   - S12: cards PostgreSQL · MySQL ("async by default") and Cloud failover ("typically 1–2 min"); then GitHub 2018: two sites, East and West, link cut "43 s",
     each side has rows the other lacks, bar "about 24 hours". No logos. **Never show or write that GitHub lost user data** (their report says none was lost).
   - S13: 3 FlipCards (answer lines ≤ 2 lines each). S14: StepList checklist with **3** items.
   - S15: `background: clip` (`outro-loop.mp4`), card "Thanks for watching" + timed "Free PDF guide ↓", Like, Share, **Subscribe (bell, pulse)**.
     **≥ 20 s of end-screen space** after the last call to action; right side free.
   - **Story checks (`expect:`) that must pass** (add them to `ReplicaFlow`):
     - S06: while the primary has 1–10, Replica 1 has 1–9 and the read of order 10 is "not there"; the second read finds it.
     - S07: async says "saved" before any replica has the row; sync only after both; with a quiet replica sync never says "saved"; wait-for-one says it after exactly one.
     - S09: at the crash the primary has 1–10, Replica 1 has 1–9, Replica 2 has 1–8. Replica 1 is promoted, Replica 2 ends with 1–9, and order 10 is on neither.
     - S10: two primaries exist only between the cut and the vote; at the end exactly one primary remains.
     - S11: after delete-all both replicas have 0 rows and the backup still has its rows.
   - Coral only for a real failure: the dead database (S01, S09) and the split-brain conflict (S10). A late or missing row is neutral grey.
   - The picture must end where the sentence ends. Breathing rests ≥ 1 s (`tail`) after each chapter's key idea.
6. **Gate B, draft:** `make ep04-database-replication --until draft`.
   - Check the draft's date and length before reviewing it (a failed `make` leaves an old file in place).
   - **Fresh-eyes visual check** on the whole draft (frames only, an independent subagent that has not seen the script): can a newcomer follow
     one notebook → copies → more readers → one line behind → wait or not → failover → two writers → not a backup? Can they say where order 10 went?
     Is every frame simple, unclipped and readable at 1080p? Write `renders\review\fresh-eyes.md`, fix one round, re-render the changed scenes only.
   - `renders\review\watch.md`: `mm:ss — what to check` (hook, intro clip, EP/PDF pills, notebook copy, each ReplicaFlow scene, quick check, GitHub story, listen spots, pace > 180 wpm, outro).
   - Outro last-frame check, kit tests and typecheck pass. EP01–EP03 scenes must not change: compare a few reference stills if a shared file was edited.
   - **Stop. Report (REPORT-035.md) and wait for Asiri.**
7. **Gate C, final** (after approval): `make ep04-database-replication --until final` → `renders\final\ep04-database-replication-v1.mp4`
   + `renders\final\youtube\captions-v1.en.srt` + `chapters.txt`. It must match the approved draft: compare a few frames. Outro last-frame check passes; frame saved in `renders\review\`.
   Audio −14 LUFS; true peak target −1.5 dBTP, report the measured value.
8. **`renders\final\youtube\upload.md`**, modelled on EP03 v2's: title **"What Happens When Your Database Dies?"**, file names, duration, chapters, description bullets,
   the source links from the end of the script, playlist "System Design Explained", captions file, end-screen window, pinned comment,
   schedule Sun Dec 27 2026, 8:30 PM Sri Lanka time. Do not promise a next topic (EP05 is not chosen).
   - **PDF guide: approved by Asiri 2026-12-23, do not reword or rebuild it.** The source is in `docs\tasks\episode-4\guide\` (md, `images\`, the approved PDF).
     Already at Gate B: copy the md and `images\` into the episode's `companion\`, copy the PDF to the episode root as `database-replication-guide.pdf`, and run
     `publish-guide ep04-database-replication --keep-pdf`. That creates the page `ep04\index.html` and the home page card in `uncodedev-guides`, where Asiri has already put the PDF.
     Check that the PDF there is byte-identical to the approved one. No commit and no push in that repo: tell Asiri it is ready to push.
   - Guide link https://uncodedev-org.github.io/ep04/: check it for HTTP 200 at Gate C; if it fails, put that at the top of the report.
   - Thumbnails: Asiri makes the pictures from `docs\tasks\episode-4\guide\thumbnail-prompts.md` and saves them in the episode's `youtube\` folder; the overlay settings are in that file. If none are there, say so and do not draw a default one.
9. Write `docs/claude-project/LESSONS-EP04.md`, add the new components to `ENGINE-CAPABILITIES.md`, and add TASK-035 and EP04 rows to `docs/README.md` (they are not there yet; add them already at Gate B).

## Rules
- Delete nothing (list sizes under Cleanup). Any new visual = kit component (props-driven, tested); no code in the episode folder.
- Do not touch the `ep01`, `ep02` or `ep03` episode folders.
- If the intro/outro clip is missing at render time, use the fallback and say so.
- Do not commit unless Asiri asks; never push. Do not upload anything.

## Report
Short: Summary, Decisions, Problems, Questions, **Watch these** (`renders\review\index.html`), Cleanup (sizes; delete nothing).

## Gate B passed: run Gate C now (Asiri, 2026-12-23)
Run this section only when Asiri starts it: that is the approval of the 9:45 draft (REPORT-035), with **one change, a shorter outro**.
1. Write `storyboard\APPROVED` with `all` and a line "approved by Asiri 2026-12-23 (REPORT-035 draft), outro shortened".
2. **S15 only:** `tail` 570 → **240** (about 8 s after the voice, was about 19 s). Update the note in `S15-outro.md`. Narration, pills and card stay as they are.
   This replaces "≥ 20 s of end-screen space" in step 5. The scene should be about 30 s and the video about 9:34.
   Check that the music fades out cleanly at the new end, and that the outro last-frame check still passes (Like · Share · Subscribe complete).
3. Change nothing else. REPORT-035 questions: the length is fine after this cut, and the draft is approved.
4. Run steps 7–9. Compare a few frames of the final with the draft. Keep the approved mix (the draft measured −1.3 dBTP); report the measured value.
5. `upload.md`: the YouTube end screen is the **last 20 seconds** of the video (the YouTube maximum). It starts while the voice still says like, share and subscribe.
   Give the exact start time. Check on stills that the right side (x ≥ 1200) is free for all of those 20 seconds.
6. `chapters.txt`: Hook, Quick check and Recap are in it, it starts at 0:00 and every chapter is ≥ 10 s.
7. Guide link https://uncodedev-org.github.io/ep04/: HTTP 200? If not, put "push `uncodedev-guides`" at the top of the report.
8. Thumbnails: if `youtube\thumb-src-1.png` to `-3.png` exist, make them with the overlay settings; if not, say so and finish the rest.
9. Report as `docs/reports/episode-4/REPORT-035-final.md`. Add "outro tail 240 is the default from EP04 on" to `LESSONS-EP04.md`. Delete nothing, no commit, no push, no upload.

## Gate C follow-up: final v2, S03 only (Asiri, 2026-12-23)
Asiri approved this change for EP04 on 2026-12-23. **Run it only after the EP05 final (TASK-036 Gate C) is finished:** both touch the kit.
Why: no PDF mention at the start of a video (it stays in the outro, the description and the pinned comment), and every video must be complete on its own, without "in episode one, we…".

1. **S03 narration:** `docs/tasks/episode-4/TASK-035-script.md` is already updated. Copy the new S03 narration and `> screen:` line into `script\S03…`, verbatim. Remove its old `asr:` line, make a new voice take
   for S03 only, align it and check it (new `asr:` only where the speech is correct). All other scenes keep their approved takes.
2. **S03 storyboard:** remove the "Free PDF guide ↓" pill and its `pop`. `one.until` "In episode one @-14" → "As they grow @-14"; `stack.at` → "As they grow"; `cache_at` → "maybe a cache"; `db_at` → "But behind all that";
   `ring_at` and the tag keep "just one database". Update the note above the scene block. The "EP 04 · Replication" badge stays. Check on stills that the welcome is not empty.
3. **Kit:** `NotebookStory.tsx` draws "← EP01" and "← EP03" under App servers and Cache as fixed text. Remove the first and change the second to "fast store". Only EP04 S03 uses this beat. Tests and typecheck pass.
4. Nothing from "EP01" to "EP03", "episode one" to "episode three" or "last episode" may be left in the narration or on screen. S15 stays as it is, with its PDF line and pill.
5. **Export as v2:** `renders\final\ep04-database-replication-v2.mp4` + `youtube\captions-v2.en.srt` + `chapters.txt`. The other scenes should come from the render cache; compare a few of their frames with v1. Outro last-frame check passes.
   Keep v1: delete nothing.
6. **`upload.md`:** v2 file names, new duration, chapters and end-screen window (last 20 s, exact start time). Title, description, pinned comment and schedule (Sun Dec 27 2026, 8:30 PM Sri Lanka time) stay the same.
7. **Thumbnails:** if `youtube\thumb-src-1.png` to `-3.png` exist, make them with the overlay settings; if not, say so.
8. Report as `docs/reports/episode-4/REPORT-035-v2.md`: the new S03 time range to watch, the length, loudness and problems. Update the EP04 row in `docs/README.md`. No commit, no push, no upload.

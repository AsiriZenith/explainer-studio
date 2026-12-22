# TASK-034 — EP03 remake v2: one fridge story (fridge = cache, store = database), quick check, calmer pace, channel intro + outro clips → final

Status: todo (script and look approved by Asiri 2026-12-22) · Depends on: REPORT-033 / REPORT-033-final (EP02 v4, the model to follow), REPORT-032, REPORT-031 · Report: `docs/reports/episode-3/REPORT-034.md` (Gate C part: `REPORT-034-final.md`)
Read first: `CLAUDE.md`, `docs/README.md`, `docs/WORKFLOW.md`, `docs/claude-project/LESSONS-EP01.md`, `LESSONS-EP02.md` (§ v4 remake), `LESSONS-EP03.md`,
`docs/claude-project/ENGINE-CAPABILITIES.md`, `docs/tasks/episode-2/TASK-033.md` + `docs/reports/episode-2/REPORT-033.md` and `REPORT-033-final.md`,
and the **approved script `docs/tasks/episode-3/TASK-034-script.md`** — the source of truth for narration (verbatim) and on-screen notes (`> screen:` lines).

Episode folder: `D:\my-works\video-lab\explainer-episodes\ep03-caching\` (current: 13 scenes, final v1 8:12.6, `look: vivid`, CacheFlow).
Run with `.venv\Scripts\python tools/studio.py …` (the system Python has no kokoro-onnx, see REPORT-033-final).

## Goal

Asiri (2026-12-22): remake EP03 the way EP01 v12 and EP02 v4 were made; "really happy" with EP02 v4, so match its quality and manner.
The whole video uses **one everyday picture: the fridge at home (cache) and the store down the road (database)**, the same as the PDF guide.
Every idea starts in the kitchen, moves to the app, then gets its name. One product: shoe, $40 → $35.
≈ 1,360 words, ≈ 9 minutes, 15 scenes. **Look = `crisp`, as EP02 v4** (Asiri's choice; not `vivid`). **Visuals must stay VERY simple.**
Deliver v2 for the upload slot **Fri Dec 25 2026, 8:30 PM Sri Lanka time**.

## Do

Order: 1 → 5 (Gate B, draft). **Stop after the draft** and report; run 6–8 (Gate C) only after Asiri approves the draft
(`storyboard/APPROVED`, or approval by message — then write `APPROVED` yourself and say so in the report).

1. **Backup:** copy `script\`, `storyboard\`, `audio\`, `episode.yaml`, `lexicon.yaml`, `build\alignment.json` to `legacy\v1\` and **move** the v1
   `storyboard\APPROVED` there, so the v1 approval does not carry over. Keep the v1 mp4/srt/chapters and thumbnails. Delete nothing.
2. **Scripts:** write `TASK-034-script.md` into `script\S01…S15` (one file per scene, narration verbatim, US spelling).
   Scene list: S01 Hook · S02 Channel intro (silent) · S03 The fridge idea (ch 01) · S04 Hits and misses (ch 02) · S05 Cache-aside ·
   S06 The catch: old milk (ch 03) · S07 Two fixes · S08 Quick check (no chapter, `label: "Quick check"`) · S09 Fresh from the start (ch 04) ·
   S10 The full fridge (ch 05) · S11 LRU, step by step · S12 Real world (ch 06) · S13 Interview corner (ch 07) · S14 Recap (label only) · S15 Outro.
   v1 script/storyboard files that no longer match are replaced (the originals are in `legacy\v1\`).
   - **`episode.yaml`:** `look: crisp`; `branding.intro: clip`, `clip_from: 1.5`, `clip_to: 8.0`; `target_minutes: 9`; update `guide_summary` only if it no longer fits.
     Chapters: 01 The fridge idea · 02 Hits and misses · 03 The catch: old data · 04 Fresh from the start · 05 The full fridge · 06 Real world · 07 Interview.
   - `chapters.txt` must read: Hook (0:00) · 01 The fridge idea · 02 Hits and misses · 03 The catch: old data · Quick check · 04 Fresh from the start ·
     05 The full fridge · 06 Real world · 07 Interview · Recap. `export` lists only scenes with a `chapter:`, so add the rest by hand as in EP02 v4.
   - Keep the lexicon entries (UncodeDev, Redis, Memcached). Known traps (LESSONS-EP03): a lone "A" → "eigh" via `say:` (S13),
     "T T L" / "L R U" / "C D N" spelled as letters, "toy numbers", "cache" heard as "cash" by Whisper (`asr:`).
3. **Voice:** Kokoro `af_heart`, speed 1.0, `sentence_pause` **0.7** with `pause_per_sentence: true` (EP02 v4 setting).
   Measure the pace: about 172 wpm overall is the target; list scenes above 180 wpm in the report.
4. **Storyboard / specs** — `captions: off` on **every** scene. Reuse existing scene types and kit components wherever possible.
   **Two pictures only:**
   - **(a) The kitchen: home, fridge, store.** New small kit component (suggested name `FridgeStory`; props-driven, deterministic, `timeline()` hook, tests)
     with simple flat line shapes in the crisp style, no cartoon people. Views needed: `trip` (S03: home + fridge + store on one line, a dot makes the
     long trip, then the short one; then the labels change store → Database, fridge → Cache) and `shelves` (S10: 3-shelf fridge fills, a new item waits,
     the longest-untouched item leaves, shelves become 3 cache slots). Reuse it for the fridge glow at the end of S01.
   - **(b) `CacheFlow`: App → Cache → Database**, the one fixed picture for S04–S07, S09 and S11, in `crisp`. It was designed for `vivid` last, so check
     it on full-size stills in `crisp` first: empty-looking App box, readable cards, `corner`/`pills` styling. Fix legibility in the kit, without
     changing how `vivid` renders (v1 must stay reproducible).
   - Per scene:
     - S01: database price flips $40 → $35 ("saved"), a simple shopper page still shows $40, refresh, still $40; the fridge glows in on "It's your fridge."
       Tag "saved $35, still shows $40?". The stage must not hint at the answer (no cache box yet).
     - S02: channel intro clip exactly as EP02 v4 (`props: {}`); it replaces the episode title card.
     - S03: badge "EP 03 · Caching" + timed "Free PDF guide ↓" pill on the welcome/PDF sentences; "50 ms" vs "1 ms" with "toy numbers"; tag "keep a copy close by".
       The stage must not be empty during the welcome (EP02 fresh-eyes finding).
     - S04: counter "hits 2 / 4", then "hit ratio 50%".
     - S05: steps 1–4 on the arrows; small echo line "fridge → store → fill → pour"; "COLD" tag on an empty cache; tag "check the fridge first".
     - S06: grey "OLD" on the $40 card; tag "fast, but old". S07: Fix 1 (TTL ring empties), `reset`, Fix 2 (delete on write);
       tags "1 · put a date on it" and "2 · toss it when it changes".
     - S08: `FlipCards` with one card (as EP02 S09), "Pause & think" hold ≈ 90 f, answer "Up to 60 seconds".
     - S09: write-through (one write, two arrows, both $35, "2 writes"), then `reset` and write-back (dashed late arrow); tag "deliver to both".
     - S11: use `cache_init` with `at:` anchors for shoe, hat, bag (three misses do not fit the spoken pace), then the events; pointer on the oldest.
     - S12: 3 cards (Browser · CDN near you · Redis / Memcached "← EP02"), then the stampede: many requests hit the database (coral), then one goes and
       the rest wait; tag "send one, others wait". A graph scene or a second beat is fine; say which.
     - S13: 3 FlipCards. S14: StepList checklist with **3** items.
     - S15 Outro: `background: clip` (`outro-loop.mp4`), card "Thanks for watching" + `doc` pill "Free PDF guide ↓" (timed), Like, Share,
       **Subscribe (bell, pulse)**. **≥ 20 s of end-screen space** after the last call to action (EP02 v4 used `tail` 570 f); right side free.
   - **Story checks (`expect:`) that must pass:**
     - S04 (shoe, shoe, hat, shoe, cache starts empty): miss, hit, miss, hit → **2 hits of 4**.
     - S06: database $35, the read is served **$40**, shoe is stale.
     - S07: after expiry the next read is a miss served **$35**; after `reset` and delete-on-write the next read is a miss served **$35**.
     - S09: after write-through the next read is a **hit** served **$35**.
     - S11 (3 slots, newest first): bag · hat · shoe → read shoe = hit → shoe · bag · hat → read cap = miss, **hat evicted** → cap · shoe · bag.
     - S13 Q3 by hand: A, B, C, B, D with 3 slots → **A** leaves.
   - Coral only for the overloaded database (S12). Miss, old and evicted stay neutral grey.
   - Breathing rests: ≥ 1 s (`tail`) after each chapter's key idea. Update every `at:` anchor to the new narration.
5. **Gate B — draft:** `make ep03-caching --until draft`.
   - Full-size stills of every new or restyled view before the full render.
   - **Fresh-eyes visual check** on the whole draft (frames only, an independent subagent that has not seen the script): can a newcomer follow
     fridge and store → hit/miss → old copy → two fixes → full fridge → stampede? Is every frame simple, unclipped and readable at 1080p?
     Write `renders\review\fresh-eyes.md` (keep the v1 one as `fresh-eyes-v1.md`), fix one round, re-render the changed scenes only.
   - `renders\review\watch.md`: `mm:ss — what to check` (hook, intro clip, EP/PDF pills, kitchen trip, each CacheFlow scene, quick check, shelves,
     stampede, listen spots, pace > 180 wpm, outro). Keep the v1 list as `watch-v1.md`.
   - The outro last-frame check must pass on the draft too (Like · Share · Subscribe visible, none clipped).
   - Kit tests + typecheck pass.
   - **Stop. Report (REPORT-034.md) and wait for Asiri.**
6. **Gate C — final** (after `storyboard\APPROVED`): `make ep03-caching --until final` → `renders\final\ep03-caching-v2.mp4`
   + `renders\final\youtube\captions-v2.en.srt` + `chapters.txt` (keep the old one as `chapters-v1.txt`). Final must match the approved draft.
   **Outro last-frame check must pass**; frame saved in `renders\review\`. Audio −14 LUFS; true peak target −1.5 dBTP, report the measured value.
7. **Rewrite `renders\final\youtube\upload.md`** (keep the old one as `upload-v1.md`), modelled on EP02 v4's: same title
   **"The Speed Trick Every Big App Uses (and Its Catch)"**, v2 file names, duration, new chapters, description bullets for the fridge story,
   guide link https://uncodedev-org.github.io/ep03/ (**check it answers HTTP 200**; if not, tell Asiri to push `uncodedev-guides` before the upload),
   captions `captions-v2.en.srt`, end-screen window, pinned comment. Schedule: **Fri Dec 25 2026, 8:30 PM Sri Lanka time, as a NEW upload.**
   Do not promise a next topic (EP04 is not chosen). If v1 is already on YouTube, Asiri deletes it or makes it private.
   Thumbnails: keep the current set (`thumbnail-1/2/3.png`) unless Asiri asks otherwise. The PDF guide already uses the fridge story: no change.
8. Add a "v2 remake" section to `docs/claude-project/LESSONS-EP03.md`, new components to `ENGINE-CAPABILITIES.md`, and update the
   `docs/README.md` rows for TASK-034 and EP03.

## Rules
- Delete nothing (list sizes under Cleanup). Any new visual = kit component (props-driven, tested); no code in the episode folder.
- If the intro/outro clip is missing at render time, use the fallback and say so.
- The working tree already shows two deleted old intro clips (`channel-intro-v1.webm`, `-v2.webm`); leave that alone.
- Do not commit unless Asiri asks; never push. Do not upload anything.

## Report
Short: Summary, Decisions, Problems, Questions, **Watch these** (`renders\review\index.html`), Cleanup (sizes; delete nothing).

## Gate B passed — run Gate C now (Asiri, 2026-12-23, by message)
Asiri watched the 9:15 draft (REPORT-034) and approved it as is: "I watch the video and it is really good. let's execute final task for EP03."
1. Write `storyboard\APPROVED` with `all` and a line "approved by Asiri by message 2026-12-23 (REPORT-034 draft, 9:15)".
2. REPORT-034 questions: there were no change requests, so keep everything as drafted. S07 "wrong order" stays one line, the length stays 9:15,
   and the speech spots stay as they are. Change no scene.
3. Run steps 6–8 above. The final picture and audio must be the approved draft at final settings, with the outro last-frame check passing.
   Compare a few frames of the final with the draft and state the result. Write the report as `docs/reports/episode-3/REPORT-034-final.md`.
4. Audio: the draft measured −1.3 dBTP. Keep the approved mix and do not re-master; report the measured value.
5. `chapters.txt`: check that Hook, Quick check and Recap are in it (added by hand), it starts at 0:00 and every chapter is ≥ 10 s.
6. Upload slot: **Fri Dec 25 2026, 8:30 PM Sri Lanka time**, as a new video. Prepare `upload.md` only; do not upload anything.
7. Check that https://uncodedev-org.github.io/ep03/ answers HTTP 200 and say so in the report. If it does not, put "push `uncodedev-guides`"
   at the top of the report as the one thing Asiri must do before the upload.
8. Delete nothing (the REPORT-034 cleanup list waits for Asiri), no commit, no push.

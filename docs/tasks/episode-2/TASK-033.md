# TASK-033 — EP02 remake v4: simple clock story (counting off → clock), quick check, calmer pace, channel intro + outro clips → final

Status: todo (script approved by Asiri 2026-12-21) · Depends on: REPORT-032 (EP01 v12 remake: intro clip, outro loop, last-frame check), REPORT-031, REPORT-026B · Report: `docs/reports/episode-2/REPORT-033.md` (Gate C part: `REPORT-033-final.md`)
Numbering: TASK-032 was the last task; TASK-033 is the next free number.
Read first: `CLAUDE.md`, `docs/README.md`, `docs/WORKFLOW.md`, `docs/claude-project/LESSONS-EP01.md`, `LESSONS-EP02.md`, `LESSONS-EP03.md`,
`docs/claude-project/ENGINE-CAPABILITIES.md`, `docs/tasks/episode-1/TASK-032.md` + `docs/reports/episode-1/REPORT-032.md` (the model to follow),
and the **approved script `docs/tasks/episode-2/TASK-033-script.md`** — the source of truth for narration (verbatim) and on-screen notes (`> screen:` lines).

Episode folder: `D:\my-works\video-lab\explainer-episodes\ep02-consistent-hashing\` (current: 13 scenes, final v3 7:04.5, `look: crisp`, HashZones pie visuals).

## Goal

User decision (2026-12-21): remake EP02 in the EP01 v12 content-quality style. The first EP02 ring was too hard to follow, so the story is now
two everyday pictures: **counting off in gym class** (= hash mod N) and **a 12-hour clock** (= the hash ring, "walk clockwise to the next server"),
the same clock as in the PDF guide (`companion\images\1-clock.svg` … `5-virtual.svg`). Same six people the whole way:
Alice 1, Bob 3, Chen 5, Dina 8, Farah 9, Eli 11; servers A 2, B 6, C 10; D joins at 4. ≈ 1,250 words, ≈ 8:00–8:30, 15 scenes.
Keep EP02's current look (`look: crisp`, blue + green + black, same motion graphics). **Visuals must stay VERY simple.**
Deliver v4 for the upload slot **Wed Dec 23 2026, 8:30 PM Sri Lanka time**.

## Do

Order: 1 → 5 (Gate B, draft). **Stop after the draft** and report; run 6–8 (Gate C) only after Asiri approves the draft
(`storyboard/APPROVED`, or approval by message — then write `APPROVED` yourself and say so in the report).

1. **Backup:** copy `script\`, `storyboard\` (incl. the v3 `APPROVED`), `episode.yaml`, `lexicon.yaml` to `legacy\v3\` and **move** the v3
   `storyboard\APPROVED` there, so the v3 approval does not carry over. Keep v1–v3 mp4/srt. Delete nothing.
2. **Scripts:** write `TASK-033-script.md` into `script\S01…S15` (one file per scene, narration verbatim, US spelling).
   New scene list: S01 Hook · S02 Channel intro (silent) · S03 The setup (ch 01) · S04 Counting off (ch 02) · S05 Why it breaks ·
   S06 The clock (ch 03) · S07 Adding a server (ch 04) · S08 Removing a server · S09 Quick check (no chapter, `label: "Quick check"`) ·
   S10 Unlucky spots (ch 05) · S11 Virtual nodes · S12 Real world (ch 06) · S13 Interview corner (ch 07) · S14 Recap · S15 Outro.
   Old v3 script/storyboard files that no longer match are replaced (the originals are in `legacy\v3\`).
   **`episode.yaml` chapters** (new list): 01 The setup · 02 Counting off · 03 The clock trick · 04 Add and remove · 05 Fair shares ·
   06 Real world · 07 Interview. `chapters.txt` must also show Hook (0:00), Quick check and Recap, as in the script's chapter line:
   Hook · 01 The setup · 02 Counting off · 03 The clock trick · 04 Add and remove · Quick check · 05 Fair shares · 06 Real world · 07 Interview · Recap.
   Keep/extend `lexicon.yaml` (Memcached, Cassandra, Dynamo, "UncodeDev's"); add `asr:` lines where Whisper mishears (LESSONS-EP03, REPORT-032).
3. **Voice:** Kokoro `af_heart`, speed 1.0, `sentence_pause` **0.55** with `pause_per_sentence: true` (the calmer EP01 v12 setting).
   Pace check 120–170 wpm per scene; list scenes above 180 wpm in the report.
4. **Storyboard / specs** — `captions: off` on **every** scene (CC `.srt` only). Reuse existing scene types and kit components wherever
   possible (graph/NetworkGraph, `corner_pills`, `stamp`/`badges`, CompareTable, FlipCards, StepList, Outro, ChannelIntro).
   **Drop the HashZones pie and the HashRoad line visuals** for this episode (keep the components in the kit; old episodes still use them).
   - **The clock (S06–S08, S10, S11): one clean 12-hour clock**, like the guide's `1-clock.svg`: 12 hour ticks with numbers, server pins
     (A/B/C/D, one color each), name dots (person's name next to the dot) that **walk clockwise** to their server, and the hours tinted in
     the owning server's color. Nothing else on the stage except one short memory tag and, where the script says, a counter.
     First check whether `HashRing` (TASK-020, `custom/HashRing.tsx` + `hashRingModel.ts`) can be configured to look exactly like this
     (12 integer positions, numbered ticks, walking dots). If not, add a **small `HashClock` kit component** (props-driven, tested, reuse
     `ring/simulate.ts` / `hashRingModel.ts` for ownership; deterministic) with `expect:` story checks (`owner_of`, `keys_moved`).
     Story checks that must pass:
     - S05 (mod N, remainder 0→A, 1→B, 2→C, 3→D): ÷3 → Alice B, Bob A, Chen C, Dina C, Farah A, Eli C; ÷4 → Alice B, Bob D, Chen B, Dina A,
       Farah B, Eli D → **5 of 6 moved** (only Alice stays).
     - S06: A 2, B 6, C 10 → Alice A, Bob B, Chen B, Dina C, Farah C, Eli A (Eli wraps past 12).
     - S07: D at 4 → only Bob moves (B → D): **1 of 6**.
     - S08 (back to A, B, C; B down): Bob + Chen → C; nobody else moves.
     - S10: A 1, B 2, C 3 → B owns 1 hour, C 1 hour, A 10 hours.
     - S11: 9 stickers (A, B, C × 3), placed deterministically so each server's share is close to fair (state the shares; show them in a
       small shares bar). Do not use more than 9 stickers on screen.
   - S01 Hook: graph — servers + database, a 4th server slides in, then requests flood the database (red); tag "added help, got slower?".
   - S02: channel intro clip (`channel.branding.intro: clip`, set it in `episode.yaml`, which has `intro: sting` today), exactly as EP01 v12:
     `packages/kit/public/brand/intro/channel-intro.mp4`, 1.5 s → 8.0 s, clip audio muted under our `swell`, logo + "UncodeDev" + tagline
     settle into the ring. It **replaces the episode title card** (no episode title/runtime/topic pills).
   - S03: "EP 02 · Consistent hashing" badge (the topic must be named, see REPORT-032) + timed "Free PDF guide ↓" pill on the welcome/PDF
     sentences (`corner_pills`); 3 cache boxes A B C; 6 name chips; question "Bob → which cache?".
   - S04: simple counting-off picture (plain dots/chips counting 1-2-3, no cartoon kids needed); hash machine "Bob → 3";
     "3 ÷ 3, remainder 0 → A"; memory tag "count off".
   - S05: 6-row table (÷3 vs ÷4), five rows flash "moved", "5 of 6 moved", database turns red; memory tag "re-count = everyone moves".
     CompareTable or a graph + stamp is fine; say which.
   - S07: counter "1 of 6 moved" next to a faded "5 of 6"; tag "only the neighbor moves". S08: big line
     "Counting off: almost everyone moves · Clock: about 1 in N".
   - **S09 Quick check:** `FlipCards` with one card (1-card width, as EP01 v12) + "Pause & think" hold (≈ 90 f) before the flip, no chapter.
   - S10: pizza line "10 slices vs 1 vs 1" (a simple icon/emoji-free shape or a text stamp is fine). S11 tag "more spots, fairer shares".
   - S12: 3 small cards (Caches · Databases + copies · Load balancers "← EP01"), then "Not fixed: hot keys" with a fire icon.
   - S13 Interview: 3 FlipCards (questions as in the script). S14 Recap: StepList checklist with **3** items (Recap row in chapters).
   - S15 Outro: `background: clip` with `packages/kit/public/brand/outro/outro-loop.mp4` looping for the whole scene (not dimmed);
     engine-drawn card "Thanks for watching" + actions `doc` ("Free PDF guide ↓", timed to the PDF sentence), Like, Share,
     **Subscribe (bell, pulse)**. **≥ 20 s of end-screen space** after the voice's last call to action (right side free); state the
     outro length and tail in the report.
   - **Breathing rests:** ≥ 1 s rest (`tail`) after each chapter's key idea.
   - Update every `at:` anchor to the new narration; all `expect:` checks must pass.
5. **Gate B — draft:** `python tools/studio.py make ep02-consistent-hashing --until draft`.
   - **Fresh-eyes visual check** on the whole draft (frames only, an independent subagent that has not seen the script): can a newcomer
     follow counting off → why it breaks → the clock → add/remove → quick check → unlucky spots → virtual nodes? Is every clock frame
     simple (no clutter, nothing clipped, labels readable at 1080p)? Write `renders\review\fresh-eyes.md`, fix one round, re-render the
     changed scenes only.
   - `renders\review\watch.md`: `mm:ss — what to check` (intro clip, EP/PDF pills, gym count-off, 5-of-6 table, every clock scene,
     quick check, pace > 180 wpm, outro pills on the loop background).
   - The outro last-frame check must pass on the draft too (Like · Share · Subscribe visible, none clipped).
   - **Stop. Report (REPORT-033.md) and wait for Asiri.**
6. **Gate C — final** (after `storyboard\APPROVED`): `make ep02-consistent-hashing --until final` → `renders\final\ep02-consistent-hashing-v4.mp4`
   + `renders\final\youtube\captions-v4.en.srt` + `chapters.txt` (new times; also sync the copy in `youtube\` if export does not,
   keeping the old one as `chapters-v3.txt`). **Outro last-frame check must pass** (Subscribe pill visible); save the frame as
   `renders\review\ep02-consistent-hashing-v4-lastframe.png`. Audio −14 LUFS / −1.5 dBTP as before.
7. **Update `renders\final\youtube\upload.md`** (keep the old one as `upload-v3.md`): title stays **"The Hashing Trick That Lets Big Systems Scale"**;
   file names v4, duration, new chapters (incl. Hook/Quick check/Recap), description bullets rewritten for the new story (counting off,
   the clock, add/remove, unlucky spots + virtual nodes, real world + hot keys, 3 interview questions), PDF guide link
   https://uncodedev-org.github.io/ep02/ (check it still answers HTTP 200), "Next: Caching (Sun Dec 27)", end screen = last ≥ 20 s,
   captions `captions-v4.en.srt`. Schedule: **Wed Dec 23 2026, 8:30 PM Sri Lanka time, as a NEW upload.** Note for Asiri: YouTube cannot
   swap the file of an uploaded video; if v3 is already uploaded/scheduled, Asiri deletes it or makes it private.
   Thumbnails: keep the v3 YouTube set (`youtube\thumbnail-1/2.png`) unless Asiri asks otherwise; note that the old thumbnails show the pie ring.
8. Add `docs/claude-project/LESSONS-EP02.md` notes on what changed (clock instead of pie, gym count-off) and update the
   `docs/README.md` row for TASK-033.

## Rules
- Delete nothing (old renders, stems, v1–v3 files stay; list sizes under Cleanup).
- Any new visual = kit component (props-driven, tested); no code in the episode folder. Kit tests + typecheck must pass.
- If the intro/outro clip is missing at render time, use the fallback (logo sting / orb background) and say so.
- Do not commit unless Asiri asks; never push.

## Report
Short: Summary, Decisions, Problems, Questions, **Watch these** (`renders\review\index.html`), Cleanup (sizes; delete nothing).

## Gate B passed — run Gate C now (Asiri, 2026-12-21, by message)
Asiri watched the 8:38 draft (REPORT-033) and approved it as is: "That is really cool … we are good execute final execution."
1. Write `storyboard\APPROVED` with `all` and a line "approved by Asiri by message 2026-12-21 (REPORT-033 draft, 8:38)".
2. REPORT-033 questions: there were no change requests, so keep everything as drafted. That means `sentence_pause` 0.7, the respellings,
   count-off colours = count mod N, the guide's sticker hours in S11, and the StepList drift cap as a shared kit fix. Change no scene.
3. Run steps 6–8 above. The final picture and audio must be the approved draft at final settings, with the outro last-frame check passing.
   Write the Gate C report as `docs/reports/episode-2/REPORT-033-final.md`.
4. Upload slot: **Wed Dec 23 2026, 8:30 PM Sri Lanka time**, as a new video. Upload settings are discussed with Asiri later, so just
   prepare `upload.md`; do not upload anything.
5. In LESSONS-EP02 (step 8), record that this remake is the **default way to make every upcoming episode**: approved plain script with
   everyday pictures → this task's 3-gate flow → fresh-eyes check → final. Also record that Asiri runs it in Claude Code with Opus at high effort.
   Add the same note to `docs/claude-project/PROJECT-CONTEXT.md`.

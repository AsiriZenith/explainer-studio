# REPORT-033 — EP02 remake v4: counting off + one clock (Gate B draft)
Task: docs/tasks/episode-2/TASK-033.md · Date: 2026-12-21 · Status: partial (steps 1–5 done; **stopped at Gate B**, waiting for Asiri)

## Summary
- Draft v4 rendered: `renders\ep02-consistent-hashing-draft.mp4`, **8:38** (15,539 f), −14.1 LUFS / −1.1 dBTP. Has 15 scenes, 7 chapters plus Hook, Quick check and Recap, and `captions: off` everywhere.
- The story runs on two pictures only. Gym **counting off** is hash mod N (S01, S03–S05). **One 12-hour clock** is the hash ring (S06–S08, S10, S11). Each needs a new small kit component: `CountOff` and `HashClock`. HashClock runs on the existing `ring/simulate.ts`, which I extended with fixed positions on a 12-hour clock.
- All story checks pass in the build, so the screen agrees with the narration. S05: ÷3 and ÷4 owners, 5 of 6 moved. S06: owners. S07: 1 of 6, Bob B → D. S08: D leaves 1, B down 2, Bob and Chen go to C. S10: 10/1/1 h. S11: 4/4/4 h.
- An independent fresh-eyes reviewer (frames only, no script) followed the story. It found 2 real problems, both fixed and re-rendered: the empty S03 opening, and count-off colours that contradicted "3 ÷ 3 → A". Its 3 other main points were checked and are not bugs. See `renders\review\fresh-eyes.md`, including the response table.
- Kit: 238 tests pass (24 new in `test/task033.test.ts`); typecheck 0 errors (kit and studio). The outro last-frame check passes on the draft (3 pills).

## Deliverables
- Episode folder `D:\my-works\video-lab\explainer-episodes\ep02-consistent-hashing\`:
  - `legacy\v3\`: backups of script, storyboard, audio, episode.yaml, lexicon.yaml, alignment.json, and the v3 `APPROVED`, which I moved there.
  - `script\S01…S15`: verbatim from TASK-033-script.md (1,246 words). Some scenes have `say:` lines: "eigh" for server A, "Ee-lie" for Eli, "Un-code Dev's". Three scenes have `asr:` lines: S03, S07, S08.
  - `episode.yaml`: new chapters 01–07.
  - `lexicon.yaml`: Memcached, UncodeDev('s), Eli. Cassandra and Dynamo are read correctly and need no entry.
  - `storyboard\S01…S15`, `README.md` and `decisions.md`. The v3 `REVIEW.md` was identical to its legacy copy and was removed from storyboard; it is still in `legacy\v3\storyboard\`.
  - `renders\review\`: `watch.md`, `fresh-eyes.md` with the frames in `fresh-eyes-frames\`, `ep02-draft-lastframe.png`, and `index.html`.
- Kit, all uncommitted:
  - New: `src/custom/HashClock.tsx`, `clockModel.ts`, `CountOff.tsx`, `countOffModel.ts`, and `test/task033.test.ts`.
  - Changed: `src/ring/simulate.ts` (`size`, fixed `pos`, event `move`), `src/ring/checks.ts` (`hours` check), and `src/spec/schema.ts`, `custom.ts`, `build.ts`, `src/custom/registry.ts`.
  - Changed: `src/custom/StepList.tsx`. It gets an item `icon: fire`, and the list-mode drift is now capped at 60 px.

## Decisions
1. **`sentence_pause` is 0.7, not the 0.55 the task asked for.** At 0.55 this plain script measured 178 wpm (EP01 v12: 169). At 0.7 it measures **172 wpm overall**. Scenes above 180: **S09 181, S11 181**. Scenes at 171–180: S01 177, S10 178, S05 175, S14 175, S15 174, S06 173. The cost is about 15 s of length.
2. **HashClock is a new component, not HashRing.** HashRing places points by a 0–99 toy hash, so it cannot pin "Alice at 1, A at 2". HashClock reuses `simulateRing` with `size: 12` and fixed positions, so owners, moves and hours all come from the same simulation and the same `expect:` checks. HashZones and HashRoad are dropped from the episode but stay in the kit.
3. **S05 uses the `CountOff` table, not CompareTable.** CompareTable allows at most 5 rows and has no per-row "moved".
4. **Colours:** A teal, B blue, C gold, D orchid. Coral is only for the flooded database and the "slower?" and "10 slices" accents. Server B "goes down" is drawn grey with "down", so the clock stays calm.
5. **Gym dots show the number each kid calls (1-2-3), but their colour is the count mod N.** This is the fresh-eyes fix: the "3" dot is A's teal, like 3 ÷ 3 → remainder 0 → A. The re-count changes 7 of 9 colours, which matches "almost everyone ends up on a different team".
6. **S11 stickers use the guide's exact hours:** A 1·4·8, B 2·6·9, C 3·7·11, giving 4/4/4. Some people therefore sit on a pin's hour ("C Bob"). I kept it, because the scene is about shares, not walks.
7. **S15 tail is 570 f.** The outro is 45.1 s. "Subscribe" starts at 8:15.8 and the video ends at 8:38.0, leaving **22.1 s** of end-screen space (21.6 s before the 0.5 s fade). With 540 f it would have been only 20.6 s including the fade.
8. **StepList changes are a shared kit change.** The new `icon: 'fire'` option is used for "Not fixed: hot keys". The list-mode drift is capped (`LIST_MAX_RISE = 60`); in S12, a 43 s list scene, row 1 had drifted 144 px into the chapter label. EP01 and EP03 StepList scenes will re-render on their next render: the code changed, and a list scene longer than about 19 s now stops rising.
9. The intro and outro clips were present (`brand\intro`, `brand\outro`), so no fallback was used.

## Problems
- **Length is 8:38**, against the target of 8:00–8:30. This comes from `sentence_pause` 0.7 plus the 22 s end screen. At 0.55 it would be about 8:20 but 178 wpm.
- **Whisper transcribes some words differently from the script.** I believe the speech is right; please listen once:
  - S03: "Un-code Dev's" and "cache", which Whisper heard as "cash".
  - S07: "be at six".
  - S08: "about one in N", which Whisper wrote as "1 &N".
  - The S04 `asr` line was removed: the "see you next week" hallucination from the 0.55 take is gone.
- **The empty-stage lint still lists 36 spots.** They are slow stretches, not blank frames, for example S10 "A is overloaded…" (8.6 s) and S12 hot keys (10.6 s). These are listed on the review page.
- Fresh-eyes points I kept as they are:
  - B going down has no "moved" counter; the script puts the one-line comparison there.
  - S01 says "drowning" and S05 says "flooded". S01's tag echoes the voice at that moment.
  - Hot keys get an icon only.
- Unrelated uncommitted TASK-032 changes are still in the working tree. I left them alone.

## Questions
1. Keep `sentence_pause` 0.7 (172 wpm, 8:38), or go back to 0.55 (178 wpm, about 8:20)?
2. Do the respellings sound right: "Un-code Dev's", "Ee-lie" (Eli), "eigh" (server A)?
3. Gym colours = count mod N, so the "3" dot is teal (A): OK?
4. Keep the guide's sticker hours in S11, with some names on pin hours, or nudge the pins half an hour clockwise?
5. Is the StepList list-drift cap OK as a shared fix? It changes EP01 and EP03 list scenes if they are ever re-rendered.

## Watch these
Open `D:\my-works\video-lab\explainer-episodes\ep02-consistent-hashing\renders\review\index.html` and the draft
`D:\my-works\video-lab\explainer-episodes\ep02-consistent-hashing\renders\ep02-consistent-hashing-draft.mp4`. Timestamps are in
`renders\review\watch.md`. The key points:
1. 00:00: the hook. D joins, the lines swing, the database floods.
2. 00:29–00:45: the badge, the PDF pill, and the boxes landing on "many servers". Listen to "Un-code Dev's".
3. 01:20–02:30: count-off colours, the machine "3 ÷ 3 → A", and the 6-row table with "5 of 6 moved".
4. 02:33–03:20: the clock walks. Listen to "eigh" and "Ee-lie".
5. 03:26: D joins and only Bob flashes, "1 of 6".
6. 03:54–04:20: D leaves, B goes down, then the big line.
7. 04:57: the pins slide to 1-2-3, giving 10/1/1.
8. 05:20: the stickers, giving 4/4/4.
9. 05:50: the hot-keys fire icon.
10. 07:52–08:38: the outro end-screen space. The last frame is saved in `renders\review\ep02-draft-lastframe.png`.

Approve with `storyboard\APPROVED` or by message. Then Gate C runs steps 6–8: final v4, captions-v4, chapters.txt, upload.md, LESSONS-EP02.

## Effort log
| Step | Time |
|---|---|
| Backup and scripts | ~30 min |
| Voice, two takes (0.55 → 0.7) plus the speech-check fixes | ~1 h |
| HashClock, CountOff, simulate/checks extensions and tests | ~3 h, reusable |
| Specs | ~1 h |
| Draft renders, 2 × ~15–19 min | |
| Fresh-eyes round | ~30 min |

## Cleanup (nothing deleted except the duplicate noted above)
| Path (`…\ep02-consistent-hashing\`) | Size | Note |
|---|---|---|
| `legacy\v3\` | 18 MB | new v3 backup |
| `renders\ep02-consistent-hashing-draft.mp4` | 37 MB | v4 draft (overwrote the older draft file, as `make` does) |
| `renders\scenes-draft\` · `renders\qa-draft\` · `renders\audio-draft\` | 25 · 34 · 380 MB | draft chunks, QA stills, stems |
| `renders\review\` | 24 MB | review page, fresh-eyes frames, last frame |
| `renders\final\` · `renders\scenes\` · `renders\audio\` · `renders\ep02-consistent-hashing.mp4` | 269 · 75 · 311 · 84 MB | v1–v3 outputs, kept |
| `build\` | 461 MB | cache (bundle, voice, align), kept |

## Proposed next step
After approval, run Gate C (steps 6–8). No commit until Asiri asks.

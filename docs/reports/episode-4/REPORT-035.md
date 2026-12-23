# REPORT-035 — EP04 Database Replication (Gate B draft)
Task: docs/tasks/episode-4/TASK-035.md · Date: 2026-12-23 · Status: partial (steps 1–6 done; **stopped at Gate B**, waiting for Asiri)

## Summary
- Draft rendered: **9:45** (17,548 f), −14.1 LUFS / −1.3 dBTP, 15 scenes, `look: crisp`, `captions: off`. Intro and outro clips were present, no fallback used.
- Two pictures: the class notebook (new `NotebookStory`: S01, S03, S04, S12) and one fixed app picture (new `ReplicaFlow`: S05–S07, S09–S11).
- All story checks from the task pass. The rows come from a small simulation, never placed by hand.
- An independent fresh-eyes reviewer (frames only) followed the story and answered "where did order 10 go?" correctly. The hook does not give it away. One fix round done; I checked the fixes on stills, without a second fresh-eyes pass.
- Kit tests: 276 passed, 1 skipped. Typecheck: 0 errors. Outro last-frame check: 3 pills, complete.
- **PDF guide is ready for you to push** in `D:\my-works\video-lab\uncodedev-guides` (page `ep04\index.html` + home card). The PDF is byte-identical to the approved one. Nothing committed or pushed there.

## Decisions
1. **S10 keeps the "what if…" label to its end**, so its order 10 is not mistaken for the lost one.
2. **"The fix" in S10 goes back to the moment of the cut.** The bad and the good ending start from the same place.
3. **S09 opens with "don't wait" and ends with "only the old primary had order 10".** The second is an extra memory tag that was not in the task: the answer to the hook had no words.
4. **S11 backup holds orders 1–8**, not 1–10: "last night" is older.
5. **S12 shows three cards** (PostgreSQL and MySQL apart). GitHub's writes are neutral, not coral, and nothing says data was lost.
6. **Two interview answers and the quick-check answer are shortened on the cards** to stay within two lines. The voice is unchanged.

## Problems
- **Length is 9:45**, above the 9–9.5 min target. About 23 s of it is end screen.
- **I cannot listen.** The speech check (Whisper) differed on six scenes (S03, S05, S09, S10, S12, S14). Most were spellings ("writes" / "rights"), but it also heard an extra word near the end of S05 and S14. Shorter clips came out clean, so I recorded its version as `asr:`. Please listen to the spots in the watch list.
- **Pronunciation is fixed in `lexicon.yaml`** for asynchronous, PostgreSQL, RDS, failover, 2018 and "just read a copy". Not a word of the script changed.
- No scene is above 180 wpm. The fastest is S10, 179.
- Left as they are: the header "The primary dies" stays on during S10 and S11 (chapters come from the task); quiet stretches in S08, the recap and the outro (shared layouts).
- EP01–EP03: 13 stills from today's code match the exported videos apart from video compression. This is not a pixel-identical test.
- No thumbnail pictures yet: the episode has no `youtube\` folder.

## Questions
1. Is 9:45 fine?
2. Do you approve the draft for the final render?

## For you to verify
- Draft: `D:\my-works\video-lab\explainer-episodes\ep04-database-replication\renders\ep04-database-replication-draft.mp4`
- Watch list: `D:\my-works\video-lab\explainer-episodes\ep04-database-replication\renders\review\watch.md`
- Fresh-eyes notes: `D:\my-works\video-lab\explainer-episodes\ep04-database-replication\renders\review\fresh-eyes.md`
- Last frame: `D:\my-works\video-lab\explainer-episodes\ep04-database-replication\renders\review\ep04-draft-lastframe.png`
- Guide page: `D:\my-works\video-lab\uncodedev-guides\ep04\index.html`
- To approve: write `D:\my-works\video-lab\explainer-episodes\ep04-database-replication\storyboard\APPROVED`, or say so in a message.

## Watch these
Open `D:\my-works\video-lab\explainer-episodes\ep04-database-replication\renders\review\index.html`. Key moments:
00:02 hook · 00:57 one notebook · 01:25 copies · 02:14 more readers · 02:50 one line behind · 03:33 wait or not · 04:18 quick check · 04:48 the primary dies · 05:39 two writers · 06:26 not a backup · 07:14 GitHub · 09:21 end screen.

## Cleanup
Nothing was deleted. Safe to delete after approval:
- this episode: `renders\audio-draft` 429 MB, `renders\scenes-draft` 27 MB, `renders\qa-draft` 18 MB, `renders\review\fresh-eyes-frames` 13 MB
- `.cache\v1check` 1.3 GB, `.cache\bundle-e3` 223 MB, `.cache\s1` 75 MB (from TASK-034)
- `C:\Users\Dell\AppData\Local\Temp\claude\s\194736100877\scratchpad` 1.9 GB (my stills and test bundles)

Kit and docs changes are uncommitted. Two old intro clips (`channel-intro-v1.webm`, `-v2.webm`) were already missing from the working tree when I started; I left that alone. Nothing was pushed or uploaded.

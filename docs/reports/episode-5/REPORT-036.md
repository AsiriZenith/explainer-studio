# REPORT-036 — EP05 Database Sharding (Gate B draft)
Task: docs/tasks/episode-5/TASK-036.md · Date: 2026-12-23 · Status: partial (steps 1–6 done; **stopped at Gate B**, waiting for Asiri)

## Summary
- Draft rendered: **9:46** (17,578 f), −14.1 LUFS / −1.4 dBTP, 15 scenes, `look: crisp`, `captions: off`. Intro and outro clips were present, no fallback used.
- Two pictures: receipt drawers (new `DrawerStory`: S01, S03, S04, S05, S12) and one fixed app picture (new `ShardFlow`: S06, S07, S09–S11). Drawer 1, 2, 3 and Shard 1, 2, 3 sit in the same places.
- All story checks from the task pass. Who goes where comes from a small simulation (`packages/kit/src/sharding/`), never placed by hand.
- An independent fresh-eyes reviewer (frames only) followed the story, and answered "why is only one database busy?" and "what moves when drawer 4 arrives?" correctly. The hook does not give it away. One fix round done and 10 scenes re-rendered; I checked the fixes on stills and in the new video, without a second fresh-eyes pass.
- Kit tests: 293 passed, 1 skipped. Typecheck: 0 errors. Outro last-frame check: 3 pills, complete.
- **PDF guide: step skipped.** Its status line still says "draft, waiting for Asiri's review", so nothing was published to the guides site.

## Decisions
1. **S05: the new December receipts fade back** when the voice says the old data was even. Otherwise "even data is not even work" stands over 4 / 4 / 12.
2. **S07 numbers are $400 + $350 + $250 = $1,000**; Shard 2 is the slow one.
3. **S09: customers 1 and 13 both go into folder 1.** The script names only 13; two customers show what a folder is.
4. **S10 opens with "a smaller example: three drawers"**, because S09 ends with four. Leo starts with $5. The label becomes "what if… $10 is missing" after the crash.
5. **S11: "try these first", and "last" on the Sharding step.** Not in the task; the reviewer missed it.
6. **S12: "the folder trick" chip** ties Notion's pieces to the folders.
7. **Card texts are shortened** in the interview and the quick check to stay within two lines. The voice is unchanged.
8. The longer tag in S04 needed a limit of 46 characters; it is raised only for the two new components.

## Problems
- **Pace: S07 is 183 wpm**, above the 180 limit. S08 is exactly 180. All others are 142–176. Slowing S07 needs a new voice take for that scene only.
- **I cannot listen.** The speech check (Whisper) differed on six scenes: S03, S06, S09, S10, S12, S13. S03 was a real mistake ("database" read as "dare base") and is fixed. The rest look like spellings (Maya / "Meyer", Vitess / "Vitesse", write / right, "$10"), plus an extra "all" at the end of S09; a short clip of that ending came out clean. Those are recorded as `asr:`. Please listen to the spots in the watch list.
- **Pronunciation is fixed in `lexicon.yaml`** for UncodeDev, Vitess, 2010, 2021, "database sharding" and resharding. Not a word of the script changed.
- Left as they are: the header "Adding a drawer" stays on during S10 and S11 (chapters come from the task); three receipts stand still for about 12 s during the welcome; the lower half of the recap is empty (shared layout).
- EP01–EP04: 16 stills from today's code match the exported videos apart from video compression. This is not a pixel-identical test. The episode folders were not touched.
- No thumbnail pictures yet.

## Questions
1. S07 at 183 wpm: keep it, or slow it down?
2. Do you approve the draft for the final render?
3. Do you approve the PDF guide?

## For you to verify
- Draft: `D:\my-works\video-lab\explainer-episodes\ep05-database-sharding\renders\ep05-database-sharding-draft.mp4`
- Watch list: `D:\my-works\video-lab\explainer-episodes\ep05-database-sharding\renders\review\watch.md`
- Fresh-eyes notes: `D:\my-works\video-lab\explainer-episodes\ep05-database-sharding\renders\review\fresh-eyes.md`
- Last frame: `D:\my-works\video-lab\explainer-episodes\ep05-database-sharding\renders\review\ep05-draft-lastframe.png`
- To approve: write `D:\my-works\video-lab\explainer-episodes\ep05-database-sharding\storyboard\APPROVED`, or say so in a message.

## Watch these
Open `D:\my-works\video-lab\explainer-episodes\ep05-database-sharding\renders\review\index.html`. Key moments:
00:17 one busy database · 01:07 copies · 01:30 split · 02:23 December · 02:57 a better key · 03:50 sales today · 04:34 quick check · 04:52 9 of 12 move · 05:16 3 of 12 move · 05:58 the missing $10 · 06:34 do it last · 07:35 Notion · 09:26 end screen.

## Cleanup
Nothing was deleted. Safe to delete after approval:
- this episode: `renders\audio-draft` 430 MB, `renders\scenes-draft` 27 MB, `renders\qa-draft` 19 MB, `renders\review\fresh-eyes-frames` about 60 MB
- `.cache\v1check` 1.3 GB, `.cache\bundle-e3` 223 MB, `.cache\s1` 75 MB (from TASK-034)
- `C:\Users\Dell\AppData\Local\Temp\claude\s\551654832172\scratchpad` 1.4 GB (my stills and test bundles)

Kit and docs changes are uncommitted. Nothing was pushed or uploaded.

# REPORT-034 — EP03 remake v2: one fridge story (Gate B draft)
Task: docs/tasks/episode-3/TASK-034.md · Date: 2026-12-23 · Status: partial (steps 1–5 done; **stopped at Gate B**, waiting for Asiri)

## Summary
- Draft v2 rendered: **9:15** (16,659 f), −14.1 LUFS / −1.3 dBTP, 15 scenes, `look: crisp`, `captions: off`.
- Two pictures: the kitchen (new kit component `FridgeStory`: S01, S03, S10, S12) and App → Cache → Database (`CacheFlow`: S04–S07, S09, S11).
- An independent fresh-eyes reviewer (frames only) could follow the story, and the hook does not give the answer away. It listed 12 problems: 6 fixed, 3 partly, 3 left as they are. One round, as the task says. I checked the fixes on stills; there was no second fresh-eyes pass.
- Checks on the final code: kit 253 passed, 1 skipped (as before); typecheck 0 errors; outro check passes (3 pills). v1 stays reproducible: 22 of 22 `vivid` stills are pixel-identical.
- The intro and outro clips were present, so no fallback was used.

## Decisions
1. **S12 stampede is a second beat inside `FridgeStory`, not a graph scene.** It keeps the same fridge and store. Coral appears only there.
2. **S09 write-back now shows the crash:** the late write is lost and the database stays at $40. Before, both sides ended at $35 under the words "change lost".
3. **S10 uses lamp, cup, book and pen**, so it is not mistaken for S11's shoe, hat, bag and cap.
4. **Name chips** "cache-aside", "write-through" and "write-back" appear when the voice says them.
5. **S01 lead is 15 frames, not 12.** The voice-offset check stopped the render with S01 at −2.85 frames. The voice was in the right place (measured 12.0). The check looks 15 frames before the voice, which does not exist when the lead is 12. I changed the lead (+0.1 s) and left the check alone; any scene 1 with a lead below 15 will hit it again.
6. Kit changes are opt-in or `crisp` only (caption underline, tags, crash, price in the App box).

## Problems
- **Length is 9:15**, against `target_minutes: 9`. This includes about 23 s of end screen.
- Pace is 173 wpm (target about 172). Above 180: **S11, 181**.
- **I cannot listen.** Whisper wrote "cash" for cache, "tie" for toy, and a stray "Edge." after S01 (≈00:27). I set `asr:` for 8 scenes on the belief that the speech is right. Please listen to those spots.
- Left as they are: "wrong order" in S07 (03:53) is one line over a still picture; the S14 recap is top-heavy and starts empty.
- The empty-stage lint still lists slow stretches, the longest in S08 (10.6 s). They are on the review page.

## Questions
1. S07 "wrong order": is one line enough, or should I build a small two-writer picture?
2. Is 9:15 fine?
3. Do you approve the draft for the final render?

## For you to verify
- Draft: `D:\my-works\video-lab\explainer-episodes\ep03-caching\renders\ep03-caching-draft.mp4`
- Watch list: `D:\my-works\video-lab\explainer-episodes\ep03-caching\renders\review\watch.md`
- Fresh-eyes notes: `D:\my-works\video-lab\explainer-episodes\ep03-caching\renders\review\fresh-eyes.md`
- Last frame: `D:\my-works\video-lab\explainer-episodes\ep03-caching\renders\review\ep03-draft-lastframe.png`
- To approve: write `D:\my-works\video-lab\explainer-episodes\ep03-caching\storyboard\APPROVED`, or say so in a message.

## Watch these
Open `D:\my-works\video-lab\explainer-episodes\ep03-caching\renders\review\index.html`. Key moments:
00:01 hook · 00:49 kitchen trip · 01:29 hit and miss · 02:49 old copy · 03:21 two fixes · 04:08 quick check · 05:09 write-back crash · 05:23 shelves · 05:55 LRU · 06:55 stampede · 08:52 end screen.

## Cleanup
Nothing of yours was deleted. I removed only my own strays: three PNGs in the repo root, a partial `.remotion` download, and review frames I had made from the wrong (v1) file.
Safe to delete after approval:
- `.cache\v1check` 1.3 GB, `.cache\bundle-e3` 223 MB, `.cache\s1`–`s5`, `fin` and sheets 206 MB
- episode folder: `renders\audio-draft` 407 MB, `renders\review\fresh-eyes-frames-v2` 31 MB, `renders\ep03-caching-draft-v1.mp4` 31 MB

Keep `legacy\v1` (21 MB). Kit changes are uncommitted; nothing was pushed or uploaded.

Run `git switch master` before the next episode or course run.

# REPORT-040: short `short-02-pizza`, "The pizza problem" (draft)
Task: docs/tasks/shorts/TASK-040.md · Date: 2026-12-30 · Status: draft ready, waiting for Asiri (sections 1 to 4 done, section 5 not started)

## Summary
- The draft is ready: 1080 × 1920, 30 fps, **39.7 s**, -14.0 LUFS, true peak -1.6 dBTP. That is inside 30 to 40 s, but longer than "about 35 s".
- One picture all the way: pizza, three friends who turn into servers, then the EP02 12-hour clock. The voice is the script word for word.
- A reviewer who saw only frames told the story correctly. They had to guess **why** A got ten slices. I then added colored arrows round the pizza; that version has not had a second fresh viewer.
- I could not listen to it. Everything about the sound is measured, not heard.

## What is new
- **`PizzaShare`** (tall): a small model decides who gets which slice. Each friend has a spot and takes the slices back to the spot before it, so 4/4/4 and 10/1/1 are computed. The `expect:` checks of the task are in the storyboard.
- **Shorts motion kit** (`packages/kit/src/shorts/`), for every future short: big words popping in word by word, push-in with zoom and whip between beats, moving background, loop ending, and a set of three sounds (whoosh, pop, click).
- **`HashClock`:** its ticks and pins can now be reused. EP02 looks as before.
- **Audio master (`tools/studio/render.mjs`):** if a mix comes out above -1.5 dBTP, the limiter is now lowered and run again. This draft first measured -1.4. Mixes already inside the limit are not changed.

## Checks
| Check | Result |
|---|---|
| Story checks (4/4/4, 10/1/1, A overloaded, fair after the fix, 12 hour ticks) | pass |
| Static stretches and sudden jumps, all frames | none found |
| Loop: last frame to first | 0.60 (a normal frame step is 0.55) |
| Pace with the silent holds | 128 to 178 words a minute |
| Safe area, one still per scene | nothing important outside |
| 360 px width | big words and counts readable; the user icons and clock numbers are small and faint |
| Kit tests, Python tests, Node tests, type check | 958 (1 skipped), 51, 6: all pass |
| Short 01 and EP02 stills, old engine against new | all 7 Short 01 identical; EP02 identical except two chapter titles in motion (1 brightness level apart, a known effect) |

## Decisions
1. **Letters and counts.** Besides the big words, each friend carries A, B or C and a slice count. Without them the story did not work with the sound off.
2. **After the fix the count says 4**, meaning four slices' worth, although each server now has 12 thin ones. It pays off "4 each?".
3. **Silent holds** in S02, S03, S05, S06 and S07; voice speed stays 1.0. They are why it is 39.7 s.
4. **S02 `asr:` line:** the speech check wrote "for" for "four". Please check it by ear.
5. **Two pins per server on the clock**, to hint at virtual nodes.

## Problems
- No big words while the cuts slide (0:07 to 0:09), while A drowns (0:19 to 0:23) and while the clock forms (0:32 to 0:37). This follows the script.
- The clock arrives without words, and the reviewer did not see why a clock.
- One run of the still comparison was stopped because the computer was low on memory (2 of 32 GB free). I ran it again in small parts; it is complete.

## Questions
1. Is 39.7 s all right, or should I shorten the holds and the ending to get nearer 35 s?
2. Do you want big words on the quiet parts, for example "Overloaded!" (S05) and "Virtual nodes" (S07)? That changes the approved script.
3. Upload day: my suggestion is the next free channel day, Friday 1 January 2027, 8:30 PM Sri Lanka time. Is that right?

## Watch these
1. `D:\my-works\video-lab\explainer-episodes\shorts\short-02-pizza\renders\review\index.html`: video, scenes and the list of moments to check. Watch on a phone too, twice in a loop, with sound.
2. `D:\my-works\video-lab\explainer-episodes\shorts\short-02-pizza\renders\review\fresh-eyes.md`: what the reviewer said and what I changed.
3. `D:\my-works\video-lab\explainer-episodes\shorts\short-02-pizza\renders\review\safe-area\`: one picture per scene with the button areas in red.

## Cleanup
No episode content or old work deleted. I removed only three folder links I had made myself for the comparison (the folders they pointed to are untouched).
- Short folder: 488 MB (`build` 352 MB, `renders` 134 MB, of it `renders\review` 70 MB).
- `.cache\look-regression`: 825 MB (old comparison pictures and this task's).
- `.cache\t040-ref`: 59 MB, a copy of the code before this task.
- Both `.cache` folders are not in git and can be deleted with your OK.

## Next step
After your OK (`storyboard\APPROVED` or a message): section 5 (final, captions file, upload text, `LESSONS-SHORTS.md`, `ENGINE-CAPABILITIES.md`). I have not started it.

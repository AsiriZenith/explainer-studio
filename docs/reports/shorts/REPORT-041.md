Run `git switch master` before the next episode or course run.

# REPORT-041: short `short-03-pay-twice`, "Idempotency: How to Retry Without Paying Twice" (draft)
Task: docs/tasks/shorts/TASK-041.md · Date: 2026-12-31 · Status: draft ready, waiting for Asiri (sections 1 to 4 done, section 5 not started)

## Summary
- The draft is ready: 1080 × 1920, 30 fps, **78.0 s**, -14.0 LUFS, true peak -1.5 dBTP. It is over your 60 to 75 s target and just inside the 78 s limit.
- One picture all the way: phone, Payment Service with a notebook, bank statement. The voice is the approved script, word for word.
- A reviewer who saw only frames of the first draft answered all three questions correctly, also "the same order" for the "What if" part. The changes I made after that have not had a second fresh viewer.
- I could not listen to it. Everything about the sound is measured, not heard.

## What is new
- **`PayRetry`** (tall): a small model decides everything. A payment is charged only when the notebook does not know its key, so two charges, one charge and "still one order" are computed, not drawn by hand. All the `expect:` checks of the task are in the storyboard.
- **Shorts kit:** big words can use the code font, and the background can have its own glow colors. Both are optional.

## Checks
| Check | Result |
|---|---|
| Story checks (all from the task) | pass |
| Static stretches over 1.5 s, sudden jumps, all frames | none found |
| Loop: last frame to first | 0.63 (a normal frame step is 0.28, a scene change about 6) |
| Pace with the silent holds | 148 to 179 words a minute |
| Speech check of the voice | all 5 scenes as written |
| Safe area, one still per scene | text and boxes inside; the "What if…" frame line runs outside, and its label touches the top edge |
| 360 px width | big words and key names readable; "1 pizza · $20" in the phone is small |
| Kit tests, Python tests, Node tests, type check | 971 (1 skipped), 51, 6: all pass |
| Short 01 and Short 02 stills, old engine against new | 14 of 14 identical |

## Decisions
1. **Silent holds** in every scene; voice speed stays 1.0. Without them S04 runs at 227 words a minute.
2. **After the reviewer's remarks:** an amber cross stays where the answer was lost, "same order" is larger, and a soft ring runs out from the notebook line while the dot waits.
3. **Small signs that are not in the script:** a tick when the notebook knows the key, and "new" when it does not.
4. **Two voice spellings** so the voice speaks clearly: "idempotency" and "not a new" (it was slurred at first). The script text is unchanged.

## Problems
- 0:38 to 0:46: the dot waits about 8 seconds at the Payment Service while the voice explains. Only the ring, the key and the phone move.
- 1:09: the voice says "Same payment attempt. Same key. No duplicate charge." while the approved words on screen are "Same key, Same operation, One charge". The first two do not match what is heard.
- The name `payment-order-43` looks like order 43 for a moment; the reviewer looked twice.
- My first commit of `PayRetry` had one failing test (the dot hopped 5 px at a tap). The next commit fixes it.

## Questions
1. Is 78.0 s all right? Getting to 75 s needs a shorter script.
2. At 1:09, keep the approved words on screen, or change them to follow the voice?
3. Keep the name `payment-order-43`, or a name that does not look like an order number? That changes the approved script and the voice.

## Watch these
1. `D:\my-works\video-lab\explainer-episodes\shorts\short-03-pay-twice\renders\review\index.html`: video, scenes and the list of moments to check. Watch on a phone too, twice in a loop, with sound.
2. `D:\my-works\video-lab\explainer-episodes\shorts\short-03-pay-twice\renders\review\fresh-eyes.md`: what the reviewer said and what I changed.
3. `D:\my-works\video-lab\explainer-episodes\shorts\short-03-pay-twice\renders\review\safe-area\`: one picture per scene with the button areas in red.

## Cleanup
Nothing of yours was deleted.
- Short folder: 465 MB (`build` 363 MB, `renders` 100 MB).
- `.cache\look-regression`: 875 MB (old comparison pictures and this task's).
- `.cache\t041`: 176 MB (test pictures and a copy of the code before this task).
- Both `.cache` folders are not in git and can be deleted with your OK.

## Next step
After your OK (`storyboard\APPROVED` or a message): section 5 (final, captions file, upload guide, `LESSONS-SHORTS.md`, `ENGINE-CAPABILITIES.md`). I have not started it.

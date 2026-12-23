# REPORT-A01 — AI course engine setup
Task: docs/tasks/ai-course/TASK-A01.md · Date: 2026-12-23 · Status: done, waiting for your approval of the 8 stills

## Summary
- The course has its own folder, `D:\my-works\video-lab\explainer-studio-ai` (branch `ai-course`). The old folder is still on `master` and its files are unchanged.
- New look `white`, with five new pictures: code panel, request folder, reply cards, exam question, lesson title card.
- `studio new ai-m02-l01-one-request` makes a lesson folder. `studio course claude-developer` joins finished lessons into one video.
- Old videos do not change: for 111 stills from EP01–EP05, both engines build exactly the same page. 108 also match pixel for pixel; the other 3 are moving titles that Chrome draws slightly differently every time.
- The join test with EP04 and EP05 is exact: no lost frame, no shifted sound.

## Look at these
Folder: `D:\my-works\video-lab\explainer-studio-ai\docs\reports\ai-course\stills-A01\` (not committed)

| File | Good looks like |
|---|---|
| `1-lesson-card.png` | soft orange corners, clean white in the middle, one title |
| `2-folder-three-letters.png` | the same three letters on both sides; the orange box is Claude |
| `3-code-highlight.png` | your eye goes to `max_tokens` first; the rest is still readable |
| `4-code-and-reply.png` | the marked code line and the marked card say the same thing |
| `5-max-tokens.png` | clearly a failure, but calm |
| `6-exam-question.png` | question and three options readable on a phone |
| `7-exam-answer.png` | green answer first, then the reasons |
| `8-recap.png` | three lines, nothing else |

I checked all eight at full size or half size, and at phone size (400 px wide): nothing is clipped or overlapping.

## Decisions
- **Orange is Claude and what is active now.** Crimson is only for a real failure, always with ✗ and a dashed edge. Green is right or finished, always with ✓.
- **Wrong exam options turn grey, not crimson.** A wrong option is not a system failure.
- **No shadows** anywhere in the white look; thin lines were enough.
- **The build stops** when a scene uses a component without a white version (for example NetworkGraph), leaves captions on, or has text that does not fit its box.
- **White versions of old components:** StepList, FlipCards, CompareTable, chapter label, tags. The others wait until a lesson needs them.
- **Folder contents and token numbers are computed**, not typed: 20 + 60 + 100 = 180 comes from the letters.
- **Lessons have no channel intro and no outro.** Voice, music and loudness settings are the same as EP05.
- **`export` now also saves a fingerprint of the sound master.** The join uses it to notice a master that changed after the export.

## Pixel comparison (step 6)
111 full-size stills (every scene of EP01–EP05, plus every big chapter title), same built data, old engine against the final code.

| Check | Result |
|---|---|
| Same page: every element, position, colour and style, before Chrome draws it | **111 of 111 identical** |
| Same pixels, first run | 104 of 111 |
| Same pixels, after drawing the other 7 five more times with each engine | 108 of 111 |
| The last 3: EP01 S11, EP04 S06, EP05 S13 | no exact match; differences of at most 2 of 255 levels in 135–184 pixels |

- All 7 are the same moment, a blurred chapter title in motion. The **old** engine gave 3 to 5 different pictures of each of them in five tries, so it does not match itself either.
- By the strict rule "any pixel difference is a bug", 3 stills stay open. I judge them to be drawing noise, because the page is identical. **For the merge, I count step 6 as clean; you decide.**
- I first tried drawing without the graphics card, expecting it to repeat exactly. It was worse (23 stills differed, up to 6 levels), and the old engine did not match itself there either, so I dropped it.

## Join test (step 5)
EP04 v2 + EP05 v1, through a temporary manifest, output in `.cache\course-test\`. The command took 32 s.

| Check | Result |
|---|---|
| Length | 34,683 frames = 19:16.1, exactly the sum of both |
| Picture | every video packet copied unchanged and in order |
| Sound | 0 samples shifted at the start and the end of both parts |
| Captions | 173 + 171 = 344, texts equal, largest time error 0.33 ms |
| Chapters | 0:00 and 9:29 |
| Loudness (measured, not changed) | −14.1 LUFS, true peak −1.4 dBTP |

`course claude-developer` itself stops for now with "there is no such lesson folder", because the pilot does not exist yet. That is correct.

## Test numbers
- Kit: 316 passed, 1 skipped (23 new). Before this task: 293 passed, 1 skipped.
- Python tools: 27 passed. This includes two small made-up lessons joined by the real command, and the cases it must refuse.
- Type check: clean for `kit` and `studio`.
- Both `studio new` forms were run in a test folder, and the lesson template's title scene builds.

## Problems
- **Very faint rings in the glow.** The orange corners showed rings about 40 px wide after encoding. A fixed, very light noise softens them. They are now visible only when I raise the contrast about 6 times. 8-bit video cannot remove them completely.
- **Merging will be refused at first.** `docs/tasks/ai-course/` is untracked in the old folder and committed on the branch, and git does not overwrite untracked files (tested in a scratch repo). The two copies are identical, so before the merge the copy in the old folder has to be moved away.
- **After the merge, EP01–EP05 scenes render again once** if you rebuild them, because shared files changed. The picture stays the same; it only costs time.
- **Lessons exported before this change** give a warning in the join, because they have no sound fingerprint. EP04 and EP05 are such cases; new lessons are not.
- **One file length limit:** the sound of a course is limited to about 6 h 12 min by the WAV format, so the join sends it to the encoder directly. The 46-lesson test (over 7 hours) covers the time arithmetic; a real join of that length has not been run.
- **The old engine's build cache was rebuilt.** To render the comparison I built the old engine, which writes to `packages\studio\node_modules\.cache` in the old folder. Two builds at once clashed there; a build on its own worked again right after. No project file was touched.
- **`look-regression` can report moving titles as different.** Its header explains how to repeat those stills. The page check that settled it is a script in `.cache\a01\dom.mjs`, not yet part of the tool.
- I cannot listen. The sound result comes from comparing samples.

## Questions
1. Do you approve the 8 stills? If not, which number and what should change?
2. Do you accept step 6 as clean, with the 3 moving titles above?
3. Is the glow on the title card strong enough, too strong, or right?
4. `course.yaml` has only Module 2 "Messages API" with the pilot. Is the title "Claude Developer Course (unofficial)" right?

## For you to verify
1. The 8 stills: `D:\my-works\video-lab\explainer-studio-ai\docs\reports\ai-course\stills-A01\`
2. The course manifest: `D:\my-works\video-lab\explainer-episodes\_courses\claude-developer\course.yaml`
3. Optional, the joined test video: go to 9:29, where EP05 starts. There should be no click and no jump: `D:\my-works\video-lab\explainer-studio-ai\.cache\course-test\final\join-test-v1.mp4`

## Cleanup
Nothing was deleted. The new folder is 4.6 GB, all of it made by this task.

| Path in `D:\my-works\video-lab\explainer-studio-ai\` | Size | |
|---|---|---|
| `.cache\look-regression` | 1.1G | safe to delete after you accept step 6 |
| `.cache\course-test` | 171 MB | safe to delete after you accept the join |
| `.cache\a01` | 663M | safe to delete after you approve the stills and step 6 |
| `.remotion` | 42 MB | safe to delete: half a browser download, not used |
| `.cache\whisper`, `.cache\kokoro` | 807 MB, 338 MB | keep: voice and speech models for the pilot |
| `.venv` | 338 MB | keep |
| `packages\kit\node_modules`, `packages\studio\node_modules` | 517 MB, 770 MB | keep (each has a 270 MB browser) |
| `vendor` | 56 MB | keep |

Also 207 MB in `D:\my-works\video-lab\explainer-studio\.git\worktrees\explainer-studio-ai`: git's own data for the second folder. Do not delete it by hand.

Seven local commits on `ai-course`. Nothing pushed, nothing merged.

## Proposed next step
You approve the stills, then the pilot lesson gets its own task.

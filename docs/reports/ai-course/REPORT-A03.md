# REPORT-A03 — Dark look, faster tools, pilot final
Task: docs/tasks/ai-course/TASK-A03.md · Date: 2026-12-23 · Status: done (waiting for you to watch the final)

## Summary
- **The pilot is final in the dark look:** `D:\my-works\video-lab\explainer-episodes\ai-m02-l01-one-request\renders\final\ai-m02-l01-one-request-v1.mp4` (6:40), with captions in `youtube\captions-v1.en.srt`.
- **The sound is the same as in the draft you approved**, sample for sample (−14.1 LUFS).
- **New look `night`:** orange is only Claude, rose with ✗ is failure, light teal with ✓ is right. The build stops when a component would draw a failure in coral, because that looks like Claude's orange.
- **New commands:** `studio stills` (all scenes as pictures in about 1.5 minutes, no render) and `studio queue` (several lessons one after another, also overnight).
- **Lesson template:** dark look, hook first, then title card, known voice fixes included.
- **The join test works:** `D:\my-works\video-lab\explainer-episodes\_courses\claude-developer\final\claude-developer-m02-v1.mp4`.

## Watch these
| Time | Look at |
|---|---|
| 0:17 | the failed answer: is rose different enough from Claude's orange? |
| 0:30 | title card: is the orange line and corner light right? |
| 2:54 | larger letters, ✗ inside the letter |
| 3:07 | new note "messages = the list from request 1" |
| 4:59 | `"end_turn"` with the label "last time", then the flip to `max_tokens` |

## Decisions
- **Wider folders, mark inside the letter.** At 36 px the longest letters did not fit, so the folders are wider and the two boxes narrower ("Your app" is 44 px, was 48). A letter with a mark may have about 25 characters; the build checks it.
- **Three small fixes after the fresh-eyes check** (a separate agent, only stills): the note at 3:07, the label at 4:59, and more space around "remembers nothing". It understood all four main points and found nothing that must be fixed. What I left as it was, with reasons, is in `renders\review\fresh-eyes.md`.
- **Voice rule instead of single fixes:** a new setting `drop_closing_quotes` in the template gives a sentence that ends in quotation marks its pause. Older episodes do not use it.

## Problems
- **I rendered the final twice.** One of my three fixes put "reads 1 letter" on one line, touching the box edges. I had not drawn that picture again before the render. It is corrected and has a test now. The first try is in `renders\old-first-final\`; v1 is the corrected one.
- **The unused `white` look is not exactly as before:** its folder scene also has the new sizes and the new "last time" label. Its colours did not change.
- **The random Python test failure of A02 is explained and fixed.** Every finishing command emptied the shared temporary folder, also under other running commands. Now each run has its own.

## Checks
- Kit tests: 337 passed, 1 skipped. Type check clean. Python tests: 37 passed.
- EP01 to EP05: 106 of 111 stills are identical in every pixel. The other 5 are big chapter titles in motion. They differ from the old ones by 1 brightness step of 255 in at most 215 pixels; two runs of the same engine differ by up to 2 steps. So I see no change, but they are not an exact match.
- Queue: used for the real final. A failed, a missing and a hanging lesson are covered by tests, not by a real night.

## Time and disk per lesson
| | Time |
|---|---|
| Stills of all scenes | 1.5 min |
| Draft (A02, first full render) | 12 min |
| Final (all 15 scenes, with export) | 17 min |
| Final again, 5 scenes changed | 8 min |

| Lesson folder | Size |
|---|---|
| Now, with everything | 1.5 GB |
| The final video | 42 MB |
| Can be deleted after a final (it can be made again) | about 1 GB |

That 1 GB is `build\bundle` and `build\public` (405 MB), `renders\audio-draft` (294 MB), the three `stem-*.wav` files in `renders\audio` (220 MB), the draft videos, and the stills. **Keep `renders\audio\master.wav`**: joining the course needs it. With 50 lessons, cleaning up saves about 50 GB; 104 GB are free now.

## Questions
1. Do you approve the final? A change now becomes v2.
2. Should I add a command that cleans a finished lesson (the 1 GB above)? I would say yes, before many lessons are made.

## For you to verify
1. `D:\my-works\video-lab\explainer-episodes\ai-m02-l01-one-request\renders\final\ai-m02-l01-one-request-v1.mp4`. Good: every orange thing is Claude, and every failure is clear at first look. The full watch list is in `D:\my-works\video-lab\explainer-episodes\ai-m02-l01-one-request\renders\review\watch.md`.
2. `D:\my-works\video-lab\explainer-studio-ai\docs\claude-project\LESSONS-AI-COURSE.md`. Good: you agree with these rules for all lessons.

## Cleanup
No file of yours was deleted. Proposed, only when you say so:

| Path | Size |
|---|---|
| `D:\my-works\video-lab\explainer-episodes\ai-m02-l01-one-request\renders\old-first-final\` (first try with the flaw) | 84 MB |
| `D:\my-works\video-lab\explainer-episodes\ai-m02-l01-one-request\renders\old-white\` (white draft) | 89 MB |
| `D:\my-works\video-lab\explainer-studio-ai\.cache\` folders `look-regression`, `a01`, `a02`, `a03`, `course-test` (test pictures) | 2.6 GB |

## Proposed next step
You watch the final. After that, TASK-A04 (module 0, two lessons), which is already in the task folder. I have not started it. Nothing was pushed, merged or uploaded.

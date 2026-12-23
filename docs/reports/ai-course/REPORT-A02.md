# REPORT-A02 — Pilot lesson "The life of one request": draft
Task: docs/tasks/ai-course/TASK-A02.md · Date: 2026-12-23 · Status: draft ready, waiting for your approval (steps 1 to 5 done, step 6 not started)

## Summary
- The draft is ready: **6:40**, 15 scenes, 1080p, sound at -14.1 LUFS.
- Your narration is word for word the approved script (979 words). The five longer scripts were only split at sentence ends.
- The four code pieces on screen are identical to the script, character by character. They ran with the current `anthropic` package (2.25.0) against a fake answer: no key, no real call. The second request holds user, assistant, user.
- A separate agent saw only pictures, no sound and no script. It answered "why did the app forget" with full confidence, and the other three questions mostly. It found one real mistake (5:00), now fixed.
- EP01 to EP05 do not change: all 111 comparison stills match exactly, this time including the moving titles.

## Watch these
Video: `D:\my-works\video-lab\explainer-episodes\ai-m02-l01-one-request\renders\ai-m02-l01-one-request-draft.mp4`
Full list: `D:\my-works\video-lab\explainer-episodes\ai-m02-l01-one-request\renders\review\watch.md`

| Time | Check |
|---|---|
| 0:00 | the hook: does the almond cake surprise you? |
| 0:48 | the chef forgets, then the folder at 0:57 |
| 1:28 | three short notes beside `max_tokens`: helpful or too many? |
| 2:48 | the bug, and the fix with all letters at 3:17 |
| 3:50 | typed 60 tokens against sent 180 |
| 5:00 | `end_turn` in grey ("last time") flips to `max_tokens` ✗ |
| 5:29 | the question stands alone for 19 s while the voice reads it |

## Decisions
- **15 scenes instead of 11.** Script S06, S08 and S09 needed two or three components each, so I split them at sentence ends, as the task allows. The lemon sorbet appears first at 3:17.
- **The hook comes before the title card**, as in your script. The lesson template still starts with the title card (see question 3).
- **Small additions on screen that are not in the script:** tag "what is missing?" (0:24); notes beside the code ("the most it may write", "at most two sheets of paper", "token = a small piece of text", `or "assistant"`, "the list from request 1"); chip "prompt caching"; "last time" beside `end_turn`; "…" before "For dessert, slice the"; the bread letters in the chef scene.
- **The long tag** "system = your rules, messages = the conversation" fits, so I kept it in full.
- **Maya:** before a vowel the voice said "Mayer". The lexicon now fixes that. API, "messages dot create", max tokens, stateless, sorbet and Lisbon were right. Five scenes have a corrected listening text, because the checker misheard good audio.

## Problems
- **Fixed in my own tool:** the still comparison drew every picture many times over. It now draws each once (111 stills in 2 minutes).
- **`make --scenes` writes a separate short video**, not the full draft. For the full draft, run `make` without `--scenes`; it only renders what changed.
- One Python test failed once while a render was running. I did not catch which one. Two later runs passed, one of them with nothing else running (27 of 27).

## Checks
Kit tests 324 passed, 1 skipped · type check clean (kit and studio) · Python tests 27 passed · story checks passed in the build (20, 60, 100, sent 180, typed 60; Claude does not know "nuts" in the bug, and knows it in the fix) · every scene ends with 1.4 s of rest or more.

## Times and pace
| | |
|---|---|
| First full render | 12 min |
| Second round (9 scenes, then joining) | 7 + 4 min |
| Voice | about 6 min, 163 words per minute on average |
| Above 180 words per minute | only 3:05, the fix in code (184) |

**What would make the next lesson faster**
1. Look at stills first. 106 stills of all scenes took 1 minute, and most layout problems showed there. This script should become a normal command (`studio stills`).
2. Do the fresh-eyes check on those stills, before the first render. That saves the second round (11 min).
3. Put the hook and the known voice fixes into the lesson template.
4. The components are ready now; the next lesson should need few new ones.

## Questions
1. Do you approve the draft? If yes, I do step 6 (final, captions, module video, lessons file).
2. 5:29: keep the question alone for 19 s, or show the options grey from the start? I would keep it.
3. Should the lesson template start with the hook, then the title card, for all lessons? I would say yes.

## For you to verify
1. The draft video above. Good: you understand it without stopping, and nothing feels rushed.
2. `D:\my-works\video-lab\explainer-episodes\ai-m02-l01-one-request\renders\review\fresh-eyes.md`. Good: you agree with the list "Not changed, with the reason".
3. Write notes in `D:\my-works\video-lab\explainer-episodes\ai-m02-l01-one-request\renders\review\NOTES.md`.

## Cleanup
Nothing deleted. Proposed, only when you say so:

| Path | Size |
|---|---|
| `D:\my-works\video-lab\explainer-studio-ai\.cache\` (test pictures and bundles of A01 and A02) | about 1.8 GB |
| `D:\my-works\video-lab\explainer-episodes\ai-m02-l01-one-request\renders\ai-m02-l01-one-request-S03+S04+S06+S07+S08+S09+S10+S12+S13-draft.mp4` (short test video) | 10 MB |

The lesson folder is 792 MB, mostly sound files. The `anthropic` test package (59 MB) is in a temporary folder outside the repo.

## Proposed next step
Your notes or approval, then step 6 of TASK-A02. Nothing was pushed, merged or uploaded.

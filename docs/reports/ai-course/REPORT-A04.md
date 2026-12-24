# REPORT-A04 — Module 0: two lessons as drafts
Task: docs/tasks/ai-course/TASK-A04.md · Date: 2026-12-23 · Status: finals ready (section 5 done 2026-12-24, see "Finals" at the end)

## Summary
- **Both drafts are rendered**, made in one run with `studio queue`:
  - Lesson 1, "Start here", 4:56: `D:\my-works\video-lab\explainer-episodes\ai\claude-course\claude-course-00-01-start-here\renders\claude-course-00-01-start-here-draft.mp4`
  - Lesson 2, "What a language model really does", 5:29: `D:\my-works\video-lab\explainer-episodes\ai\claude-course\claude-course-00-02-what-a-model-does\renders\claude-course-00-02-what-a-model-does-draft.mp4`
- The words are your approved scripts, word for word. Sound: −14.1 LUFS in both.
- **`studio clean-lesson <id>`** works: it lists, and deletes only with `--yes`. I ran it on the pilot only as a list. It refuses both new lessons, because they have no final yet.
- **EP01 to EP05 and the pilot look the same as before:** all 126 stills have an exact match.
- Nothing was pushed, merged or uploaded.

## Watch these
Full lists: `renders\review\watch.md` in each lesson.

**Lesson 1**

| Time | Look at |
|---|---|
| 0:33 | title card: "Module 0 · Start here", then "Start here" again |
| 0:38 | the engine alone: do you see at once that it is an engine? |
| 0:52 | the car gets its parts, then "no brakes" at 1:14 |
| 1:53 | the arrow "know it? skip it" |
| 2:32 | "Unofficial course": easy to read? |
| 3:03 | the voice says "those modules are the longest ones" (question 1) |

**Lesson 2**

| Time | Look at |
|---|---|
| 0:15 | the closed door, then the ✗ on the answer |
| 1:30 | the main picture: bars, and tokens that join the text one by one |
| 2:04 | two ways from the same start |
| 2:40 | listen to "weren't in there" |
| 3:17 | three cards: "the model can't know these by itself" |
| 3:52 | the note goes in, the bars change at 4:04, ✓ at 4:13 |

## Decisions
- **Three more small components than planned.** No existing part fitted the exam bars (`BarList`), the exam facts (`FactCard`) or the friend in the library (`LibraryStory`). `ChatWindow` can now show two bots or a shop door, and `FlipCards` has a label on the back.
- **The shop bots and the bakery bot are not orange.** The script does not say that they are Claude, and they fail.
- **Two script sections became two scenes each**, at the end of a sentence: section 7 of lesson 1 (steps, then code) and section 3 of lesson 2 (sentence game, then library).
- **The bars after the note** (4, 2, 92, 2) and the bars for "and" and "slept" are my toy numbers. They add up to 100 and carry the label "toy numbers".
- **Fresh-eyes check** (a separate agent per lesson, only stills): both agents answered all your questions correctly. I fixed one round. What I left, with reasons, is in `renders\review\fresh-eyes.md`.

## Problems
- **"weren't" sounded like "went"**, which means the opposite. Fixed in both lessons and in the template; the speech check now hears "weren't".
- **The speech check stopped on 8 scenes where the sound is right** (for example, it hears "cloud" for "Claude"). I compared the sounds the voice was told to make and wrote down what the check hears. Please listen to the names once.
- **Three scenes are above 180 words per minute:** lesson 1 "A little Python" (191), lesson 2 "What it can't know" (184) and "Recap" (183). I left the speed as it is.

## Questions
1. Lesson 1, 3:03: "those modules are the longest ones". No module is called "Applications", so a viewer can't find it on the road. Keep it, or change the sentence to "That's why we spend the most time there"? The screen already says this. I would change it.
2. Lesson 1 has the same words twice on the title card. Keep "Start here", or use "How this course works"? I would change it.
3. Lesson 2, recap: the voice says "a sure voice is not a proof". Correct English is "not proof", and the screen says so. Change the voice too?
4. Do you approve the drafts, with or without these changes? Then I do section 5 (finals, module 0 in the course, lessons learned).

## Checks
Kit tests: 361 passed, 1 skipped. Type checks clean (kit and studio). Python tests: 47 passed.
Built-in story checks: 8 weights = 100, top three = 52; every set of bars = 100; the opening hours are not in the first request and are in the second.

## Time per lesson
| | Lesson 1 | Lesson 2 |
|---|---|---|
| Voice, first time | 4 min | 5 min |
| Stills of all scenes | 1.6 min | about 2 min |
| Draft | 11 min | 12.5 min |

## For you to verify
1. The two draft videos above. Good: every picture lands on its word, and you understand it without knowing the script.
2. Your notes: `NOTES.md` in `D:\my-works\video-lab\explainer-episodes\ai\claude-course\claude-course-00-01-start-here\renders\review\` and in `D:\my-works\video-lab\explainer-episodes\ai\claude-course\claude-course-00-02-what-a-model-does\renders\review\`, or a message.

## Cleanup
Deleted: only my own test copies in `.cache` (an old copy of the engine and the comparison pictures, about 0.5 GB).

| Lesson | Size now | `clean-lesson` would remove |
|---|---|---|
| `claude-course-00-01-start-here` | 0.8 GB | refuses until there is a final |
| `claude-course-00-02-what-a-model-does` | 0.9 GB | refuses until there is a final |
| `claude-course-02-01-life-of-one-request` | | 182 MB, when you say so |

## Proposed next step
You watch both drafts and answer the four questions. Then section 5.

## Finals
Date: 2026-12-24 (night run) · Task: `docs/tasks/ai-course/night/TASK-NIGHT-FINALS-M00.md` · You approved both drafts on 2026-12-23 ("that is good").

**Both lessons are final (v1) and module 0 is joined.** Nothing was pushed or uploaded.

| Video | Length | Sound | File |
|---|---|---|---|
| Lesson 1, "How this course works" | 4:56 | −14.1 LUFS | `D:\my-works\video-lab\explainer-episodes\ai\claude-course\claude-course-00-01-start-here\renders\final\claude-course-00-01-start-here-v1.mp4` |
| Lesson 2, "What a language model really does" | 5:29 | −14.1 LUFS | `D:\my-works\video-lab\explainer-episodes\ai\claude-course\claude-course-00-02-what-a-model-does\renders\final\claude-course-00-02-what-a-model-does-v1.mp4` |
| Module 0, both lessons | 10:24 | −14.1 LUFS | `D:\my-works\video-lab\explainer-episodes\ai\claude-course\_full-course\final\claude-developer-m00-v1.mp4` |

Captions (`.srt`) are in the folder `youtube` beside each video.

### Your three changes
| Time | Change |
|---|---|
| Lesson 1, 0:33 | the title card says "How this course works"; the same title is in `episode.yaml` and in the chapter list |
| Lesson 1, 3:05 | "That's why we spend the most time there." It fits: "there" means the three topics in the sentence before it. The screen says "so we spend the most time here". |
| Lesson 2, 5:10 | "a sure voice is not proof" |

Only these two spoken scenes have a new voice. Both script files are corrected too.

### Checks
- The new pictures were compared with your approved draft in 57 places. Only the title card is different, so tonight's engine work did not change these lessons.
- The two new sentences were checked in the finished videos with the speech checker. I can't listen myself: please listen to both once.
- The joined video has the same sound as the two lessons, second by second, and the right number of pictures.
- Kit tests: 440 passed, 1 skipped. Python tests: 47 passed. Type checks clean.

### Problem
The speech checker heard "Thank you for watching" at the end of the new scene in lesson 1. It is not in the sound: the file ends after "there", and the last sentence alone is heard correctly. I wrote this down in the scene file, and as a rule in `LESSONS-AI-COURSE.md`.

### Time and size
| | Lesson 1 | Lesson 2 |
|---|---|---|
| Final, with export | 14.6 min | 15.7 min |
| Folder size | 1.2 GB | 1.2 GB |
| `clean-lesson` would remove | 988 MB | 1,072 MB |

I ran `clean-lesson` only as a list. Nothing of yours was deleted.

### Questions
1. May I run `clean-lesson --yes` on both lessons? It frees about 2 GB, and the final videos stay.
2. The folder of lesson 1 is still called `claude-course-00-01-start-here`. I would keep it: viewers never see it.

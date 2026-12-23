# Night report: claude-course-01-02-context-window (2026-12-24)

**Draft ready, 5:01** (9,033 frames, −14.1 LUFS). No `APPROVED`, no final, no push.
`explainer-episodes\ai\claude-course\claude-course-01-02-context-window\renders\claude-course-01-02-context-window-draft.mp4`

**New components** (tested; no existing component changed): `DeskStory` (the desk = the context window), `PileChat` (pile of documents, assistant, chat), `WindowBar` (what takes up space, then the real size), `WindowLanes` (two ways to run out of space).

**Checks:** kit 381 passed, 1 skipped; Python 47; node 5; type check clean. No code block in this lesson. 12 frames of the draft looked at.

**Decisions**
- Script section S09 is two scenes (recap, solution with the travel agency). The spoken words are unchanged.
- Fresh-eyes check: 1 "must" point, fixed (the stop reason looked like an error). Table in `renders\review\fresh-eyes.md`.
- After the draft I rendered S06 again: it started with a blank screen for almost 2 s.
- New voice rule in `LESSONS-AI-COURSE.md`: "There's no error." was heard as "era". Lesson 1.5 has the same sentence.

**Not sure**
- I cannot listen. 0:21: two sentences are joined, so the pause is shorter. The speech checker heard "cloud" for "Claude" in S04 and an extra "here" at 3:36 (the level shows silence there). I wrote `asr:` lines for both scenes.
- 1:40: the voice says "550 thousand", the screen 555,000. Both are from the script; I did not check them again.
- "Changes are free" and "$50" are my invented story details. The bar "most apps: far from full" is a drawing, not a measurement.
- 4:04: options A and B break into two lines; the reasons are small on a phone (`ExamCard` is approved).
- Outside the two folders: my first speech test started a model download into `~\.cache\huggingface\hub\models--Systran--faster-whisper-small.en`. I stopped using it; an incomplete download (about 2.5 MB) is left there. You can delete it.

**Watch these five** (full list: `renders\review\watch.md`)
- 0:21 "there's no error", then the wrong answer at 0:27
- 1:03 the desk becomes the context window
- 1:36 the bar becomes one million tokens
- 2:20 the solution: two rules on one messy desk
- 3:14 choose, summarize, clear

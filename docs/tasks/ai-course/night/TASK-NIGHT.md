# TASK-NIGHT: one lesson of the AI course, script to draft, without anybody at the PC

Asked by Asiri on 2026-12-23: make lessons one after the other during the night, same quality or better, as **drafts**. Asiri reviews them in the morning.
You were started by `tools/night/night_run.py` for **exactly one lesson**. Its id is in your prompt. When its draft is ready, stop. The program starts the next one.

Nobody can answer questions. If something is unclear, take the simplest safe way and write it into the report. If you are blocked, write down why and end.

## Read first
`CLAUDE.md`, `docs/claude-project/LESSONS-AI-COURSE.md` (all rules), `docs/claude-project/ENGINE-CAPABILITIES.md` ("The AI course"), and the two module 0 lessons as an example (`storyboard/`, `renders/review/fresh-eyes.md`).
**Script (source of truth):** `docs/tasks/ai-course/scripts/<lesson id>.md`. Narration = the plain paragraphs, word for word. `> screen:` lines = what is shown. A line about a status in the file does not matter: tonight's scripts may be used.
If the script file does not exist, end at once and say so.

## Do
1. `studio new <id>` if the folder does not exist yet. Script, voice, `intake`, `align`. Order: hook, silent title card (120 frames), then the scenes.
2. Storyboard. **Look at "More attractive" below before you choose components.**
3. New components only when a picture needs one: `packages/kit/`, props-driven, look `night`, registered, `timeline()` hook, tests, text-fit check. Make them general, so later lessons can use them. First check what exists.
4. Run every code block of the script against a fake reply if it is new kind of code. Numbers on screen must be right: use `expect:` checks.
5. Kit tests, type check, Python tests: all pass before the render.
6. `studio stills <id>`. Look at every scene at full size and phone size. Fix.
7. **Fresh-eyes check** on the stills: one independent subagent, no script. Ask it: what is the problem in the hook, what is the everyday picture, what are the three things to remember, which picture is unclear, empty or boring? Fix one round.
8. `studio make <id> --until draft`. Wait until it is finished. Look at about 12 frames of the draft.
9. `renders\review\watch.md` (times, what to look at) and a **short** report: `docs/reports/ai-course/night/<id>.md` with: length, new components, decisions, what you are not sure about, 5 times to watch. At most 30 lines.
10. Add a new rule to `LESSONS-AI-COURSE.md` only if the next lesson needs it. Commit locally on `master`: only the files of this lesson and the engine files you changed.

## More attractive (Asiri's wish for all new lessons)
The car and the road in lesson 0.1 are the level to reach. On 2026-12-25 Asiri praised two more scenes: the library with the librarian and the table of books in 3.6, and the taxi on the road at night in 2.4 (house, meter, gate, moon, city behind, a label under each stop). Build a scene like these for the everyday picture of **every** lesson: a real place with a background, people or things that act, and short labels that connect it to the idea. Text boxes alone are not enough.
- **The everyday picture is really drawn**, large, in flat lines, and something in it moves: the telegram goes out, papers land on the desk, the dial turns, the crane lifts a letter.
- **At least three scenes per lesson show a drawn picture or a moving diagram**, not only text in boxes. The same picture comes back later with the real names, and once more at the mystery's solution.
- **Use the whole frame.** The main thing fills about 60 to 80 % of the width. No small box with an empty lower half. Center it, or make it larger.
- **Something changes at least every 3 to 4 seconds** while the voice speaks, always on its word. No empty panel that waits longer than 1.5 seconds.
- One small surprise per lesson, at the solution: a pile shrinks, a number counts down, the wrong paper is found.
- Numbers count up or down, bars grow, things travel along a line. Calm movement, as now: no shaking, no fast cuts, nothing that moves without a reason.
- Still true: one scene holds one main thing, easy to read on a phone, orange only for Claude, rose with ✗ for failure. Attractive never means crowded.

## Rules
- **Draft only.** No final, no `APPROVED` file, no export, except when your prompt asks for finals.
- **No push, no upload, no message to anyone.** Nothing outside `explainer-studio` and `explainer-episodes`.
- Delete nothing except your own temporary files in `.cache`.
- Do not change finished lessons, `system-design\`, the scripts, `tools/night/`, or the files in `docs/tasks/ai-course/night/`.
- A change to a shared component must not change finished lessons: add an option, keep the default. Compare the stills of one finished lesson that uses it.
- Other files in `docs/tasks/ai-course/` that are not committed belong to later jobs. Leave them.
- Only one render or stills tool at a time. Run long commands to their end; do not start a second one.
- Keep it economical: one fresh-eyes subagent, no other subagents, no second round of polish.

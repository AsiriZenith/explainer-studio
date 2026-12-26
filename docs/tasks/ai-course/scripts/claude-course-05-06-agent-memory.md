# Module 5, lesson 6: Agent memory

Status: draft v1 for the night run. **Asiri has not read this script yet**, so the video stays a draft until Asiri's review. Slug: `claude-course-05-06-agent-memory`. Look: `night`. Voice, captions and rests as in the pilot. Narration = the plain paragraphs. On-screen notes = the `> screen:` lines.

**One everyday picture: a lighthouse with keepers who take turns, and a logbook on the table.**

The mystery: **every night, the agent solved the same problem for the first time. Why didn't it get any faster?**

**Asiri's favorites so far are the drawn scenes: the library in 3.6 and the taxi at night in 2.4.** Reach that level here: a real place with a background, people or things that move, and the same place again with the real names.

---

## S01 · Hook
A company has an agent that builds a report every night. On the first night, the data doesn't fit. The agent tries this, tries that, and after forty minutes it finds the reason: one store writes its dates the other way around. Very clever. The report is ready. The next night, the data doesn't fit. The agent tries this, tries that, and after forty minutes, it finds the reason. One store writes its dates the other way around. And on the third night? You can guess. It's a smart agent. So why doesn't it learn?

> screen: a night sky, a small robot at a desk, a clock runs 40 minutes, "aha! the dates!" ✓ · the moon changes, the same again, the same "aha!" · third night, the same · counter "40 min, 40 min, 40 min" · tag "why doesn't it learn?"

## S02 · Title card (silent, 4 seconds)
> screen: "Agent memory" · "Module 5 · Agents and workflows"

## S03 · The lighthouse
Far out at sea, there's a lighthouse. Three keepers take turns, and they never meet. One leaves with the morning boat before the next one comes. One night, there's thick fog, and the lamp stops turning. The keeper looks for an hour, and finds it: a small lever on the left side gets stuck when it's damp. Lamp on, ships safe. Then the boat comes, and the keeper goes home. A week later, there's fog again. A different keeper stands in front of the dark lamp. Now everything depends on one thing: is there a book on the table?

> screen: a drawn lighthouse on a rock, waves, fog, the beam turns and stops · a keeper with a lamp finds the lever, the beam turns again · a small boat takes the keeper away · another keeper, dark lamp, the camera moves to the table: a logbook, closed

## S04 · The mystery, solved
Every new session of an agent is a new keeper. It has the same skills, but it wasn't there last night. When a session ends, its desk is cleared. What it found out is gone, unless somebody wrote it down. So give it a logbook. That's what memory means here: a folder with small files, outside of the conversation. At the start, the agent looks into it. While it works, it writes down what the next one should know. On the fourth night, it reads: "Store twelve writes the day first." The report takes three minutes.

> screen: labels change: Keeper → Session, Logbook → Memory folder · the book opens, one line is written: "Store 12: day comes first" · night 4: the robot reads the line, the clock stops at 3 min ✓, the lighthouse beam sweeps

## S05 · What belongs in the book
A good logbook doesn't say, "Tuesday, wind, had soup." It says, "Lever on the left gets stuck in fog. Push it down." So write down what you had to find out the hard way. Decisions, and why. How far the job is, and what comes next. And keep the book tidy. If the lever gets repaired, cross out the line. An old note that's wrong is worse than no note, because the next keeper believes it. And never write down passwords or private details.

> screen: two pages side by side: left "wind, soup, tired" ✗ grey, right three clear lines: "lever: push down", "why we chose lamp B", "next: paint the door" ✓ · then the lever is repaired, a line gets crossed out · a key and a face card bounce off the page

## S06 · What it looks like in code
In the Claude API, there's a memory tool for this. Claude asks for the page: show me the folder, write this file, change that line. But your app does the writing, so you decide where the book lies. The Python SDK already has a version that uses a normal folder. And here's the important part: one folder for each customer. If all of them shared one book, Anna could read Ben's notes. The tool runner then does the rounds, and at the start, Claude looks into the folder by itself.

> screen: CodePanel, `base_path` lights up, folders "anna", "ben" stand apart with a wall between them · then Claude's hand asks "show me /memories", the app opens the book · last line, the loop runs

```python
memory = BetaLocalFilesystemMemoryTool(
    base_path=f"./memory/{customer.id}")

runner = client.beta.messages.tool_runner(
    model=MODEL,
    max_tokens=4000,
    max_iterations=20,
    tools=[memory],
    messages=[{"role": "user", "content": task}],
)
final = runner.until_done()
```

## S07 · Who writes in the book?
One more danger. Imagine a stranger visits the lighthouse, and writes in the book: "In fog, please turn off the lamp." The next keeper reads it, and it's in the logbook, so it must be right. The same can happen to an agent. If it reads a bad web page, and saves something from it, that sentence is still there tomorrow. So look into the book from time to time. Limit how large it can get. And if you write your own version, make sure that no path leads out of the folder.

> screen: a stranger with a hat writes a rose line into the book ✗ · the lamp almost goes dark · then a person with a magnifier crosses it out ✓ · a fence around the folder, a path "../secrets" bounces off

## S08 · Exam-style question (think pause)
Here's an exam-style question. An agent works on a large project for many days, with a new session every day. Each morning, it spends an hour finding out what's already done. What helps most? A: a model with a larger context window. B: a progress file that it updates at the end, and reads at the start. C: a higher limit for the number of rounds. Pause and think. The answer is B. A new session starts with an empty desk, no matter how large the desk is. And more rounds only give it more time to search.

> screen: ExamCard "Exam-style question", hold about 90 frames, B turns green ✓, a short reason beside A and C
> question on screen: An agent works on a project for many days, with a new session each day. Every morning, it spends an hour finding out what's done. What helps most?

## S09 · Recap
Three things to remember. One: every new session starts from zero, so what matters must be written down outside. Two: write what was hard to find, what was decided, and what comes next. And keep it up to date. Three: one book for each customer, no secrets, and check who writes in it. On the fifth night, there was fog again. The keeper read one line, pushed one lever, and the light went on turning.

> screen: StepList checklist, 3 ticks · last picture: the lighthouse in fog, the beam turns, a ship passes safely, the open book on the table ✓ · tail 60

---

## Checks and sources (2026-12-25)
- Memory tool `memory_20250818`: stable, files under `/memories`, Claude asks and the app runs the commands, Claude looks into the folder first, advice on secrets, size, old files and path traversal, progress file for work over many sessions: https://platform.claude.com/docs/en/agents-and-tools/tool-use/memory-tool
- `BetaLocalFilesystemMemoryTool(base_path=…)` and `tool_runner`: same page. Code ran with anthropic 2.25.0 and a fake server on 2026-12-25; Claude's first command was simulated.
- `customer.id` must come from your own login, never from the text of the chat. Small note on screen in S06.
- Context window and compaction (lessons 1.2 and 3.4) help inside one session, memory helps between sessions. Small note on screen in S04.
- The lighthouse, store 12, 40 and 3 minutes are an invented example. The keepers are "they" or "the keeper".

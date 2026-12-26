# Module 6, lesson 2: Skills

Status: draft v1 for the night run. **Asiri has not read this script yet**, so the video stays a draft until Asiri's review. Slug: `claude-course-06-02-skills`. Look: `night`. Voice, captions and rests as in the pilot. Narration = the plain paragraphs. On-screen notes = the `> screen:` lines.

**One everyday picture: a cockpit at night, with a shelf of checklists and one red handle.**

The mystery: **somebody only asked, "Are we ready to release?" Ten minutes later, the release was live. Who had decided that?**

**Asiri's favorites are the drawn scenes: the library in 3.6 and the taxi at night in 2.4.** Reach that level here: a real place with a background, people or things that move, and the same place again with the real names.

---

## S01 · Hook
A team has written a Skill for Claude Code. It's called "release." It runs the tests, writes the notes, and puts the new version online. It works beautifully. On Thursday afternoon, a new colleague types a question: "Are we ready to release?" Just a question. Claude is helpful. It looks at its Skills, finds "release," and gets to work. Tests, notes, upload. Ten minutes later, the new version is live, for all customers. The colleague only wanted to know. So who had decided that?

> screen: an office on a Thursday, a clock at 4:50 · ChatWindow: "Are we ready to release?" · a card "release" slides out of a shelf by itself, three steps tick off · a big "LIVE" sign goes on, the colleague's eyes get wide ✗ · tag "it was only a question"

## S02 · Title card (silent, 4 seconds)
> screen: "Skills" · "Module 6 · Claude Code"

## S03 · The shelf in the cockpit
A plane flies through the night. Thousands of buttons, two pilots, and next to them a small shelf with checklists. One for starting, one for landing, one for a storm. The pilots don't read all of them before takeoff. When the clouds get dark, they take out the storm list, and go through it, line by line. That way, nothing gets forgotten, even at three in the morning. But there's one thing in the cockpit that never happens by itself. The red handle. That one is pulled only by a human hand.

> screen: a drawn cockpit at night, stars, city lights far below, glowing dials · a shelf with thin folders: start, landing, storm · lightning ahead, a hand takes "storm", lines tick off · a red handle under a glass cover

## S04 · Your own checklists
In Claude Code, a Skill is such a checklist. It's a folder with a file inside, called SKILL dot M D. If you put it into the project, the whole team has it. If you put it into your home folder, it's yours, in every project. Claude sees only the name and one description of each Skill, and takes out the right one when it fits. Or you call it yourself: a slash, and then the name. Slash review, and the checklist is on the desk.

> screen: labels change: Checklist → Skill, Shelf → `.claude/skills/` · two shelves: "project: for the team", "home: for you" · only the backs of the folders are readable · someone types "/review", one folder opens

## S05 · The mystery, solved
So there are two hands that can reach into the shelf: yours, and Claude's. For most checklists, that's perfect. But "release" isn't a storm list. It's the red handle. The description said, "Use when the team wants to release." And the question sounded close enough. One line would've been enough to stop it: "disable model invocation, true." Now, Claude can't take this Skill by itself. Only a person can start it, with slash release. That's the glass cover on the red handle.

> screen: two hands, blue "you" and orange "Claude", reach for the shelf · "release" turns into the red handle, a glass cover drops, the orange hand stops · the blue hand opens it: "/release" ✓

## S06 · What it looks like in code
Let's build a harmless one. It explains what has changed in your code. At the top, there's the name, and a description that says what it does, and when. Write that with care, because it's the back of the folder. Below that, there's a line with an exclamation mark. That's a command. It runs first, and Claude sees the result right in the checklist. So nobody has to look for the changes. Then come the steps, short and clear. And whatever you type after the name lands where it says "arguments."

> screen: CodePanel, `description` lights up on the back of the folder, then `!` line: a small gear turns and real changes appear in its place, then `$ARGUMENTS` is filled with "for the boss"

```markdown
---
name: explain-changes
description: Explains uncommitted code changes. Use when
  someone asks what changed or wants a summary.
---
## Current changes
!`git diff HEAD`

## Steps
1. Explain the changes in three short sentences.
2. Name one thing that could go wrong.
3. Write it for this reader: $ARGUMENTS
```

## S07 · Good checklists
What makes a good one? First, the description. "Helper for code" is a folder without a title, and nobody takes it out. Second, keep it short. Once it's open, it stays on the desk. So put long tables and examples into extra files in the same folder. Claude opens them only when it needs them. And third, look at what's inside before you use somebody else's Skill. It can run commands on your computer. You wouldn't fly with a checklist that a stranger handed you at the gate.

> screen: two folder backs: "helper" grey, dusty ✗, "explain-changes: what changed?" glows ✓ · a thick folder gives its tables to a second one behind it · a stranger in a coat holds out a folder at the gate, a magnifier checks it first

## S08 · Exam-style question (think pause)
Here's an exam-style question. A team has a Skill that deletes old test data. It should only run when a person starts it on purpose. What's the right way? A: write "be careful" in the description. B: set "disable model invocation" to true, and start it with a slash. C: give the Skill a name that nobody understands. Pause and think. The answer is B. Then Claude can't pick it by itself. And with A, Claude would still read the description, and could still decide that now is a good time.

> screen: ExamCard "Exam-style question", hold about 90 frames, B turns green ✓, a short reason beside A and C
> question on screen: A Skill deletes old test data. It should only run when a person starts it on purpose. What's the right way?

## S09 · Recap
Three things to remember. One: a Skill is a checklist in a folder, for your team or just for you. Two: the description decides if Claude finds it, so say what it does, and when. Three: if something has big effects, put a glass cover on it, and let only a person start it. On the next Thursday, the colleague asked again: "Are we ready to release?" And Claude answered: "Two tests are still red. So, not yet."

> screen: StepList checklist, 3 ticks · last picture: the plane glides over the lit city at night, in the cockpit the red handle rests under glass ✓ · tail 60

---

## Checks and sources (2026-12-25)
- Places (`.claude/skills/`, `~/.claude/skills/`), `/name`, `description`, `disable-model-invocation: true`, `$ARGUMENTS`, `` !`command` `` runs before Claude reads the text, SKILL.md under 500 lines, stays in context once loaded: https://code.claude.com/docs/en/skills
- With `disable-model-invocation: true`, the description isn't loaded into Claude's context either. The voice's answer A is about a Skill without it.
- The `git diff HEAD` line comes from the docs' own example. In an empty repository without a commit it fails. Not in the voice.
- S06 "what you type after the name": `/explain-changes for the boss`.
- "Thousands of buttons" is a figure of speech. No real airline, no real cockpit layout.
- The release story is an invented example.

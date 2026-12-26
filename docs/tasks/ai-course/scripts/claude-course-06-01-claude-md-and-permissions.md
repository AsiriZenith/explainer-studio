# Module 6, lesson 1: CLAUDE.md, settings and permissions

Status: draft v1 for the night run. **Asiri has not read this script yet**, so the video stays a draft until Asiri's review. Slug: `claude-course-06-01-claude-md-and-permissions`. Look: `night`. Voice, captions and rests as in the pilot. Narration = the plain paragraphs. On-screen notes = the `> screen:` lines.

**One everyday picture: a house sitter, with a note on the kitchen table and a ring of keys.**

The mystery: **the more rules the team wrote down, the fewer were followed. Why?**

**Asiri's favorites are the drawn scenes: the library in 3.6 and the taxi at night in 2.4.** Reach that level here: a real place with a background, people or things that move, and the same place again with the real names.

---

## S01 · Hook
A team works with Claude Code, the assistant that reads and changes code in your project. They have a file with rules for it. In January, it has ten lines, and everything works. Then Claude makes a mistake, so they add a rule. Another mistake, another rule. In June, the file has six hundred lines. And now Claude forgets things that worked in January. So somebody adds a line in capital letters: "READ ALL THE RULES." It doesn't help. The more they write, the less is followed. Why?

> screen: a small rules sheet, 10 lines, green ticks · months fly by, the sheet grows like a scroll across the floor, counter 10 → 600 · ticks turn grey one after the other · a huge "READ ALL THE RULES" ✗ · tag "more rules, less followed?"

## S02 · Title card (silent, 4 seconds)
> screen: "CLAUDE.md, settings and permissions" · "Module 6 · Claude Code"

## S03 · The house sitter
You're going away for a week, and somebody looks after your house. They've never been there before. So you leave a note on the kitchen table. "The cat eats at seven. The trash goes out on Tuesday. The heater makes a noise, that's normal." Half a page. And next to the note, there are keys. One for the front door, one for the kitchen. The study is locked, and that key isn't there. Now imagine the note had forty pages. Would the cat get its food at seven? Maybe. The sitter would still be reading.

> screen: a cozy drawn kitchen at night, a cat on the chair, a lamp · a short note and a key ring on the table · down the hall a locked study door · then the note becomes a tower of paper, the clock strikes seven, the cat looks at its empty bowl

## S04 · The note is called CLAUDE.md
With Claude Code, that note is a file called CLAUDE dot M D. Each session starts fresh, like a new sitter who has never seen your house. Then it reads this file. So write down what one can't guess: how to run the tests, which folder is old, how you do things here. One in your project is for the whole team. Another one, in your home folder, is just for you, and works in every project. If you want to begin, type slash init, and Claude writes a first version for you.

> screen: labels change: Note → CLAUDE.md, Sitter → a new session · file card with three short lines: "tests: npm test", "folder old/ is not used", "dates: YYYY-MM-DD" · two places light up: "project: for the team", "home folder: for you" · chip "/init"

## S05 · The mystery, solved
Back to the six hundred lines. The file lands on the desk at the start of every session, all of it. The long parts push the important ones aside. And some rules had been repeated three times, in three different ways. So the team cut it down. The docs say: stay under two hundred lines. Rules for just one part of the code went into small extra files that load only when Claude works there. But one rule was different. "Never touch the passwords file." That one was never a job for a note.

> screen: the scroll shrinks, doubles fall off, counter 600 → 80 · small rule cards fly to their folders and light up only when Claude walks in · one card stays in the hand: "never touch the passwords" and glows rose

## S06 · Keys, not notes
If a door must stay closed, you don't write "please stay out." You take the key away. In Claude Code, that's the settings file. There are three lists. Allow: these things may run without asking. Ask: call me first. And deny: this door is locked. Claude Code checks this itself, before anything runs, no matter what the model thinks. And the order is fixed: deny comes first, then ask, then allow. So if one rule says yes and another one says no, the no wins.

> screen: CodePanel, `allow`, `ask`, `deny` light up · beside it the key ring: a green key, a key with a telephone, a locked study door · "npm test" walks through, "git push" rings, ".env" bounces off ✗

```json
{
  "permissions": {
    "allow": ["Bash(npm test)"],
    "ask": ["Bash(git push *)"],
    "deny": ["Read(./.env)", "Edit(./.env)"]
  }
}
```

## S07 · Which settings count?
Like the note, settings can live in several places. In the project, for everyone. In a local file, just for you in this project. And in your home folder, for all your projects. A company can set rules above all of them, and nobody can switch those off. There are also modes. In plan mode, Claude looks around and makes a plan before it changes anything. That's great on the first day in a strange house. And one mode skips almost all questions. Only use that one where nothing can break, like in a locked-off container.

> screen: four shelves on top of each other: company, your local file, project, home, a "no" from the top shelf falls through all · then the sitter walks with a lamp and a notepad, hands behind the back: "plan" · last a house made of cardboard in a fence: "skip questions: only here"

## S08 · Exam-style question (think pause)
Here's an exam-style question. A team wants to be sure that Claude Code never pushes code without a person saying yes. What should they do? A: write "never push without asking" at the top of CLAUDE dot M D. B: put "git push" on the ask list in the project settings. C: tell Claude at the start of each session. Pause and think. The answer is B. The file is read and usually followed, but it's still a note. The ask list is checked by the program, every single time.

> screen: ExamCard "Exam-style question", hold about 90 frames, B turns green ✓, a short reason beside A and C
> question on screen: Claude Code should never push code without a person saying yes. What should the team do?

## S09 · Recap
Three things to remember. One: CLAUDE dot M D is the note on the table. Keep it short, and write only what one can't guess. Two: settings are the keys. What must never happen belongs on the deny list, not in the note. Three: deny comes before ask, and ask before allow. The sitter's note has half a page again. The study is locked. And at seven o'clock sharp, there's a sound from the kitchen. It's a very happy cat.

> screen: StepList checklist, 3 ticks · last picture: the kitchen, a short note, the keys, the cat eats, clock at seven ✓ · tail 60

---

## Checks and sources (2026-12-25)
- CLAUDE.md is context, "not enforced configuration"; loaded at the start of each session; under 200 lines; project, user and local files; rules with `paths` load on demand; `/init`: https://code.claude.com/docs/en/memory
- Rules: deny, then ask, then allow, the first match decides; `Read(./.env)`; modes; managed settings above all: https://code.claude.com/docs/en/permissions
- A `Bash(...)` rule matches the text of the command, so it covers the usual form and is not a wall around the program. Read and Edit rules cover Claude's file tools and known commands like `cat`, not every program. Small note on screen in S06: "plus a sandbox for a real wall". The voice says "checked every single time", which is right for the ask rule itself.
- Claude Code can also read an `AGENTS.md` file when there is no CLAUDE.md. Not in the voice.
- "Nobody can switch those off": managed settings can't be overridden by user or project settings.
- 600 lines and the months are an invented example. The sitter is "they".

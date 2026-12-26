# Module 6, lesson 3: Hooks and plugins

Status: draft v1 for the night run. **Asiri has not read this script yet**, so the video stays a draft until Asiri's review. Slug: `claude-course-06-03-hooks-and-plugins`. Look: `night`. Voice, captions and rests as in the pilot. Narration = the plain paragraphs. On-screen notes = the `> screen:` lines.

**One everyday picture: a band on tour: a light that is wired to the drum, and one truck for the whole show.**

The mystery: **the same project and the same Claude Code. On Mia's laptop the code came out clean, on Ben's it didn't. What was different?**

**Asiri's favorites are the drawn scenes: the library in 3.6 and the taxi at night in 2.4.** Reach that level here: a real place with a background, people or things that move, and the same place again with the real names.

---

## S01 · Hook
Mia and Ben work on the same project. Same code, same Claude Code, same CLAUDE dot M D. When Mia asks for a change, the code comes back neat, every line in its place. When Ben asks for the same change, it works, but it's messy. Every time, somebody has to clean it up. They compare their prompts. They're the same. They try each other's sentences. Nothing changes. After two days, Ben asks a very simple question: "What do you have on your laptop that I don't?"

> screen: two desks side by side at night, same project on both screens · left tidy lines ✓, right crooked lines ✗ · prompts swap sides, nothing changes · Ben looks across at Mia's laptop, a small light blinks there · tag "what's different?"

## S02 · Title card (silent, 4 seconds)
> screen: "Hooks and plugins" · "Module 6 · Claude Code"

## S03 · The band
A band plays in a small town. Every time the drummer hits the big drum, a light flashes. It looks great. But there's nobody at the light switch. The lamp is wired to the drum. It can't be late, it can't forget, and it doesn't need to understand the music. The next day, they drive on. Lights, cables, drums, everything goes into one truck, each thing in its own place. In the next town, they unload it, and in the evening, it's the same show. Same drum, same flash. Nobody has to remember how it was.

> screen: a drawn small stage at night, a crowd in silhouette, string lights · the drum is hit, a lamp flashes, a thin wire glows between them, three times · then boxes roll into a truck, a night road, a new town, the same stage, the same flash ✓

## S04 · A hook is the wire
In Claude Code, such a wire is called a hook. Something happens, and your own command runs. After each change to a file: tidy it up. Before a change: check if this file may be touched. When Claude wants to finish: run the tests. The model doesn't decide if that happens. It's wired. And that's the difference to a sentence in CLAUDE dot M D, like "please tidy up the code." A sentence is asking somebody to stand at the light switch.

> screen: labels change: Drum → "file was changed", Lamp → "tidy up" · three wires light up: after a change, before a change, at the end · beside it a tired person at a light switch, one flash too late ✗

## S05 · The mystery, solved
That was the blinking light on Mia's laptop. Months ago, she had wired a hook: after every change, a small program tidies the file. It worked so quietly that she'd forgotten about it. And it was in her home folder, so only she had it. The first repair was easy. They moved the hook into the settings of the project. Now it's part of the code, and Ben has it, too. But then, three more teams wanted it. And with it, Mia's review Skill, and her connection to the ticket system.

> screen: under Mia's desk a wire from "change" to "tidy" becomes visible, dusty · it moves from her home shelf to the project shelf, Ben's lines snap straight ✓ · three more desks appear and reach out: "we want that, too"

## S06 · What it looks like in code
Here's the wire. In the settings, it says: after a tool was used, and if that tool was edit or write, run this command. And here's the command, a small Python script. Claude Code sends it a note with everything that happened. The script reads which file it was, and tidies it. That's all. If a hook stands before a tool, it can also say stop. For that, it ends with the number two, and what it writes to the error output goes back to Claude as the reason.

> screen: CodePanel part 1, event, matcher and command light up like drum, wire and lamp · CodePanel part 2, a note flies in, the path lights up, crooked lines snap straight · small card "exit 2 = stop, with a reason"

```json
{
  "hooks": {
    "PostToolUse": [{
      "matcher": "Edit|Write",
      "hooks": [{
        "type": "command",
        "command": "python3 .claude/hooks/tidy.py"
      }]
    }]
  }
}
```

```python
import json, subprocess, sys

event = json.load(sys.stdin)
path = event["tool_input"]["file_path"]
if path.endswith(".py"):
    subprocess.run(["ruff", "format", path], check=True)
```

## S07 · A plugin is the truck
And the three other teams? They could copy everything by hand: the hook, the Skill, the connection. One of them will forget a cable. So Mia packs a truck. That's a plugin: one folder with a small label on it, and inside, Skills, hooks, subagents, and MCP servers, each in its place. The others install it with one command, and when Mia improves something, they get the update. But look inside before you let a truck into your yard. A plugin can run commands on your computer, with your rights.

> screen: boxes labeled skills, agents, hooks, MCP roll into a truck with the sign "shop-tools" · three yards, the truck unloads, three lamps flash ✓ · then a strange truck without a sign stops at the gate, a flashlight looks inside first

```text
shop-tools/
  .claude-plugin/plugin.json    the label
  skills/review/SKILL.md
  agents/tester.md
  hooks/hooks.json
  .mcp.json
```

## S08 · Exam-style question (think pause)
Here's an exam-style question. After every change to a file, the code must be tidied up automatically. Always, for the whole team. What fits best? A: a line in CLAUDE dot M D. B: a hook after the edit, in the settings of the project. C: a Skill called "tidy up." Pause and think. The answer is B. "After every change" and "always" are the words that point to a hook. A line can be missed, and somebody has to pick a Skill first. And because it's in the project, everybody has it.

> screen: ExamCard "Exam-style question", hold about 90 frames, B turns green ✓, a short reason beside A and C
> question on screen: After every change to a file, the code must be tidied up automatically. Always, for the whole team. What fits best?

## S09 · Recap
Three things to remember. One: a hook is a wire. When this happens, that runs, every time. Two: in your home folder, it's only yours. In the project, the whole team has it. Three: a plugin packs Skills, hooks, agents, and connections into one truck, and you check it before you let it in. Ben's code is neat now. And Mia has put a small label on her wire, so that she won't forget it again.

> screen: StepList checklist, 3 ticks · last picture: the truck drives through the night to the next town, on the horizon one lamp flashes ✓ · tail 60

---

## Checks and sources (2026-12-25)
- Hook setup in `.claude/settings.json` or `~/.claude/settings.json`, `PostToolUse` with matcher `Edit|Write`, JSON on stdin with `tool_input.file_path`, exit 2 blocks and stderr goes to Claude: https://code.claude.com/docs/en/hooks-guide
- `python3 .claude/hooks/tidy.py` works when Claude Code runs in the project root. Safer: `"$CLAUDE_PROJECT_DIR"/.claude/hooks/tidy.py`. Small note on screen in S06. On Windows the command is often `python`.
- The script ran with a sample event on 2026-12-25 (with a stand-in for `ruff`). `ruff` must be installed.
- A hook before the edit does not cover changes made by shell commands (lesson 5.5: check every road).
- Plugin = folder with a manifest `.claude-plugin/plugin.json`, components at the top level, installed from a marketplace, runs with your user rights: https://code.claude.com/docs/en/plugins . "One command": after the marketplace was added.
- "They get the update": by updating the plugin; automatic updates depend on the marketplace setting. Small note on screen in S07: "update from the marketplace".
- S04 "when Claude wants to finish" = the `Stop` hook.
- Mia and Ben are invented. Pronouns: Mia is "she" in this story, Ben is not given one.

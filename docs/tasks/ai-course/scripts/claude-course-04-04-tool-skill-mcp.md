# Module 4, lesson 4: Tool, Skill or MCP?

Status: draft v1 for the night run. **Asiri has not read this script yet**, so the video stays a draft until Asiri's review. Slug: `claude-course-04-04-tool-skill-mcp`. Look: `night`. Voice, captions and rests as in the pilot. Narration = the plain paragraphs. On-screen notes = the `> screen:` lines.

**One everyday picture: a new cook in a kitchen: the oven, the recipe book, and the delivery door.**

The mystery: **the assistant could reach every system in the company. The Monday report was still wrong, every single week. What was missing?**

---

## S01 · Hook
A team wants its Monday report written by an assistant. So they connect everything. The sales database. The calendar. The shared files. The assistant can reach it all. On Monday, the report arrives. It has eleven pages. The boss wants one. The next week, the numbers are in euros, not dollars. The week after that, the returns are missing. Every time, somebody explains it again in the chat. And every Monday, it's gone. They think, "We need one more connection." But every door is already open. So what's missing?

> screen: an assistant in the middle, lines to database, calendar, files, all ✓ · three Monday reports land: "11 pages" ✗, "in euros" ✗, "no returns" ✗ · a speech card "one page, please!" fades every week · tag "all doors open. What's missing?"

## S02 · Title card (silent, 4 seconds)
> screen: "Tool, Skill or MCP?" · "Module 4 · Tools and MCP"

## S03 · The new cook
Picture a restaurant kitchen. Today, a new cook starts. Very talented. The kitchen has an oven, a knife, and a mixer. With those, the cook can do things. There's also a door at the back. Every morning, fresh fish and vegetables come in from outside. So now there's everything. But then somebody orders the soup of the house. The cook makes a wonderful soup. It's just not the soup of the house. Nobody had shown them the recipe. An oven doesn't tell you how your grandmother made it.

> screen: a drawn kitchen: oven, knife, mixer light up · the back door opens, a crate of fish and vegetables comes in · a guest tastes the soup: "nice, but not ours" ✗ · an empty spot on the shelf where the recipe book should be

## S04 · Three different jobs
That kitchen has three different helpers, and so does Claude. The oven is a tool. It's one action that your code can do: look up an order, send an email. The delivery door is MCP. It's a standard way to connect systems from outside, and they bring their own tools with them. And the recipe book is a Skill. It's a folder with instructions: how we do this here, step by step. A tool gives Claude hands. MCP gives it a connection. A Skill gives it know-how.

> screen: the three things get their real names: Oven → Tool "do one thing", Door → MCP "connect a system", Recipe → Skill "know how we do it" · three cards stay side by side

## S05 · The mystery, solved
Now look at the Monday report again. The team had good tools. The doors were open. But nobody had written down the recipe. One page. In dollars. Always with the returns. The chart comes first. They said it in the chat, and a new chat doesn't know that. So the fix isn't one more connection. It's one small folder. It holds a file called SKILL dot M D. At the top, there's a name, and a sentence that says when to use it. Below that, the steps.

> screen: the empty shelf from the kitchen, a book slides in: "monday-report" · it opens: name, when, steps · the next report: one page, "$", returns ✓

```markdown
---
name: monday-report
description: Writes the weekly sales report. Use it
  when someone asks for the Monday or weekly report.
---
1. Get last week's sales and returns, Monday to Sunday.
2. All amounts in US dollars.
3. Start with the chart, then three short sentences.
4. One page at most. Example: example-report.md
```

## S06 · Why not just a long prompt?
You might say, "I can put that into the system prompt." For one recipe, that's fine. But a restaurant has a hundred recipes. You don't read all of them aloud before every soup. With Skills, Claude first sees only the titles: a name and a description. That's about one hundred tokens for each one. When a request fits, it opens that one book and reads the steps. And if the steps mention an example or a script, it opens those only when they're needed. So the desk stays clean, and the shelf can grow.

> screen: a shelf with many thin book spines, "about 100 tokens each" · a request "Monday report, please" → one book opens on the desk, the others stay closed · a second page opens only on "example" · name chip "loaded step by step"

## S07 · How to choose
So how do you choose? Ask three short questions. Does Claude need to do one thing in my own app? Write a tool. Does it need a system that many apps use, or that somebody else has already connected? Take an MCP server. Does it know what it can do, but not how we want it done? Write a Skill. And very often, the answer is more than one. The Monday report uses MCP to get the numbers, and a Skill to write it our way. The cook needs the fish and the recipe.

> screen: a simple path with three signs: "do one thing in my app?" → Tool, "a shared system?" → MCP, "how we do it here?" → Skill · then MCP and Skill join: fish + recipe = the soup of the house ✓

## S08 · Exam-style question (think pause)
Here's an exam-style question. Claude can already read a team's code through an MCP server. But its reviews ignore the team's own rules, and people paste the same two pages of rules into the chat every day. What's the best next step? A: connect a second MCP server for the code. B: put the review rules into a Skill. C: use a larger model. Pause and think. The answer is B. Claude has access already. What's missing is the know-how. If you paste the same text every day, that text wants to become a Skill.

> screen: ExamCard "Exam-style question", hold about 90 frames, B turns green ✓, a short reason beside A and C
> question on screen: Claude reads the code through MCP, but ignores the team's review rules. People paste the rules into the chat every day. What's the best next step?

## S09 · Recap
Three things to remember. One: a tool does one thing, MCP connects a system, and a Skill explains how you do it. Two: a Skill loads step by step, so many of them can wait on the shelf. Three: they work best together. And one warning: a Skill can contain code, so only use Skills from people you trust. On Monday, the report was there. One page. In dollars. With the returns. And for the first time, the boss had nothing to say.

> screen: StepList checklist, 3 ticks · last picture: one page on the desk, the boss holds a cup and smiles ✓ · tail 60

---

## Checks and sources (2026-12-25)
- Skills: folder with `SKILL.md`, required `name` and `description` (what it does and when), three loading levels, about 100 tokens for each Skill at the start, body under 5k tokens, files only when needed, trusted sources only: https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview
- "MCP provides access, Skills teach what to do with it", "if you keep typing the same prompt, make it a Skill": https://claude.com/resources/articles/skills-explained
- Skills need a place where Claude can read files (Claude Code, claude.ai, or the code execution container on the API). Small note on screen in S05.
- On the API, Skills run without network access, so the numbers come through MCP or a tool. Not in the voice.
- `name`: lowercase letters, digits and hyphens. `example-report.md` lies in the same folder.
- The cook is "they" in the voice.

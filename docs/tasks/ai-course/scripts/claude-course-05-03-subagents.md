# Module 5, lesson 3: Subagents

Status: draft v1 for the night run. **Asiri has not read this script yet**, so the video stays a draft until Asiri's review. Slug: `claude-course-05-03-subagents`. Look: `night`. Voice, captions and rests as in the pilot. Narration = the plain paragraphs. On-screen notes = the `> screen:` lines.

**One everyday picture: a neighbor who goes shopping for you with a note.**

The mystery: **the helper came back with a perfect list of hotels. Not one of them was any use. What had gone wrong?**

**Asiri's favorites so far are the drawn scenes: the library in 3.6 and the taxi at night in 2.4.** Reach that level here: a real place with a background, people or things that move, and the same place again with the real names.

---

## S01 · Hook
Leo plans a vacation with an assistant. His very first message says, "We're four people, and we're bringing our dog." They talk for a while about the sea, the weather, and the budget. Then the assistant says, "I'll send a helper to look for hotels." The helper does great work. It reads sixty pages, and brings back three wonderful hotels, with prices and photos. There's only one problem. None of them allows dogs. Leo had said it. It was the first sentence. So why didn't the helper know?

> screen: ChatWindow: "4 people, and our dog 🐕" as a drawn dog · a small helper runs off, a counter "60 pages" · three hotel cards arrive, each with a "no dogs" sign ✗ · tag "but Leo said it!"

## S02 · Title card (silent, 4 seconds)
> screen: "Subagents" · "Module 5 · Agents and workflows"

## S03 · The shopping note
You're cooking for friends, and there's no milk. Your neighbor is going to the store, so you hand them a note. "Milk." Then you go back to the stove. Half an hour later, there's milk on your table. Very good milk. But one of your friends can't drink lactose. You knew that. It was in your head all the time. It just wasn't on the note. Did your neighbor do anything wrong? No. A person who goes to the store for you knows only one thing: what's on the note.

> screen: a warm kitchen at night, a pot steams, a window to the street · a hand writes "Milk" · the neighbor walks through the street to a lit store and back · the milk stands on the table, a thought bubble over the cook: "lactose-free!" was never on the note ✗

## S04 · A helper with its own table
That helper is called a subagent. The main agent gives it a task, and the subagent works in its own conversation, with its own empty desk. Normally, it doesn't see your chat. It doesn't see the dog. It sees its own instructions, and the note with the task. When it's finished, only its final report comes back. That explains Leo's hotels. The note said, "Find three nice hotels by the sea." It should've said, "for four people and a dog, under two hundred dollars a night."

> screen: labels change: Cook → Main agent, Neighbor → Subagent, Note → Task · two desks: left Leo's long chat with the dog, right an empty desk with one note · the note is rewritten: "4 people + dog, under $200", new hotels arrive ✓ and the drawn dog wags its tail

## S05 · Why use one at all?
So why not do it all at one desk? Because of the mess. To find three hotels, the helper read sixty pages. If the main agent had done that, all sixty pages would be lying on its desk now, on top of Leo's wishes. This way, there's one short report. That's the first reason: a clean desk. The second: helpers can go out at the same time. One looks for hotels, one for trains, one for the weather. And the third: each one can have its own instructions, and only the tools it needs.

> screen: 60 pages fall on the helper's desk, only one card travels back, the main desk stays clean · then three helpers run off to three lit doors at once: hotel, train, weather · then a tool belt with only "search" and "read"

## S06 · What it looks like in code
In the Claude Agent SDK, you describe a subagent like this. It gets a name. The description says when to use it, and that's what the main agent reads. The prompt says how it should work. And the tools say what it may do. This one can search the web and read pages, nothing else. It can't book anything, even if a page tells it to. You don't call it yourself. The main agent decides when to send it, and writes the note.

> screen: CodePanel, `description`, `prompt`, `tools` light up in turn · beside it the helper gets a badge, a note and a small tool belt; a "book" button stays out of reach

```python
hotel_finder = AgentDefinition(
    description="Finds hotels. Give it the place, dates, "
                "people, pets and budget.",
    prompt="Search for hotels that fit every wish in the "
           "task. If a wish is missing, say so. "
           "Report at most three, with price and link.",
    tools=["WebSearch", "WebFetch"],
)
options = ClaudeAgentOptions(
    agents={"hotel-finder": hotel_finder},
    allowed_tools=["Agent", "WebSearch", "WebFetch"],
    max_budget_usd=2,
)
```

## S07 · When not to
Helpers aren't free, though. Each one has to read its instructions, start from zero, and pay for its own work. So don't send somebody to the store for something that's already on the shelf. If a task is small, do it at the main desk. If step two needs every detail of step one, keep them together. And if two helpers write in the same file, they step on each other's toes. Use subagents for work that's large, that stands on its own, and where you only need the result.

> screen: a neighbor puts on a coat for one salt shaker that stands right there ✗ · two helpers pull on the same page ✗ · then three signs with ✓: "a lot to read", "stands alone", "only the result counts" · small counter "each helper costs tokens"

## S08 · Exam-style question (think pause)
Here's an exam-style question. A main agent sends a subagent to review code. In the chat, the user had said, "Ignore the old folder." The subagent reviews the old folder anyway. What's the best fix? A: use a larger model for the subagent. B: put that rule into the task that the subagent gets. C: give the subagent more tools. Pause and think. The answer is B. The subagent never heard the user. A larger model can't guess what's missing on the note, either.

> screen: ExamCard "Exam-style question", hold about 90 frames, B turns green ✓, a short reason beside A and C
> question on screen: The user told the main agent: "Ignore the old folder." The subagent reviews it anyway. What's the best fix?

## S09 · Recap
Three things to remember. One: a subagent works at its own desk, and only the final report comes back. Two: it knows only what's on the note, so write down everything that matters. Three: use one for big jobs that stand alone, not for every little step. Leo's family found a hotel by the sea. The room is small, and the view is so-so. But the dog has its own bed.

> screen: StepList checklist, 3 ticks · last picture: a hotel by the sea at night, moon on the water, the dog sleeps in a small bed ✓ · tail 60

---

## Checks and sources (2026-12-25)
- Fresh conversation, does not get the parent's history or system prompt, only its own prompt and the task; only the final message returns; benefits: context, parallel work, own instructions, tool limits: https://code.claude.com/docs/en/agent-sdk/subagents (read in the Japanese edition on 2026-12-25)
- There is a kind of subagent that copies the conversation, a "fork". That's why the voice says "normally". Small note on screen in S04: "except a fork".
- It also gets the project's CLAUDE.md file if that is loaded. Not in the voice.
- `description`, `prompt`, `tools` in `AgentDefinition`; the tool that starts it is called `Agent`; the budget counts the subagents, too: https://code.claude.com/docs/en/agent-sdk/python . Objects built with claude-agent-sdk 0.2.205.
- A web page can hold hidden instructions (lesson 8.1). That is why the helper has no tool for booking.
- 60 pages, $200 and the hotels are an invented example. The neighbor is "they".

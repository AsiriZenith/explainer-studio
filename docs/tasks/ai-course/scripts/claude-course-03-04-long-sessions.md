# Module 3, lesson 4: Long sessions

Status: draft v1 for the night run. **Asiri has not read this script yet**, so the video stays a draft until Asiri's review. Slug: `claude-course-03-04-long-sessions`. Look: `night`. Voice, captions and rests as in the pilot. Narration = the plain paragraphs. On-screen notes = the `> screen:` lines.

**One everyday picture: two people at a hotel desk, and the note between two shifts.**

The mystery: **the assistant knew the most important rule for three hours. Then, from one minute to the next, it was gone. What happened?**

---

## S01 · Hook
Mia plans her new kitchen with an assistant. In the very first minutes, she writes, "The wall on the left must stay. There's a gas pipe inside." The assistant agrees. For three hours they talk about cupboards, lamps, and tiles, and everything fits. Then she asks for the final plan. It looks beautiful. Open, bright, modern. And the wall on the left is gone. The assistant had known the rule all this time. Nobody took it back. So where did it go?

> screen: a kitchen plan drawn from above, the left wall glows with a small pipe icon and a pin "must stay" · a clock runs three hours, cupboards, lamps and tiles land · final plan: the wall is missing ✗ · tag "where did the rule go?"

## S02 · Title card (silent, 4 seconds)
> screen: "Long sessions" · "Module 3 · Prompts and context"

## S03 · The night shift
Picture the front desk of a hotel. Ben works during the day. At ten in the evening, Ana takes over. She wasn't there all day, so Ben leaves her a note. "Room four has a new lamp. Two guests arrive late. The coffee machine is fixed." It's a good note. It's short and clear. But at six in the morning, the guest from room twelve misses a flight. He had asked for a wake-up call. Ben knew it. He just didn't write it down. And for Ana, whatever isn't in the note never happened.

> screen: a hotel desk, day light turns to night, Ben hands over a note with three lines · a fourth card "Room 12: wake-up call at 5" stays behind in Ben's head and fades · morning, a plane leaves without a small suitcase ✗

## S04 · The same thing in a long chat
Long conversations have shift changes, too. Every request sends the whole conversation again, and it keeps growing. At some point it gets too long. Then the old part is replaced with a summary. That's called compaction. It's a good thing. The chat can go on, and the model works with a clean desk. But the summary is a handover note. In Mia's chat, it said, "The user is planning a modern kitchen with light tiles." All of that was true. The wall just wasn't in it.

> screen: a long chat column gets too tall, the older part folds into one note "modern kitchen, light tiles" · labels change: Note → Summary, Shift change → Compaction · the pin "wall must stay" falls behind the desk

## S05 · Tell it what to keep
So write a better note. The API can make the summary for you, and you can say what has to be in it. Keep every rule the user gave us. Keep every decision, with its reason. Keep the open questions. Keep exact numbers. What may go? Small talk. Ideas that were dropped. Long results that nobody needs anymore. In code, it's one extra request with your instructions. If the summary worked, it takes the place of the old conversation, and you go on from there.

> screen: CodePanel, KEEP lights up line by line and fills a note with the wall on top · then the request · then the long history shrinks to one block ✓ · small tag "beta"

```python
KEEP = """Summarize this conversation. Keep every rule
the user gave, every decision with its reason,
exact numbers, and all open questions.
Do not call tools. Reply with the summary only."""

summary = client.beta.messages.create(
    model=MODEL,
    max_tokens=16000,
    betas=["compact-2026-09-04"],
    system=SYSTEM,
    messages=history,
    compaction={"type": "summarize", "instructions": KEEP},
)
if summary.stop_reason == "compaction":
    history = [{"role": "assistant",
                "content": summary.content}]
```

## S06 · Some things don't belong in the chat
But even a good note can miss something. So the hotel has a second tool: a board on the wall. The rules on the board don't get handed over. They're simply always there. In an app, you have two boards like that. The first is the system prompt. It travels with every request and isn't replaced by the summary. If your app has rules that always count, put them there. The second is a file, or a database. When Mia sets a rule, the app saves it at once, outside the chat. Then it can come back any time, word for word.

> screen: the hotel desk, notes come and go, the board on the wall stays · two boards: "system prompt" and "a saved file" · the wall rule is pinned on the board ✓

## S07 · Clear away, or start fresh
Two more moves for long sessions. First: clear away old tool results. When an assistant searches the web twenty times, the old pages are often useless later. The API can remove the oldest ones on its own and leave a small sign: "This was here." Second: start fresh. When one job is finished and a new one begins, you don't need the old chat at all. Save the progress in a file, open a new conversation, and let the model read the file first. A short, good file often beats a very long memory.

> screen: left: a row of tool results, the oldest turn into thin empty frames "removed" · right: a finished chat closes, a file `progress.md` stays, a new chat opens and reads it first ✓

## S08 · Exam-style question (think pause)
Here's an exam-style question. A support assistant must never promise a refund. The rule was sent as the first message of the chat. In short chats, it works. In very long chats, after the history was summarized, the assistant sometimes promises refunds. What's the best fix? A: raise max tokens. B: put the rule in the system prompt, where the summary doesn't replace it. C: tell users to keep their chats short. Pause and think. The answer is B. The rule was lost in a handover. So take it off the note, and pin it to the board. Max tokens only limits the length of an answer.

> screen: ExamCard "Exam-style question", hold about 90 frames, B turns green ✓, a short reason beside A and C
> question on screen: "Never promise a refund" was the first chat message. After long chats are summarized, the assistant promises refunds. What's the best fix?

## S09 · Recap
Three things to remember. One: a summary is a handover note, and what isn't in it is gone. Two: tell the summary what to keep: rules, decisions, numbers, and open questions. Three: rules that always count belong on the board, in the system prompt or in a saved file. Mia opened the plan again. The kitchen was just as bright as before. And the wall on the left was still standing.

> screen: StepList checklist, 3 ticks · last picture: the kitchen plan with the wall and its pin ✓ · tail 60

---

## Checks and sources (2026-12-24)
- Compaction on demand (beta, header `compact-2026-09-04`, `compaction={"type": "summarize"}`, own `instructions` replace the default prompt, stop reason `"compaction"`, the block goes first in `messages`, tell the model not to call tools, 16,000 `max_tokens`): https://platform.claude.com/docs/en/build-with-claude/compaction-on-demand
- Do not say "keep the newest messages as they are": on newer models that has conditions (thinking blocks). It is not in this script.
- Tool result clearing (beta): oldest results become placeholder text, by default after 100,000 input tokens, the newest 3 tool uses stay: https://platform.claude.com/docs/en/build-with-claude/context-editing
- Fresh window plus files (progress file, tests file) instead of compaction: https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices
- The system prompt must be the same in the summary request and in the later requests.
- Mia's lost rule is an invented example. The default summary often does keep such rules.

# Module 5, lesson 7: Reading a trace

Status: draft v1 for the night run. **Asiri has not read this script yet**, so the video stays a draft until Asiri's review. Slug: `claude-course-05-07-reading-a-trace`. Look: `night`. Voice, captions and rests as in the pilot. Narration = the plain paragraphs. On-screen notes = the `> screen:` lines.

**One everyday picture: a package that arrives late, and the tracking page that shows where it lost its time.**

The mystery: **the agent said there was no free room in May. The hotel had twelve. The agent hadn't lied. Where did the wrong answer come from?**

**Asiri's favorites so far are the drawn scenes: the library in 3.6 and the taxi at night in 2.4.** Reach that level here: a real place with a background, people or things that move, and the same place again with the real names.

---

## S01 · Hook
A hotel has an agent for bookings. A guest asks, "Do you have a room on May tenth?" The agent answers politely, "I'm sorry, we're fully booked that week." The guest goes to another hotel. The manager looks at the plan for May. Twelve rooms are free. So the team starts to guess. Is the model too weak? Is the prompt too short? They try a different sentence, and then another one. Nothing changes. And all that time, the answer was lying right in front of them. Nobody had looked at the way there.

> screen: a hotel at night, twelve dark windows with "free" · ChatWindow: "a room on May 10?" → "I'm sorry, fully booked." · the guest walks away with a suitcase ✗ · the team turns knobs: "model?", "prompt?" · tag "where did it go wrong?"

## S02 · Title card (silent, 4 seconds)
> screen: "Reading a trace" · "Module 5 · Agents and workflows"

## S03 · The late package
You're waiting for a package. It should've been here on Tuesday, and now it's Friday. You could call the driver, and complain. But the driver only got it this morning. So you open the tracking page. Monday, picked up. Monday evening, sorting center. Then: Tuesday, a city in the far north. You live in the south. There it is. Somebody put it on the wrong truck. Everything after that was done right. The people in the north worked fast, and the driver drove well. One wrong turn, early on, and nobody noticed.

> screen: a drawn map at night with cities as lights, a small truck drives a route · stations light up: picked up ✓, sorting ✓, then the truck turns north instead of south ✗ · the way back, long and dotted · a tracking list grows beside it, line 3 glows

## S04 · The tracking page of an agent
An agent has a tracking page, too. It's called a trace. It's the list of everything that happened, in order. What went into the model. What Claude wrote. Which tool it called, with which values. What came back. How long it took, and what it cost. The final answer is only the driver at your door. If you look only at the answer, you'll blame the driver. The reason is nearly always further up the list.

> screen: labels change: Tracking page → Trace, Stations → Steps · each line type lights up with a small icon: message, thought, tool call, result, time and cost · the last line "answer" with the driver, a finger moves up the list

## S05 · The mystery, solved
So let's read the hotel's trace. Step one: the guest asks for May tenth. Fine. Step two: the agent calls the tool "find rooms." With which date? May tenth, last year. Step three: the tool answers with an empty list. No error, just nothing. Step four: the agent reads "nothing," and says, "Fully booked." That's not a lie. From an empty list, it's a reasonable guess. The first wrong step was number two. And why last year? Because nobody had told the agent what day it is today.

> screen: the trace, four lines · line 2 opens like under a magnifier: "date: May 10, last year" turns rose ✗ · line 3 "[ ]" · line 4 "fully booked" · the truck from the map stands beside line 2 · then a small card "Today is …" is added to the prompt, line 2 turns teal

## S06 · What it looks like in code
You don't need a special product to start. With the Agent SDK, every step already passes by your loop. This function prints them. For each tool call, the name and the values. For each result, what came back, and if it was an error. And at the end, how many rounds, and the price. Twelve lines, and you can see the whole way. For a real service, you send traces to a monitoring system with OpenTelemetry. But be careful: a trace can contain names, addresses, and whole conversations. So decide who may read it, and what gets stored.

> screen: CodePanel, `ToolUseBlock` lights up → a trace line appears beside it, then `ToolResultBlock`, then the cost line · last a lock on the trace: "private data inside"

```python
def show_step(message):
    if isinstance(message, (AssistantMessage, UserMessage)):
        if isinstance(message.content, str):
            return
        for block in message.content:
            if isinstance(block, ToolUseBlock):
                print("CALL  ", block.name, block.input)
            elif isinstance(block, ToolResultBlock):
                print("RESULT", block.is_error, block.content)
    elif isinstance(message, ResultMessage):
        print("END   ", message.subtype, message.num_turns,
              message.total_cost_usd)
```

## S07 · How to read it
Start at the end, with the wrong answer. Then go up, step by step, and always ask the same thing: with what it had on its desk, was this step reasonable? The first step where you say no, that's your place. Repair that one, and not the last line. Then look for typical signs. An empty result that was read as an answer. The same call five times in a row. An error that nobody mentioned. In our hotel, two small repairs helped: the date in the prompt, and a tool that says, "This date is in the past."

> screen: an arrow climbs the list from the answer: ok, ok, stop ✗ · three typical signs as small pictures: an empty box, a loop with "×5", an error swept under a rug · two repairs land: "Today is …" and "This date is in the past." ✓

## S08 · Exam-style question (think pause)
Here's an exam-style question. An agent gives a wrong total for an order. In the trace, you see: the tool returned the right prices, and after that, Claude added them up wrong. What should the team change? A: the database, because the prices came from there. B: let a tool do the adding, and give Claude the total. C: raise the limit for the rounds. Pause and think. The answer is B. The trace shows it: the prices were right, so the database is fine. The first wrong step was the math. And math is a job for code.

> screen: ExamCard "Exam-style question", hold about 90 frames, B turns green ✓, a short reason beside A and C
> question on screen: An agent gives a wrong order total. The trace shows: the tool returned the right prices, then Claude added them up wrong. What should the team change?

## S09 · Recap
Three things to remember. One: a trace shows every step, from the question to the answer. Two: go up from the wrong answer, and find the first step that wasn't reasonable. Three: repair that step, not the last line, and protect the data in your traces. The next guest asked for May tenth. The agent called the tool, with the right year. "Yes, we have a room. With a view of the garden." Eleven to go.

> screen: StepList checklist, 3 ticks · last picture: the hotel at night, one of twelve windows lights up, a suitcase at the door, the little delivery truck drives past ✓ · tail 60

---

## Checks and sources (2026-12-25)
- Message types and result subtypes in the stream: https://code.claude.com/docs/en/agent-sdk/agent-loop and https://code.claude.com/docs/en/agent-sdk/python . `show_step` ran with real message objects of claude-agent-sdk 0.2.205.
- OpenTelemetry export with spans for model requests and tool calls; tracing is in beta; contents of prompts and tools are off by default and must be switched on: https://code.claude.com/docs/en/agent-sdk/observability . Small note on screen in S06: "contents are off by default".
- `total_cost_usd` is an estimate. Small note on screen in S06.
- "Twelve lines": the function is 13 lines with its first line. The voice says twelve, the body has twelve.
- The hotel, the dates and the package are an invented example. On screen always "last year", never a real year.
- Claude's thinking is shown only as a summary, if it's switched on. The trace never holds the full thinking.

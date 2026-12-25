# Module 4, lesson 1: The tool loop

Status: draft v1 for the night run. **Asiri has not read this script yet**, so the video stays a draft until Asiri's review. Slug: `claude-course-04-01-tool-loop`. Look: `night`. Voice, captions and rests as in the pilot. Narration = the plain paragraphs. On-screen notes = the `> screen:` lines.

**One everyday picture: an expert on the phone who helps you repair a heater. The expert has the knowledge. You have the hands.**

The mystery: **the assistant wrote "Let me check your order," and then nothing more came. There was no error. Who was waiting for whom?**

---

## S01 · Hook
Nora orders new running shoes. Two weeks later, they still aren't there. So she asks the shop's assistant, "Where are my shoes?" The answer comes right away. "Let me check your order." Great. She waits. One minute. Five minutes. She writes, "Hello?" Nothing useful comes back. In the shop's log, everything looks fine. No error, no crash. Claude had asked for something, very clearly. And nobody answered. So who was waiting for whom?

> screen: ChatWindow: "Where are my shoes?" · "Let me check your order." · a clock runs, dots blink · the log beside it: "no error ✓" · tag "who is waiting for whom?"

## S02 · Title card (silent, 4 seconds)
> screen: "The tool loop" · "Module 4 · Tools and MCP"

## S03 · The expert on the phone
It's winter, and your heater is cold. You call an expert. She knows everything about heaters. But she isn't in your house. She can't see it, and she can't touch it. So she says, "Please read the pressure for me." You walk to the heater, and come back. "Zero point five." "That's too low. Open the small valve, slowly." You do it. "Now it says one point five." "Good. Close it. You're done." She had the knowledge. You had the hands. And it only worked because you kept coming back to the phone and told her what happened.

> screen: split picture: left the expert with a phone, right a cellar with a heater and a gauge · a line between them carries short cards: "read the pressure" → "0.5" → "open the valve" → "1.5" → "done ✓" · the gauge moves

## S04 · Claude is on the phone, too
Claude is that expert. It can't open your database, and it can't send an email. It can only ask. So your app tells it which hands it has. These are called tools. Each one has a name, a description, and the values it needs. When Claude wants one, it sends a tool use block: "Please run find order, with number seventeen." And the stop reason says "tool use." That's not the end of the conversation. That's Claude holding the phone. Your code does the work, and sends the answer back as a tool result.

> screen: labels change: Expert → Claude, You → Your code, Cellar → Your database · a card `tool_use: find_order(17)` goes right, `stop_reason: "tool_use"` lights up · a card `tool_result: "shipped today"` goes back

## S05 · The mystery, solved
Now look at Nora's chat again. Claude wrote, "Let me check your order," and it asked for the tool. The shop's code took the text, showed it to Nora, and hung up. Nobody walked to the heater. The programmer had written one request, one answer. But with tools, one question can need many rounds. Look up the customer. Then the order. Then the delivery. After every result, Claude decides what comes next. So you don't need a line. You need a loop.

> screen: the reply splits in two parts: a text (shown) and a tool request (falls on the floor) ✗ · rewind: the request goes to the code, the result comes back, and around again · the straight line bends into a circle ✓

## S06 · The loop in code
Here is the whole loop. Send the conversation, with the tools. Add Claude's reply to the messages, exactly as it came. If the stop reason isn't "tool use," we're out of the loop. Otherwise, run every tool that Claude asked for. There can be more than one. Then put all the results into one single message, each with the ID of its request, so Claude knows which answer belongs to which question. And go around again. Notice the range at the top. After ten rounds, we stop. A loop without an end is a bill without an end.

> screen: CodePanel, a small circle beside it lights up station by station: ask, stop?, run, send back · then the ID line connects request and result · then "10" lights up

```python
for turn in range(10):
    reply = client.messages.create(
        model=MODEL, max_tokens=4000,
        tools=TOOLS, messages=messages)
    messages.append(
        {"role": "assistant", "content": reply.content})
    if reply.stop_reason != "tool_use":
        break
    results = []
    for block in reply.content:
        if block.type == "tool_use":
            results.append({
                "type": "tool_result",
                "tool_use_id": block.id,
                **run_tool(block.name, block.input),
            })
    messages.append({"role": "user", "content": results})
```

## S07 · When a tool fails
What if something goes wrong in the cellar? The valve is stuck. You wouldn't just hang up. You'd say, "It's stuck." Then the expert has another idea. Do the same here. If a tool fails, still send a result, and mark it as an error. Write what happened, and what could help: "No order with this number. Ask for the email address." Claude reads that, and tries another way. And one more relief: you don't have to write this loop every time. The SDK has a tool runner that does the rounds for you. But now you know what's going on inside.

> screen: CodePanel, `is_error` lights up · beside it: "failed" → the expert shrugs ✗, "No order 17. Ask for the email." → the expert nods ✓ · small card "SDK: tool runner"

```python
def run_tool(name, values):
    try:
        return {"content": str(FUNCTIONS[name](**values))}
    except Exception as error:
        log(error)
        return {"content": f"{name} failed. Try another way.",
                "is_error": True}
```

## S08 · Exam-style question (think pause)
Here's an exam-style question. Claude asks for two tools in one reply: the weather, and the calendar. The code runs only the weather, and sends one result back. The next request fails with error four hundred. What's the fix? A: raise max tokens. B: send a result for both requests, in one message. C: tell Claude to never use two tools. Pause and think. The answer is B. Every request needs its answer, even if the tool failed. The expert asked two questions, and got one reply. And two tools at the same time are a good thing, because it saves a round.

> screen: ExamCard "Exam-style question", hold about 90 frames, B turns green ✓, a short reason beside A and C
> question on screen: Claude asks for two tools in one reply. The code sends one result back. The next request fails with error 400. What's the fix?

## S09 · Recap
Three things to remember. One: Claude asks, your code does the work. Claude never runs your tools itself. Two: while the stop reason is "tool use," run the tools, send every result back, and go around again. Three: send errors back, too, and set a limit for the rounds. Nora asked again, "Where are my shoes?" "Let me check your order." And two seconds later: "They're on the truck. You'll have them today."

> screen: StepList checklist, 3 ticks · last picture: the chat, the small circle spins twice, then the answer and a truck ✓ · tail 60

---

## Checks and sources (2026-12-25)
- Contract, client tools, loop on `stop_reason == "tool_use"`: https://platform.claude.com/docs/en/agents-and-tools/tool-use/how-tool-use-works
- Reply unchanged into the history, one `tool_result` for each `tool_use`, all in the next user message, results before any text, `is_error`, helpful error texts, limit the retries: https://platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls
- After the loop the app must look at the stop reason again (`max_tokens`, `refusal`). Small note on screen in S06: "then check the stop reason".
- The voice says "Claude never runs your tools itself". Tools that run on Anthropic's side (web search, code execution) are different. Small note on screen in S09: "server tools run at Anthropic".
- Heating pressures 0.5 and 1.5 bar are normal toy values. The lesson is no repair advice.
- S07: the error text of the exception itself goes to the log, not to Claude, because it can hold secrets.
- The order must belong to the logged-in user (lesson 2.7). Not repeated in the voice.

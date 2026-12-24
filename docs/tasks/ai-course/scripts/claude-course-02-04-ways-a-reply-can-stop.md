# Module 2, lesson 4: Every way a reply can stop

Status: draft v1 for the night run. **Asiri has not read this script yet**, so the video stays a draft until Asiri's review. Slug: `claude-course-02-04-ways-a-reply-can-stop`. Look: `night`. Voice, captions and rests as in the pilot. Narration = the plain paragraphs. On-screen notes = the `> screen:` lines.

**One everyday picture: a taxi ride. The car stops, but that doesn't always mean you've arrived.**

The mystery: **a contract summary says nothing about the cancellation fee. The model knew about it. There was no error. Where did it go?**

---

## S01 · Hook
Nora runs a small office, and she never reads long contracts. She has an app for that. It asks Claude for a summary, and shows it to her. Rent: fine. Deposit: fine. Repairs: fine. So she signs. Two months later, she wants to leave, and gets a bill for four thousand dollars. A cancellation fee. She opens the summary again. Not one word about it. The fee was in the contract. Claude had read it. The app showed no error. But the reply did carry a tiny warning. Nobody looked at it.

> screen: a summary card: Rent ✓ Deposit ✓ Repairs ✓, below it nothing · a bill "$4,000" lands ✗ · a small covered tag on the reply: "?" · tag "nobody looked"

## S02 · Title card (silent, 4 seconds)
> screen: "Every way a reply can stop" · "Module 2 · Messages API"

## S03 · The taxi
Imagine you're in a taxi, reading a book. The car stops. Do you get out? You'd look up first. Maybe you've arrived. But maybe the money on the meter ran out, and you're still halfway there. Maybe the driver needs you to open a gate. Or maybe he's saying, "Sorry, I don't drive there." The car stops in all of these cases. What you should do next is different every time. A reply from Claude is that ride. It always stops. And one small field tells you why: stop reason.

> screen: a drawn taxi drives along a road and stops four times: a house ✓, an empty meter, a gate, a sign "not this way" · the passenger looks up each time · labels change: Taxi → Reply, Reason → `stop_reason`

## S04 · Arrived
Let's start with the good one. End turn. Claude said everything it wanted to say, and finished. You've arrived. Use the answer. There's a second stop that's also fine: stop sequence. That's when you told the driver before the ride, "Stop at the red bridge." In the API, you choose a piece of text, and Claude stops when it would write it. You didn't lose anything. You asked for it. So those two are green. In both cases, the reply ended the way somebody wanted it to.

> screen: road with a house: `"end_turn"` ✓ "finished, use it" · a red bridge: `"stop_sequence"` ✓ "the mark you chose"

## S05 · The mystery, solved
Now the one that got Nora. Max tokens. You set a limit for how much Claude may write, and the reply hit it. The meter ran out, and the car stopped, right there in the street. No error. No warning in the text. The summary covered the rent, the deposit, the repairs, and then the space was used up. The cancellation fee would have been next. The stop reason said "max tokens," and the app never checked. The fix is simple. Raise the limit, and ask again. There's a cousin of this one: model context window exceeded. That's when the model's whole desk is full. In both cases, treat the reply as cut off.

> screen: the taxi drives past signs Rent, Deposit, Repairs · the meter falls to 0, the car stops, the sign "Cancellation fee $4,000" is still ahead, now lit · the covered tag from S01 opens: `"max_tokens"` ✗ · second small card `"model_context_window_exceeded"` "also cut off"

## S06 · Your turn, then we go on
The next two aren't endings at all. They're breaks. Tool use means Claude needs something from you. It wants to call one of your tools, like looking up an order. The driver stopped at the gate, and only you can open it. So run the tool, send back the result, and the ride goes on. Pause turn is similar, but easier. Some tools, like web search, run on Anthropic's side. If that takes many rounds, the API may take a break. You don't have to do anything special. Send the reply back just as it is, and Claude continues.

> screen: the gate: `"tool_use"` → the passenger opens it, a card "result" goes in, the car drives on · a parking spot with a coffee cup: `"pause_turn"` → "send it back as it is" → the car drives on

## S07 · The driver says no
And then there's refusal. Claude, or a safety check around it, decided not to answer this request. Here's what surprises people: this isn't an error. The status is two hundred, like any normal reply. So your error handling will never see it. If you only print the text, the user may see half a sentence, or nothing at all. Check for it, and show a clear message. So in code, you look at the stop reason before you use the text. A few lines, and every kind of stop has its own path. And always keep a last branch for a reason you don't know yet. New ones can be added.

> screen: the sign "not this way": `"refusal"` with "200 OK" beside it · then CodePanel, each case lights up with its little road picture

```python
match reply.stop_reason:
    case "end_turn" | "stop_sequence":
        show(reply)
    case "max_tokens" | "model_context_window_exceeded":
        warn("This answer was cut off.")
    case "tool_use":
        run_tools_and_continue(reply)
    case "pause_turn":
        send_back_and_continue(reply)
    case "refusal":
        show_refusal_message()
    case other:
        log_unknown(other)
```

## S08 · Exam-style question (think pause)
Here's an exam-style question. An app asks Claude for a long list of products, and saves it to a file. Short lists are perfect. With long lists, the last lines are missing. There are no errors in the log. What should the team do first? A: add "please be complete" to the prompt. B: check the stop reason, and raise max tokens if the reply was cut off. C: retry every request three times. Pause and think. The answer is B. Claude was still writing when the space ran out. Asking politely doesn't add space. And three retries give you three lists that stop too early.

> screen: ExamCard "Exam-style question", hold about 90 frames, B turns green ✓, a short reason beside A and C
> question on screen: Short lists are perfect. In long lists, the last lines are missing. No errors in the log. What should the team do first?

## S09 · Recap
Three things to remember. One: every reply stops, and the stop reason tells you why. Look at it before you use the text. Two: max tokens means cut off, not finished. Three: tool use and pause turn are breaks, and a refusal is a normal two hundred, so your error handling won't catch it. Nora's app now shows one extra line: "This summary isn't complete." One line. And it would have saved her four thousand dollars.

> screen: StepList checklist, 3 ticks · tail 60

---

## Checks and sources (2026-12-24)
- All values and what to do: https://platform.claude.com/docs/en/build-with-claude/handling-stop-reasons
- `refusal` is HTTP 200, details in `stop_details`; often the next step is a retry on a fallback model. Only a small note on screen, not in the voice.
- Not in the voice, small line at the end of S07: also `"schema_enforcement_failed"` (rare, structured output or strict tools: throw the reply away and run none of its tool calls).
- With `max_tokens` the last block can be an unfinished `tool_use`: do not run it.
- `match` needs Python 3.10 or newer. The functions in the code are our own names.
- The amounts are invented for the story.

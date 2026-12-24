# Module 2, lesson 3: Streaming

Status: draft v1 for the night run. **Asiri has not read this script yet**, so the video stays a draft until Asiri's review. Slug: `claude-course-02-03-streaming`. Look: `night`. Voice, captions and rests as in the pilot. Narration = the plain paragraphs. On-screen notes = the `> screen:` lines.

**One everyday picture: a football match: live on the radio, or in the newspaper the next morning.**

The mystery: **the log says 200, everything fine. But the user only got half an answer. How is that possible?**

---

## S01 · Hook
Tom builds a study helper. A student asks a question, and then stares at an empty screen. Five seconds. Ten seconds. Twenty seconds. Then the whole answer appears at once. Students think the app is broken, and close it. So Tom turns on streaming. Now the first words appear almost right away. Everybody's happy. Until one day, a student sends him a picture. The answer stops in the middle of a sentence. Tom checks the log. Status two hundred. No failed request. So where's the other half?

> screen: left an empty chat with a counting clock 5, 10, 20 s · right the words flow at once ✓ · then an answer that breaks off "The heart has four cham…" dashed rose edge ✗ · log card "200 OK" · tag "where's the rest?"

## S02 · Title card (silent, 4 seconds)
> screen: "Streaming" · "Module 2 · Messages API"

## S03 · Radio or newspaper
Think of a football match. You can wait for tomorrow's newspaper. Then you get the full report, all at once, nicely finished. Or you can listen on the radio. You hear every minute while it happens. The match takes exactly as long. But with the radio, you're not waiting. You're listening. A normal API call is the newspaper. Claude writes the whole answer, and only then does it travel to you. Streaming is the radio. Each small piece of text is sent as soon as it's written. The match isn't shorter. The waiting is.

> screen: a drawn match clock runs once for both lanes · top lane: a newspaper lands at the very end · bottom lane: a radio sends small word waves the whole time · labels change: Newspaper → create, Radio → stream

## S04 · What it really changes
Let's put numbers on it. These are toy numbers. The answer needs twenty seconds to write. Without streaming, the student sees nothing for twenty seconds. With streaming, the first word arrives after one second. The last word still arrives after twenty. The price is the same too: the same tokens go in, and the same tokens come out. So streaming doesn't make Claude faster or cheaper. It shortens the time to the first word, and that's what people feel. One small note: if the model thinks first, the first visible word comes a little later. So show the user that something's happening.

> screen: two timelines of 20 s: "first word at 20 s" and "first word at 1 s", both end together · chips "same total time", "same price" · label "toy numbers"

## S05 · In code
In Python, it's a small change. Instead of create, we call stream, inside a with block. Then we go through the text stream, and print each piece the moment it arrives. And after the loop, there's one more line that many people forget: get final message. It hands you the complete reply, put together for you. It's the same object you'd get from a normal call, with the content, the stop reason, and the usage. So you get both: live words for the reader, and a finished reply for your code.

> screen: CodePanel, highlights stream → text_stream → get_final_message · on the right the words appear piece by piece, then fold into one reply card: content, stop_reason, usage

```python
with client.messages.stream(
    model=MODEL, max_tokens=2000, messages=messages,
) as stream:
    for text in stream.text_stream:
        print(text, end="", flush=True)

    reply = stream.get_final_message()

print(reply.stop_reason)
print(reply.usage)
```

## S06 · What travels down the line
What does the radio actually send? Small events, always in the same order. First, message start: the show begins. Then a content block opens. Then come many little deltas, and each one carries a few more letters. Then the block closes. If there's another block, the same thing happens again. Near the end comes a message delta. It tells you why Claude stopped, and how many tokens were written. And finally: message stop. The show is over. That last part matters. If you never hear "the show is over," then it isn't over. Something went wrong.

> screen: a line from Claude to the app, event cards travel along it: `message_start` → `content_block_start` → many `content_block_delta` → `content_block_stop` → `message_delta` (stop_reason, usage) → `message_stop` · the last one lights up green ✓

## S07 · The mystery, solved
And that's what happened to Tom. The two hundred only says, "The show has started." It's sent at the very beginning, before the first word. Halfway through, the service was overloaded, and an error came down the same line. The radio went silent. Tom's code caught the error, ignored it, and saved half an answer as if it were complete. And here's the catch: the SDK repeats many failed requests for you, but not a stream that breaks in the middle. So that's your job. Catch the error. Mark the answer as unfinished. And offer to try again. Only save it as complete when the final message is really there.

> screen: the line again: 200 lights up at the start · deltas travel, then a rose card "overloaded_error" ✗ and silence · the half answer gets a label "unfinished" and a button "Try again" · it runs again to `message_stop` ✓

## S08 · Exam-style question (think pause)
Here's an exam-style question. A program writes long reports every night. Nobody watches while it works. Each report takes many minutes, and sometimes the connection times out before the answer arrives. The team wants one complete reply at the end. What fits best? A: lower max tokens until it stops failing. B: stream the reply, and take the final message at the end. C: send every request twice. Pause and think. The answer is B. Streaming isn't only for people who watch. It keeps the connection busy during long answers, so it doesn't time out. And the final message gives you the whole report.

> screen: ExamCard "Exam-style question", hold about 90 frames, B turns green ✓, a short reason beside A and C
> question on screen: Long reports at night, many minutes each, the connection times out. The team wants one complete reply. What fits best?

## S09 · Recap
Three things to remember. One: streaming shortens the wait for the first word. It doesn't change the total time or the price. Two: a two hundred only means the stream has started. An error can still come later. Three: it's complete when the final message is there, with its stop reason. Tom's students can now read along from the first second. And no answer ends in the middle of a heart.

> screen: StepList checklist, 3 ticks · tail 60

---

## Checks and sources (2026-12-24)
- Events and their order, `text_stream`, `get_final_message()`, cumulative usage in `message_delta`, ping events: https://platform.claude.com/docs/en/build-with-claude/streaming
- Errors after a 200, and "The SDK doesn't retry an error in a stream": https://platform.claude.com/docs/en/api/errors and https://platform.claude.com/docs/en/api/handle-errors
- Long requests: streaming or batches, especially over 10 minutes; the SDK checks non-streaming requests against a 10-minute timeout: https://platform.claude.com/docs/en/api/errors#long-requests
- The exam question says "one complete reply at the end"; a batch would also be possible for night work, so it is deliberately not one of the options.
- Unknown event types and `ping` can appear and should be ignored. Not in the voice; small note in S06 "ignore what you don't know".
- "The heart has four chambers" is correct.

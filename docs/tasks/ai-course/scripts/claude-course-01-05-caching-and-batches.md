# Module 1, lesson 5: Prompt caching and batches

Status: draft v1, approved for the night run (Asiri, 2026-12-23: "go ahead with the next lessons"). Slug: `claude-course-01-05-caching-and-batches`. Look: `night`. Voice, captions and rests as in the pilot. Narration = the plain paragraphs. On-screen notes = the `> screen:` lines.

**One everyday picture: a teacher who grades essays.** Reading the same rule book for every essay is a waste. And essays that aren't urgent can be graded overnight.

The mystery: **a developer turns on caching, and the bill goes up. One line at the top of the prompt is to blame. Which one?**

---

## S01 · Hook
Priya's app answers questions about a long company handbook. She reads that prompt caching makes repeated text much cheaper. That sounds perfect, because she sends the same handbook every time. So she turns it on. The next day, she checks the bill. It went up. The handbook hasn't changed. The setting is on. There's no error. But at the very top of her prompt, there's one harmless little line. It says what time it is. And that one line breaks everything.

> screen: a request: handbook, question, switch "cache: on" · bill goes up with ✗ · the first line of the prompt is covered: "?" · tag "one harmless line"

## S02 · Title card (silent, 4 seconds)
> screen: "Prompt caching and batches" · "Module 1 · Models and cost"

## S03 · The teacher and the rule book
Think of a teacher with thirty essays to grade, and a long rule book. For every essay, she could open the rule book, read it from the first page to the last, grade one essay, and close it again. Thirty essays, thirty times the same book. Nobody would work like that. She reads it once, keeps it open on the desk, and grades one essay after another. Prompt caching is that open book. The API keeps the part of your prompt it has already processed. The next request that starts the same way can continue from there. It's cheaper, and it's faster. And the answers are the same as without it.

> screen: the teacher picture: book closes and opens for each essay, then stays open · labels change: Rule book → Handbook, Essay → Question · name chip "prompt caching"

## S04 · What it saves
Let's use toy numbers. The handbook costs ten cents each time you send it. Ten questions, ten times ten cents: one dollar. Now with caching. The first time, writing it into the cache costs a little more, twelve and a half cents. After that, reading it costs only a tenth: one cent each time. Nine more questions, nine cents. Altogether, twenty-one and a half cents instead of a dollar. On some of the newest models, reading is even cheaper than that. But look at the first step. Writing costs extra. So if nobody ever reads it again, caching makes the bill bigger.

> screen: two rows of 10 coins: without cache 10¢ × 10 = $1.00 · with cache 12.5¢ + 9 × 1¢ = 21.5¢ · label "toy numbers" · tag "write once, read often"

## S05 · The mystery, solved
Now back to Priya. The cache works from the start of the prompt, and it only matches text that's exactly the same. Exactly. Her prompt starts with the time. At nine o'clock and one second, it says nine o'clock and one second. A moment later, it says something else. The very first line is different, so nothing after it can match. Every request writes a new copy into the cache, and pays the extra price. And nobody ever reads it. The fix is to change the order. Put what never changes first: the tools, the rules, the handbook. Put what changes last: the time, and the question.

> screen: two prompts compared line by line: "09:00:01" ≠ "09:00:02", everything below turns grey "no match" · the time line moves to the end, the handbook turns green ✓ "match" · tag "same first, new last"

## S06 · In code
In code, it can be a single line: cache control. The API then takes care of the rest, and moves along as the conversation grows. But if the last part of your prompt is different every time, like Priya's question, mark the end of the handbook instead. That's the part you want to keep. By default, the cache lives for five minutes, and every use starts the clock again. There's also a one-hour version, which costs more to write. And please check that it works. The usage part of the reply shows how many tokens were written to the cache, and how many were read. If "read" stays at zero, something at the top is changing.

> screen: CodePanel: the marked handbook block, then the two usage lines · note "5 minutes, restarts on every use" · note "0 every time? look at the top"

```python
reply = client.messages.create(
    model=MODEL, max_tokens=2000,
    system=[{"type": "text", "text": HANDBOOK,
             "cache_control": {"type": "ephemeral"}}],
    messages=[{"role": "user", "content": question}],
)
print(reply.usage.cache_creation_input_tokens)
print(reply.usage.cache_read_input_tokens)
```

## S07 · Work that can wait
There's a second way to save, and it's even simpler. Some work isn't urgent. Nobody is sitting there, waiting for it. Think of ten thousand reviews you want to sort by tomorrow. For that, there are message batches. You hand in the whole pile at once, and pick up the results later. Everything in the batch costs half. Most batches are done in less than an hour, but it can take up to twenty-four. And the results may come back in a different order. So give every request its own ID, and use it to match question and answer. Just don't use a batch when a person is waiting for the reply.

> screen: a pile goes into a tray "half price" · clock "most under 1 hour, up to 24" · results return in a mixed order, each with its custom_id, and find their place · tag "can it wait? → batch"

## S08 · Exam-style question (think pause)
Here's an exam-style question. Every night, a company summarizes fifty thousand reports. The summaries have to be ready two days later. The team wants the lowest price, with the same model and the same quality. What fits best? A: send the requests one by one, but faster. B: use message batches. C: put the current time at the top of every prompt. Pause and think. The answer is B. Nobody is waiting, so the half price is free money. Sending faster doesn't make a single token cheaper. And the time at the top? You know what that does.

> screen: ExamCard "Exam-style question", hold about 90 frames, B turns green ✓, a short reason beside A and C
> question on screen: 50,000 reports to summarize every night, ready in two days. Same model, same quality, lowest price. What fits best?

## S09 · Recap
Three things to remember. One: caching keeps the start of your prompt ready, so put what never changes first. Two: check the usage numbers. If nothing is read, you only pay extra. Three: work that can wait goes into a batch, at half the price. Priya moved one line from the top to the bottom. And the next bill made her smile.

> screen: StepList checklist, 3 ticks · tail 60

---

## Checks and sources (2026-12-23)
- Caching: order tools, system, messages; 100 % identical prefix; 5 minutes, refreshed on use; 1 hour option; write 1.25 ×, read 0.1 × (0.05 × and 0.025 × on some newer models); output unchanged: https://platform.claude.com/docs/en/build-with-claude/prompt-caching
- Toy math: 10 × 10¢ = $1.00; 12.5¢ + 9 × 1¢ = 21.5¢.
- Very short prompts are not cached (512 to 4,096 tokens minimum, depends on the model). Not in the voice; small note on screen in S06 "long prompts only".
- Batches: 50 % off, most under 1 hour, expire after 24 hours, `custom_id`, results in any order: https://platform.claude.com/docs/en/build-with-claude/batch-processing
- The API fields exist in SDK 2.25.0; the task runs the code against a fake reply.

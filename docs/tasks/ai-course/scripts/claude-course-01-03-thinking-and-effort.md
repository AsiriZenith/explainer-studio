# Module 1, lesson 3: Thinking and effort

Status: draft v1, approved for the night run (Asiri, 2026-12-23: "go ahead with the next lessons"). Slug: `claude-course-01-03-thinking-and-effort`. Look: `night`. Voice, captions and rests as in the pilot. Narration = the plain paragraphs. On-screen notes = the `> screen:` lines.

**One everyday picture: a friend with scratch paper.** Some questions need it, some don't.

The mystery: **the same model, the same question. One setting makes it right, and a bit slower. Another makes it fast, and wrong. Which setting?**

---

## S01 · Hook
Leo plans deliveries for a flower shop. Three vans, twelve stops, and some customers are only home in the morning. He asks an AI helper for a plan. It answers in a moment, and it looks great. But at ten o'clock, one van has to be in two places at once. A colleague asks the same model the same question. It takes longer. But this plan works. Same model, same words, two very different answers. The difference was one small setting that Leo had never looked at.

> screen: two plans side by side: left "2 seconds", 10:00 clash with ✗ · right "20 seconds", ✓ · tag "same model, same question" · label "example"

## S02 · Title card (silent, 4 seconds)
> screen: "Thinking and effort" · "Module 1 · Models and cost"

## S03 · Scratch paper
Quick: what's two plus two? You didn't need to think. Now try seventeen times twenty-four. You could guess. Or you could take a piece of paper, write down ten times twenty-four, then seven times twenty-four, and add them up. Four hundred eight. The paper made the difference. Now imagine you may only say the answer, with no paper at all. That's hard. A language model writes one token at a time. So if it has to answer right away, it can't work anything out first. Thinking gives it scratch paper.

> screen: "2 + 2 = 4" lands at once · "17 × 24" with a paper: 10 × 24 = 240, 7 × 24 = 168, 240 + 168 = 408 ✓ · tag "scratch paper"

## S04 · What thinking looks like
In the API, this scratch paper is called thinking. Before the answer, Claude can write a thinking block. It can try an idea, notice a mistake, and start again. Then comes the text block, with the answer for your user. On the current models, thinking is adaptive. That means Claude decides by itself how much paper a question needs. For "two plus two," maybe none. For three vans and twelve stops, quite a lot. One surprise for many developers: by default, the newest models send you the thinking block empty. The thinking still happened. You just don't see it, unless you ask for a summary.

> screen: ReplyCards: content [thinking, text] · an easy question: small paper · a hard question: many sheets · the thinking block "hidden by default" · name chip "adaptive thinking"

## S05 · The effort dial
You don't choose the number of sheets. But you do have a dial, and it's called effort. It has five steps: low, medium, high, extra high, and max. At low, Claude keeps things short and quick. At high, it takes the time a hard problem needs. Max is for the rare case where nothing else is good enough. And effort isn't only about thinking. It also changes how many tools Claude uses, and how carefully it checks its own work. It's not a hard limit, though. It's more like telling a colleague, "a quick look is fine," or "please be really careful with this one."

> screen: a dial with 5 steps: low, medium, high, xhigh, max, each lights up on its word · below: thinking, tool calls, checking grow with it · tag "a signal, not a limit"

## S06 · One line of code
In code, it's one line. You add output config, and set the effort. Always write it down, even if you're happy with the default. Why? Because the default isn't the same on every model. If you change the model later, your app could suddenly think less, and you'd never see an error. And keep an eye on max tokens. Thinking is part of the output. It counts toward that limit, and you pay for it as output. If the limit is too small, Claude may use all of it for thinking, and stop before the answer.

> screen: CodePanel, highlight the effort line, then max_tokens · note "thinking counts here too"

```python
reply = client.messages.create(
    model=MODEL,
    max_tokens=16000,
    output_config={"effort": "high"},
    messages=messages,
)
```

## S07 · Which level should I use?
So why not always choose max? Because more thinking costs more time and more money, and often it changes nothing. Sorting an email into "invoice" or "complaint" doesn't need twenty sheets of paper. So start with the level that's recommended for your model. Take thirty real examples from your app, and run them. Then go one step down. Still good? Then keep the lower level, and save the money. If the answers get worse, go back up. Let your own examples decide, not your feeling.

> screen: CompareTable: "sort emails → low", "answer customers → medium", "plan 12 stops → high" · then the loop: run 30 examples, one step down, still good? ✓ keep / ✗ back up · label "starting points, test your own"

## S08 · Exam-style question (think pause)
Here's an exam-style question. An app sorts support tickets into five simple groups. It runs at the highest effort level. The groups are correct, but every ticket takes too long, and the bill is high. What should the team try first? A: lower the effort, and check the results on a set of real tickets. B: set max tokens very low, so the model can't think much. C: remove half of the instructions. Pause and think. The answer is A. The job is simple, so it probably needs less thinking. The test tells you if that's true. A tiny token limit doesn't make Claude think better. It just cuts the reply off.

> screen: ExamCard "Exam-style question", hold about 90 frames, A turns green ✓, a short reason beside B and C
> question on screen: An app sorts tickets into five simple groups at the highest effort. The results are right, but slow and expensive. What should the team try first?

## S09 · Recap
Three things to remember. One: thinking is scratch paper, and Claude decides how much a question needs. Two: effort is your dial. Write it down in your code, and test one step lower. Three: thinking is paid output, so leave enough room in max tokens. And Leo? He turned the dial up. Now no van has to be in two places at once.

> screen: StepList checklist, 3 ticks · tail 60

---

## Checks and sources (2026-12-23)
- Effort levels, defaults that differ by model, "behavioral signal, not a strict token budget", all tokens affected, thinking counts toward `max_tokens`: https://platform.claude.com/docs/en/build-with-claude/effort
- Thinking blocks and adaptive thinking: https://platform.claude.com/docs/en/build-with-claude/thinking . "Empty by default on the newest models": check again on the day the task is written.
- `output_config={"effort": …}` exists in SDK 2.25.0. On screen the level is written `xhigh`, the voice says "extra high".
- 10 × 24 = 240, 7 × 24 = 168, sum 408.
- The seconds in S01 are an example and labeled so.

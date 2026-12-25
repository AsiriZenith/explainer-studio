# Module 5, lesson 2: Five common patterns

Status: draft v1 for the night run. **Asiri has not read this script yet**, so the video stays a draft until Asiri's review. Slug: `claude-course-05-02-five-patterns`. Look: `night`. Voice, captions and rests as in the pilot. Narration = the plain paragraphs. On-screen notes = the `> screen:` lines.

**One everyday picture: a newspaper office, the evening before the paper is printed.**

The mystery: **every time the team fixed the headline, the translation got worse. How can one repair break something else?**

**Asiri's favorites so far are the drawn scenes: the library in 3.6 and the taxi at night in 2.4.** Reach that level here: a real place with a background, people or things that move, and the same place again with the real names.

---

## S01 · Hook
A team builds a news helper with one big prompt. It reads a report, writes an article, finds a headline, checks the facts, and translates everything into Spanish. The prompt has two pages. On Monday, the headlines are boring, so they change one sentence. Now the headlines are great. But the Spanish sounds strange. They fix the Spanish. And the fact check gets sloppy. They fix that, and the headlines are boring again. It's like pushing down a bump in a carpet. How can one repair break something else?

> screen: one giant prompt sheet with five jobs · a hand fixes "headline" ✓, "Spanish" turns rose ✗ · fix, next one pops up · a carpet with a bump that wanders · tag "why does it move?"

## S02 · Title card (silent, 4 seconds)
> screen: "Five common patterns" · "Module 5 · Agents and workflows"

## S03 · The newspaper office
It's nine in the evening in a newspaper office. The lamps are on, and the paper must be printed at midnight. Imagine one person did it all: open the mail, write, check, choose the headline, translate, print. At eleven, that person would be putting Spanish words into the sports page. So a real office doesn't work like that. There are desks. Every desk has one job. And there are a few simple ways to connect the desks. In fact, five of them cover nearly everything. Let's walk through the room.

> screen: a drawn office at night, windows with a city behind, lamps, a wall clock at 9:00, paper planes of text move between desks · first one tired person with five arms' worth of work, then five desks light up one after the other

## S04 · In a row, and at the front desk
The first pattern is a chain. One desk writes the article, and hands it to the next desk, which translates it. Between them, there's a small check: is it complete? If not, it goes back. That's prompt chaining. The second pattern is the front desk. A letter comes in. Is it sports, weather, or a complaint? The front desk doesn't answer it. It just sends it to the right room. That's routing. And the easy letters can go to a smaller, cheaper model.

> screen: pattern 1: two desks in a row, a paper slides, a small gate with ✓ between them, name chip "prompt chaining" · pattern 2: a front desk with a stack of letters, three doors, letters fly to the right door, name chip "routing"

## S05 · At the same time
The third pattern: several desks work at the same time. One reporter writes about the game, one about the players, and one about the fans. In the end, you put the parts together. Or all three get the same question: "Is this headline fair?" And then they vote. That's called parallelization. It helps when the parts don't need each other, or when one opinion isn't enough.

> screen: three desks side by side, three clocks run together, parts snap into one page · then the same headline card on three desks, two ✓ and one ✗, "2 of 3" · name chip "parallelization"

## S06 · The chief and the editor
The fourth pattern has a chief. At ten, there's big news: a storm. Nobody planned for it. The chief looks at it, and decides right now: "You call the harbor. You check the trains. You write." Then the chief puts the answers together. That's an orchestrator with workers. The tasks aren't fixed before; they come from the news. And the fifth pattern is the strict editor. One desk writes, the editor reads: "Too long. Who said that?" It goes back, and comes again, until it's good. That's evaluator and optimizer. It only works if the editor knows exactly what good means.

> screen: lightning behind the window, the chief's desk draws new lines to workers, name chip "orchestrator-workers" · then one page travels between writer and editor, notes in the margin get fewer: 3, 1, 0 ✓, name chip "evaluator-optimizer"

## S07 · The mystery, solved
And the bump in the carpet? One prompt had five jobs. Every sentence in it touched all five. So a fix for the headline also changed the translation. Now each job has its own desk, and its own short prompt. In code, that isn't magic. Each step is a normal request to Claude, in a normal function. The first one sorts. The next one writes. Then a plain check, without any model. If the headline is boring now, you change the headline desk. And the Spanish never hears about it.

> screen: the giant sheet is cut into five small ones, each lands on its desk · CodePanel, lines light up as desks: route, write, check, translate · one desk is repaired, the others stay teal ✓

```python
topic = ask(SORT_PROMPT, letter)            # routing
article = ask(WRITER_PROMPTS[topic], letter)
if len(article.split()) > 300:              # plain check
    article = ask(SHORTEN_PROMPT, article)
spanish = ask(TRANSLATE_PROMPT, article)    # chain
```

## S08 · Exam-style question (think pause)
Here's an exam-style question. A team wants to check long contracts. Three things must be checked: prices, dates, and liability. The three checks don't need each other, and customers are waiting. Which pattern fits? A: a chain, one check after the other. B: parallelization, all three at the same time. C: an orchestrator that decides each time what to check. Pause and think. The answer is B. The parts are known, and they're independent. A chain would only make people wait. And a chief isn't needed when the tasks are always the same.

> screen: ExamCard "Exam-style question", hold about 90 frames, B turns green ✓, a short reason beside A and C
> question on screen: Contracts need three independent checks: prices, dates, liability. Customers are waiting. Which pattern fits?

## S09 · Recap
Three things to remember. One: one desk, one job. Then a repair stays where you made it. Two: the five patterns are chain, routing, parallel, orchestrator with workers, and evaluator with optimizer. Three: they're building blocks. Start with one, and add another only when it really makes the result better. It's midnight. The paper goes to print. The headline is good, the Spanish is right, and the chief is already asleep at the desk.

> screen: StepList checklist, 3 ticks · last picture: clock at 12:00, papers run through the press, the chief sleeps under a lamp ✓ · tail 60

---

## Checks and sources (2026-12-25)
- The five patterns, sectioning and voting, checks between steps ("gate"), when to use each one: https://www.anthropic.com/research/building-effective-agents
- `ask(prompt, text)` is our own helper: one request to Claude that returns the text. Small note on screen in S07.
- In the code, `topic` must be one of the known names. A real app checks it first (structured output, lesson 3.3). Small note on screen in S07: "check the topic first".
- No real newspaper, no real names. The storm and the 300 words are an example.
- The chief sleeps "at the desk": keep the figure neutral.

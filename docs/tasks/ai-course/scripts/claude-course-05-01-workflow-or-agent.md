# Module 5, lesson 1: Workflow or agent?

Status: draft v1 for the night run. **Asiri has not read this script yet**, so the video stays a draft until Asiri's review. Slug: `claude-course-05-01-workflow-or-agent`. Look: `night`. Voice, captions and rests as in the pilot. Narration = the plain paragraphs. On-screen notes = the `> screen:` lines.

**One everyday picture: a train on its rails and a mountain guide on foot.**

The mystery: **the same kind of invoice took three steps on Monday and forty-one steps on Tuesday. Nothing was broken. Why?**

**Asiri's favorites so far are the drawn scenes: the library in 3.6 and the taxi at night in 2.4.** Reach that level here: a real place with a background, people or things that move, and the same place again with the real names.

---

## S01 · Hook
A small company gets invoices by email. Somebody has to read them, check them, and save them. So the team builds an agent. On Monday, it takes one invoice, does three steps, and it's done. Perfect. On Tuesday, almost the same invoice comes in. This time, the agent searches the archive, reads old emails, checks the calendar, and comes back after forty-one steps. The result is right, too. But it took nine minutes, and it cost fourteen times as much. There's no bug in the code. So why did it take a walk?

> screen: an envelope with an invoice · Monday: three footprints to a green check ✓ · Tuesday: the same envelope, a long wandering trail, counter runs to 41, a clock runs to "9 min" · tag "same job, why the detour?"

## S02 · Title card (silent, 4 seconds)
> screen: "Workflow or agent?" · "Module 5 · Agents and workflows"

## S03 · The train and the guide
There are two ways to get over a mountain. One is the train. Somebody has already built the rails. It leaves at eight, it stops at the same three stations, and it arrives at nine twenty. Every day. The other way is a mountain guide. The guide knows where you want to go, but there are no rails. Is there snow on the path? Then you go around. Is the bridge gone? The guide finds another one. The guide gets you to places where no train goes. But nobody can tell you in the morning exactly how long it'll take.

> screen: a drawn mountain at night with snow and a moon · left a small train climbs the rails, three stations light up, "9:20 ✓" · right a guide with a lamp walks a path, a bridge is broken, the dotted path bends around it

## S04 · The real names
The train is a workflow. Your code decides the steps. First read the invoice, then check it, then save it. Claude works at the stations, but it never chooses the route. The guide is an agent. You give Claude a goal and some tools, and Claude decides the next step, looks at what happened, and decides again. That's the whole difference. It isn't about how smart the model is. The question is only this: who decides what comes next, your code or the model?

> screen: labels change: Train → Workflow "your code decides", Guide → Agent "Claude decides" · Claude's orange lamp stands at each station, then walks in front on the path

## S05 · The mystery, solved
Now look at the invoices again. Read, check, save. It's always the same three steps. That's a job for rails. But the team had sent out a guide. And a guide looks around. On Tuesday, the agent saw an unknown company name, and thought, "Let me look into that." That's exactly what a guide is for. It just wasn't needed here. So they laid rails: three fixed steps. And only if the check fails, the invoice goes to a person, or to an agent.

> screen: the wandering trail from Tuesday, under it three stations appear: read, check, save · rails click into place, five envelopes ride through ✓ · one odd envelope takes a side track to a person

## S06 · What it looks like in code
In code, you can see the difference right away. Here's the workflow. Three lines, one after the other. You can read the route, and test every station alone. And here's the agent. There's a goal, there are tools, and a loop that runs until Claude is done. You can't read the route here, because it doesn't exist yet. So an agent needs a fence: a limit for the rounds, only the tools it really needs, and a place where a mistake can't do much harm.

> screen: CodePanel part 1, three lines light up like stations · CodePanel part 2, the loop turns, "20" lights up as a fence around the path

```python
invoice = read_invoice(email)        # Claude reads
problems = check_invoice(invoice)    # plain code checks
finish(invoice, problems)            # save, or ask a person
```

```python
answer = run_agent(
    goal="Find out why this invoice looks wrong.",
    tools=[search_archive, read_email],
    max_rounds=20,
)
```

## S07 · How to choose
So which one do you take? Start with the simplest thing. Sometimes, that's just one good request to Claude. If the job has steps, and you can write them on a piece of paper before you start, build a workflow. It's cheaper, faster, and easier to test. If you can't know the steps in advance, like finding a bug or doing research, then an agent is worth its price. But ask one more thing: can you tell if the result is right? A guide without a map or a view gets lost, step by step.

> screen: a path with three signs: "one request is enough?" → one card, "can you list the steps?" → rails, "steps unknown?" → the guide with a lamp · last sign: "can you check the result?" with a ✓ flag on the summit

## S08 · Exam-style question (think pause)
Here's an exam-style question. A company gets a thousand support emails a day. Each one must be translated, sorted into one of five groups, and saved. Should they build an agent or a workflow? A: an agent, because there are so many emails. B: a workflow, because the steps are always the same. C: an agent, because translating is hard. Pause and think. The answer is B. Translate, sort, save. You can write it on a piece of paper. How many emails there are doesn't matter, and how hard one step is doesn't matter, either. Only the route counts.

> screen: ExamCard "Exam-style question", hold about 90 frames, B turns green ✓, a short reason beside A and C
> question on screen: A thousand support emails a day. Each one is translated, sorted into one of five groups, and saved. Agent or workflow?

## S09 · Recap
Three things to remember. One: in a workflow, your code decides the steps. In an agent, Claude does. Two: if you can write the steps down, build rails. Three: use an agent when nobody knows the way, and give it a limit and a way to check the result. The invoices ride the train now. Three stops, every time. And the guide? The guide got a job that no train could do: finding out who had been paying the same bill twice.

> screen: StepList checklist, 3 ticks · last picture: the little train passes with envelopes, above it the guide's lamp climbs toward the summit ✓ · tail 60

---

## Checks and sources (2026-12-25)
- Workflow = "predefined code paths", agent = the model "dynamically directs its own processes and tool usage"; start with the simplest solution; agents for open-ended problems where the number of steps can't be predicted; stopping conditions, sandbox tests: https://www.anthropic.com/research/building-effective-agents
- 3 and 41 steps, 9 minutes, 14 times the cost: an invented example. Small note on screen in S01: "example".
- `run_agent`, `read_invoice`, `check_invoice` and `finish` are our own helper functions; `run_agent` stands for the tool loop with a round limit. Small note on screen in S06: "our own functions".
- The mountain picture explains only who decides the route. Real agents can also use workflows inside.

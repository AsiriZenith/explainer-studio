# Module 1, lesson 4: Choosing a model

Status: draft v1, approved for the night run (Asiri, 2026-12-23: "go ahead with the next lessons"). Slug: `claude-course-01-04-choosing-a-model`. Look: `night`. Voice, captions and rests as in the pilot. Narration = the plain paragraphs. On-screen notes = the `> screen:` lines.
**This is the only lesson with model names and prices.** When they change, only this lesson is made again.

**One everyday picture: a bicycle, a van, a truck and a crane.** The biggest one isn't the best one. The best one fits the job.

The mystery: **a team takes the strongest model for everything. Customers leave because the app is slow. What did they forget to ask?**

---

## S01 · Hook
A small team builds an app that reads short messages, and sends each one to the right department. They want the best quality. So they pick the most powerful model they can find. And it works. Every message lands in the right place. But each one takes several seconds, and the bill grows every day. Then a new developer tries the smallest model on the same messages. The results are just as good. It's much faster, and it costs a tiny part of the price. The big model wasn't wrong. It was a crane, lifting a letter.

> screen: a crane lifts an envelope · "right ✓, slow, expensive" · a bicycle carries the same envelope: "right ✓, fast, cheap" · tag "right for the job?"

## S02 · Title card (silent, 4 seconds)
> screen: "Choosing a model" · "Module 1 · Models and cost"

## S03 · Four vehicles
Say you have to move things through a city. For a letter, you take a bicycle. For ten boxes, a van. For the furniture of a whole house, a truck. And for a steel beam, a crane. Claude models come in sizes like that too. As of December 2026, there are four you should know. Haiku is the smallest and fastest. It's good for simple jobs in huge numbers, like sorting messages. Sonnet is fast, and still very capable. Opus is made for long and difficult work, like big coding tasks. And Fable is the strongest one that everybody can use, for the hardest problems.

> screen: bicycle, van, truck, crane land on their words, then the names: Haiku 5.5, Sonnet 5.6, Opus 5.6, Fable 5.2 · small date "December 2026"

## S04 · What they cost
Here's what a million input tokens costs in December 2026. Haiku starts at ten cents. Sonnet costs two dollars. Opus, four dollars. And Fable, eight. Output costs five times as much, on every one of them. So between the smallest and the largest, there's a factor of eighty. For one question, you'll never notice. For a million questions a day, it can decide if your product survives. These prices will change. So don't learn them by heart. Look at the pricing page before you decide.

> screen: price table, input / output per million tokens: Haiku from $0.10 / $0.50, Sonnet $2 / $10, Opus $4 / $20, Fable $8 / $40 · "× 80" between first and last · date "December 2026" · tag "check the pricing page"

## S05 · Three questions
So how do you choose? Ask three questions. First, quality: how hard is the job, and what happens if the answer is wrong? Second, speed: is a person waiting for it, or does it run at night? Third, cost: how many times a day will this run? Often, one of the three decides everything. A live chat needs speed. A medical summary needs quality. And before all that, check the hard rules. Maybe your company doesn't allow any data to be stored. Some models can't be used under that rule. Then the choice is made before you compare anything.

> screen: a triangle with Quality, Speed, Cost, each corner lights up with its question · then a gate in front of it: "hard rules first", example "no data stored" · two examples land on their corner

## S06 · Two ways to start
Now you need a starting point, and there are two good ones. If the job is simple, or runs in huge numbers, start small. Take the smallest model, test it, and move up only if it fails. If the job is hard, start strong. Take a powerful model, and make it work first. Then try to make it cheaper. And here's a tip that many people miss. Before you switch to another model, turn the effort dial. A strong model at lower effort is often a better deal than a jump to a different one.

> screen: two paths: "simple or many → start small, move up if it fails" · "hard → start strong, then make it cheaper" · the effort dial appears between them · tag "effort first, then the model"

## S07 · Let the test decide
But how do you know if the small model is good enough? Not by trying three questions, and feeling happy. Collect real examples from your app, with the answers you expect. Run every model on the same examples. Then compare how many were right, how long it took, and what it cost. In our story, both models got ninety-eight out of a hundred. So the cheaper one wins. Keep those examples. One day your model will be retired, and you'll have to move to a newer one. Newer usually means better, but not on every single task. Run the same test again before you switch, and you'll know.

> screen: CompareTable: 100 real messages, big model 98 right, small model 98 right, time and cost bars differ · then "new model → same test → switch" · label "example numbers"

## S08 · Exam-style question (think pause)
Here's an exam-style question. A shop wants to tag two million product reviews as positive or negative. A small model gets ninety-seven percent right in the team's test. The largest model gets ninety-eight. The shop only needs ninety-five. What should they choose? A: the largest model, because quality always comes first. B: the small model, because it meets the goal at a much lower cost. C: the largest model now, and a test later. Pause and think. The answer is B. The goal was ninety-five, and the small model reaches it. One more percent isn't worth a price that's many times higher. If the goal were ninety-eight, the answer would change.

> screen: ExamCard "Exam-style question", hold about 90 frames, B turns green ✓, a short reason beside A and C
> question on screen: Tag two million reviews. Goal: 95 % right. Small model: 97 %. Largest model: 98 %, at a much higher price. What should the shop choose?

## S09 · Recap
Three things to remember. One: don't ask which model is best. Ask which one is right for this job. Two: check the hard rules first, then quality, speed, and cost. Three: test with your own examples, now, and again before every change. The team kept their crane, for the few really heavy jobs. All the letters go by bicycle now.

> screen: StepList checklist, 3 ticks · tail 60

---

## Checks and sources (2026-12-23). Check again on the day the task is written.
- Models, prices, "from" for Haiku (prompts over 100,000 tokens cost more): https://platform.claude.com/docs/en/models/overview . 8 / 0.10 = 80.
- Two ways to start, effort before switching, tests: https://platform.claude.com/docs/en/about-claude/models/choosing-a-model
- "Fable is the strongest one that everybody can use": the docs call it the most capable model open to all customers.
- "Some models can't be used under that rule": Opus 5.6 and Fable 5.2 have data retention requirements under zero data retention. The voice names no model.
- 97, 98 and 95 percent are example numbers and labeled so.

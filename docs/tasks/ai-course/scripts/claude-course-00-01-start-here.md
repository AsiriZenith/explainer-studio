# Module 0, lesson 1: How this course works

Status: approved by Asiri on 2026-12-23. Do not reword the narration without asking Asiri. 741 words, about 5 to 5.5 minutes. Look: `night`. Voice, captions and rests as in the pilot.
Slug: `claude-course-00-01-start-here`. Narration = the plain paragraphs. On-screen notes = the `> screen:` lines.

**One everyday picture: a car.** Claude is the engine. The course is about the rest of the car.

| In the car | In your app |
|---|---|
| Engine | Claude, the model |
| Steering wheel | Prompts and context |
| Wheels on the road | Tools |
| Fuel gauge | Tokens and cost |
| Test drive | Evals |
| Brakes | Safety |

The mystery: **two shops use the same model and the same first prompt. By Friday, only one bot still works. Why?**

---

## S01 · Hook
Two developers build the same thing: a support bot for a small online shop. They use the same model. They even start with the same prompt. On Monday, both bots look great. By Friday, one of them is still helping customers. The other one has forgotten what people told it, promised a refund the shop doesn't offer, and run up a bill nobody expected. Same model. So what was different? Not the AI. It was everything around it. And that's the part you're going to learn.

> screen: two shop bots side by side, "Monday" both ✓ · "Friday": left ✓, right three failures land as spoken: "forgot the customer", "refund: not our rule", "surprise bill" · tag "same model"

## S02 · Title card (silent, 4 seconds)
> screen: "How this course works" · "Module 0 · Start here"

## S03 · The engine and the car
Picture a powerful engine, sitting on a garage floor. It's impressive. It's loud. And it isn't going anywhere. To get somewhere, you need a car around it. Claude is the engine. Your job is to build the car. The steering wheel is your prompt, and everything else you show the model. The wheels are tools, because that's where your app touches the real world. The fuel gauge is tokens, because every trip costs something. The test drive is called an eval: you check the car before your customers sit in it. And the brakes are safety. Our second developer had a great engine, and no brakes.

> screen: the engine alone, then the parts appear around it one by one, each with its app name as spoken (Prompts, Tools, Tokens, Evals, Safety) · tag "Claude is the engine. You build the car."

## S04 · The route
Here's our route. First, a short look at what a language model really does. Then models, tokens and cost. After that comes the Messages API, the door every request goes through. Then prompts and context, so Claude gets the right information. Next, tools and MCP, so it can act. Then agents, which use tools in a loop until a job is done. Then Claude Code, evals and debugging, and security. And at the end, practice questions, with every answer explained. Each module makes sense on its own. So if you already know one, skip it.

> screen: a road with 10 stops, 0 to 9, each lights up on its name: Start here, Models and cost, Messages API, Prompts and context, Tools and MCP, Agents, Claude Code, Evals, Security, Practice

## S05 · The exam behind the course
This course follows a real exam guide. It's for an exam called Claude Certified Developer, Foundations. As of December 2026, it has seventy questions, and sixty of them count toward your score. You get two hours. The score goes up to one thousand, and you need seven hundred twenty to pass. One important thing. Right now, only people who work at companies in the Claude Partner Network can take it. If that's not you, don't worry. The skills are the same ones you need to build a good app, with or without the certificate. And please note: this is an unofficial course. It isn't made or approved by Anthropic.

> screen: exam card, facts land as spoken: 70 questions, 60 scored, 2 hours, pass 720 / 1,000 · "December 2026" · "open to Claude Partner Network companies" · "Unofficial course"

## S06 · Where the points are
Not every topic counts the same. The biggest one is building applications, with twenty percent. Agents come next, with seventeen. Then prompts and context, with fifteen, and models and cost, with twelve. Tools and evals have ten each. Claude Code and security have eight each. So more than half of the score comes from just three things: applications, agents, and context. That's why we spend the most time there.

> screen: 8 bars grow as spoken: Applications 20, Agents 17, Prompts and context 15, Models and cost 12, Tools and MCP 10, Evals 10, Claude Code 8, Security 8 · the top three stay lit, 52 % · tag "three topics, more than half"

## S07 · How every lesson works
Almost every lesson has the same shape. We start with a small problem, like that bot on Friday. We look at it through something from everyday life. Then we see the real system, and the code. And near the end, there's one exam-style question. When you hear "pause and think," really pause. Choosing an answer before you hear it helps you remember it. You need a little Python, and that's all. You can just watch, but typing the code yourself is better. When you see the word MODEL in capital letters, put the name of a current model there. Names change. The ideas don't.

> screen: four steps light up: problem, everyday picture, real system + code, question · code line `model=MODEL`, the word MODEL is marked on its sentence · tag "pause and think"

## S08 · Exam-style question (think pause)
Let's try one now. You don't need any knowledge for it. A shop's bot worked well in the demo. Now it gives customers the wrong refund rules. The team wants to fix it today. What's the best first step? A: switch to a bigger model. B: look at what the app sent, and what came back. C: tell the bot to be more careful. Pause and think. The answer is B. If the refund rules were never in the request, a bigger model can't know them either. And "be more careful" doesn't add a single fact. Look first, then change one thing. You'll use that habit in every module.

> screen: ExamCard "Exam-style question", 3 options, hold about 90 frames, B turns green ✓, a short reason beside A and C
> question on screen: A shop's bot worked in the demo. Now it gives customers the wrong refund rules. What's the best first step?

## S09 · Recap
Three things to remember. One: the model is the engine, and you build the car. Two: applications, agents and context are more than half of the exam. Three: when something goes wrong, look at what went in and what came out, before you change anything. That's what the first developer did, all week. Now let's open the engine, and see what's really inside.

> screen: StepList checklist, 3 ticks · tail 60

---

## Facts checked on 2026-12-23
- Exam facts and weights: Developer – Foundations exam guide v1.1, effective December 7, 2026 (70 items, 60 scored, 120 minutes, pass 720 of 1,000). 20 + 17 + 15 + 12 + 10 + 10 + 8 + 8 = 100; 20 + 17 + 15 = 52.
- Who can take it: https://anthropic-partners.skilljar.com/page/certification-eligibility
- The question is original.
- The last sentence leads into lesson 2. It works in the joined video and in the module video.

## Engine
New: one simple `CarStory` picture (S01 bots and S03 car) and a `RoadMap` (S04, reused at the start of every module). Bars for S06: check first if an existing component can do it.

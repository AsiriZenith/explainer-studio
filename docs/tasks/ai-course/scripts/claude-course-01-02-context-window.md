# Module 1, lesson 2: The context window

Status: draft v1, approved for the night run (Asiri, 2026-12-23: "go ahead with the next lessons"). Slug: `claude-course-01-02-context-window`. Look: `night`. Voice, captions and rests as in the pilot. Narration = the plain paragraphs. On-screen notes = the `> screen:` lines.

**One everyday picture: a desk.** The model can only work with what's lying on it.

The mystery: **the team gives the assistant more documents, and its answers get worse. Why?**

---

## S01 · Hook
Sam builds an assistant for a travel agency. At first, it gets one document: the rules for changing a ticket. It answers perfectly. So Sam thinks, "If one document is good, everything is better." He adds the price lists, old emails, last year's rules, and three hundred pages about hotels. It all fits. There's no error. But now, when a customer asks about changing a ticket, the assistant quotes last year's rules. More information went in, and a worse answer came out. How can that happen?

> screen: ChatWindow answer ✓ with one document · documents pile up · the same question, now "Changes cost $50" (last year's rule), dashed rose edge and ✗ · tag "more in, worse out"

## S02 · Title card (silent, 4 seconds)
> screen: "The context window" · "Module 1 · Models and cost"

## S03 · The desk
Imagine a very smart helper who sits at a desk. The helper has read a lot in their life. But for your job, they can only use what's on the desk right now. Your instructions, your papers, the conversation so far. If a paper isn't on the desk, the helper can't see it. And the helper needs some free space too, because the answer is written on the same desk. That desk is the context window. It's the model's working memory for one request. What the model learned in training is something else. That's what the helper read years ago.

> screen: a desk seen from above, papers land with their names: rules, documents, conversation · an empty area "space for the answer" · the label changes: Desk → Context window · a bookshelf behind it: "training"

## S04 · What takes up space
So what counts? Everything you send. The system prompt. Every message, old and new. Images and files. Even the descriptions of the tools the model can use. And everything the model writes back counts as well, including its thinking. All of that shares one desk. On most current Claude models, the desk is huge: one million tokens. That's roughly five hundred fifty thousand words, or several thick novels. So most apps never fill it. But that's exactly the trap. Just because it fits doesn't mean it helps.

> screen: a long bar fills slice by slice: system, tools, messages, images and files, thinking, answer · "1,000,000 tokens ≈ 555,000 words" · tag "it fits ≠ it helps"

## S05 · The messy desk
Think about finding one paper on a clean desk. Easy. Now put three hundred other papers on top, and some of them look almost the same. You'll still find it, most of the time. But it takes more care, and sometimes you grab the wrong one. Models have the same problem. As the context grows, they get less accurate at finding and using the right piece. This has a name: context rot. Now look at Sam's desk again. This year's rules are in there. Last year's rules are in there too, and they look nearly the same. The assistant didn't break. It picked up the wrong paper.

> screen: a clean desk, one paper lights up · then many papers, two almost equal ones "Rules 2026" and "Rules 2025" · the hand picks 2025 ✗ · name chip "context rot"

## S06 · When the desk is full
And what if you really do run out of space? Two things can happen. If your request alone is too long, it never starts. The API sends back an error that says the prompt is too long. But there's a quieter case. The request fits, the model starts writing, and then it hits the edge of the desk in the middle of the answer. On current models, that isn't an error. The reply just stops, and the stop reason says "model context window exceeded." So check the stop reason. And for long conversations, count the tokens before you send.

> screen: two lanes: "too long before it starts" → error 400 "prompt is too long" · "full while writing" → a reply stops mid-sentence, stop_reason card `"model_context_window_exceeded"` ✗

## S07 · Three ways to keep it clean
So how do you keep the desk clean? There are three good habits. First: choose. Send the two pages that matter, not the whole folder. For Sam, that means this year's ticket rules, and nothing else. Second: summarize. When a conversation gets very long, replace the old part with a short summary. The API can even do this for you. That's called compaction. Third: clear. Old results from tools are often useless later, so take them off the desk. You'll see all three again later in this course.

> screen: three moves on the desk: "choose" (two pages stay), "summarize" (a pile becomes one note), "clear" (old tool results leave) · name chip "compaction" on its sentence

## S08 · Exam-style question (think pause)
Here's an exam-style question. An assistant gets the full history of a customer with every question: four years of emails. Everything fits into the context window. But the assistant often mixes up old and new addresses. What's the best fix? A: use a model with an even larger context window. B: send only the current customer record and the emails that matter for this question. C: raise max tokens. Pause and think. The answer is B. Space was never the problem. A bigger desk holds even more old papers. And max tokens only limits how much is written. A clean desk beats a big desk.

> screen: ExamCard "Exam-style question", hold about 90 frames, B turns green ✓, a short reason beside A and C
> question on screen: An assistant gets four years of emails with every question. It all fits, but it mixes up old and new addresses. What's the best fix?

## S09 · Recap
Three things to remember. One: the context window is the model's desk. Everything you send, and everything it writes, shares that space. Two: more context isn't always better, because the right paper gets harder to find. Three: choose, summarize, and clear. Sam took everything off the desk except this year's rules. And the assistant was right again.

> screen: StepList checklist, 3 ticks · tail 60

---

## Checks and sources (2026-12-23)
- Everything here: https://platform.claude.com/docs/en/build-with-claude/context-windows : "working memory", what counts, context rot, 400 "prompt is too long", `model_context_window_exceeded` (Claude 4.5 models and newer), compaction (beta).
- 1M tokens ≈ 555k words: https://platform.claude.com/docs/en/models/overview
- Do not say that caching makes the window larger: cached tokens still count.
- Correction 2026-12-24 (S07): "keep the newest messages as they are" was removed. On newer models, kept messages with thinking blocks fail after the part before them was replaced: https://platform.claude.com/docs/en/build-with-claude/preserved-thinking/prefix-checks
- Years on the papers: 2026 and 2025 on screen only, the voice says "this year" and "last year".
- **Pronoun:** Sam is "he" in S01. Change it there if you want another one.

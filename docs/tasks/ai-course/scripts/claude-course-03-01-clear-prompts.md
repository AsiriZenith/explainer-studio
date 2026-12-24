# Module 3, lesson 1: Clear prompts

Status: draft v1 for the night run. **Asiri has not read this script yet**, so the video stays a draft until Asiri's review. Slug: `claude-course-03-01-clear-prompts`. Look: `night`. Voice, captions and rests as in the pilot. Narration = the plain paragraphs. On-screen notes = the `> screen:` lines.

**One everyday picture: a cake order, and a brilliant baker on the first day.**

The mystery: **the baker did exactly what the note said. The cake was still wrong. Whose mistake was it?**

---

## S01 · Hook
Lena needs a birthday cake for her son. She leaves a note at the bakery: "One birthday cake, please. Make it nice." The baker is new, but brilliant. The next day, the cake is ready. Three floors high. Dark chocolate, coffee cream, and a splash of rum. It really is a wonderful cake. But Lena's son is turning five. And eleven small children are waiting at home. The baker did everything the note asked for. So who made the mistake?

> screen: a drawn note "One birthday cake, please. Make it nice." · a huge three-floor cake is built up, layer by layer, labels: dark chocolate, coffee, rum · cut to a table with small party hats and a "5" balloon ✗ · tag "whose mistake?"

## S02 · Title card (silent, 4 seconds)
> screen: "Clear prompts" · "Module 3 · Prompts and context"

## S03 · Brilliant, but new
The baker had the skill. What was missing was the story behind the order. Who is it for? How many people? What must not be in it? Lena knew all of that. It was in her head, and it never reached the paper. Claude is that baker. Think of a brilliant new colleague on the very first day. They know a lot about the world. They know nothing about your company, your users, or your habits. So here's a simple test. Give your prompt to a person who knows nothing about the task. If they'd be confused, Claude will be too.

> screen: Lena's head with small cards inside: "he is 5", "11 children", "no nuts", none of them on the note · the cards fly onto the note · label changes: Baker → Claude, Note → Prompt · a colleague reads the prompt, a "?" appears

## S04 · What, for whom, how
Let's fix a real prompt. A shop wants to answer customer emails. The first version says: "Write a good reply to this email." Good for whom? How long? In what tone? Now the second version. "Write a reply to a customer of our bike shop. Use at most five sentences. Answer the question first. If the customer wants a refund, explain the next step." Nothing here is clever. There's no magic word in it. It's just the things you'd tell a new colleague anyway. And if the order of the steps matters, number them.

> screen: two prompt cards side by side: "Write a good reply." and the longer one, its parts light up as spoken: who, how long, what first, what if · tag "no magic words"

## S05 · Say why
There's one small word that makes instructions much stronger. The word is "because." Take this rule: "Never use three dots." Claude will follow it. But it can only guess what the rule is for. Now add the reason. "Your answer will be read aloud by a computer voice, so never use three dots, because the voice can't pronounce them." Suddenly Claude knows much more. It can also avoid other things that sound strange when they're read aloud, like long web links. You gave one rule and one reason. And the reason covers cases you never thought of.

> screen: rule card "Never use …" with one small circle of light around it · the reason card "it will be read aloud" is added, the circle grows and also covers: links, tables, emojis · speaker icon

## S06 · Say what you want
The next habit: say what to do, not only what to avoid. Imagine telling the baker, "No chocolate, no coffee, no rum." You still might get a cheese cake. "A vanilla cake with strawberries" is one short line, and it's clear. It's the same with a prompt. Instead of "Don't use bullet points," write "Answer in short, flowing paragraphs." You can keep a few real limits, of course. No nuts is still no nuts. But the picture of the right result does most of the work.

> screen: three crossed-out cakes, and an open "?" beside them · then one clear drawing: vanilla and strawberries ✓ · below: "Don't use bullet points" → "Answer in short, flowing paragraphs"

## S07 · Give every part its own box
Bigger prompts mix many things: your rules, a long document, the customer's email. Then Claude has to work out which part is which. So put each part into its own box. Simple tags do the job: an opening name and a closing name. Two more tips. If you have a long document, put it near the top, and your question at the end. In Anthropic's tests, that made answers up to thirty percent better. And use the system prompt for the role. Even one sentence helps, like: "You answer emails for a small bike shop."

> screen: CodePanel, each tagged part lights up in its own color as a drawn box: shop_rules, email, then the instructions at the end

```python
prompt = f"""<shop_rules>
{SHOP_RULES}
</shop_rules>

<email>
{email}
</email>

Write a reply to this customer.
Use at most five sentences.
Answer the question first."""

reply = client.messages.create(
    model=MODEL,
    max_tokens=2000,
    system="You answer emails for a small bike shop.",
    messages=[{"role": "user", "content": prompt}],
)
```

## S08 · Exam-style question (think pause)
Here's an exam-style question. A tool writes summaries for busy managers. The prompt says: "Summarize this report well." The summaries are correct, but far too long, and the decisions are hidden in the middle. What should the team change first? A: write "summarize this VERY well" in capital letters. B: say who reads it, how long it may be, and that the decisions come first. C: switch to a larger model. Pause and think. The answer is B. The model can already write a good summary. Nobody told it what "good" means here. Capital letters don't add information. And a larger model has to guess, too.

> screen: ExamCard "Exam-style question", hold about 90 frames, B turns green ✓, a short reason beside A and C
> question on screen: The prompt says "Summarize this report well." Summaries are correct, but too long, and the decisions are hidden. What should the team change first?

## S09 · Recap
Three things to remember. One: write for a brilliant colleague on the first day. What, for whom, and how long. Two: add the reason, and describe the result you want. Three: give every part its own box, with long documents first and the question last. Lena wrote a new note. A vanilla cake, for twelve children who are five years old, no nuts. The same baker read it. And this time, not a crumb was left.

> screen: StepList checklist, 3 ticks · last picture: the empty plate with crumbs-free party table · tail 60

---

## Checks and sources (2026-12-24)
- New employee with no context, colleague test, numbered steps, reason (text to speech and ellipses), say what to do, XML tags, role in the system prompt, long documents on top and query at the end ("up to 30 percent in tests"): https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices
- The 30 percent is for long inputs (about 20,000 tokens and more), especially with several documents. Small note on screen: "long documents, 20k+ tokens".
- Eleven guests and the birthday child make twelve children.
- S05: "three dots" on screen as "…". No real shop or product names.

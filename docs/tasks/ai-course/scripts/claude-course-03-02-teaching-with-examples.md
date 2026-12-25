# Module 3, lesson 2: Teaching with examples

Status: draft v1 for the night run. **Asiri has not read this script yet**, so the video stays a draft until Asiri's review. Slug: `claude-course-03-02-teaching-with-examples`. Look: `night`. Voice, captions and rests as in the pilot. Narration = the plain paragraphs. On-screen notes = the `> screen:` lines.

**One everyday picture: teaching a small child what "ripe" means, with three red apples.**

The mystery: **every example in the prompt was correct. The model still learned the wrong thing. How?**

---

## S01 · Hook
A clinic gets hundreds of messages a day. Claude sorts them into two piles: urgent, and normal. To teach it, the team adds three examples of urgent messages. All three are correct. The first tests look great. Then a message comes in. "Good morning. I'm sorry to bother you. Since last night, my father can't move his left arm. Thank you for your time." It lands on the normal pile. The examples were right. The model read them carefully. So what did it learn from them?

> screen: message cards drop into two trays "urgent" and "normal" · three example cards, each in capital letters with "!!!" · the polite message floats down slowly and lands on "normal" ✗ · tag "what did it learn?"

## S02 · Title card (silent, 4 seconds)
> screen: "Teaching with examples" · "Module 3 · Prompts and context"

## S03 · Three red apples
Imagine you want to teach a small child the word "ripe." You show an apple. "This is ripe." A second apple. "Ripe." A third one. "Ripe, too." Now you hold up a green pear, soft and sweet, just perfect. "Is this ripe?" The child shakes their head. No. Because all three apples were red. You wanted to teach "ripe." The child learned "red." You didn't say anything wrong. But your examples had something in common that you never noticed. And that's what stuck.

> screen: three red apples appear one by one with a "ripe" label · the red color flows out of them into a thought bubble "ripe = red" · a green pear, the child shakes their head ✗

## S04 · Why show at all?
So are examples a bad idea? No, they're one of the most reliable ways to steer Claude. Try to describe your company's tone in words. "Friendly, but not too friendly. Short, but not cold." That's hard. Now show two replies you like. Done. Examples are strong when the format matters, when the tone matters, or when the line between two groups is hard to explain. People call this few-shot prompting. "Shot" just means example. And because examples are so strong, they also teach the things you didn't mean.

> screen: left: a long, foggy description of a tone · right: two short sample replies, clear at once ✓ · name chip "few-shot = a few examples" · a small magnet pulls the answer toward the examples

## S05 · The mystery, solved
Back to the clinic. Let's look at the three urgent examples again. "HELP! My tooth is KILLING me!" "This is the THIRD time I'm calling!" "I need an answer NOW!" What do they have in common? Every one of them is loud. So the model learned: loud means urgent. And the man who wrote about his father was polite. He even said thank you. That was the green pear. The dangerous message was the quiet one. The team hadn't taught it what urgent means. It had taught it what urgent sounds like.

> screen: the three examples again, the capital letters and "!" light up rose · "urgent = loud" · the polite message beside the green pear, "can't move his left arm" lights up · tag "sounds like ≠ means"

## S06 · Three rules for good examples
So how do you choose good ones? First, relevant. Use messages like the real ones, not perfect ones you made up. Second, different from each other. One loud and urgent. One quiet and urgent. And one that's loud, but not urgent at all, like an angry message about parking. Now being loud can't be the answer anymore. Third, clearly marked. Put each example into its own tags, so Claude knows where an example ends and the real message begins. Three to five examples are usually enough. And you can ask Claude to check them: "What do my examples have in common?"

> screen: a small grid with two axes: loud / quiet and urgent / normal, example cards fill all four corners · then tags close around each card · counter "3 to 5"

## S07 · In code
In code, it's plain text. All examples sit together inside one pair of tags, and each one has its own. The message comes first, then the right label. Notice the order here. A quiet one that's urgent. A loud one that's normal. Then a short sentence says what urgent really means: someone's health could be at risk today. You need both. The rule gives the meaning. The examples show where the line is. And then comes the real message, in its own box.

> screen: CodePanel, the rule lights up, then each example as a card, then the empty box for the real message

```python
SYSTEM = """Sort messages for a clinic.
Urgent means: someone's health could be at risk today.
Answer with one word: urgent or normal.

<examples>
<example>
Sorry to bother you. My mother has chest pain.
Label: urgent
</example>
<example>
WHY is there NEVER a parking space?!
Label: normal
</example>
<example>
My son can't breathe well! Please call me NOW!
Label: urgent
</example>
</examples>"""

content = f"<message>{message}</message>"
reply = client.messages.create(
    model=MODEL, max_tokens=2000, system=SYSTEM,
    messages=[{"role": "user", "content": content}])
```

## S08 · Exam-style question (think pause)
Here's an exam-style question. Claude writes product texts. The prompt has four examples, and all of them are about shoes. Now the text for a coffee machine says it's "comfortable to wear all day." What's the best fix? A: delete all examples, because examples confuse the model. B: use examples from different products: a shoe, a lamp, a coffee machine. C: add ten more shoe examples. Pause and think. The answer is B. The model copied what all the examples share. If they're different, only the style stays the same. Ten more shoes would make it worse. And without any examples, you'd lose the style.

> screen: ExamCard "Exam-style question", hold about 90 frames, B turns green ✓, a short reason beside A and C
> question on screen: Four examples, all about shoes. Now a coffee machine is "comfortable to wear all day." What's the best fix?

## S09 · Recap
Three things to remember. One: examples are one of the strongest ways to show format, tone, and hard cases. Two: whatever all your examples share, the model may learn, even if you didn't mean it. Three: use three to five that are real, different, and clearly marked. The clinic changed its three examples. The next morning, a very polite message came in. And it landed right on top of the urgent pile.

> screen: StepList checklist, 3 ticks · last picture: the quiet message slides onto the urgent tray ✓ · tail 60

---

## Checks and sources (2026-12-24)
- Examples: relevant, diverse, structured in `<example>` / `<examples>` tags, 3 to 5, ask Claude to check them: https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices
- The clinic is invented, and the wrong label is a teaching example, not a measured result. Small note on screen in S05: "simplified example".
- A real clinic must never let a model alone decide about emergencies. Small note on screen in S07: "a person still checks".
- For a guaranteed label use structured outputs with an enum. Not in the voice here.

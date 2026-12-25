# Module 3, lesson 3: Structured output

Status: draft v1 for the night run. **Asiri has not read this script yet**, so the video stays a draft until Asiri's review. Slug: `claude-course-03-03-structured-output`. Look: `night`. Voice, captions and rests as in the pilot. Narration = the plain paragraphs. On-screen notes = the `> screen:` lines.

**One everyday picture: a paper form with boxes, instead of a letter.**

The mystery: **ninety-nine invoices went through. Number one hundred had the right answer, and still stopped everything. Why?**

---

## S01 · Hook
Every night, a small program reads one hundred invoices. Claude pulls out the company, the total, and the date. The program saves them. The prompt says, "Answer only with JSON," so a computer can read it. Ninety-nine invoices: perfect. Then number one hundred. The company is right. The total is right. The date is right. And the program crashes. In the morning, somebody looks at the answer. It begins with four friendly words. "Sure! Here's your JSON."

> screen: invoices run along a belt, a counter goes 97, 98, 99 ✓ · number 100: the correct values glow teal, but a speech card "Sure! Here's your JSON:" sticks out at the top and jams the machine ✗ · the belt stops

## S02 · Title card (silent, 4 seconds)
> screen: "Structured output" · "Module 3 · Prompts and context"

## S03 · A letter or a form
Imagine you work at an office, and people must tell you their name and their birthday. You can say, "Please write us a letter." You'll get a hundred different letters. The birthday is at the top, or at the end, or in the middle of a nice story. A person can read that. A machine can't. Or you hand out a form. One box for the name. One box for the date. There's simply no space for a story. For people, a letter is fine. If a program reads the answer, you want the form.

> screen: a pile of different letters, a scanner searches and blinks "?" · then a form with two boxes, the scanner reads it at once ✓ · label changes: Form → Schema

## S04 · Asking is not the same as a form
"Answer only with JSON" is still a letter. It's a polite request, and it works most of the time. But "most of the time" isn't enough when a program runs every night. So give Claude a real form. It's called a schema. It lists the fields, and what kind of value goes in: a text, a number, a date. You send it along with your request. The API then makes sure the answer follows that form. There's no greeting, no missing field, and no word where a number should be. This feature is called structured outputs.

> screen: "please answer only with JSON" with a gauge "most of the time" · then the schema card: company = text, total = number, due_date = text or empty · the greeting bounces off the form · name chip "structured outputs"

## S05 · In code
In Python, the form is a small class. Three fields, three types. Then you call parse instead of create, and pass your class along. What comes back is a finished object. You can write invoice dot total, and it's a real number. Now look at the check before it. Only use the answer when the stop reason is end turn. If the reply was cut off, or if Claude declined, the form can be incomplete. And if parse itself can't read a half-finished answer, it raises an error. In both cases, the invoice goes to a person. It doesn't just disappear.

> screen: CodePanel, class lights up as a form with three boxes, then parse, then the two safety lines lead to a tray "a person checks"

```python
class Invoice(BaseModel):
    company: str
    total: float
    due_date: str | None

try:
    reply = client.messages.parse(
        model=MODEL,
        max_tokens=4000,
        messages=[{"role": "user", "content": text}],
        output_format=Invoice,
    )
except ValidationError:
    ask_a_person(text)
else:
    if reply.stop_reason == "end_turn":
        save(reply.parsed_output)
    else:
        ask_a_person(text)
```

## S06 · The empty box
Did you see the last field? It says text, or none. That's a small detail with a big effect. Think of the paper form again. There's a box for the date, and a red star: "You must fill this in." But the invoice has no date. What do people do? They write something. Anything. A model under pressure can do the same, and make up a date that looks perfectly normal. So if a value can be missing, say so in the form. Keep the box, and allow it to be empty. An honest empty box is worth more than an invented date.

> screen: a form with a red star at "due date", the invoice beside it has none · an invented "March 14" appears, looks fine ✗ · the star turns into "leave empty if missing", the box shows "none" ✓

## S07 · Neat is not the same as right
And one more warning, maybe the most important one. The form guarantees the shape. It doesn't guarantee the truth. Someone can fill in a form very neatly, and still write the wrong birthday. If an invoice shows a price before tax and a price after tax, Claude may pick the wrong one. The JSON is perfect. The number is wrong. So check what matters. Do the single prices add up to the total? Is the date in a possible year? These are a few lines of normal code, and they find the mistakes that a schema can't see.

> screen: two lanes: "shape" with a green lock ✓, "truth" with a "?" · an invoice with 100 before tax and 120 after tax, the form holds 100 · a small check "items + tax = total?" lights up rose, then teal with 120

## S08 · Exam-style question (think pause)
Here's an exam-style question. A program uses structured outputs to read job applications. The field "phone number" is required. Every answer has the right form. But some phone numbers don't appear in the application at all. What's the best fix? A: ask more strictly for valid JSON. B: allow the field to be empty when there's no number. C: remove the schema and read the text with your own code. Pause and think. The answer is B. The JSON is already valid. The form demanded a number, so one was made up. Allow an empty box, and the reason to invent something is gone.

> screen: ExamCard "Exam-style question", hold about 90 frames, B turns green ✓, a short reason beside A and C
> question on screen: "Phone number" is a required field. The JSON is always valid, but some numbers are not in the application. What's the best fix?

## S09 · Recap
Three things to remember. One: if a program reads the answer, give Claude a form, not a polite request. Two: check the stop reason, and allow empty boxes for values that can be missing. Three: the right shape doesn't mean the right value, so check the important ones yourself. That night, one hundred invoices went in. Ninety-nine were saved, and one was waiting for a person, with an empty box for the date. And nothing crashed.

> screen: StepList checklist, 3 ticks · last picture: the belt runs, 99 saved, 1 in the tray "a person checks" · tail 60

---

## Checks and sources (2026-12-24)
- `parse()` with a Pydantic model as `output_format`, `parsed_output`, `output_config.format` underneath: https://platform.claude.com/docs/en/build-with-claude/structured-outputs
- Use the JSON only at `end_turn`; refusal, `max_tokens`, `schema_enforcement_failed` (rare, newest models); `parse()` raises `pydantic.ValidationError` when the JSON is cut short; allow `null` for values that can be missing: https://platform.claude.com/docs/en/build-with-claude/structured-outputs/troubleshooting
- "The API makes sure" is true for a normal finished answer. The exceptions are S05. String lengths are not enforced.
- S09: the last invoice has a due date of `None` and goes to a person because the app's own check sends it there. Small label on screen: "our own rule: no date, ask a person".
- Imports are not shown in the voice: `from pydantic import BaseModel, ValidationError`. Small line on screen is fine.
- Structured outputs and citations cannot be used in one request (lesson 3.5 shows it).

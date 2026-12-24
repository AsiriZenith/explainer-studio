# Module 2, lesson 7: Where Claude ends and your app begins

Status: draft v1 for the night run. **Asiri has not read this script yet**, so the video stays a draft until Asiri's review. Slug: `claude-course-02-07-where-claude-ends`. Look: `night`. Voice, captions and rests as in the pilot. Narration = the plain paragraphs. On-screen notes = the `> screen:` lines.

**One everyday picture: a bank counter. The advisor behind the glass writes notes. Only the cashier has the key to the safe.**

The mystery: **the rules in the prompt say: never refund more than fifty dollars. Someone just got nine hundred. Who paid it out?**

---

## S01 · Hook
An online shop has a support assistant. The team is careful. In the system prompt, in capital letters, they write: never refund more than fifty dollars. They test it. "Can I get two hundred back?" "Sorry, no." Perfect. A few weeks later, one customer writes a very long, very clever message. It sounds like a note from the manager. And the shop pays back nine hundred dollars. The rule was right there in the prompt. So who paid it out? The answer isn't Claude.

> screen: prompt card "NEVER refund more than $50" · test ✓ · a long customer message · a coin counter runs to $900 ✗ · tag "who paid it out?"

## S02 · Title card (silent, 4 seconds)
> screen: "Where Claude ends and your app begins" · "Module 2 · Messages API"

## S03 · The bank counter
Picture a bank with an advisor behind a glass window. The advisor is smart, friendly, and good with words. You explain what you need, and the advisor writes a note: "Please pay out two hundred dollars to this customer." But the advisor can't open the safe. The note goes to the cashier. And the cashier doesn't just pay. The cashier looks at your ID, checks your account, and knows the rules. Only then does the safe open. Claude is the advisor. It reads, thinks, and writes. Your code is the cashier. It's the only one with a key.

> screen: a drawn counter: customer → advisor behind glass writes a note → the note slides to the cashier → ID check, account check → the safe opens · labels change: Advisor → Claude, Cashier → Your app, Note → Tool call

## S04 · What Claude does, what your app does
So who does what? Claude is great at everything that needs understanding. What does this customer mean? How do I say this kindly? Which tool would help? Your app handles everything that has to be certain. Who's logged in? What's really in the database? What's the limit? Did it work, or not? Here's a simple test. Imagine the answer is wrong once in a thousand times. If that's a bit annoying, Claude can decide it. If it costs money, leaks data, or can't be undone, a line of code has to decide it.

> screen: CompareTable that fills on the voice: Claude "understand, write, suggest" · Your app "identity, data, limits, actions" · below a scale: "wrong once in 1,000: annoying?" → Claude, "costly?" → code

## S05 · The mystery, solved
Back to the nine hundred dollars. The assistant had a refund tool. Claude wrote a note: refund, nine hundred. And the shop's code took that note, and paid. No check. The cashier had handed over the key. The rule was only in the prompt, and a prompt is advice. Claude follows it nearly every time, but a clever text can talk it into something else. A check in the code can't be talked into anything. Nine hundred is more than fifty. End of discussion. So keep the rule in the prompt, because then Claude explains it nicely. But enforce it in the code.

> screen: the counter again: note "refund $900" slides straight into the open safe ✗ · rewind: a check gate "≤ $50?" stands in between, the note stops, goes to a person ✓ · two chips "prompt = advice", "code = rule"

## S06 · In code
Here's the cashier in Python. Claude only suggests an order and an amount. First, we look for the order, but only among the orders of the person who's logged in. That user comes from our own login, never from the chat. Then we check the limit. If it's too much, a human takes a look. And only at the end, the money moves. Notice what's missing. There's no "please" in this code, and no trust in it either. Whatever Claude sends us, we treat it like something a stranger typed into a form.

> screen: CodePanel, highlights owner=user.id → limit → pay as spoken · next to it the cashier's three stamps: "whose order?", "how much?", "done"

```python
def refund(user, order_id, amount):
    order = orders.find(order_id, owner=user.id)
    if order is None:
        return "Order not found."

    if amount <= 0 or amount > min(order.total, 50):
        return ask_a_person(order, amount)

    payments.refund(order, amount)
    return "Refund sent."
```

## S07 · And back to the user
There's a second place where people mix this up: the way back. Claude writes, "I've sent your refund." Did it really happen? Claude only knows what your code told it. So always send the real result back, also when something failed. "Order not found." "Waiting for a person." Then Claude can explain the truth, instead of guessing. And for the important things, show it yourself. The confirmation, the amount, the date: take them from your database, not from the model's sentence. Let Claude do the talking. Let your app show the receipt.

> screen: a loop: note → code → result card "waiting for a person" → Claude's friendly sentence · beside it a receipt that comes straight from the database: amount, date, status ✓ · tag "Claude talks, your app proves it"

## S08 · Exam-style question (think pause)
Here's an exam-style question. An assistant can look up orders. Users should only ever see their own orders. How do you make sure of that? A: write in the system prompt, "Only show the user's own orders." B: let the lookup code filter by the logged-in user, no matter what Claude asks for. C: ask Claude to double-check before every answer. Pause and think. The answer is B. If other people's orders never reach Claude, it can't show them. A and C are both requests to the advisor. B is a lock on the door.

> screen: ExamCard "Exam-style question", hold about 90 frames, B turns green ✓, a short reason beside A and C
> question on screen: An assistant can look up orders. Users must only see their own. How do you make sure of that?

## S09 · Recap
Three things to remember. One: Claude suggests, and your code decides and acts. Two: a rule in the prompt is advice. A rule in the code is a lock. Use both. Three: send the real result back, and show important facts from your own data. The next clever message arrived a week later. Claude was almost convinced. The cashier wasn't.

> screen: StepList checklist, 3 ticks · tail 60

---

## Checks and sources (2026-12-24)
- Your code runs client tools, Claude only asks for them; results go back as `tool_result`: https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview
- Prompt instructions are not a security limit; the protection against manipulated text (prompt injection) belongs in several layers. Module on safety goes deeper. Source to check: https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/mitigate-jailbreaks
- "wrong once in a thousand" is a thinking tool, not a measured rate. Put "imagine" on the screen.
- `orders`, `payments`, `ask_a_person` are our own helpers. Run the function with four cases: own small order, own large order, someone else's order, negative amount. Expect: "Refund sent.", a person, "Order not found.", a person.
- The story shows no working manipulation text on screen: only grey lines.

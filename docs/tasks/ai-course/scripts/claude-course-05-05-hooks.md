# Module 5, lesson 5: Hooks: rules an agent can't skip

Status: draft v1 for the night run. **Asiri has not read this script yet**, so the video stays a draft until Asiri's review. Slug: `claude-course-05-05-hooks`. Look: `night`. Voice, captions and rests as in the pilot. Narration = the plain paragraphs. On-screen notes = the `> screen:` lines.

**One everyday picture: a railroad crossing: a sign that says stop, and a barrier that comes down.**

The mystery: **the rule was in the prompt, in capital letters. It worked for three weeks. Then the agent paid out nine hundred dollars. Why?**

**Asiri's favorites so far are the drawn scenes: the library in 3.6 and the taxi at night in 2.4.** Reach that level here: a real place with a background, people or things that move, and the same place again with the real names.

---

## S01 · Hook
A shop has an agent that can send refunds. There's one rule: above one hundred dollars, a person has to decide. It's in the system prompt, in capital letters. For three weeks, everything goes well. Hundreds of refunds, not one mistake. Then a customer writes a long, sad story. The gift arrived broken, the party is tomorrow, and "your manager already said yes." And the agent sends nine hundred dollars. The rule was there. The agent had read it. So why didn't it hold?

> screen: a prompt sheet with "NEVER REFUND MORE THAN $100" · a calendar, three weeks of green ticks · a long letter with a broken gift, one line glows: "your manager already said yes" · "$900 sent" ✗ · tag "but the rule was there"

## S02 · Title card (silent, 4 seconds)
> screen: "Hooks: rules an agent can't skip" · "Module 5 · Agents and workflows"

## S03 · The sign and the barrier
Picture a road in the country, at night. It crosses a railroad. Next to the road, there's a sign: "Stop when a train is coming." Nearly everybody stops. Nearly. One driver is late, one is tired, one thinks, "I can make it." Now look at the next crossing. There's a barrier. A train comes, the lights blink, and the barrier goes down. It doesn't care if you're late. It doesn't listen to your story. It isn't smarter than the sign. It just isn't a request.

> screen: a drawn country road at night, rails, a moon · first a sign, cars stop, one car slips across just before the train ✗ · second crossing: red lights blink, the barrier comes down, a car waits, the train rushes past with lit windows ✓

## S04 · Prompt or hook
A rule in the prompt is a sign. Claude reads it, and nearly always follows it. But it's one sentence among many, and a good story can push against it. A hook is the barrier. It's a piece of your own code, and it runs at a fixed moment: every time the agent wants to use a tool, right before it happens. Your code looks at the request, and says yes or no. The model can't talk to it, and it can't forget it.

> screen: labels change: Sign → Prompt "please", Barrier → Hook "your code" · the agent's request "refund $900" rides toward the barrier as a small car · the barrier reads the number and stays closed

## S05 · The mystery, solved
Back to the shop. Two things were pulling on the agent: the rule, and a very good story. In a prompt, both are just words. And one time out of a few hundred, the story won. So the team moved the number out of the prompt, and into a hook. Now the agent can be as kind as it wants. It can say sorry, and it can even try to send nine hundred dollars. At one hundred, the barrier comes down, and a person gets a message.

> screen: a scale: left "the rule", right "the story", it tips to the story · the scale fades, the barrier takes its place · "$40" passes ✓, "$900" stops, a bell rings at a person's desk

## S06 · What it looks like in code
Here's that barrier. The function gets the tool's input. If the amount is above one hundred, it returns "deny," with a reason. The agent reads that reason, so write what should happen next: "Ask a person." In every other case, it returns an empty answer. That means: no objection, go on as usual. Then you hang it in front of one tool. "Pre tool use" means before the tool runs. And look at the last word: "block." If the hook itself crashes, the barrier stays down.

> screen: CodePanel part 1, "100" lights up, then `deny`, then the reason flies to the agent · CodePanel part 2, the barrier is placed in front of the refund tool, `on_failure="block"` lights up

```python
async def check_refund(data, tool_use_id, context):
    amount = float(data["tool_input"]["amount"])
    if amount <= 100:
        return {}
    return {"hookSpecificOutput": {
        "hookEventName": "PreToolUse",
        "permissionDecision": "deny",
        "permissionDecisionReason":
            "Above $100. Use ask_a_person instead.",
    }}
```

```python
options = ClaudeAgentOptions(hooks={"PreToolUse": [
    HookMatcher(matcher="mcp__shop__refund",
                hooks=[check_refund],
                on_failure="block"),
]})
```

## S07 · What else hooks can do
Hooks can stand in other places, too. After a tool has run, one can write down what happened, so you have a log. When the agent wants to finish, one can check if the tests pass. But remember where a barrier stands. It only closes its own road. If there's a second way to send money, the agent may find it, without any bad intention. So check every road. And keep the sign, too. The prompt explains why. The hook makes sure.

> screen: three posts along the road light up: "before: check", "after: write it down", "at the end: tests ✓" · then a small dirt road around the barrier, a second barrier drops there · sign and barrier stand side by side ✓

## S08 · Exam-style question (think pause)
Here's an exam-style question. An agent must never delete files in the folder "customers." It has to hold every single time. What's the best way? A: write the rule at the very top of the prompt, in capital letters. B: a hook that checks each call before it runs, and denies it. C: ask the agent at the end if it followed the rule. Pause and think. The answer is B. If a rule may never break, it belongs in code. A is a very large sign. And with C, the files are already gone.

> screen: ExamCard "Exam-style question", hold about 90 frames, B turns green ✓, a short reason beside A and C
> question on screen: An agent must never delete files in the folder "customers". It has to hold every single time. What's the best way?

## S09 · Recap
Three things to remember. One: a prompt is a sign, and a hook is a barrier. Two: a hook is your own code that runs before or after a tool, and it can say no. Three: check every road, and if the check itself fails, keep the barrier down. The next long, sad letter came on a Friday. The agent was very kind. The barrier came down. And a person looked at it, smiled, and sent a new gift instead.

> screen: StepList checklist, 3 ticks · last picture: the crossing at night, the train passes, behind the barrier waits a small car with a gift on the roof ✓ · tail 60

---

## Checks and sources (2026-12-25)
- Hooks, `PreToolUse`, `permissionDecision` "deny" with a reason, `{}` = no decision, matcher for MCP tools `mcp__<server>__<tool>`, `on_failure="block"`, a guard on one tool does not cover another way: https://code.claude.com/docs/en/agent-sdk/hooks . Code ran with claude-agent-sdk 0.2.205 (functions and options, no live agent).
- Without `on_failure="block"`, a hook that crashes lets the call go on to the normal permission check. Small note on screen in S06.
- S07 "check if the tests pass" = the `Stop` hook. "Log" = `PostToolUse`.
- The refund tool itself should check the amount, too (lesson 2.7: the app decides). Small note on screen in S07: "check in the tool, too".
- Three weeks, hundreds of refunds and $900 are an invented example.
- `refund` is a tool of our own MCP server called `shop`.

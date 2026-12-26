# Module 5, lesson 4: The Agent SDK

Status: draft v1 for the night run. **Asiri has not read this script yet**, so the video stays a draft until Asiri's review. Slug: `claude-course-05-04-agent-sdk`. Look: `night`. Voice, captions and rests as in the pilot. Narration = the plain paragraphs. On-screen notes = the `> screen:` lines.

**One everyday picture: an empty van that you turn into a camper, and a camper that's ready to go.**

The mystery: **the agent worked after one afternoon. Four months later, it still wasn't finished. What had the team been building all that time?**

**Asiri's favorites so far are the drawn scenes: the library in 3.6 and the taxi at night in 2.4.** Reach that level here: a real place with a background, people or things that move, and the same place again with the real names.

---

## S01 · Hook
A developer builds an agent that repairs small bugs. The loop has forty lines, and after one afternoon, it works. The boss is happy: "Great! So we'll have it next week?" Next week, it has to read large files. The week after, it needs to ask before it runs a command. Then the conversation gets too long. Then somebody wants to continue yesterday's session. Four months later, there are six thousand lines of code. And the agent still repairs small bugs, exactly like on the first day. So what have they been building all that time?

> screen: 40 lines of code and a green ✓, a calendar page · pages fly away, blocks pile up beside the little loop: files, permissions, limits, sessions · counter 40 → 6,000 · tag "but it still only fixes small bugs"

## S02 · Title card (silent, 4 seconds)
> screen: "The Agent SDK" · "Module 5 · Agents and workflows"

## S03 · The empty van
You want to see the ocean. So you buy an empty van. It drives, right on the first day. But where do you sleep? You build a bed. You need water, so you put in a tank. Then a stove, a lamp, a lock for the door. It's fun, and you learn a lot. But summer is over, and you still haven't seen the ocean. Next door, somebody rents a camper. The bed is in there, the stove works, the doors lock. They put in their own food, choose the road, and leave in the morning.

> screen: a drawn street at dusk with two vans · left: an empty van, a person hammers a bed, a tank, a stove, the trees behind turn from green to brown · right: a finished camper, lights on, a bag of food goes in, it drives off toward the sea

## S04 · What's in the camper
The empty van is the Claude API with your own loop. That's the right choice if you want to decide every screw yourself. The camper is the Claude Agent SDK. It's the same engine that runs Claude Code, but as a library for Python and TypeScript. A lot is built in. Tools to read and change files, run commands, and search the web. The loop. Permissions. Hooks, subagents, and sessions that you can continue tomorrow. You bring the job, your own tools, and the rules.

> screen: labels change: Empty van → Claude API + your loop, Camper → Claude Agent SDK · the camper opens like a dollhouse, each part lights up with its name: tools, loop, permissions, sessions, hooks · a driver's seat stays free: "you"

## S05 · The mystery, solved
So that's what the team had been building for four months. A bed, a water tank, and a lock for the door. Reading files, asking for permission, remembering sessions. All useful, all real work. But none of it repaired a single bug better. When they moved to the SDK, most of those six thousand lines could go. What stayed was the part that only they could write: what a good repair looks like in their company.

> screen: the pile of blocks from the hook, one after the other turns into a part of the camper and leaves the pile · counter 6,000 runs down to 300 · one block stays and glows: "how we fix bugs here"

## S06 · What it looks like in code
Here's an agent with the SDK. You call "query" with a job, and with options. The tools line says what it has at all: read, search, and edit. There's no command line in this camper. "Allowed tools" is something different: these run without asking first. Everything that isn't approved is refused, because at night, nobody's there to say yes. And there are two fences: thirty rounds, and two dollars. At the end, there's a result. Look at how it ended before you use it.

> screen: CodePanel, `tools` lights up (what's in the camper), then `allowed_tools` (no need to ask), `permission_mode`, then the two limits as a fence · last the result check with ✓ and "stopped"

```python
options = ClaudeAgentOptions(
    cwd="./shop",
    tools=["Read", "Grep", "Edit"],
    allowed_tools=["Read", "Grep", "Edit"],
    permission_mode="dontAsk",
    max_turns=30,
    max_budget_usd=2,
)
async for message in query(
        prompt="Fix the bug in cart.py.", options=options):
    if isinstance(message, ResultMessage):
        if message.is_error:
            print("Stopped:", message.result or message.subtype)
        else:
            print(message.result)
```

## S07 · Rent, build, or take a tour?
There's a third way, too. With a tour bus, you don't even drive. That's Managed Agents: Anthropic runs the loop and the workspace for you, and you use it through the API. So, three questions. Do you want full control, or just a small loop? Take the API. Do you want a finished agent inside your own program, on your own machines? Take the Agent SDK. Would you rather not run anything yourself? Look at Managed Agents. And remember: with the SDK, the camper drives on your computer. So give it a safe place to drive.

> screen: three vehicles in a row with signs: van "you build", camper "you drive", bus "they drive" · names below: Claude API, Agent SDK, Managed Agents · the camper drives inside a fenced area: "sandbox"

## S08 · Exam-style question (think pause)
Here's an exam-style question. An agent in the SDK should only read files, and never change them. The developer sets allowed tools to "Read." In a test, the agent still tries to use "Edit." Why? A: the model ignores the options. B: allowed tools only says what runs without asking. It doesn't remove the others. C: "Read" includes "Edit." Pause and think. The answer is B. To take a tool out of the camper, use the tools list, or put it on the disallowed list. A tool that isn't in there can't be used.

> screen: ExamCard "Exam-style question", hold about 90 frames, B turns green ✓, a short reason beside A and C
> question on screen: An agent should only read files. The developer sets allowed_tools to ["Read"]. The agent still tries to use "Edit". Why?

## S09 · Recap
Three things to remember. One: the Agent SDK is the engine of Claude Code as a library, with tools, loop, permissions, and sessions built in. Two: "tools" says what's there. "Allowed tools" says what runs without asking. Three: set limits, check how it ended, and give it a safe place. The team's agent repairs forty bugs a week now. And the developer? Finally went to see the ocean.

> screen: StepList checklist, 3 ticks · last picture: the camper stands by the ocean at night, a small light inside, waves, stars ✓ · tail 60

---

## Checks and sources (2026-12-25)
- What the SDK is, comparison with CLI, Client SDK and Managed Agents, built-in features: https://code.claude.com/docs/en/agent-sdk/overview (read in the Japanese edition on 2026-12-25)
- `tools`, `allowed_tools` ("does not restrict Claude to these tools"), `disallowed_tools`, `permission_mode="dontAsk"`, `max_turns`, `max_budget_usd`, `ResultMessage`: https://code.claude.com/docs/en/agent-sdk/python . Code ran with claude-agent-sdk 0.2.205 against a stubbed `query`.
- `is_error` is true for every way of stopping early, also for a failed API request, where `subtype` still says "success". So the code checks `is_error`. After an error result, a single `query()` also raises an exception. Small note on screen in S06: "plus try / except".
- The budget is checked after each reply, so it can go a little over. Small note on screen in S06: "about $2".
- For products, the SDK is used with an API key, not with a claude.ai login. Small note on screen in S04.
- 40, 6,000, 300 lines, four months and 40 bugs a week are an invented example.

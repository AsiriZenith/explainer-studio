# Module 4, lesson 3: MCP servers

Status: draft v1 for the night run. **Asiri has not read this script yet**, so the video stays a draft until Asiri's review. Slug: `claude-course-04-03-mcp-servers`. Look: `night`. Voice, captions and rests as in the pilot. Narration = the plain paragraphs. On-screen notes = the `> screen:` lines.

**One everyday picture: wall sockets and plugs. Before one shared shape existed, every lamp needed its own cable.**

The mystery: **the calendar changed one small thing. Three apps broke in the same night. Why three?**

---

## S01 · Hook
A company has three AI apps. One for support, one for sales, one for the office. Each of them can read the calendar, the files, the customer list, and the ticket system. It all works. Then, one night, the calendar gets a tiny update. One field has a new name. In the morning, the support app is broken. The sales app is broken. The office app is broken. Three teams start searching. Three teams fix the same thing, in three different ways. One small change. Why three repairs?

> screen: three app boxes left, four services right, a web of lines between them · the calendar blinks, three lines snap, three apps turn rose ✗ · three small teams with a wrench · tag "one change, three repairs"

## S02 · Title card (silent, 4 seconds)
> screen: "MCP servers" · "Module 4 · Tools and MCP"

## S03 · Before the plug
Imagine a world without a standard plug. You buy a lamp. The lamp maker has its own cable. The kettle has a different one. The radio, a third. Every time you buy something, an electrician has to come and connect it to your wall by hand. And if you move to a new house? Everything again. Then people agree on one shape. The lamp maker builds the plug once. The house builds the socket once. From that day on, everything fits. Nobody needs to know what's behind the wall.

> screen: a wall with messy cables, lamp, kettle and radio each with a different end, an electrician sweats · then the ends change into one same plug, sockets appear, all three light up ✓

## S04 · One plug for AI tools
That's the idea behind MCP, the Model Context Protocol. It's an open standard, and Anthropic started it. The people who know the calendar build one MCP server for it. That's the plug. Every app that speaks MCP can use it. That's the socket. Now count with me. Three apps and four services. Connected by hand, that's three times four: twelve connections. With MCP, you build four servers, and three apps that speak the standard. Seven pieces. And if the calendar changes, only one of them is repaired.

> screen: labels change: Plug → MCP server, Socket → MCP client in the app · counter "3 × 4 = 12", the web of lines · it sorts itself into "3 + 4 = 7" · the calendar blinks again, one server gets one wrench, all apps stay teal ✓

## S05 · What a server offers
So what can come through that plug? Three kinds of things. Tools: something the model can do, like "find free time." Resources: something it can read, like this week's calendar. And prompts: ready-made requests that a user can pick, like "Plan my week." Most servers start with tools. And a server can live in two places. On your own computer, right beside the app. Then they talk directly, without a network. Or somewhere on the internet, and the app reaches it through a web address, with a sign-in.

> screen: one plug with three pins that light up: tools "do", resources "read", prompts "pick" · then two houses: "on your computer (stdio)" and "on the internet (HTTP)" with a small key

## S06 · Build one, use one
Building a small one is surprisingly short. You create a server and give it a name. Then you write a normal Python function, and put one line above it. The name, the types, and the text in the quotes become the label that Claude sees. So write that text with care. On the other side, an app can connect to it. With the Claude API, you can even pass the web address of a server right in your request. Then Anthropic makes the connection, and you don't write the loop yourself.

> screen: CodePanel part 1, the function lights up, its docstring flies onto a tool label · CodePanel part 2, the address lights up, a plug goes into the socket · small tag "beta"

```python
from mcp.server import MCPServer

mcp = MCPServer("calendar")

@mcp.tool()
def find_free_time(day: str, minutes: int) -> str:
    """Finds free time in the team calendar on one day.
    Use it before you suggest a meeting.
    It never books anything."""
    return calendar.free_slots(day, minutes)
```

```python
reply = client.beta.messages.create(
    model=MODEL,
    max_tokens=4000,
    betas=["mcp-client-2026-11-21"],
    mcp_servers=[{
        "type": "url",
        "name": "calendar",
        "url": "https://mcp.example.com/calendar",
        "authorization_token": TOKEN,
    }],
    tools=[{"type": "mcp_toolset",
            "mcp_server_name": "calendar"}],
    messages=messages,
)
```

## S07 · Don't plug in everything
Now a warning. A plug that fits isn't always a safe one. You wouldn't connect a strange box that you found on the street. An MCP server gets your data, and it gives text to your model. A bad one can steal the first, and hide instructions in the second. So use servers from people you trust. Give each one only the rights it needs: read the calendar, not delete it. And don't connect fifty at once. Every tool's label takes up space, and with too many switches on the wall, it's harder to find the right one.

> screen: a strange box on the street with a perfect plug, a warning sign ✗ · then a socket with a small filter: "read ✓, delete ✗" · a wall fills with 50 switches, most go dark, five stay

## S08 · Exam-style question (think pause)
Here's an exam-style question. A company wants to use its own warehouse system in five different AI apps, from different teams. What's the best way? A: every team writes its own connection. B: the warehouse team builds one MCP server, and all five apps use it. C: copy all warehouse data into every prompt. Pause and think. The answer is B. One team knows the system, and one team keeps the plug in order. With A, you'd have five connections to repair. And copied data is old the moment it arrives.

> screen: ExamCard "Exam-style question", hold about 90 frames, B turns green ✓, a short reason beside A and C
> question on screen: Five AI apps from different teams need the company's warehouse system. What's the best way?

## S09 · Recap
Three things to remember. One: MCP is one shared plug between AI apps and the systems they need. Two: a server offers tools, resources, and prompts, and you build it once. Three: connect only what you trust, with only the rights it needs. A month later, the calendar changed again, at night. One person fixed one server, before breakfast. And three teams never knew that anything had happened.

> screen: StepList checklist, 3 ticks · last picture: night, one small wrench, one server, three apps stay teal ✓ · tail 60

---

## Checks and sources (2026-12-25)
- Open protocol, hosts / clients / servers, tools / resources / prompts, trust and consent: https://modelcontextprotocol.io/specification/latest (version 2026-07-28)
- Python SDK 2.x: the class is `MCPServer` (it was `FastMCP` in 1.x): https://github.com/modelcontextprotocol/python-sdk . The server code ran with mcp 2.4.1 on 2026-12-25.
- MCP connector (beta header `mcp-client-2026-11-21`): only remote servers over HTTP, only tools, not local ones: https://platform.claude.com/docs/en/agents-and-tools/mcp-connector . Small note on screen in S06: "remote servers, tools only".
- "Three apps, four services": 12 and 7 are the usual counting example. One server repairs a changed field only if its own tools stay the same. Small note on screen in S04.
- "Anthropic started it": published by Anthropic in November 2024, open standard.
- `mcp.example.com` is an example address. No real service names or logos.

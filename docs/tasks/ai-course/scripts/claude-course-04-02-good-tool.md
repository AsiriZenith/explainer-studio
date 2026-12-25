# Module 4, lesson 2: Designing a good tool

Status: draft v1 for the night run. **Asiri has not read this script yet**, so the video stays a draft until Asiri's review. Slug: `claude-course-04-02-good-tool`. Look: `night`. Voice, captions and rests as in the pilot. Narration = the plain paragraphs. On-screen notes = the `> screen:` lines.

**One everyday picture: four switches on the wall of a vacation house, and not one label.**

The mystery: **every tool worked perfectly. The assistant still canceled the wrong thing. How?**

---

## S01 · Hook
A hotel has a new assistant with four tools. The developers tested every one of them. All green. On the first day, a guest writes, "Please cancel my dinner tonight. I'll eat in town." "Done," says the assistant. "Your booking is canceled." In the evening, the guest comes back from town. The dinner table is still reserved. But the room is gone. The tool did exactly what it was built for. No bug, no crash. So how could Claude reach for the wrong one?

> screen: four tool cards with green ticks · ChatWindow: "Please cancel my dinner tonight" → "Done ✓" · evening: a set table still waits, the room key goes dark ✗ · tag "all tests were green"

## S02 · Title card (silent, 4 seconds)
> screen: "Designing a good tool" · "Module 4 · Tools and MCP"

## S03 · Four switches
You arrive at a vacation house, late at night. On the wall, there are four switches. All white. No labels. You want light in the hall. You press the first one. Something hums in the cellar. The second one: nothing. At least, nothing you can see. The third one, and the light goes on. Great. In the morning, there's no hot water. That was switch number two. Now, are you bad with switches? Of course not. Every switch worked. But nobody had written down what they do.

> screen: a dark hall, four white switches · a hand presses 1: a hum in the cellar, 2: "?", 3: light ✓ · morning: a cold shower ✗, a line leads back to switch 2

## S04 · What Claude sees
For Claude, your tools are switches on a wall. It never sees your code. It sees a name, a description, and the values that go in. That's the label, and it's all there is. Now look at the hotel's labels. "Cancel: cancels a booking." "Remove: removes a reservation." "Update." "Process." Which one is for dinner? You'd have to guess, too. The people who built them knew the difference. But it was in their heads, and not on the wall.

> screen: a wall between Claude and the code, four switches with small labels: cancel, remove, update, process · behind the wall the code is visible for us, not for Claude · a "?" over Claude

## S05 · Write a real label
A good description is the most important part of a tool. Give it three or four full sentences. What does it do? When should it be used, and when not? What does each value mean? And what does it not do? So: "Cancels one restaurant reservation. Use it when a guest doesn't want to come to a meal. It never touches the room. To cancel a room, use hotel cancel room." That last line is worth gold. It's a sign on the switch that says, "Not for the heating."

> screen: CodePanel, the description lights up sentence by sentence: what, when, when not · beside it the switch gets a proper label with a small table, and "not for rooms"

```python
{
    "name": "restaurant_cancel_table",
    "description": (
        "Cancels one restaurant reservation. "
        "Use it when a guest will not come to a meal. "
        "It never changes the room booking. "
        "To cancel a room, use hotel_cancel_room. "
        "Returns the canceled time and table."),
    "input_schema": {
        "type": "object",
        "properties": {
            "reservation_id": {
                "type": "string",
                "description": "From restaurant_list_tables, "
                               "for example T-204"}},
        "required": ["reservation_id"],
        "additionalProperties": False,
    },
    "strict": True,
}
```

## S06 · Fewer switches, clear names
Next: the names, and how many. If you have a restaurant and a hotel, put that in front. "Restaurant cancel table." "Hotel cancel room." Now nobody can mix them up. And don't build a switch for every tiny step. If Claude always calls "find guest," then "find stay," then "find invoice," give it one tool that brings all three. Fewer rounds, and fewer chances to pick wrong. And with strict switched on, the values also have the right shape. A date is a date, and a number is a number.

> screen: names get a colored front part: restaurant_, hotel_ · three small switches melt into one "guest_overview" · counter "3 rounds → 1" · a value card fits into its slot, name chip "strict"

## S07 · What comes back
A tool also gives something back, and that matters just as much. Say the guest asks, "When is my dinner?" One tool returns the whole database row. Forty fields, with internal codes. Another one returns: "Table for two, tonight, seven thirty, number T two oh four." The second answer is short, and has everything for the next step. Everything you send back lands on Claude's desk, and you pay for it. And the last tip is the easiest one. Test it with real questions. Look at which tool Claude picks. If it picks wrong, change the label first, not the model.

> screen: left: a long row with 40 grey fields falls on a desk · right: one small card "Table for 2 · tonight 7:30 · T-204" ✓ · then a test list: 10 guest questions, a tick or ✗ beside each, a label is rewritten, ✗ becomes ✓

## S08 · Exam-style question (think pause)
Here's an exam-style question. An assistant has two tools. One is called "search," and finds products. The other one is called "lookup," and finds orders. Claude often takes the wrong one. What should the team do first? A: switch to a larger model. B: give both clear names, and describe when to use each one, and when not. C: put both tools in the list twice. Pause and think. The answer is B. "Search" and "lookup" mean almost the same thing. A larger model reads the same unclear label. First label the switches. Then see if there's still a problem.

> screen: ExamCard "Exam-style question", hold about 90 frames, B turns green ✓, a short reason beside A and C
> question on screen: "search" finds products, "lookup" finds orders. Claude often takes the wrong one. What should the team do first?

## S09 · Recap
Three things to remember. One: Claude can't see your code. The name and the description are the label on the switch. Two: say what a tool does, when to use it, and when not. Three: fewer tools, clear names, and short answers that help with the next step. The next guest wrote, "Please cancel my dinner tonight." The table was free a second later. And the room? The key still worked.

> screen: StepList checklist, 3 ticks · last picture: four labeled switches, one is pressed, the table goes free, the room key stays lit ✓ · tail 60

---

## Checks and sources (2026-12-25)
- Descriptions are "by far the most important factor", at least 3 to 4 sentences, when to use and when not, limits; join related steps, service name in front, short results with stable IDs: https://platform.claude.com/docs/en/agents-and-tools/tool-use/define-tools
- Tool names may only have letters, digits, `_` and `-`. The voice reads them as words.
- `strict: true` needs `additionalProperties: false`: https://platform.claude.com/docs/en/agents-and-tools/tool-use/strict-tool-use
- S06 "a date is a date": strict checks the type and the format, not if the date makes sense. Small note on screen: "right shape, not always right value".
- Canceling a room is an action that costs money. A real app asks the guest first. Small note on screen in S09: "ask before big steps".
- The test in S07 with ten questions is an invented example.

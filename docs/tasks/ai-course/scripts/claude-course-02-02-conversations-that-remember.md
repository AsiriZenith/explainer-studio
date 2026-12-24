# Module 2, lesson 2: Conversations that remember

Status: draft v1 for the night run. **Asiri has not read this script yet**, so the video stays a draft until Asiri's review. Slug: `claude-course-02-02-conversations-that-remember`. Look: `night`. Voice, captions and rests as in the pilot. Narration = the plain paragraphs. On-screen notes = the `> screen:` lines.

**One everyday picture: a hotel front desk, with one folder for every guest.**

The mystery: **Lena asks about her room, and the assistant answers with Omar's booking. Both chats worked perfectly in every test. What went wrong?**

---

## S01 · Hook
A small hotel has a chat assistant built on Claude. The developer tests it for a week. It remembers names, dates, everything. So it goes live. On the first evening, Lena writes, "What time is my breakfast?" And the assistant says, "Good evening, Omar. Your breakfast in room twelve is at seven." Lena isn't Omar. She's never met Omar. And now she knows his room number. In every single test, this worked. So what was different on that evening?

> screen: ChatWindow Lena · the reply arrives with "Omar" and "room 12", dashed rose edge and ✗ · tag "worked in every test"

## S02 · Title card (silent, 4 seconds)
> screen: "Conversations that remember" · "Module 2 · Messages API"

## S03 · The front desk
Picture the front desk of that hotel. The clerk is friendly, but remembers nothing between two visits. So there's a shelf with folders behind the desk, one for each guest. When Lena walks up, the clerk takes Lena's folder, reads it, answers her, writes down what was said, and puts the folder back. Then Omar comes, and the clerk takes Omar's folder. That's all a chat memory is. Claude reads what's in the folder you hand over. By default, it keeps nothing between two calls. So the shelf, the folders, and picking the right one: that's your app.

> screen: a drawn front desk and a shelf with folders · Lena comes, her folder travels to the desk, gets a new line, goes back · Omar comes, another folder · labels change: Shelf → Your database, Folder → messages, Clerk → Claude

## S04 · One turn, step by step
So every turn has the same four steps. Load the folder. Add the new question. Send everything to Claude. Add the reply, and save. In code, it's just as short. We load the messages with a conversation ID. We append the user's message. We call the API. And then we append the reply. Look closely at that line. We don't save only the text. We save the whole content, just as it came. There can be other blocks in there, like thinking or tool calls, and Claude may need them on the next turn.

> screen: CodePanel, highlights load → append → create → append → save as spoken · beside it a four-step ring that turns once · note "the whole content, not only the text"

```python
def answer(conversation_id, question):
    messages = store.load(conversation_id)
    messages.append({"role": "user", "content": question})

    reply = client.messages.create(
        model=MODEL, max_tokens=2000, messages=messages)

    messages.append({"role": "assistant", "content": reply.content})
    store.save(conversation_id, messages)
    return reply
```

## S05 · The mystery, solved
Now back to Lena. The first version of this app had no conversation ID. It had one list of messages, at the top of the file, for everybody. In the tests, there was only one guest: the developer. So one folder was enough. Then two real guests arrived on the same evening. Omar's messages went into the folder. Lena's messages went into the same folder. And Claude read it from the start, and answered the way anyone would. It thought it was talking to one person. The fix isn't a better prompt. It's one folder for each conversation. And before you open a folder, check that it really belongs to the person who's asking.

> screen: the desk again: one folder, notes of Omar (teal) and Lena (violet) land mixed in it, ✗ · then the folder splits into two, each note flies into its own ✓ · a small check "belongs to Lena?" ✓ before the folder opens

## S06 · The folder gets thicker
There's one more thing about folders. They grow. Let's use toy numbers: every message is one hundred tokens. The first request sends one hundred. The second sends the first question, the first answer, and the new question: three hundred. The third one, five hundred. After ten questions, the guest has typed just one thousand tokens. But Claude has read ten thousand. That's normal, because the whole folder travels every time. Prompt caching makes it much cheaper. And when a folder gets really thick, replace the old pages with a summary. The API can even write it for you.

> screen: BarList grows: 100, 300, 500 … 1,900 · two counters: "typed 1,000", "read 10,000" · label "toy numbers" · then the oldest bars fold into one small note "summary"

## S07 · Add, don't rewrite
And one good habit. Add to the end of the folder, and leave the old pages alone. It's tempting to clean things up: fix a word here, delete a block there. But caching only works when the beginning stays the same. And on newer models, a thinking block belongs to the exact conversation it was written in. If you change something before it, the request can fail. So if the rules change in the middle of a chat, don't edit page one. Add the new information at the end. And if you need a shorter history, make a clean cut, with a summary.

> screen: a folder with pages 1 to 6: a pencil changes page 2, pages 3 to 6 turn grey ✗ · rewind, a new page 7 lands at the end, all stay teal ✓ · tag "add, don't rewrite"

## S08 · Exam-style question (think pause)
Here's an exam-style question. A support chat works on one server. Then the team adds a second server. Now the assistant sometimes forgets what the customer said a minute ago. The messages are kept in the memory of each server. What's the best fix? A: tell Claude in the system prompt to remember everything. B: keep the messages in a shared database, under the conversation ID. C: choose a model with a larger context window. Pause and think. The answer is B. Half of the folder is on the other server's shelf. Claude can't remember a page it never got, no matter how big the desk is.

> screen: ExamCard "Exam-style question", hold about 90 frames, B turns green ✓, a short reason beside A and C
> question on screen: A chat now runs on two servers, each keeps messages in its own memory. The assistant sometimes forgets. What's the best fix?

## S09 · Recap
Three things to remember. One: Claude doesn't keep the conversation. Your app loads it, sends it, and saves it. Two: one folder for each conversation, and check who it belongs to. Three: add to the end, don't rewrite the past. That evening, the hotel fixed one line of code. And Lena finally learned when her own breakfast was.

> screen: StepList checklist, 3 ticks · tail 60

---

## Checks and sources (2026-12-24)
- Stateless by default, send the full history, add the response `content` unchanged as `assistant`: https://platform.claude.com/docs/en/build-with-claude/working-with-messages
- Append-only history, thinking blocks tied to the conversation (can be a 400 on newer models): https://platform.claude.com/docs/en/build-with-claude/preserved-thinking/prefix-checks and https://platform.claude.com/docs/en/api/errors
- Correction 2026-12-24 (S06): "keep the newest messages as they are" was removed. Kept messages with thinking blocks fail after the part before them was replaced (same page as above); let the API write the summary, or remove the thinking from the kept messages.
- Rule change in the middle: a `system` message inside `messages` works on many newer models. Not in the voice, small optional note.
- Toy math: request n sends 2n − 1 messages. 10 requests: 100 × (1 + 3 + … + 19) = 100 × 100 = 10,000. Typed: 10 × 100 = 1,000. The tenth request sends 1,900.
- `store` is our own small helper (load, save), not part of the SDK. When it saves JSON, blocks must be turned into plain dictionaries first (`block.to_dict()`). Check that in the fake run.

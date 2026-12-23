# Pilot lesson (module 2, lesson 1): The life of one Messages API request

Status: approved when Asiri starts TASK-A02. Source of truth for TASK-A02. Do not reword the narration without asking Asiri. Narration = the plain paragraphs. On-screen notes = the `> screen:` lines.
Look: white (A) for lessons, white with orange glow (C) for the title card. Voice: Kokoro af_heart 1.0, the same calm pauses. Captions off, .srt only. US spelling.
Like every course lesson: no channel intro and no Subscribe ending, only a short title card and a recap.

**One everyday picture: a brilliant chef who answers letters, but forgets everything after each reply.**

| In the letters | In the API |
|---|---|
| The letter you mail | Request |
| The folder with every letter so far | `messages` |
| The note on the folder cover | `system` |
| How much paper the chef may use | `max_tokens` |
| The chef's reply | `content` |
| Why the chef stopped writing | `stop_reason` |
| The bill for reading and writing | `usage` |

The mystery: **Maya says she is allergic to nuts. One message later, the app suggests almond cake. Why?**

---

## S01 · Hook
Maya opens a cooking app that's built on Claude. She types, "I'm allergic to nuts." The app answers, "Got it. No nuts." Perfect. Then she asks, "What should I bake tonight?" And the app says, "How about an almond cake?" One message later, it forgot the most important thing she said. The model isn't broken. There's no error in the logs. But one small thing is missing from the code. Let's find it.

> screen: chat window · the four messages land as spoken · "almond cake" gets a dashed crimson edge and ✗ · tag "one message later…"

## S02 · Title card (silent, 4 seconds)
> screen: glow background (C) · "The life of one request" · "Module 2 · Messages API"

## S03 · The chef who forgets
Picture a brilliant chef who lives far away, and only answers by letter. You write a question. The chef reads it, writes a great reply, and mails it back. But there's a catch. After every reply, the chef forgets everything. Your name, your question, even the answer. So when you write again, a new letter on its own isn't enough. You put all the earlier letters into a folder, yours and the chef's, add your new one at the end, and mail the whole folder. The chef reads it from the start, and now it feels like one long conversation. Claude's API works the same way. Each call is one folder going out, and one reply coming back.

> screen: You (left), Chef (right) · letter goes, reply returns, the chef's side goes blank · a folder collects letters, the whole folder travels · labels change: You → Your app, Chef → Claude, Folder → Request

## S04 · What goes out
Here's that folder in Python. We call messages dot create, and three things are required. First, the model: which Claude should answer. Second, max tokens: the most Claude may write in this reply. It's like saying, "please use at most two sheets of paper." Tokens are small pieces of text, often shorter than a word. And third, messages: the letters themselves. Each message has a role, which says who wrote it, and content, which is what they wrote. Maya's messages have the role "user." Claude's replies have the role "assistant." That's a complete request.

> screen: CodePanel (code A), highlight model → max_tokens → messages → role/content as spoken · small tag "3 required fields"

```python
client = anthropic.Anthropic()

reply = client.messages.create(
    model=MODEL,
    max_tokens=2000,
    messages=[
        {"role": "user",
         "content": "I'm allergic to nuts."},
    ],
)
```

## S05 · What comes back
A moment later, the reply arrives. It's more than just text. Three parts matter most. The first is content: a list of blocks. Usually there's a text block with the answer. But there can be others too, like a thinking block that comes before it. So don't just grab the first block. Look for the ones with the type "text." The second part is the stop reason. It tells you why Claude stopped writing. "End turn" means Claude was finished. The third part is usage: how many tokens went in, and how many came out. That's what you pay for. So every reply tells you three things: what Claude said, why it stopped, and what it cost.

> screen: left CodePanel (code B), right the reply as three stacked cards: content [thinking, text "Got it. No nuts."] · stop_reason "end_turn" · usage 20 in, 45 out (the reply to the first message; the sorbet stays a surprise for S06) · tag "what, why, how much"

```python
for block in reply.content:
    if block.type == "text":
        print(block.text)

print(reply.stop_reason)
print(reply.usage)
```

## S06 · The mystery, solved
Now back to Maya. The first request had one message: "I'm allergic to nuts." The second request also had one message: "What should I bake tonight?" See it? The app mailed only the newest letter. Claude never saw the word "nuts." By default, the Messages API is stateless. That means it doesn't keep your conversation between calls. Remembering is your app's job. The fix is two small additions. When a reply arrives, add it to the list, as an assistant message. Then add Maya's next message, and send the whole list. Now Claude reads all three letters, and answers, "How about a lemon sorbet?" Same model, same question. The only difference is what was in the folder.

> screen: two requests side by side, request 2 holds only "What should I bake tonight?" · name chip "stateless" · CodePanel (code C), the two append lines highlighted · folder now holds 3 letters · "lemon sorbet" ✓ · tag "Claude knows only what you send"

```python
messages.append({"role": "assistant",
                 "content": reply.content})
messages.append({"role": "user",
                 "content": "What should I bake tonight?"})

reply = client.messages.create(
    model=MODEL, max_tokens=2000,
    messages=messages,
)
```

## S07 · The folder gets heavier
But that folder has a price. Let's use toy numbers, and say every message is twenty tokens long. The first request sends one message: twenty tokens. The second sends three: Maya's first message, Claude's reply, and the new question. That's sixty. The third request sends five: one hundred tokens. Maya only typed three short messages, sixty tokens in total. But the app sent one hundred eighty. Every turn sends the old letters again, so long chats get slower and cost more. There are good ways to handle that, like prompt caching, which makes repeated text much cheaper. For now, just remember: the whole folder travels every time.

> screen: folders with 1, 3 and 5 letters (letters 4 and 5: "How about a lemon sorbet?", "How long does it take?") · 20 → 60 → 100, "toy numbers" · "typed 60" against "sent 180" · tag "the whole folder, every time"

## S08 · The note on the cover
One more thing belongs in our folder. Some rules should hold for the whole conversation. "You are a friendly cooking helper. Keep recipes short." That's not something Maya said. It comes from you, the developer. So it doesn't go into a letter from Maya. It goes on the cover, in a separate field called system. Claude reads it before the letters. But remember, the chef forgets the cover too. So send the system prompt with every request, just like the messages.

> screen: a note is pinned to the folder cover · `system="You are a friendly cooking helper. Keep recipes short."` appears above `messages` · tag "system = your rules, messages = the conversation"

## S09 · When the answer is cut off
Now Maya asks for a full three-course menu. The reply looks great, until it ends like this: "For dessert, slice the." And that's it. Did something crash? No. The request worked. Look at the stop reason. This time it isn't "end turn." It says "max tokens." The chef ran out of paper. That limit covers everything Claude writes, and that includes its thinking. So check the stop reason before you show an answer. If it says "max tokens," the answer isn't complete. Raise the limit, or ask Claude to continue. If your code never looks, your users will find out first.

> screen: a reply that stops mid-sentence · stop_reason card flips: end_turn ✓ / max_tokens ✗ (dashed crimson) · CodePanel (code D) · usage 140 in, 2000 out · tag "no error, but not finished"

```python
if reply.stop_reason == "max_tokens":
    # not finished: raise the limit
    # or ask Claude to continue
    ...
```

## S10 · Exam-style question (think pause)
Let's try an exam-style question. A travel bot asks, "Where are you going?" The user says, "Lisbon." In the next message, the user asks about hotels, and the bot asks again, "Where are you going?" The code sends only the newest user message. What's the best fix? A: switch to a more capable model. B: raise max tokens. C: send the earlier messages and replies with each request. Pause and think. The answer is C. A better model still can't read a letter you never sent. And max tokens only changes how much Claude may write, not what it knows. When a bot forgets, look at what you sent before you blame the model.

> screen: ExamCard labeled "Exam-style question", 3 options, "Pause & think" hold about 90 frames, C turns green ✓, then a short reason beside A and B

## S11 · Recap
Three things to remember. One: a request needs a model, a token limit, and the messages. Two: Claude knows only what you send, so send the whole conversation, every time. Three: a reply is more than text. Always check why Claude stopped, and keep an eye on what it cost. And Maya? She got her lemon sorbet.

> screen: StepList checklist with 3 ticks, centered on the page · tail 60

---

## Facts checked on 2026-12-23
- By default the Messages API is stateless, and the full history goes with each request: https://platform.claude.com/docs/en/build-with-claude/working-with-messages . A beta feature, message threads, can keep a conversation for a short time. That is why the script says "by default".
- Required arguments are `model`, `max_tokens` and `messages`; the reply has `content`, `stop_reason` and `usage` (Python SDK 2.25.0, read from the installed package).
- `end_turn` and `max_tokens`, and what to do after a cut-off answer: https://platform.claude.com/docs/en/build-with-claude/handling-stop-reasons
- A token is about 3.5 English characters on Claude 4.7 and later: https://platform.claude.com/docs/en/about-claude/glossary
- The travel bot question is original. It is written from the public exam guide, not from an exam.
- Toy numbers: 20 tokens per message. 20 + 60 + 100 = 180 sent, 3 × 20 = 60 typed.
- `MODEL` stays a placeholder on screen, so this lesson does not go out of date with a new model.

# Module 0, lesson 2: What a language model really does

Status: approved by Asiri on 2026-12-23. Do not reword the narration without asking Asiri. 857 words, about 6 to 6.5 minutes. Look: `night`. Voice, captions and rests as in the pilot.
Slug: `claude-course-00-02-what-a-model-does`. Narration = the plain paragraphs. On-screen notes = the `> screen:` lines.

**One everyday picture: a friend who has read a huge library, and plays "finish the sentence".**

| In the game | In the model |
|---|---|
| All the books the friend has read | Training |
| The sentence so far | Context |
| The next little piece | Token |
| How likely each piece feels | Probabilities |
| A good guess about a fact nobody told them | Hallucination |
| The note you put on the table | Facts in the request |

The mystery: **the bot says the bakery closes at five on Sunday. It sounds sure. The bakery is closed on Sunday. Did it lie?**

---

## S01 · Hook
Leo wants fresh bread for Sunday lunch. So he asks a bakery's new chat bot, "When do you close on Sunday?" The bot answers right away. "We close at five p.m. on Sundays." It's clear, friendly, and very sure. Leo drives across town. The door is locked. The bakery isn't open on Sundays at all. So did the bot lie? No. Did it crash? No. It did exactly what a language model does. And once you see what that is, a lot of strange AI behavior starts to make sense.

> screen: ChatWindow "Bakery bot": the question, then "We close at 5 p.m. on Sundays." · a shop door with a "Closed on Sunday" sign · the answer gets a dashed rose edge and ✗ · tag "it sounded so sure"

## S02 · Title card (silent, 4 seconds)
> screen: "What a language model really does" · "Module 0 · Start here"

## S03 · Finish the sentence
Let's play a game. I start a sentence, and you finish it. "Salt and…" You probably thought "pepper." Nobody told you the answer. You've just heard those words together many, many times. Now imagine a friend who has read a huge library: books, articles, code, conversations. You give this friend any text, and they're amazingly good at guessing what comes next. That's the heart of a language model. It learned patterns from an enormous amount of text. And when you give it some text, it works out what should come next.

> screen: "Salt and ___", "pepper" lands · a wall of books behind the friend, then the label changes: Friend → Model, Books → Training · tag "what comes next?"

## S04 · One small piece at a time
But it doesn't write a whole sentence at once. It writes one small piece, called a token. A token can be a short word, or just part of a longer one. Watch. The text so far is, "The cat sat on the…" The model looks at all of it, and gives every possible next piece a score. Let's use toy numbers. "Mat" gets sixty percent. "Sofa" gets twenty-five. "Roof" gets ten. One of them is picked, and added to the end. Then the model reads the whole text again, including the new piece, and picks the next one. And the next one. That's how a long answer is made. One token, then one more, until it's finished.

> screen: "The cat sat on the" as token blocks · three bars: mat 60 %, sofa 25 %, roof 10 %, "others 5 %", label "toy numbers" · "mat" joins the text, the loop runs twice more ("and", "slept") · tag "one token at a time"

## S05 · Why the answer changes
This also explains something that surprises many developers. Ask the same question twice, and you may get two different answers. There's more than one good next piece, and the model doesn't always pick the same one. Most of the time it's "mat." Sometimes it's "sofa." And after a different piece, the rest of the sentence goes a different way too. That isn't a bug. But it changes how you build. Don't write a test that expects the exact same sentence every time. Check what matters: is the fact right, and is the format right?

> screen: one start, two paths: "…the mat and slept." and "…the sofa and looked out of the window." · below: `answer == "…"` ✗, "right fact?" ✓, "right format?" ✓

## S06 · Back to the bakery
So why did the bot say five o'clock? Look at the text it got. "When do you close on Sunday?" The bakery's hours weren't in there. And the model didn't call the shop. By itself, it can't look anything up. It only had the question, and the patterns it had learned. In those patterns, "we close at five" is a very normal thing for a shop to say. So that's what came next. This is called a hallucination: an answer that sounds right, but isn't based on a fact. Today's models are much better at saying "I don't know." But you can't count on it. The model wasn't lying. It was finishing the sentence.

> screen: the request opens: only the question inside, an empty place "opening hours?" · bars: "at five" long, "at six" shorter, "we're closed" small (toy) · name chip "hallucination" · tag "it finished the sentence"

## S07 · What it can't know
There are three kinds of facts you should never expect from the model alone. First, private facts, like your prices, your customers, or your opening hours. Second, new facts. A model learns from text up to a certain date. After that, it hasn't read the news. Third, facts about this moment, like the time, the weather, or how many cakes are left. The model may be brilliant, and still have no way to know them. So your app has to bring them.

> screen: three cards flip: Private "your opening hours", New "after the training date", Right now "cakes left today" · tag "your app brings the facts"

## S08 · Put the note on the table
And that's good news, because the fix is simple. Put the fact into the text. Before the customer's question, the app adds the opening hours: "Monday to Saturday, eight to six. Closed on Sunday." And one more line: "If the answer isn't here, say you don't know." Now the model reads the hours, then the question, and works out what comes next. "We're closed on Sunday. Can I help you with Saturday?" It's still finishing the sentence. But now, the right ending is the most likely one. That's what most of this course is about: giving the model the right text, at the right moment.

> screen: the note slides into the request, above the question · the bars change: "closed" grows, "at five" shrinks · the answer lands with ✓ · tag "right text in, right answer out"

## S09 · Exam-style question (think pause)
Here's an exam-style question. A library's bot tells visitors about events that don't exist. The events change every week. The request holds only the visitor's question. What's the best fix? A: tell the bot to sound less sure. B: raise the token limit. C: add this week's event list to the request, and let the bot say when something isn't on it. Pause and think. The answer is C. A less sure voice is still guessing. And more tokens only give it more room to guess. When facts are missing, add the facts.

> screen: ExamCard "Exam-style question", 3 options, hold about 90 frames, C turns green ✓, a short reason beside A and B
> question on screen: A library's bot invents events. The real events change every week. The request holds only the visitor's question. What's the best fix?

## S10 · Recap
Three things to remember. One: a language model writes one token at a time, and always asks, what comes next? Two: a sure voice is not a proof, so check the facts and not the tone. Three: the model only knows its training, and what you put in the request. Leo called the bakery, by the way. They changed the bot that same day. And on Saturday, he got his bread.

> screen: StepList checklist, 3 ticks · tail 60

---

## Facts to check again when the task is written
- A token can be a word or a part of a word; one token at a time: official glossary, https://platform.claude.com/docs/en/about-claude/glossary
- "Today's models are much better at saying I don't know, but you can't count on it": keep it general, no numbers.
- "By itself, it can't look anything up": true for a request without tools. Tools come in module 4.
- All percentages are toy numbers and are labeled so. 60 + 25 + 10 + 5 = 100.
- The question is original.

## Engine
New: `NextToken` (text as token blocks, score bars, the picked block joins the text). It is used again in module 1 (tokens, thinking, cost). The rest uses ChatWindow, FlipCards, ExamCard and StepList.

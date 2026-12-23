# Module 1, lesson 1: Tokens: how text becomes numbers and money

Status: draft v1, approved for the night run (Asiri, 2026-12-23: "go ahead with the next lessons"). Slug: `claude-course-01-01-tokens-and-cost`. Look: `night`. Voice, captions and rests as in the pilot. Narration = the plain paragraphs. On-screen notes = the `> screen:` lines.

**One everyday picture: an old telegram office, where you pay for every word.** Here you pay for every token, in both directions.

The mystery: **Maya makes the bot's answers half as long. The bill hardly moves. Why?**

---

## S01 · Hook
Maya's shop has a support bot, and customers love it. Then the first bill arrives. It's four hundred dollars, for one day. So Maya does what most people would do. She tells the bot to keep it short, and the answers become half as long. The next day, she opens the bill. Three hundred fifty. She cut the answers in half, and saved almost nothing. So where is the money going? To find out, we have to look at how text is counted.

> screen: bill "Day 1: $400" · answer bubbles shrink to half · bill "Day 2: $350" · tag "where does the money go?" · small label "toy numbers"

## S02 · Title card (silent, 4 seconds)
> screen: "Tokens: how text becomes money" · "Module 1 · Models and cost"

## S03 · The telegram office
A long time ago, people sent telegrams. You paid for every word, so you thought about every word. A language model works a bit like that office. But it doesn't count words. It counts tokens. A token is a small piece of text. A short, common word is often one token. A longer or rare word is split into several. Spaces and commas count too. So do numbers and code. For normal English, a hundred words comes to roughly a hundred eighty tokens on today's Claude models. That's only a rough guide. Other languages, and code, can need more.

> screen: a telegram form with a price per word, then the label changes: Words → Tokens · the sentence "Unbelievable! The sorbet arrived." splits into blocks (drawn as an example, label "example split") · "100 words ≈ 180 tokens"

## S04 · Two meters
Now, there isn't one meter. There are two. The first one counts input: everything you send. The second one counts output: everything Claude writes. And output is the expensive one. On the current Claude models, one output token costs five times as much as one input token. So it sounds like Maya did the right thing. She made the expensive part shorter. But price is only half of the story. The other half is how much of it there is.

> screen: two meters, "input: what you send" and "output: what Claude writes" · price tags 1 and 5 · tag "price × amount"

## S05 · Open one request
Let's open one single request. We'll use toy prices: one cent for a thousand input tokens, and five cents for a thousand output tokens. The customer's question is tiny, just one hundred tokens. But the app sends more than the question. It sends the earlier messages, four hundred tokens. And it sends the shop's whole handbook, every single time. That's two thousand five hundred tokens. Together, three thousand tokens go in. That costs three cents. The answer is two hundred tokens. That costs one cent. So one request costs four cents, and more than half of that is the handbook.

> screen: a request opens as a stack: question 100, history 400, handbook 2,500 → "3,000 in = 3¢" · answer "200 out = 1¢" · total 4¢ · the handbook slice (2.5¢) stays lit · label "toy prices"

## S06 · The mystery, solved
Now Maya's result makes sense. Ten thousand requests a day, at four cents each, is four hundred dollars. When she cut the answers in half, she saved half a cent per request. That's fifty dollars a day. If she sends only the half of the handbook that matters, she saves one and a quarter cents per request. That's one hundred twenty-five dollars a day. The answers stay as helpful as before. So before you optimize, find the biggest slice. Cut the biggest slice first.

> screen: two choices side by side: "half the answer: −$50 a day" and "half the handbook: −$125 a day" · tag "find the biggest slice first"

## S07 · How to see it in code
You don't have to guess any of this. Every reply comes with a usage part. It tells you how many input tokens and output tokens this request used. Save those two numbers for every request, together with the name of the feature that made it. After one day, you know exactly who spends what. And you can also ask before you send. The count tokens call takes the same messages, and tells you how big the request is. Use the same model there, because different models can split text in different ways.

> screen: CodePanel, line by line: the usage lines, then the count_tokens call

```python
reply = client.messages.create(
    model=MODEL, max_tokens=2000,
    system=HANDBOOK, messages=messages,
)
print(reply.usage.input_tokens)
print(reply.usage.output_tokens)

size = client.messages.count_tokens(
    model=MODEL,
    system=HANDBOOK, messages=messages,
)
print(size.input_tokens)
```

## S08 · Exam-style question (think pause)
Here's an exam-style question. A company's bot answers short questions about a long contract. Each request sends forty thousand input tokens, and gets one hundred output tokens back. The team wants to lower the cost. Where should they look first? A: at the length of the answers. B: at the contract text that goes out with every request. C: at the number of words in the user's question. Pause and think. The answer is B. Output costs more per token, but here there are four hundred times more input tokens. The answers are already tiny, and so are the questions. First find the biggest slice, then cut.

> screen: ExamCard "Exam-style question", hold about 90 frames, B turns green ✓, a short reason beside A and C
> question on screen: A bot answers questions about a long contract: 40,000 tokens in, 100 out per request. Where should the team look first to lower the cost?

## S09 · Recap
Three things to remember. One: text is counted in tokens, not words. Two: you pay for what goes in and what comes out, and output costs more per token. Three: look at the usage numbers, find the biggest slice, and cut that one first. Maya's bot still gives nice, full answers. It just stopped mailing the whole handbook.

> screen: StepList checklist, 3 ticks · tail 60

---

## Checks and sources (2026-12-23)
- 1M tokens is roughly 555k words on the current tokenizer, so 100 words ≈ 180 tokens: https://platform.claude.com/docs/en/models/overview
- Output price is 5 × input on every current model: same page.
- Toy math: 3,000 × 1¢/1,000 + 200 × 5¢/1,000 = 4¢; × 10,000 = $400. Half the answer: −0.5¢ = −$50. Half the handbook: −1.25¢ = −$125. Handbook share: 2.5 of 4¢ = 62 %. Question: 40,000 / 100 = 400.
- `messages.count_tokens` and `usage` exist in SDK 2.25.0.
- The word split in S03 is an example picture, not a real tokenizer output, and is labeled so.

# Module 3, lesson 5: Grounding and citations

Status: draft v1 for the night run. **Asiri has not read this script yet**, so the video stays a draft until Asiri's review. Slug: `claude-course-03-05-grounding-and-citations`. Look: `night`. Voice, captions and rests as in the pilot. Narration = the plain paragraphs. On-screen notes = the `> screen:` lines.

**One everyday picture: a guide in an old town who points at the sign, instead of telling stories.**

The mystery: **the answer named the exact page. The page was real. The rule wasn't on it. How can that happen?**

---

## S01 · Hook
Omar has a new job, and he wants to take his dog to the office. He asks the company assistant. The answer comes at once. "Yes, dogs are allowed on Fridays. See page fourteen of the handbook." That sounds very sure. It even has a page number. So on Friday, Omar walks in with a big, happy dog. His boss opens the handbook at page fourteen. It's about parking. There's no word about dogs, on any page. The assistant wasn't trying to trick him. So where did page fourteen come from?

> screen: ChatWindow: "Yes, dogs are allowed on Fridays. See page 14." with a confident ✓ · a drawn dog walks into an office · the handbook opens at page 14: "Parking" ✗ · tag "where did page 14 come from?"

## S02 · Title card (silent, 4 seconds)
> screen: "Grounding and citations" · "Module 3 · Prompts and context"

## S03 · Two guides
Imagine you're visiting an old town, and you ask a guide, "How old is this tower?" The first guide smiles and says, "Six hundred years, my friend!" Maybe that's true. Maybe it just sounds good. You can't tell. The second guide walks over to the wall and points at a small sign. "Look. Built in fourteen ten." Both guides sound sure. But with the second one, you don't have to trust the voice. You can read the sign yourself. That's what we want from an assistant. Not a better voice. A finger that points at the sign.

> screen: a drawn tower, guide 1 with a big speech card "600 years!" and a "?" · guide 2 points, light falls on a stone sign "1410" ✓ · tag "don't trust the voice, read the sign"

## S04 · Why it sounded so sure
A language model writes text that fits. If you ask about dogs at work, "allowed on Fridays" fits very well. Many companies have a rule like that. And an answer with a page number looks even better, so a page number fits, too. That's how page fourteen was born. Nobody looked it up. When a model says something wrong and sounds sure, people call it a hallucination. The most important cure is simple. Don't let it answer from memory. Give it the document, and tell it to use only that. This is called grounding.

> screen: words line up by fit: "dogs … allowed … on Fridays … page 14", no line leads to the handbook · then the handbook slides under the answer and lines connect · name chips "hallucination", "grounding"

## S05 · Give it a way out
Here's a small step that many people forget. Omar's question had no answer in the handbook. So what should the assistant do? If you only say, "Answer the question," it will try to answer. So give it a way out. Write: "Use only the handbook. If the answer isn't there, say that you couldn't find it." Now "I don't know" is a good answer, and not a failure. And for long documents, there's one more trick. Ask Claude to find the matching quotes first, and to answer after that. First the sign, then the story.

> screen: a hallway with one door "answer" · a second door opens: "I couldn't find it" ✓ · then two steps: 1 find quotes, 2 answer · the prompt line lights up

## S06 · Citations
And the page number? Claude could still write a wrong one. So don't let it write page numbers as normal text. The API has a feature for that: citations. You send the document, and you switch citations on. The API cuts it into sentences. In the answer, every claim can now carry a pointer to the exact sentence it's based on. And the quote isn't typed by the model. The API takes it straight out of your document. So a citation always points at a place that really exists. Page fourteen about dogs could never happen.

> screen: a document splits into numbered sentences · an answer builds, thin orange lines run from each claim to its sentence, the sentence lights up · "quote taken from your document" ✓ · name chip "citations"

## S07 · In code
In code, the handbook is a document block. It has the text, a title, and one extra line: citations enabled. After it comes the question. The answer then arrives in several text blocks. Some have citations, some don't. For each citation, you can show the quote right under the sentence, so your user can check it with one click. Two things to know. A real quote can still be misunderstood, so important answers need a person. And you can't use citations and a JSON schema in the same request. The API sends back an error.

> screen: CodePanel, `citations` lights up, then the loop · beside it the finished answer with a small quote card under a sentence · a small card "citations + JSON schema = error 400"

```python
handbook = {
    "type": "document",
    "title": "Company handbook",
    "source": {"type": "text", "media_type": "text/plain",
               "data": HANDBOOK},
    "citations": {"enabled": True},
}
question = {"type": "text",
            "text": "Can I bring my dog to the office?"}

reply = client.messages.create(
    model=MODEL, max_tokens=2000, system=RULES,
    messages=[{"role": "user",
               "content": [handbook, question]}])

for block in reply.content:
    if block.type == "text":
        show(block.text)
        for source in block.citations or []:
            show_quote(source.cited_text)
```

## S08 · Exam-style question (think pause)
Here's an exam-style question. A law firm uses Claude to answer questions about contracts. Lawyers must be able to check every statement in seconds. Right now, the prompt says, "Always add the page number." Some page numbers are wrong. What's the best fix? A: write "never make up page numbers" in the prompt. B: send the contracts as documents, with citations switched on. C: ask the same question twice, and compare the answers. Pause and think. The answer is B. Then every pointer leads to a real place in the contract. A stricter sentence helps a little, but it's still only text. And two answers can be wrong in the same way.

> screen: ExamCard "Exam-style question", hold about 90 frames, B turns green ✓, a short reason beside A and C
> question on screen: Lawyers must check every statement in seconds. The prompt says "Always add the page number." Some are wrong. What's the best fix?

## S09 · Recap
Three things to remember. One: a sure voice proves nothing. Give Claude the document, and let it answer from that. Two: give it a way out, so "I couldn't find it" is a good answer. Three: use citations, so every claim can point at a real sentence. Omar asked again. This time, the assistant said, "The handbook doesn't mention dogs. Please ask the office team." So he asked them. And they said yes. On Fridays.

> screen: StepList checklist, 3 ticks · last picture: the dog in the office, a small calendar "Friday" ✓ · tail 60

---

## Checks and sources (2026-12-24)
- Citations: document block with `citations.enabled`, plain text and PDF are cut into sentences, pointers are guaranteed to be valid, `cited_text` is extracted by the API and does not count as output tokens, 400 error together with `output_config.format`: https://platform.claude.com/docs/en/build-with-claude/citations
- PDFs give page numbers (`page_location`), plain text gives character positions. Small note on screen in S06.
- Not every claim must have a citation. The voice says "can carry". Do not say "every answer is now correct".
- Quotes first for long documents: https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices
- 1410 and "six hundred years" fit together (616 years in 2026). The first guide was right by luck, that is the point: you could not know.
- `RULES` in the code = the sentence from S05. Citing all pages of a PDF without text (scans) does not work. Not in the voice.

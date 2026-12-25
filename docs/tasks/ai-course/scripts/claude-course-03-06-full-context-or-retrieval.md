# Module 3, lesson 6: Full context or retrieval

Status: draft v1 for the night run. **Asiri has not read this script yet**, so the video stays a draft until Asiri's review. Slug: `claude-course-03-06-full-context-or-retrieval`. Look: `night`. Voice, captions and rests as in the pilot. Narration = the plain paragraphs. On-screen notes = the `> screen:` lines.

**One everyday picture: a thin cookbook, a huge library, and the person who brings you the books.**

The mystery: **the answer was in the documents. The assistant said it doesn't exist. Who's to blame?**

---

## S01 · Hook
A company builds washing machines. Its help assistant knows four thousand pages of manuals. A customer writes, "My machine shows E eighteen. What does that mean?" The assistant answers, "I'm sorry, there's no information about that." But there is. Page two thousand and six: "E eighteen: the water can't drain. Clean the filter." The team tries a stronger model. Same answer. They rewrite the prompt. Same answer. The sentence is right there in the manual. So why can't the assistant see it?

> screen: a drawn washing machine, display "E18" · ChatWindow: "no information about that" ✗ · a tall stack of pages, deep inside one line glows: "E18: the water can't drain. Clean the filter." · tag "why can't it see it?"

## S02 · Title card (silent, 4 seconds)
> screen: "Full context or retrieval" · "Module 3 · Prompts and context"

## S03 · The cookbook and the library
Say you want to know how long to cook rice. If you own one thin cookbook, you just look through all of it. You can't miss the page. But what if you're in a library with fifty thousand books? Nobody reads them all. You go to the librarian and ask. The librarian walks off and comes back with five books. If the right one is among them, great. If it isn't, you can read those five as carefully as you like. The answer isn't there. And you might go home and say, "This library has nothing about rice."

> screen: left: a thin cookbook, all pages open like a fan, one lights up ✓ · right: a huge library, a librarian brings five books to a table, the right book still glows far back on a shelf ✗

## S04 · Two ways
Those are the two ways to give Claude your knowledge. The first way: full context. You put everything into the prompt. The second way: retrieval. Your documents are cut into small pieces. For each question, a search picks the best few, and only those go into the prompt. That's also called RAG, retrieval augmented generation. And here's a thing many people get wrong. In the second way, Claude never sees your documents. It only sees what the search brought to the table.

> screen: two lanes: "full context": all pages flow into the prompt · "retrieval": pages are cut into pieces, a search picks 5, only these go in · the wall between the pieces and the model lights up · name chip "RAG"

## S05 · Start with the cookbook
So which one do you choose? Start with the simple one. Anthropic's rule of thumb: if your documents have fewer than two hundred thousand tokens, that's about five hundred pages, just put everything in. There's no search, so no search can fail. And with prompt caching, you don't pay the full price every time. The big block stays the same, and only the question changes. In code, that's one extra line at the end of the documents. Choose retrieval when it's simply too much, when it changes all the time, or when every user may only see their own files.

> screen: a scale "about 500 pages": left "put it all in", right "search first" · CodePanel, the documents block lights up as one big teal block "cached", the small question changes · three cards: too much, changes often, private files

```python
documents = {
    "type": "text",
    "text": MANUAL,
    "cache_control": {"type": "ephemeral"},
}
reply = client.messages.create(
    model=MODEL,
    max_tokens=2000,
    system=[documents],
    messages=[{"role": "user", "content": question}],
)
```

## S06 · The mystery, solved
Now back to E eighteen. Four thousand pages, so the team uses retrieval. And their search looks for meaning. "My machine is loud" finds "noise while spinning," even though the words are different. That's great. But what does "E eighteen" mean? Nothing. It's just a code. So the search brought five pages about error codes in general. The right page stayed on the shelf. The model was fine. The prompt was fine. The librarian brought the wrong books. The fix: search in two ways, by meaning and by exact words, and put the results together.

> screen: search by meaning: "loud" → "noise while spinning" ✓, "E18" → five general pages ✗ · a second search by exact words finds "E18" at once ✓ · both result lists merge, the right page lands on the table

## S07 · Pieces without a story
There's a second trap. Imagine one piece says, "It must be replaced after two years." What must be replaced? The filter? The hose? In the full manual, it's clear from the title above. But the scissors cut that off. So before you store a piece, add one short sentence about where it comes from. "From the manual of model A, chapter water filter." Anthropic calls this contextual retrieval. In its tests, that and searching both ways cut the number of missed pieces in half, roughly. And a second look that sorts the results made it better still.

> screen: scissors cut a page, one piece: "It must be replaced after two years." with a "?" · a small label is glued on top: "Model A, water filter" ✓ · BarList "missed pieces": 5.7% → 2.9% → 1.9%, label "Anthropic's tests, 2024"

## S08 · Exam-style question (think pause)
Here's an exam-style question. An assistant uses retrieval over a large wiki. It often says it can't find something, although the page exists. What should the team check first? A: whether a larger model gives better answers. B: which pieces the search returned for that question. C: whether the temperature is too high. Pause and think. The answer is B. Look at the table before you blame the reader. If the right piece isn't there, no model can use it. If it is there, and the answer is still wrong, then look at the prompt and the model.

> screen: ExamCard "Exam-style question", hold about 90 frames, B turns green ✓, a short reason beside A and C
> question on screen: Retrieval over a large wiki. The assistant often can't find something, although the page exists. What should the team check first?

## S09 · Recap
Three things to remember. One: if everything fits comfortably, put it all in and cache it. Two: with retrieval, the model only sees what the search brings, so search by meaning and by exact words. Three: when an answer is missing, look at the search results first. The next customer wrote, "My machine shows E eighteen." The answer came at once. "The water can't drain. Please clean the filter." And ten minutes later, the machine was running again.

> screen: StepList checklist, 3 ticks · last picture: the machine turns, the display changes from "E18" to a time · tail 60

---

## Checks and sources (2026-12-24)
- Under 200,000 tokens (about 500 pages) put everything into the prompt with caching; search by meaning can miss exact codes ("Error code TS-999"), combine embeddings with BM25; add a short context to each piece; missed pieces 5.7% → 2.9% (contextual embeddings plus contextual BM25, 49% less) → 1.9% with reranking (67% less): https://www.anthropic.com/news/contextual-retrieval
- That post is from 2024. The 200,000 is a rule of thumb, not a limit: most current models have a window of 1M tokens. Small note on screen in S05.
- The measured numbers are "not among the top 20 pieces". Small note on screen in S07.
- 4,000 pages are about 1.6 million tokens at the same rate, so they do not fit into 1M tokens.
- S08, C: on the newest models temperature cannot be set at all. Beside C on screen: "doesn't change what was found".
- The voice says "E eighteen", the screen shows "E18".

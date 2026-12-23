# Night report: claude-course-01-01-tokens-and-cost (2026-12-24)

**Draft ready, 4:45** (8,559 frames, −14.1 LUFS). No `APPROVED`, no final, no push.
`explainer-episodes\ai\claude-course\claude-course-01-01-tokens-and-cost\renders\claude-course-01-01-tokens-and-cost-draft.mp4`

**New components** (tested; no existing component changed): `BillStory` (shop, chats, printed bills), `TelegraphOffice` (telegram, two meters, piles of paper, cuts; all sums calculated), `TokenSplit` (a sentence falls into tokens, squares).

**Checks:** kit 369 passed, 1 skipped; Python 47; node 5; type check clean. The code block ran against a local fake server and printed 3000, 200, 3000. 12 frames of the draft looked at.

**Decisions**
- Script section S03 is two scenes (S03, S04), so later scene numbers are one higher than in the script. The spoken words are unchanged.
- Fresh-eyes check: 5 "must" points, 4 fixed, 1 left (below). Table in `renders\review\fresh-eyes.md`.
- S07: the bill goes back to $400 before the second cut, so nobody adds the two savings together.

**Not sure**
- I cannot listen. The speech checker "heard" extra words at the end of S01 and S04 (0:29, 1:14). The level measurement shows silence there. I wrote `asr:` lines in S01, S04, S06, S07, S09 (the others are number formats).
- S08: the code is small on a phone. `CodePanel` is shared and approved. Do you want a larger version with the usage card only?
- S05, 1:32: the underlined word in the tag is "times"; "5" would be better. Seen after the render, not changed.
- S09: option C breaks into two lines. S10: the same picture for about 11 s. Both are approved components.
- The voice says "slice", the picture is a pile of paper.
- "100 words ≈ 180 tokens" is the script's number, with its source. I did not check it again.

**Watch these five** (full list: `renders\review\watch.md`)
- 0:18 second bill, "only −$50"
- 0:41 the telegraph office becomes the language model
- 2:08 the handbook lands on the pile
- 2:43 back to $400, then half the handbook
- 3:22 `count_tokens` on a phone

# Night report: claude-course-04-04-tool-skill-mcp (2026-12-25)

**Draft ready, 5:11** (9,320 frames, -14.0 LUFS). No `APPROVED`, no final, no push.
`explainer-episodes\ai\claude-course\claude-course-04-04-tool-skill-mcp\renders\claude-course-04-04-tool-skill-mcp-draft.mp4`

**New components** (tested): `MondayReports` (hook), `NewCook` (the kitchen, three times), `RecipeGap`, `ReadAloud`, `SkillShelf`, `ThreeSigns`, `OnePage`. The build checks that the soup is only right with the recipe book, the Skill names, and the sums (11 pages, 100 recipes, 10 × 100 tokens).
**Shared part changed:** `CodePanel` has 4 new small pictures. 7 stills of its scene in lesson 2.2 (made on a copy): all identical.
**Checks:** kit 688 passed, 1 skipped; Python 47; node 5; type checks clean. 26 frames of the draft looked at.
**Code on screen:** only a SKILL.md. I checked that its header is valid and its name follows the rule. I did not run it as a Skill, and I did not open the script's source pages.

**Decisions**
- Script sections S05, S06, S07 and S09 are two scenes each (13 scenes in all). The spoken words are unchanged.
- Screen texts that are not in the script: "My report, please!", "Dollars, please!", "The chart first!", `find_order`, "gives a connection", "10 titles: about 1000", "Not one more connection", the other 15 Skill names. The numbers 48 and 3 in the report are invented.
- Fresh-eyes check: hook, kitchen and three points understood. One round of fixes; table in `renders\review\fresh-eyes.md`.
- One new half sentence in `LESSONS-AI-COURSE.md` (`accent` counts from 0).

**Not sure**
- I cannot listen. The speech check misheard "database", "said", ".md", "100" and "write it". Alone, the first two are heard right; "write it" still sounds like "ride it" (3:44).
- The voice is fast in five scenes (words a minute; the check wants 120 to 180): S06 205, S10 193, S08 186, S09 182, S07 181. I left it.
- The SKILL.md (2:19) and the names on the books (2:50) are small on a phone. The fresh-eyes check called the recap the weakest picture.
- 1:54: the right half is empty for about six seconds. The question stands alone for about 16 s.
- `.cache\tmp0404` holds my test files and a copy of lesson 2.2; you can delete that folder.

**Watch these five** (full list: `renders\review\watch.md`)
- 0:14 three wrong reports · 1:05 the wrong soup · 1:22 the cook becomes Claude · 2:40 a hundred recipes · 3:46 fish and recipe

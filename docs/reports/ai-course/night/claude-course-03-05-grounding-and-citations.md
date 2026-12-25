# Night report: claude-course-03-05-grounding-and-citations (2026-12-25)

**Draft ready, 5:22** (9,650 frames, -14.1 LUFS). No `APPROVED`, no final, no push.
`explainer-episodes\ai\claude-course\claude-course-03-05-grounding-and-citations\renders\claude-course-03-05-grounding-and-citations-draft.mp4`

**New components** (tested): `DogOffice`, `TwoGuides`, `FitWords`, `WayOut`, `QuotesFirst`, `CiteThreads`, `CiteLimits`. The build checks that page 14 does not speak about dogs, and that the quotes really stand in the document.
**Shared part changed:** `CodePanel` has six new small pictures. 5 stills of lesson 3.4 compared: all identical.
**Checks:** kit 606 passed, 1 skipped; Python 47; node tests and type checks clean. The code ran with a fake reply only (not the real `anthropic` package): the quotes show, and blocks without citations are no problem. 16 frames of the draft looked at.

**Decisions**
- Script sections S04, S05 and S09 are two scenes each, S07 is three. The spoken words are unchanged.
- The note about places in S08 says only "in a PDF: the page number"; the longer one was not understood in the fresh-eyes check. That plain text gives positions is no longer on the screen.
- Screen texts that are not in the script: the handbook's five sentences ("Visitors sign in at the desk." and so on), "What do visitors need?", "Sign in first.", "Wear a badge.", "Lunch is always free.", "“dogs”: 0", "never opened", "only this", "Not together", "Office team", "Yes!".
- Fresh-eyes check: hook, picture and three points understood. One round of fixes. Table in `renders\review\fresh-eyes.md`.

**Not sure**
- I cannot listen. I accepted two differences of the speech check: "page" heard twice (0:30), and "1410" written for "fourteen ten".
- The voice is a little fast in S06 and S13 (181 and 180 words a minute; the check wants 120 to 180).
- The first 8 seconds are quiet: two figures and a thought about a dog. The code is small on a phone.
- The picture stands still for about 18 s at the exam question. I did not open the documentation pages named in the script.

**Watch these five** (full list: `renders\review\watch.md`)
- 0:24 page 14 is about parking · 1:10 Claude points at the sign · 2:16 the second door opens · 2:55 the threads run · 5:17 the dog comes in

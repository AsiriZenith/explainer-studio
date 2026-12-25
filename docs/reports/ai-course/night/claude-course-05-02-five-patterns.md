# Night report: claude-course-05-02-five-patterns (2026-12-26)

**Draft ready, 5:03** (9,093 frames, -14.1 LUFS). No `APPROVED`, no final, no push.
`explainer-episodes\ai\claude-course\claude-course-05-02-five-patterns\renders\claude-course-05-02-five-patterns-draft.mp4`

**New components** (tested): `CarpetBump` (hook), `NewsOffice`, `DeskChain`, `LetterSort`, `SameTime`, `ChiefDesk`, `EditorLoop`, `PromptCut`, `DeskCode`, `PressRoom`. The build checks what is broken when, the letters per door, the vote, the notes per round, and that only a complete page passes the gate.
**Shared parts:** no existing drawing changed, so I did not compare a finished lesson.
**Checks:** kit 757 passed, 1 skipped; Python 47; node 5; type checks clean. 16 frames of the draft looked at.
**Code on screen:** the five lines ran word for word with a fake `ask()`. Over 300 words it shortens, at 300 it does not. An unknown topic stops with a `KeyError`; that is why "check the topic first" stands beside it. Not run against the real Claude.

**Decisions**
- Script sections S04, S06, S07 and S09 are two scenes each (13 in all). The spoken words are unchanged.
- Screen texts not in the script: "Something happened", "The dog is 3 / 30 years old", "El perro está detrás = the dog is behind", "Sunday's match", "opinion 1 to 3", and the list "good means: under 300 words, every quote has a name, no typing errors".
- Fresh-eyes check: hook, office and three points understood. One round of fixes; table in `renders\review\fresh-eyes.md`.

**Not sure**
- You have not read this script yet.
- I cannot listen. The speech check misheard "in a newspaper office" (0:42), fixed with a small pause, and wrote "they are" for "they're" (S11); I told the check to accept that. S13 is fast: 194 words a minute (wanted: 120 to 180).
- S10: the voice speaks of a headline desk, but the code has no headline line. The desk stands there without code.
- The office reaches 11:00, then the patterns start at 9:00 again.
- Please check the Spanish. The recap is only text. I did not open the script's source page.

**Watch these five** (full list: `renders\review\watch.md`)
- 0:28 the carpet · 1:16 half a page goes back · 2:20 the storm · 3:05 the prompt is cut · 4:51 midnight

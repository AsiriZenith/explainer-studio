# Night report: claude-course-04-01-tool-loop (2026-12-25)

**Draft ready, 5:21** (9,639 frames, -14.1 LUFS). No `APPROVED`, no final, no push.
`explainer-episodes\ai\claude-course\claude-course-04-01-tool-loop\renders\claude-course-04-01-tool-loop-draft.mp4`

**New components** (tested): `HelpLine` (heater on the phone, turns into Claude / your code / database), `ToolBelt`, `ReplySplit`, `LoopRing` (line bends into a loop, limit, bill, tool runner), `ShoeWait`. The build checks that the spoken number is on the gauge and that the counter stops where the code says.
**Shared parts changed:** `CodePanel` has 12 new small pictures, the name label `SwapName` an option `base`. 19 stills of lesson 2.2 (made on a copy) against the existing ones: all identical.
**Checks:** kit 641 passed, 1 skipped; Python 47; node 5; type checks clean. The code ran with a fake reply only (not the real `anthropic` package): one round, two tools with one failing, stop after 10 requests. 16 frames of the draft looked at.

**Decisions**
- Script sections S04, S06 and S07 are three scenes each, S05 and S09 are two (17 scenes in all). The spoken words are unchanged.
- One long line of the error code is broken in two so that it fits; same meaning.
- Screen texts that are not in the script: "nobody answered", "Please look it up.", "Try a wrench.", "a better text", "another way", the tools `send_email` and `track_parcel`.
- Fresh-eyes check: hook, picture and three points understood. One round of fixes. Table in `renders\review\fresh-eyes.md`.

**Not sure**
- 3:35: the script's code always sends "... failed. Try another way.", but the voice recommends "No order with this number. Ask for the email address." This code can't send that text. I changed only the caption; you may want to change the script.
- I cannot listen. The speech check wrote "0 .5", "1 .5" and "they are" differently; I noted these as right (`asr:`).
- The voice is fast in four scenes (words a minute; the check wants 120 to 180): S14 199, S11 195, S07 194, S05 193. I left it.
- I did not open the script's sources. The code (2:37 to 3:11) is small on a phone. The question stands alone for about 16 s.

**Watch these five** (full list: `renders\review\watch.md`)
- 0:22 the log says OK, nobody answered · 0:38 the heater on the phone · 1:59 the request falls on the floor · 2:30 the line becomes a loop · 3:16 the bill without a limit

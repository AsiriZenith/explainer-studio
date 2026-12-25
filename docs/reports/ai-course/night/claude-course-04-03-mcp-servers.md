# Night report: claude-course-04-03-mcp-servers (2026-12-25)

**Draft ready, 5:06** (9,185 frames, -14.1 LUFS). No `APPROVED`, no final, no push.
`explainer-episodes\ai\claude-course\claude-course-04-03-mcp-servers\renders\claude-course-04-03-mcp-servers-draft.mp4`

**New components** (tested): `AppWeb` (hook, 12 → 7, ending), `PlugHouse`, `NamedPlug`, `ThreePins`, `TwoPlaces`, `StrangeBox`, `RightsGate`, `SwitchCrowd`. The build checks the sums (12 → 7), who must repair (3 or 1) and the tools (50 → 5).
**Shared part changed:** `CodePanel` has 7 new small pictures. 7 stills of its scene in lesson 2.2 (made on a copy): all identical.
**Checks:** kit 673 passed, 1 skipped; Python 47; node 5; type checks clean. 18 frames of the draft looked at.
**Code on screen:** the server ran with the Python package `mcp` 2.4.1. The request ran with `anthropic` 2.25.0 against a fake server on this PC, not with the real API. The beta name `mcp-client-2026-11-21` is the one in the Claude docs today.

**Decisions**
- Script sections S04, S05, S06 and S09 are two scenes each, S07 is three (15 scenes in all). The spoken words are unchanged.
- Screen texts that are not in the script: "stdio" and "HTTP", "no network needed", "attacker", "Calendar team", "only these rights", "their labels take up space", `begins_at` in the ending.
- Fresh-eyes check: hook, picture and three points understood. One round of fixes; table in `renders\review\fresh-eyes.md`.
- The first render stopped in S07 (a drawing error in a few frames that no still showed). Fixed, then rendered to the end.
- One new rule in `LESSONS-AI-COURSE.md` (times end in `_at`).

**Not sure**
- The code (2:36 and 2:56) is small on a phone; the second block has 14 lines. The fresh-eyes check called this the weakest picture.
- I cannot listen. The voice is fast in six scenes (words a minute; the check wants 120 to 180): S12 205, S11 196, S09 195, S08 191, S10 186, S07 185. I left it.
- The wall holes in S03 are small. At 2:33 the key starts close to the moon. The question stands alone for about 11 s.
- `.cache\tmp0403` holds my test files and a copy of lesson 2.2; you can delete that folder.

**Watch these five** (full list: `renders\review\watch.md`)
- 0:19 three lines hang loose · 1:03 one plug for all · 1:45 twelve become seven · 3:24 the attacker and the hidden instruction · 3:48 fifty switches, then five

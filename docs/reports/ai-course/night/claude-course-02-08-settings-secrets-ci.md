# Night report: claude-course-02-08-settings-secrets-ci (2026-12-25)

**Draft ready, 5:09** (9,264 frames, -14.1 LUFS). No `APPROVED`, no final, no push.
`explainer-episodes\ai\claude-course\claude-course-02-08-settings-secrets-ci\renders\claude-course-02-08-settings-secrets-ci-draft.mp4`

**New components** (tested): `KeyLeak`, `HouseKey`, `PhotoAlbum`, `ChangeLock`, `ThreeBoxes`, `KeySources`, `CiRobot`, `RobotPass`, `CalmFriday`.
**Shared parts changed**, old look kept: `CodePanel` (four small pictures), `Safe` (`inside`), `Clerk` (`asleep`). 16 stills of lesson 2.7 compared: 12 identical. The 4 of S06 differ only in the size of "$900": those old stills were older than the last fix of 2.7, and today's pictures match the 2.7 draft.
**Checks:** kit 537 passed, 1 skipped; Python 47; node 5; type checks clean. The Python code ran against a fake SDK (the real one is not installed here), the CI lines were parsed; both are the same on screen as in the script. 18 frames of the draft looked at.

**Decisions**
- Script sections S03, S06, S07 and S09 are two scenes each. The spoken words are unchanged.
- Screen texts that are not in the script, for example: "public page", "Your bill", "right place", "a key is never in here", "tests don't call Claude", "URL=my.shop", "via python-dotenv".
- A key is only ever `sk-ant-…`. The build stops if a card or the CI lines show more.
- Fresh-eyes check: mystery, picture and three points were understood. One round of fixes, 3 points left as they are. Table in `renders\review\fresh-eyes.md`.
- New voice rule in `LESSONS-AI-COURSE.md`: "CI," with a comma after it was spoken like "sigh".

**Not sure**
- I cannot listen. The speech check agrees, with `asr:` lines in 4 scenes (S05, S06, S07, S09).
- The voice is fast at 0:41 (221 words a minute) and 4:58 (218); the check wants 120 to 180.
- I did not open the documentation pages named in the script.
- The picture stands still for about 13 s while the exam question is read, and for 3 s at 3:00.

**Watch these five** (full list: `renders\review\watch.md`)
- 0:20 key deleted, then the bar fills · 1:05 one page back in the album
- 1:26 change the lock, all copies turn grey · 2:22 where a key never goes · 3:12 the robot, listen to "CI"

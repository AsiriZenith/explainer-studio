# REPORT-013 — Creative director feedback & decisions
Date: 2026-12-08 · Status: **approved** (user listened to the audition and the S11 preview)

| # | Question | Decision |
|---|---|---|
| 1 | Voice | **`af_heart`, speed 1.0** (candidate 2). Series default from now on. |
| 2 | S11 script | **Keep the respellings** ("engine-x", "H-A-Proxy") in the script. Captions must still show the real names **NGINX / HAProxy** (keep the existing `caption_fix`). |
| 3 | S11 pronunciation | **Confirmed correct by ear** ("engine ex", "H.A. proxy", "slash API", "slash images"). → add the verified `asr:` override for S11 so the speech check passes (e.g. Whisper writes "Nginx"). |

Notes
- Lexicon corrections in REPORT-013 (H.A. proxy, slash API) accepted.
- Cleanup after TASK-014's voice generation: `renders\audition\` and `build\voice\preview\` may be deleted; `.cache\pip` too.
- Commit TASK-013 (engine) as the first step of TASK-014.

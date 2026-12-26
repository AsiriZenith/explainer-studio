# TASK-NIGHT-FIX-SUMMARY: one wrong sentence in lessons 1.2 and 2.2

Found on 2026-12-24 by the night report of 2.2 and checked in the official docs: after the old part of a conversation is replaced by a summary, newer messages that hold thinking blocks can not simply stay "as they are" on newer models (error 400). The two scripts in `docs/tasks/ai-course/scripts/` are corrected.

All rules of `TASK-NIGHT.md` are valid (draft only, no push, no deletes, one render at a time).

1. **claude-course-01-02-context-window**, scene with "choose, summarize, clear": take the new narration from script section S07 ("replace the old part with a short summary. The API can even do this for you."). In the picture, the pile becomes one summary note. Do not show kept old messages labelled "newest"; if something stands beside the note, it is the user's next question ("next question").
2. **claude-course-02-02-conversations-that-remember**, the scene with the growing pages: new narration from script section S06 ("replace the old pages with a summary. The API can even write it for you."). The old bars fold into one note "summary"; no picture of messages that stay.
3. Voice, intake and align only for these two scenes. Stills of both scenes, look at them. No new fresh-eyes check.
4. `studio make ... --until draft` for 1.2 first, then for 2.2. Look at the changed seconds in both drafts.
5. Update both `watch.md` files where times moved, add a line "Correction" to both night reports, commit locally.

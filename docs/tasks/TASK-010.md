# TASK-010 — EP01: intake + alignment for all scenes, storyboard specs for the remaining 12

**Type:** content pipeline + specs (+ small schema additions). **Prerequisite:** REPORT-009-feedback.
Run in `explainer-studio`. **Output:** aligned EP01, 12 new scene specs, `storyboard/REVIEW.md` (plain-language
plan for the user), kit build list, `docs/reports/REPORT-010.md` · **Gate:** stop — the user approves scenes by
adding their ids to `storyboard/APPROVED`.

## 0. Commit
Commit the pending TASK-009 work + `REPORT-009-feedback.md` + TASK-010/011 as
"TASK-009: chunked render + cache, audio master, calm BGM, export". No push.

## 1. Audio
- **S04 take:** ask the user which S04 to use: the slice take (`audio/S04.wav`, 34.1 s) or the new take
  (`audio/source/S04.mp3`, 30.4 s, generated with the other 12). If the new one: move the old wav to
  `audio/source/S04.slice-take.wav` and copy the new mp3 to `audio/S04.mp3`. Default (no answer): new take, for voice consistency.
- Fill `episode.yaml` `voice:` from the user (tool: Higgsfield; ask voice name/settings; leave TBD if unknown).
- `studio intake` + `studio align` on all scenes. Report per scene: duration, wpm, mismatches. S06/S07 were re-taken by the
  user (see REPORT-009-feedback; rejected takes in `audio/source/*-rejected.mp3` — ignore them). List exact
  mismatching words for any scene so the user can regenerate if needed. Any scene with real mismatches → flag in "For you to verify" with the timestamp.

## 2. Specs for S01, S03, S05, S06, S07, S09, S10, S11, S12, S13, S14, S15
Follow `docs/STORYBOARD-PLAYBOOK.md`. Source of intent: the existing (legacy-format) storyboard files in
`storyboard/` + `legacy/frags.md` + approved decisions:
- REPORT-002-feedback (structure, S09 toy hash), REPORT-002A-feedback (S09 stacked hash chip "mod → index → Server",
  S13 cards 520×600), REPORT-002B/003/004/004B feedback (camera focus, tint, 40px label, crop marks off, load bars only
  for overload scenes, energy budget), REPORT-008-feedback.
- S13: three **3 s think-holds with "Pause & think"** are inserted by the video (not in the VO) — design the spec
  field for it (e.g. `holds: [{after: "…?", frames: 90, cue: pause}]`), extend schema + build.
- Re-check every scene's beats against the **new audio** (word anchors). Add camera focus moves where a sentence
  names a node (≤1 move per sentence); keep `expect:` story checks for every graph scene.
- New types/components the specs need (TitleStamp, PillDeal, StepList, CompareTable, FlipCards, recap/outro,
  NetworkGraph direct/queue/503, ipHash pool change + hash chip, LB failover): **add them to the schema** with props
  (so specs validate), but do not implement the components here — that is TASK-011. `build --draft` must still pass for
  scenes whose components exist (S06, S07, S10 at least) and report the rest as "component pending".

## 3. `storyboard/REVIEW.md` (for the user — the approval document)
One short section per scene (all 15): what the viewer sees, key text, camera moves, SFX, chapter, duration from
the real audio, and any change vs the legacy storyboard. Plain language, no YAML. End with total runtime and
the energy budget count. The user approves by listing scene ids in `storyboard/APPROVED`.

## Report sections
`## Audio` (table, S04 decision, S07 finding) · `## Specs` · `## Schema additions` · `## Kit build list for TASK-011`
· `## Runtime` · `## For you to verify` (REVIEW.md path first) · `## Cleanup`

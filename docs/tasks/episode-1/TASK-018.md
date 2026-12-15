# TASK-018 — EP01 close-out: engine leftovers + Claude Project knowledge pack

Status: todo — run next · Depends on: REPORT-017 (approved) · Report: `docs/reports/episode-1/REPORT-018.md`

Read first: `CLAUDE.md`, `docs/README.md`, `docs/reports/episode-1/REPORT-017-feedback.md` (newest wins).

## Goal

1. Close the small engine items left over from REPORT-017, so EP02 starts on a clean engine.
2. Produce a **knowledge pack** for a new Claude Project ("UncodeDev"), where the user will run one chat per episode.

Not in scope: EP02 content, `studio new`, and git push. The user pushes manually.

---

## Step 1 — TypeScript clean

Fix the 2 `tsc` errors in `packages/kit/src/brand/ChannelArt.tsx` (or wherever `tsc -b` reports them).
- Target: `tsc` 0 errors across the repo.
- Add `npm run typecheck` (or the equivalent) to the checks that `studio build` / CI-style scripts run, so errors
  cannot come back silently.

## Step 2 — label layout obstacles (NetworkGraph)

From REPORT-017 §3:
- Make the **hash chip** an obstacle for request tags.
- Flying tags must not land on **cart chips**. At landing, prefer a free side, then fade. EP01 S09 "B" lands on
  the 🛒B chip.
- Goal: the S09 landing warnings (8 tags, 2–5 frames) drop to 0, or report the remaining count and the reason.
- Add tests to `labelLayout` for both cases.

## Step 3 — empty-stage lint: custom-component timing

From REPORT-017 §4 and Q3:
- Add an optional `timeline(props, fps) → Array<{from, to}>` export (activity windows) to custom components:
  FlipCards, CompareTable, StepList, Outro, TraceCallout, and any other component used by S11/S13/S15.
- The lint uses this export when it exists. When it does not, it falls back to the current prop heuristic.
- Re-run the lint on EP01. Report a before/after table. Real findings stay as findings; do **not** fix EP01 scenes.
- Document the hook in `docs/STORYBOARD-PLAYBOOK.md` (one short section: "new custom component → add `timeline()`").

## Step 4 — EP01 final render v8 (only if Step 2 changes pixels)

- If Step 2 changes any frame, render v8 with the cache. Expected: graph scenes MISS, audio HIT.
- Run full QA, then export `ep01-load-balancer-v8.mp4` and `captions-v8.en.srt`.
- If nothing visible changed, skip v8 and say so.
- Refresh `renders/final/youtube/upload.md` so it names the newest version's mp4, captions file, chapters and
  thumbnails. It currently says v6 / `captions-v5`.
- Keep v6 and v7 for now. The user deletes the older ones after the upload.

## Step 5 — Claude Project knowledge pack

Create `docs/claude-project/` (in git). The user uploads these files to a new claude.ai Project named
**"UncodeDev"**. Write them for a reader who has **not** seen any earlier chat, in English, concise, factual.
Use only what is true on disk today.

| File | Content |
|---|---|
| `PROJECT-INSTRUCTIONS.md` | Already written by Claude chat. **Do not rewrite it.** Only fix facts that are wrong (paths, commands, version numbers) and list those fixes in the report. |
| `PROJECT-CONTEXT.md` | 1–2 pages: what the engine is and the pipeline end to end (script → Kokoro voice → speech check → alignment → word-anchored specs → simulate + story checks → lints → chunked cached render → audio master/QA → export + YouTube package); folder map (engine vs episodes); CLI commands with one line each (`studio new / intake / voice / align / build / render [--explain-cache] / export ...`, using the real names); current state (EP01 done, latest version, upload pending). |
| `ENGINE-CAPABILITIES.md` | What a storyboard can use today: scene types, NetworkGraph node kinds and algorithms/events, GraphCamera, kit components (one line each + key props), `episode.yaml` keys (channel/branding/bug/lint/bgm/voice), story checks and lints. Point to `STORYBOARD-PLAYBOOK.md` for detail. This is what Claude chat reads before proposing scenes for a new topic. |
| `LESSONS-EP01.md` | Short bullet list of decisions and lessons from EP01, distilled from all `REPORT-*-feedback.md` files and reports. Examples: BGM levels and why QA runs on the final mix; the double-subtitle cause; the intro noise; the 3 s think-holds; the camera rule (no cropped nodes); captions safe zone; end-screen zone; voice/lexicon gotchas (HAProxy, NGINX); render cache rules. Each bullet = rule + one-line reason. |
| `KICKOFF.md` | The first message the user pastes into each new episode chat. A template with placeholders: episode number and slug, topic, target length, what to read first (README status, latest feedback, PROJECT-CONTEXT, ENGINE-CAPABILITIES, LESSONS), the first deliverable expected from Claude chat (topic outline → script plan → TASK file for intake/storyboard), and the language rule. |
| `UPLOAD-LIST.md` | Which files the user uploads to the Project knowledge: the five above + `docs/CHANNEL.md`, `docs/WORKFLOW.md`, `docs/HANDOVER.md`, `docs/STORYBOARD-PLAYBOOK.md`, `docs/VOICE.md`. Give absolute Windows paths. Add a note: re-upload after any engine task that changes them, and say which files are likely to change. |

Rules for the pack:
- No secrets, tokens or personal data.
- Do not copy lemo-opuscar `.md` text.
- Keep the total of the files the user uploads under ~60 KB, so the Project context stays lean. Report the size
  of each file.

## Step 6 — docs, commit, cleanup

1. Update `docs/README.md`:
   - folder map;
   - TASK-018 row;
   - note that **EP02 starts at TASK-019** in `episode-2/`.
2. Commit as `TASK-018: ...`. Do not push.
3. Cleanup:
   - delete the `renders/qa/task017-stills/` single-frame duplicates (keep the `_v6-v7` comparisons);
   - delete stale `.cache` scratch;
   - delete the older draft/preview mp4s in `renders/` that no report references any more. List each one with
     its size **before** deleting, and delete only the ones under `renders/` (not in `final/`).

## REPORT-018 must include

1. tsc result.
2. Label obstacle results: warnings before/after; stills of S09 at the landing moment, v7 vs new.
3. Lint before/after table.
4. Whether v8 was rendered, plus its QA numbers.
5. Knowledge pack: files with their sizes, and any fact fixes made to `PROJECT-INSTRUCTIONS.md`.
6. **For you to verify**, with absolute Windows paths:
   - `docs\claude-project\`;
   - v8 (if rendered);
   - the stills;
   - `upload.md`.
7. **Cleanup** section.
8. Questions.

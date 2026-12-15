# REPORT-018 — EP01 close-out: engine leftovers + Claude Project knowledge pack
Task: docs/tasks/episode-1/TASK-018.md · Date: 2026-12-15 · Status: done (awaiting your review; no push)

## 1. TypeScript
- `tsc --noEmit`: **0 errors** in `packages/kit` and `packages/studio` (was 2, `brand/ChannelArt.tsx`: the default param `c = COLORS.blueSoft` was inferred as a literal type; now `c: string`).
- Guard: `python tools/studio.py typecheck` (new) and `studio build` now runs it first and aborts on errors (`--skip-typecheck` for a one-off). `packages/kit` `npm run typecheck` already existed.

## 2. Label obstacles
- Hash chip is now an obstacle (visible window decision … +90 f, size estimated from its text: ≈ 200 px high). Cart rows now also include the "lost" ✗ and "no cart" ✗ chips, matching NetworkGraph.
- Root cause of the S09 landing warnings: a tag landing on a server sits in the cart column, with a 64 px gap between server rows, so none of above/right/below/left was free. Added four shifted corners as last resorts (above-left, above-right, below-left, below-right); the tag now lands above-left of the chip.
- Warnings before → after (build lint): **8 → 0** (S09 flying tags, 2–5 frames each). Tests: kit **113/113** (9 new: 4 in `labelLayout.test.ts` for hash chip, cart chip, landing and shifted corner; 4 in `timeline.test.ts`; plus one more label test).
- Stills (v7 left, v8 right): `D:\my-works\video-lab\explainer-episodes\ep01-load-balancer\renders\qa\task018-stills\S09-157.85-v7-v8.png`, `S09-157.9-v7-v8.png`, `S09-163.5-v7-v8.png`, `S09-164.5-v7-v8.png`. Honest note: the difference is small. The tag was already drawn above-left in most frames; the change is 2–5 frames per landing where v7 kept the tag touching the server/chip. I could not point to one frame where it is obvious at full speed.

## 3. Empty-stage lint, `timeline()` hook
- Added `timeline(props, fps, sceneFrames) → [{from,to}]` to FlipCards, CompareTable, StepList, Outro, TraceCallout; registry `CUSTOM_TIMELINES`; lint uses it, falls back to the prop heuristic otherwise. Test fails if a registered component lacks one. Documented in `docs/STORYBOARD-PLAYBOOK.md` (section before "6. Sequence of work").
- Before → after (warnings; EP01 scenes not touched):

| Scene | Before | After |
|---|---|---|
| S04, S06, S08 (graph) | 3.5 / 3.6 / 5.3 s | unchanged |
| S11 CompareTable | 4.8, 4.8, 5.7, 5.1 s | 4.8, 4.9, 5.9, 4.9 s |
| S13 FlipCards | 6.6, **12.7**, **10.7**, 5.4 s (4) | 4.1, 7.1, 3.1, 3.5, 4.7, 3.2 s (6, all shorter; the two long ones were really cards with `focus`/`flip` props the heuristic could not see) |
| S15 Outro | 6.6 s | 5.2 s |
Total warnings 17 → 14 + 0 label. These remaining ones are real findings (the screen is still while the voice speaks), left for you to judge.

## 4. v8
- Step 2 changes pixels, so **v8 was rendered** (only S09 differs visibly). Cache: all 9 graph scenes MISS (NetworkGraph code), and also S05, S11, S13, S14, S15 MISS because the `timeline` export edits their component files (pixels identical; the cache hashes code). S02 HIT, audio HIT. Render ≈ 19 min (scenes 1,156 s total). Font `delayRender` timeouts appeared in the log; the renderer's existing frame-count check handled them (a chunk with a wrong count would have failed).
- QA: 374.87 s, 11,246 f; −14.1 LUFS, −1.8 dBTP; VO −13.9 LUFS; BGM-only −29.3…−29.9; BGM under VO mean −43.3; no-VO momentary max −22.5 (intro S02 −22.7); margins 28.4–36.0 dB; VO offsets +0.14…+0.16 f. Same as v7 within rounding.
- Exported `ep01-load-balancer-v8.mp4`, `youtube/captions-v8.en.srt`, chapters, thumbnails. `upload.md` refreshed: v8 mp4, `captions-v8.en.srt`. v6 and v7 kept.
- Note: the description's chapter times in `upload.md` (0:24, 1:18, 3:34, 4:14) differ by 1 s from `youtube/chapters.txt` (0:23, 1:17, 3:33, 4:13). I left the description as it was; pick one at upload.

## 5. Knowledge pack (`docs/claude-project/`)
| File | Bytes |
|---|---|
| PROJECT-INSTRUCTIONS.md (pasted into Instructions) | 4,261 |
| PROJECT-CONTEXT.md | 5,211 |
| ENGINE-CAPABILITIES.md | 5,743 |
| LESSONS-EP01.md | 5,280 |
| KICKOFF.md | 1,732 |
| UPLOAD-LIST.md (for you only) | 2,207 |
Uploaded to Project knowledge incl. the 5 existing docs (CHANNEL 6,486 · WORKFLOW 8,650 · HANDOVER 5,829 · PLAYBOOK ≈ 9,700 · VOICE 3,665) ≈ **52 KB** (+ 4 KB instructions) < 60 KB.
Fact fixes to PROJECT-INSTRUCTIONS.md (nothing else rewritten):
1. CLI is `python tools/studio.py` (`.venv\Scripts\python`), not a bare `studio`.
2. "no coral/red/orange accents" → no such **tints**; coral is the failure colour (WORKFLOW).
3. `D:\my-works\video-lab\technical-story-engine` does **not exist on disk** today (CLAUDE.md still names it); noted in the line.
Not verified: "private GitHub" (remote `origin` exists; visibility unknown to me).

## 6. For you to verify
- `D:\my-works\video-lab\explainer-studio\docs\claude-project\` (start with `UPLOAD-LIST.md`)
- `D:\my-works\video-lab\explainer-episodes\ep01-load-balancer\renders\final\ep01-load-balancer-v8.mp4`
- `D:\my-works\video-lab\explainer-episodes\ep01-load-balancer\renders\qa\task018-stills\`
- `D:\my-works\video-lab\explainer-episodes\ep01-load-balancer\renders\final\youtube\upload.md`

## 7. Cleanup
Deleted: `renders\qa\task017-stills\*_v6.png` and `*_v7.png` single-frame duplicates (14 files, 7,422,115 B; the 7 `_v6-v7` comparisons kept) · `renders\ep01-load-balancer-S02.mp4` (5,765,454 B) · `renders\ep01-load-balancer-S04+S08-draft.mp4` (2,903,340 B) · `renders\ep01-load-balancer-draft.mp4` (3,217,752 B) · `renders\last-render-draft.json` (645 B); no report references them. `.cache/tmp` was already empty. Kept: `renders\ep01-load-balancer.mp4` (current concat, 155 MB), `renders\preview\` (intro-optA/B, bug-on: still named in REPORT-016), v6, v7, model caches.

## 8. Questions
1. Delete v6/v7 and `renders\preview\` after the upload?
2. Editing a custom component file invalidates its cached scenes even when pixels are identical. Want the `timeline` exports moved into separate files (so a lint-only edit never re-renders)? Cheap, but one more file per component.
3. Which chapter times for the description: `chapters.txt` (0:24…) or `youtube/chapters.txt` (0:23…)?

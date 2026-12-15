# REPORT-017 — Engine hardening after EP01 + docs restructure
Task: docs/tasks/episode-1/TASK-017.md · Date: 2026-12-15 · Status: done (push pending your OK)

## 1. Docs restructure
- Moved earlier by Claude chat, committed here as renames (`48a84a5 TASK-017: docs restructure`). `git log --follow docs/reports/episode-1/REPORT-016.md` shows `48a84a5` then `0e3a47d TASK-016: report…` (history follows the move).
- References changed (living docs only): `CLAUDE.md`, `AGENTS.md` (feedback rule is now the recursive glob `docs/reports/**/REPORT-*-feedback.md`; task/report paths use `episode-N/`), `docs/README.md` (folder map, run example, status table, overrides list, new naming rules), `docs/reports/README.md`, `docs/STORYBOARD-PLAYBOOK.md`, `docs/WORKFLOW.md`, `docs/HANDOVER.md` (`--explain-cache`). No script reads those paths. Old tasks/reports untouched.
- Naming rules added to `docs/README.md`: task numbers global and sequential (EP02 starts at TASK-018); task + report live in the `episode-N/` of the episode in production; a report sits next to its task.

## 2. Render cache
Design (`tools/studio/cache-keys.mjs`, used by `render.mjs`):
- **Scene key** = hash of named parts: resolved spec (without `start`, `vo`, `sfx`: chunks are rendered `--muted`) · for mask-wipes the next scene's frame 0 · **code**: content hash of every kit module reachable through the runtime TS import graph from the scene's roots (scene type / custom component / wipe / bug; type-only imports are not followed; a barrel pulls in everything it re-exports) · **theme tokens**: `tokens.ts` is hashed per used symbol/property (`COLORS.teal`, `BRAND`, …), not as a file · assets named by `staticFile('…')` in those modules · studio glue (SceneRenderer, Root, kit.ts, config, lockfile) + render settings + `ENGINE_CACHE_VERSION`.
- **Audio key** = audio timeline (per-scene start/frames/vo/sfx, bgm, voSpans) + VO wavs + the SFX/BGM files used + `kit/src/audio/**` + glue + loudness targets. Visual changes cannot touch it.
- Safety: unsure → dependency. A SceneRenderer import that no root covers is added to every scene (warning printed). `cache.json` stores the parts, so `--explain-cache` names the file/token/spec that changed (`--dry-run` prints and stops).
- v6 cache entries were adopted once (only when the old whole-kit hash still matched the current code); audio was re-keyed after verifying every audio input part was unchanged.

Acceptance run (orb fix only) — `--explain-cache`:
```
S02 MISS (code: GlowOrbIntro.tsx; tokens: ORB_PALETTE.* new, BRAND.violet dropped)
S15 MISS (same: Outro → GlowOrbIntro)       every other scene HIT       audio HIT
```
Wall-clock: **3 min 20 s** (bundle 12 s, S02 24 s, S15 76 s, mux 12 s, QA 75 s) vs the **38 min** baseline.

Final v7 render (after the label change; NetworkGraph is used by every graph scene, so all 9 graph scenes correctly MISS: S01 S03 S04 S06 S07 S08 S09 S10 S12; S02/S05/S11/S13/S14/S15 + audio HIT): **12 min 26 s** (bundle 11 s, scenes 43–110 s each, mux 10 s, QA 62 s). I could not make "only S08/S09 re-render" true without risking a false HIT: the hash cannot know that scenes without colliding tags render identically. Rendering was done twice (first for the acceptance test, then with the final label code).

## 3. Before/after stills (`D:\my-works\video-lab\explainer-episodes\ep01-load-balancer\renders\qa\task017-stills\`, `*_v6-v7.png` = v6 left, v7 right)
- `intro-18.5`, `intro-19.5`: ring sweep now starts with the card (ring f8, U f18, </> f30; was f12/20/32, invisible until ~0.5 s); orange orb gone.
- `outro-6.05`: coral orb replaced by brand violet (palette `ORB_PALETTE` in `theme/tokens.ts`: teal, deep blue `#2a4fd6`, violet `#563bfe`).
- `S08-fly-133.30`, `S08-fly-133.55`: the "report" tag no longer sits on the LB card / client (moves right/above/left by the order above, 12 px gap).
- `S09-fly-157.85`, `S09-fly-164.5`: tags no longer cover the client IP line; the IP lines, cart chips and the round-robin list are obstacles.
Design: `network/labelLayout.ts` (pure): box per tag, candidates above → right → below → left, 12 px gap, canvas margin 16, greedy in key order, flying tags averaged over 4 frames so a side change glides. Build lint warns (scene, label, time range) and never fails. Remaining build warnings: 8 S09 flying tags blocked for 2–5 frames as they touch the server card at landing (kept above). Scope note: only request tags are nudged; cart chips, DOWN/? badges and the hash chip are fixed-position and used as obstacles only (hash chip not yet an obstacle).

## 4. Empty-stage lint findings, EP01 (not fixed, threshold 3.0 s, `lint.empty_stage_s` in episode.yaml)
S04 0:55.2–0:58.7 (3.5 s) · S06 1:44.5–1:48.0 (3.6) · S08 2:07.6–2:12.9 (5.3) · S11 3:42.8–3:47.5 (4.8), 3:51.9–3:56.7 (4.8), 3:58.2–4:03.9 (5.7), 4:06.4–4:11.6 (5.1) · S13 4:45.1–4:51.7 (6.6), 4:54.7–5:07.4 (12.7), 5:10.4–5:21.1 (10.7), 5:24.1–5:29.5 (5.4) · S15 5:55.3–6:01.9 (6.6). Each warning prints the spoken words. Caveat: for custom scenes (S11, S13, S15) activity is read from `at`-like numeric props only, so some are likely false positives (components that animate internally).

## 5. QA, v7 vs v6
Audio stream **byte-identical** (same md5 of the AAC stream): −14.1 LUFS, LRA 6.2, −1.8 dBTP; VO offsets, BGM margins (28.4–36.0 dB) identical per scene. Length 374.87 s both. Kit tests 105/105 (4 new for the label layout). `tsc` shows 2 older errors in `brand/ChannelArt.tsx` (not touched).

## 6. For you to verify
- v7: `D:\my-works\video-lab\explainer-episodes\ep01-load-balancer\renders\final\ep01-load-balancer-v7.mp4` (v6 kept next to it; captions-v7.en.srt, manifest-…-v7.json)
- Stills: `D:\my-works\video-lab\explainer-episodes\ep01-load-balancer\renders\qa\task017-stills\`
- `D:\my-works\video-lab\explainer-studio\docs\tasks\episode-1\` and `D:\my-works\video-lab\explainer-studio\docs\reports\episode-1\`

## 7. Cleanup
Deleted: `ep01-load-balancer-v5.mp4` (151,648 KB), `manifest-…-v5.json` (8 KB), `youtube/captions-v5.en.srt` (12 KB), `.cache/review-016/` (136 KB), `.cache/S08.bak` (8 KB), `.cache/brand-check.png` (768 KB), `.cache/tmp/*` (8 KB), my scratch `.cache/t017/`. Old cache entries: per-scene cache.json holds one entry per scene, replaced in place; nothing unreachable remained. Kept: Kokoro/whisper model caches, v6, v7, the older draft/preview mp4s in `renders/` (not named in the task). Note: `youtube/upload.md` still describes v6 and refers to `captions-v5.en.srt`; it is yours to refresh when you pick the upload version.

## 8. Push status
**Push pending your OK.** `.gitignore` already keeps episodes, `build/`, `renders/`, `.cache/`, audio and video out of the repo (only `packages/kit/public/audio/**` is tracked); `git status` shows only code/docs.

## 9. Questions
1. Push the engine repo to the private GitHub remote now?
2. Which version goes to YouTube, v6 or v7 (v7 = v6 + the orb/ring/tag fixes; audio identical)?
3. Want the empty-stage lint to read custom-component timing properly (needs a small `timeline()` hook per component), or is the warning list enough?

# TASK-014 — EP01 v4: chosen Kokoro voice, CTA outro, older fixes, cleanup

**Type:** content + re-render + export. **Prerequisite:** TASK-013 approved and the voice chosen (REPORT-013-feedback).
Run in `explainer-studio`. **Output:** `ep01-load-balancer-v4.mp4` (+ youtube captions), `docs/reports/REPORT-014.md`
**Gate:** stop — the user watches v4 (upload candidate).

## 0. Commit
Commit pending TASK-013 work + REPORT-013-feedback as "TASK-013: local voice generation (Kokoro), lexicon, audition". No push.

## 1. Voice
- **Chosen (REPORT-013-feedback): `af_heart`, speed 1.0.** Set it as the series default in `tools/templates/episode.yaml` too.
- S11 keeps "engine-x" / "H-A-Proxy" in the script; captions show NGINX / HAProxy (`caption_fix`); add the user-verified
  `asr:` override so the speech check passes.
- `episode.yaml` → `voice: {tool: kokoro, …}` as chosen. Move all current Higgsfield files (`audio/*.mp3|wav`) into
  `audio/source/higgsfield/` (keep as reference until v4 is approved).
- `studio voice ep01-load-balancer` for all 15 scenes → speech check must pass (lexicon / verified `asr` overrides only).
- `intake` + `align` + `build` (all story checks must pass with the new timing; fix specs, not checks) + full render.

## 2. CTA outro (from `tasks/archive/TASK-012A.md` — read it; all its decisions still apply)
S15 = "Outro": narration already in `script/S15-next.md`; "Thanks for watching" card; Like / Share / Subscribe pills on their
words; generic SVG icons, no YouTube branding; no "Consistent Hashing" anywhere (also not in chapters.txt).

## 3. Older fixes (REPORT-012-feedback Q2)
S14 row 1 vs "RECAP" header · S08 camera keeps `report` tag in frame · S09 shared-store note without orphan word ·
S09 `B` tag not over cart `B` · S03 `queue 0/4` + `bigger` badge legible at 640×360.

## 4. Render, QA, review, export
All TASK-012 audio rules on the final mix must pass. Independent review: voice/caption sync on every scene, teaching
correctness unchanged, the outro, the fixes. Export **v4** (bed A).

## 5. Cleanup (approved by the user — list sizes in the report)
- `renders\audition\`, `build\voice\preview\` (after generation), `.cache\pip`.
- `renders\final\ep01-load-balancer-v2-bgmB.mp4`, `-v1.*`, `-v2.*` (videos, manifests, thumbnails) — keep **v3** (Higgsfield
  reference) until v4 is approved, then propose deleting v3 too.
- Old QA stills/sheets from v1–v3 in `renders\qa\` that the new QA run regenerates; `renders\scenes-draft\`, `audio-draft\`,
  `qa-draft\` if unused; `.cache\pip`, `.cache\tmp`.
- Do **not** delete `audio\source\` (originals) or `legacy\script.md`.

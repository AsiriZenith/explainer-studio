# REPORT-004B — Creative director feedback & decisions
Date: 2026-12-06 · Status: **approved for engine work**; ear-check of v2 pending by the user

| # | Question | Decision |
|---|---|---|
| 1 | BGM | Stop-gap only. All 5 upstream tracks are house/hip-hop — wrong genre. **Source a calm ambient bed in TASK-009.** |
| 2 | S04 push hold | **Release at "and clients only ever see one address"** (the chip appears there and clients matter again). Apply when S04 is re-expressed as a spec (TASK-008). |
| 3 | SFX by ear | **Approved — user loves the SFX** (listened to v2). Keep the set, levels and placement. **Change: BGM must duck much more under VO** — see "BGM ducking" below. |
| 4 | Hue palette | **Approved**; watch gold (ch.05) on the full episode. |
| 5 | Delete old copies in D:\video-shotcraft | After the user's v2 ear-check. User deletes manually. |

# Direction decided 2026-12-06 (engine generalisation)
- **Code in git, content outside git.** Episode content lives in `D:\my-works\video-lab\explainer-episodes`
  (sibling of the repo; default path `../explainer-episodes`, override with env `EXPLAINER_EPISODES_DIR`).
- **VO-first handover:** the user writes per-scene script files + provides one audio file per scene; Claude
  Code proposes the visual storyboard (approval gate), then builds, renders, reviews, exports.
- **Order:** engine tasks TASK-006 → 007 → 008 → 009, then complete EP01 with the new system, then EP02 (10–12 min).
- Google Drive sync of the episodes folder: later.

## BGM ducking (user ear-check of v2, 2026-12-06)
- BGM level **without VO is good** (≈ −26 LUFS) — keep it (intro, transitions, think-holds).
- **Under VO it is too loud.** v2 ducks only ~7 dB (≈ −33 LUFS). New target: duck **~16 dB** (≈ −42 LUFS),
  and BGM must stay **≥ 20 dB below VO** while speaking (measured in TASK-009's audio master step).
- Faster attack so the bed is down **before** the first word (pre-roll from the alignment start time).
- **Hold the duck through short pauses inside a scene** (Higgsfield pauses 0.5–1.5 s): only release when the
  gap without VO is **≥ 2 s** (intro, transitions, S13 think-holds). No pumping between sentences.

## BGM level — second ear-check (user, 2026-12-06, after watching v2 + studio render)
- The bed is still **too loud overall** and could be tiring/painful for viewers. **Lower the BGM bed itself**
  (both with and without VO) — **SFX (clicks, pops, ticks, whoosh) are fine, do not change them.**
- New targets (replace the earlier "keep −26 LUFS without VO"): bed without VO ≈ **−31 LUFS** (−5 dB),
  under VO ≈ **−45 LUFS**, BGM always **≥ 22 dB below VO** while speaking; duck hold rule (option a) unchanged.
- Implemented in TASK-008 (so the user reviews it in slice v3), kept by TASK-009's loudness master (relative
  levels preserved when normalising the mix to −14 LUFS).

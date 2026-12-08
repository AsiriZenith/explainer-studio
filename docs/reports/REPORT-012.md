# REPORT-012 — EP01 polish: subtitles, audio levels, legibility → v3
Task: docs/tasks/TASK-012.md · Date: 2026-12-08 · Status: done (gate: you watch v3)

## Summary
- `ep01-load-balancer-v3.mp4` exported (7:19.8, −14.1 LUFS / −1.3 dBTP, calm bed A only). All QA checks pass.
- No sidecar subtitle sits next to any video; SRTs live in `renders\final\youtube\`.
- Intro peak is down from −11.7 to −22.7 LUFS momentary; music is −30 LUFS alone and ≈ −43 under the voice.
- Labels are ≈ 1.4× bigger; the collisions that caused are fixed (S07, S09, S12, S03, S10).
- S15 is still the old "Next episode" teaser. The CTA outro is TASK-012A, not started.

## Subtitles
- `export` writes `renders\final\youtube\captions-vN.en.srt`; v1 and v2 were moved there; v3 written there.
- Checked: no `.srt` / `.ass` / `.vtt` anywhere else under `renders\`. Not checked: opening it in PotPlayer.
- HANDOVER.md documents "burned-in captions are in the video; the SRT is only for YouTube".

## Audio levels (v2 vs v3, final mix)
| Measure (LUFS) | v2 | v3 | target |
|---|---|---|---|
| Intro 0:23–0:30, momentary max | −11.7 | −22.7 | ≥ 8 dB below VO |
| Intro 0:24–0:26, momentary max | −14.0 | −24.3 | — |
| BGM only (6 windows) | −22.0 … −22.7 | −29.7 … −30.3 | −30 ±1.5 |
| BGM under VO (S03–S15) | ≈ −37.7 | −42.9 … −43.2 | ≈ −42 |
| BGM under VO (S01, quiet track intro) | −41.4 | −46.7 | ≈ −42 |
| VO | −13.4 | −14.0 | ≈ −14 |
| VO − BGM margin, worst scene | — | 28.2 dB (S13) | ≥ 28 |
| Loudest moment without VO | −11.7 | −22.6 | ≤ −20 |

- **Cause found:** Remotion rounds a per-frame volume to steps of 1/97. At bed level that is ≈ 6 dB per step, so the
  levels typed in the code were not the levels played. `stage.mjs` now writes each bed at 1/8 level (`*.bed.wav`) and
  `BgmBed` plays it 8× louder, which makes the steps 8× finer.
- SFX trims: swell −11 dB, wipe whoosh −5 dB (its tail was −19 LUFS with no voice at 1:35.8).

## Visual fixes
Before/after at 640×360 (left v2, right v3): `renders\qa\v2-v3-640-1.png`, `v2-v3-640-2.png`. Hue strip: `renders\qa\hue-strip-v3.png`.
- Legibility: 503 chips, queue readout, badges, RR pointer list, client IPs, cart/✗ chips, health pips, heartbeat label, counters.
- S03 clients stay on screen · S14 no empty rows · S11 both trade-off cells together · S06–S09 move on the first sentence · chapter 06 is orchid.
- Fixes for collisions the bigger labels caused: S07 weight badges moved left of the servers; S09 cart chips moved left of
  the servers and zoom 1.2 → 1.1 (IPs were clipped); S12 VIP chip raised above the DOWN badge; S03 park 0.70 → 0.68;
  S10 pips got a solid backing.

## Independent review
A fresh subagent reviewed the changed items on a first-pass v3. It passed S03, S14, S11, S06–S09 and the tint, and
failed legibility for collisions. I fixed those and checked them on stills; **the reviewer did not re-check the fixes**.

## Deliverables
- Engine (uncommitted): `packages/kit/src/audio/{ducking,sfx}.ts`, `BgmBed.tsx`, `packages/kit/src/network/NetworkGraph.tsx`,
  `packages/kit/test/sfx.test.ts`, `tools/studio/stage.mjs`, `docs/README.md`, this report. Most of TASK-012's code was
  already in commit `b08048d`.
- Episode: storyboard S03, S07, S09 (this session); S06, S08, S11 were already updated.
- Tests: 90 passing in `packages/kit`; `tsc --noEmit` clean.

## Decisions made (and why)
- BGM under VO sits ≈ 1 dB under the −42 target so the ≥ 28 dB margin holds in S13, the quietest-voiced scene.
- `build` needed the teaser words for S15 while `script\S15-next.md` already holds the CTA text. I swapped the teaser in
  for one build and restored your file (byte-identical). The S15 scene in v3 is unchanged from before.
- `manifest-…-v3.json` hashes the inputs as they are now, so its S15 script hash is the CTA text, not what v3 says.

## Problems / risks found
Present in v2 too, not fixed:
1. S14 ≈ 6:57–7:06: row 1 of the recap runs under the "RECAP" header.
2. S08 ≈ 2:55: the camera push cuts the `report` tag at the top edge.
3. S09 ≈ 3:30: the "shared store" note wraps, leaving "store" alone.

Minor, from this change: in S09 the moving `B` request tag briefly passes over cart `B` (≈ 3:29); the S03 `queue 0/4`
readout and `bigger` badge are still small on a phone.

Older QA runs could not fail a bed that was too quiet under the voice; that is still true (only "too loud" fails).

## Questions for the creative director
1. Is the music level right by ear, both alone and under the voice?
2. Fix the three older items above together with TASK-012A?

## Effort log
Most time was rendering (four full passes of 35–45 min, one stopped early). Reusable: bed pre-gain, larger label sizes.
One-off: S07/S09 spec tweaks.

## For you to verify
Video: `D:\my-works\video-lab\explainer-episodes\ep01-load-balancer\renders\final\ep01-load-balancer-v3.mp4`
1. Open in PotPlayer: one set of captions only.
2. 0:24–0:30 intro: clearly quieter than the voice.
3. Music alone: 0:59–1:00, 1:36–1:38, 5:04–5:06. Present but soft.
4. 0:38–1:00 (S03): all three clients visible.
5. 4:54 (S11): both trade-off cells appear together.
6. 1:52, 2:17, 2:34, 3:02 (S06–S09): something moves right away.
7. 2:17–2:34 (S07) and 3:15–3:35 (S09): badges and cart chips read clearly beside the servers.
8. 6:38–7:06 (S14): rows appear one by one.
9. On a phone: labels are readable.

## Cleanup
- Deleted (all created by this task): the superseded first-pass v3 set, test bundles and stills in
  `C:\Users\Dell\AppData\Local\Temp\claude\s\237784852775\scratchpad\` (≈ 470 MB), and `.cache\rebuild.py`.
- Proposed, needs your OK: `D:\my-works\video-lab\explainer-episodes\ep01-load-balancer\renders\final\ep01-load-balancer-v2-bgmB.mp4` (176 MB).

## Proposed next step
Watch v3. Then commit TASK-012 and run TASK-012A (the new audio is at `audio\source\S15.mp3`; it needs to be `audio\S15.mp3`).

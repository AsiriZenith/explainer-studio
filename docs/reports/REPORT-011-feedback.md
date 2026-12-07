# REPORT-011 — Creative director feedback (first pass, 2026-12-07)
Status: **fix first, then talk** — the user watched `ep01-load-balancer-v2.mp4` in PotPlayer.

## P0 — must fix before anything else
1. **"Double subtitles" throughout.** Diagnosis (Claude, chat): not a render bug — PotPlayer auto-loads the sidecar
   `ep01-load-balancer-v2.srt` (same base name, same folder) on top of the burned-in captions. Fix in export:
   never write a sidecar SRT whose name starts with the video's base name next to the MP4. Put YouTube captions in
   `renders/final/youtube/captions-vN.en.srt` (name must not start with the video name; also check PotPlayer does
   not load it). Remove/move the existing `ep01-load-balancer-v1.srt` / `-v2.srt` the same way.
   (Whether to upload the SRT to YouTube while captions are burned in is a later decision.)
2. **0:24–0:26 (S02 intro card) is "really noisy".** Measured: momentary loudness peaks at **−11.7 LUFS**, louder
   than the voice-over (~−14). Cause: the `swell` riser SFX + BGM bed with no VO, after the +8 dB master gain.
   → `swell` −10 dB (or replace with a softer one); intro section must stay **≥ 8 dB below VO loudness** (final mix).
3. **BGM still too loud, also when nothing is being explained.** The earlier targets were measured *before* the master
   gain (+8 dB), so in the final file the bed rests near −23 LUFS. **New targets measured on the FINAL mix
   (after loudness normalisation, VO ≈ −14 LUFS):** BGM-only moments ≈ **−30 LUFS**, BGM under VO ≈ **−42 LUFS**
   (margin ≥ 28 dB), and no SFX/BGM moment louder than **−20 LUFS momentary** when there is no VO.
   QA must report these on the final mix, not on pre-gain stems.

## Also in TASK-012 (Claude's suggestions, accepted by the user)
- Phone legibility pass (~1.4× minimum size for chips/badges/counters/pointer list/IPs/heartbeat label).
- S03: clients cropped off-screen when the graph parks → keep clients visible (scale/reposition the parked graph).
- S14 recap: no empty checkbox rows — each row appears with its text when spoken.
- S11: tie both trade-off cells to "The trade-off is" (no audio change).
- S06–S09: avoid 7.5–9.6 s static openings — first motion (camera or request) on the first sentence.
- Chapter 06 tint: pick a hue clearly distinct from chapter 02 (no coral/red/orange).
- Think-holds stay 3 s.

## Later (not in TASK-012)
BGM A vs B choice, uploading captions to YouTube, thud review, other notes after the v3 cut.

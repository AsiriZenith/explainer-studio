# LESSONS — EP03 Caching Strategies (TASK-030, TASK-031)

New rules that came out of this episode.

## Process
1. **Check the last frame of every export.** The outro pill row was wider than its card, so Subscribe was clipped in EP01 v9/v10 and EP02 v1/v2 and nobody noticed for four exports. `export` now runs `tools/studio/outro-check.mjs` (grabs a frame 1 s before the end, counts the white pill labels in the band y 700–830, fails under 3 or at the card edge) and saves the frame to `renders\review\`. Look at it anyway.
2. **A fix to shared kit code re-renders every scene that uses that file** (cache key is per code file): an outro fix also re-renders the intro. Re-exporting an old episode with unchanged audio needs `STUDIO_AUDIO_ENGINE=remotion` (the ffmpeg mixer changes samples); verify with the md5 of the compressed audio stream.
3. **Length: ≈ 0.38 s per spoken word incl. pauses**, plus 6 s intro. 1,299 words = 8:12. Plan words from the time target, not the other way round; the first build of 1,354 words was 8:36.
4. **Run the render only after the look is judged on full-size stills** (`look-compare.png`): one iteration found a card overflow and a dull stage that no code check would see.
5. Parallel `remotion still` runs collide while staging (`stage()` copies fonts): run them one after the other.
6. The user decides on what they have watched; reports point at `renders\review\index.html` and `watch.md`.

## Voice
- A lone letter **A** is read as the article. `A.` with a period works, so does **"eigh"**; **"ay"** is read "eye". Use `say:` for the whole scene (then add `asr:` if Whisper hears something else). B, C, D as "bee, see, dee" are read as letters.
- Plural acronyms ("C D Ns") are misread: rewrite the sentence ("on a C D N").
- Whisper normally hears "$40" for "forty dollars", "cash" for "cache", "tie" for "toy", "right" for "write": correct speech, add `asr:`.
- Brand name via episode lexicon: "UncodeDev" → "Un-code Dev".

## Visual (`look: vivid`, see ENGINE-CAPABILITIES)
- Colour identity per part (App violet, Cache teal, Database sky), filled gradient + 3.5 px border + glow; values yellow; icons instead of words; grey for MISS / OLD / evicted, coral only for real overload (the DB load bar).
- Stage: clean navy→indigo gradient, one violet corner glow, no grain, no haze, vignette ≤ 0.2; chapter hue colours the "NN / TITLE" label, not the background.
- Fill the stage: boxes ≈ 20 % bigger, centred; cards 700 px high in vivid.
- Fresh-eyes frames sampled every 16 s miss short events (intro, badge, outro pill): check those on dedicated frames.
- An answer card holds ≈ 7 lines of 44 px text; 9 lines overflowed. Keep answer lines ≤ 2 lines each.
- A thumbnail without a supplied picture uses the default load-balancer graphic: ask for a picture before Gate C.

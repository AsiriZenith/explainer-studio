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

## v2 remake (TASK-034, 2026-12-23): one fridge story
- **One everyday picture carries the whole episode:** fridge = cache, store = database. The names change on the same drawings (Fridge → Cache, Store → Database), so the viewer never learns a second map. After that there is one fixed app picture (`CacheFlow`).
- **The hook asks, it does not explain.** v1 showed the cache in the first 20 s. v2 shows only "saved $35, still shows $40?" and ends on the fridge.
- **The picture must end where the sentence ends.** Fresh eyes found S09 saying "change lost" while both sides showed $35. Now the cache crashes, the late write is lost and the database stays at $40. For every claim, check the last frame of the sentence, not only the event.
- **Do not reuse the same items in two examples with different outcomes.** S10 and S11 both used shoe, hat, bag, and it read as one broken story. S10 now has lamp, cup, book.
- **Put a term on screen when the voice first says it.** Interview cards used "cache-aside" and "write-through" before the viewer had ever seen the words. Name chips fixed it.
- An underline belongs under the coloured word, not under the middle of the line (`underlineAt: accent`).
- Grey for miss and old, coral only for the overloaded database: the stampede is then the one moment that looks dangerous.
- **Pace:** `sentence_pause` 0.7 gave 173 wpm: 1,363 words = 9:15, with about 23 s of end screen.

### Pipeline traps
- **Scene 1 needs `lead` ≥ 15.** The voice-offset check reads from 0.5 s before the voice. With a lead of 12 that start is before the file begins, and a correct mix is reported as −2.85 frames.
- **A failed `make` leaves the OLD draft mp4 in place.** Check the file's date and length before you review it: we once pulled review frames from the v1 file.
- A shared kit file re-renders every scene that uses it. Collect all fixes, look at stills, then render once.
- Stills made from a failed build mix new code with old specs. Get the build green first.
- Changing a shared component for one look? Keep reference stills of the other look and compare the pixels (22 `vivid` stills, all identical).
- **Check the guide link before the final report, not on upload day.** EP03's guide was built on Dec 17, but the link still gave 404 when Gate C started on Dec 23 (it was live before the end).

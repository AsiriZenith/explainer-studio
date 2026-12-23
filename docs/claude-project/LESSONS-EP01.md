# LESSONS-EP01 — rules that came out of EP01 (each: rule — why)

## Look and picture
- Dark "abyss" base; teal = active/healthy, blue = structure, **coral = failure only**; chapter tints change only the background glow/orbs, never node/edge/text colours — keeps series identity and meaning readable.
- No light segments, no slam/impact cards; ≤ 1 big move per scene, ≤ 3 full-frame impacts per episode — long videos tire fast.
- Phone legibility: chips, badges, counters, IPs ≥ ~1.4× the first sizes; text ≥ 32 px effective; strokes ≥ 3 px — viewers watch on phones.
- **Camera: never crop a node.** ≤ 1 move per sentence, zoom ≤ 1.35, moves ≥ 12 f, every push gets a release (`focus: all`) when the narration moves on; nodes never below y 860 (captions zone).
- Keep clients visible when a graph parks (S03 lesson); no empty checkbox rows in a recap; a row/cell that is never spoken should not be on screen.
- No 7–9 s static openings: first motion on the first sentence. A static table gets a **focus row** that follows the narration (S11).
- A label must never sit on a card/chip: tag layout is automatic (12 px gap, 4 sides + 4 shifted corners); the build warns when no free spot exists.
- Never show the narration twice. **Decide burned-in captions vs the YouTube CC track before the first upload**: EP01 shipped v9 with burned-in captions and had to be re-rendered and re-uploaded as v10 (YouTube cannot replace a video file). Current choice (2026-12-17): CC `.srt` only, no burned-in captions.

## Time and holds
- **Think-holds are 3 s (90 f)** with the visible cue "Pause & think" + dots — silence must look intentional.
- Key info ≥ 1 s still after it lands; scene ends ≥ 0.5 s of rest (60–80 f before a transition).
- Anchor every beat to a **word**, never a frame; re-record → `align` + `build` and everything moves with the words.
- Empty-stage lint (3 s): EP01 still has real findings in S04, S06, S08, S11, S13, S15 — treat them as storyboard problems for EP02, not as noise.

## Sound
- BGM must be judged **on the final mix** (after −14 LUFS normalisation), not on pre-gain stems — the first targets were measured before the +8 dB gain and the bed was far too loud.
- Targets (final mix): VO ≈ −14 LUFS; BGM alone ≈ −30; BGM under VO ≈ −42/−45 (margin ≥ 22–28 dB); no BGM/SFX moment louder than −20 LUFS momentary without VO.
- Duck ≈ 14–16 dB, bed down **before** the first word, hold the duck through gaps < 2 s (no pumping).
- The intro card was "really noisy" (swell + bed, no VO): `swell` −10 dB, intro ≥ 8 dB below VO loudness.
- SFX set is loved and fixed: same sound for the same job (`whoosh` chapter title, `tick` landings, `pop` node, `pen` trace, `swell` intro, `thud` only on key failures). Don't change levels without the user.
- Music: CC0 Freesound beds; the 128k preview is good enough at these levels; credits go into `upload.md`.

## Files and players
- **Double subtitles**: PotPlayer auto-loads a same-named sidecar over the burned-in captions. The SRT lives in `renders/final/youtube/captions-vN.en.srt`, never next to the mp4 with the video's base name.
- YouTube end screen: outro card sits LEFT; keep x ≥ 1200 (y 120–860) free for end-screen elements; pills land by ~6:06 of a 6:15 video.
- Hook (S01) comes before any branding; logo = YouTube's own watermark (burned-in bug exists but is off by default).
- Logo raster is ≈ 825 px: upscale ≤ 1.25×; the logo must not use a terminal-prompt `>_` motif (another channel has it).

## Voice and script
- Voice = Kokoro `af_heart`, speed 1.0 (user's ear-pick); Higgsfield was dropped (quality, credits). Same voice and settings for every scene.
- Pronunciation by lexicon/`say:`: respell in the script ("engine-x", "H-A-Proxy"), keep real names in captions with `caption_fix` (NGINX, HAProxy). A letter "A" alone is read as the article — write `H.A.` or `API`.
- A trailing "…" in a lexicon value removes a tail the speech check hears as an extra word. `asr:` is for correct speech that Whisper transcribes differently. A passing check is not proof — listen once to unusual names.
- Changing a sentence in a script means re-running `voice` (the aligner matches script words to audio words). Pace 120–180 wpm; ≈150 comfortable.
- Toy hash on screen is labelled "toy hash" and shows the index step (`326 mod 3 = 2 → index 2 → Server 3`) to avoid an off-by-one misread.

## Render, cache, engine
- Render cache key = scene spec + the kit modules it really imports + tokens used + assets + render settings. Editing `NetworkGraph` re-renders every graph scene (≈ 12 min); an intro-only change ≈ 3 min. Use `render --explain-cache --dry-run` before a long render. Editing a custom component file also invalidates its scenes even if pixels are identical.
- Tools must not depend on drive C: (temp lives in `<repo>/.cache/tmp`).
- Render with `--concurrency` ≤ cores; Windows Chrome download issues → `--browser-executable`.
- Deterministic only: no `Date.now`/`Math.random`.
- Approval is per scene (`storyboard/APPROVED`); editing an approved scene's spec means asking again. Claude Code never writes `APPROVED` unless told.
- Task numbers are global; each report ends with **For you to verify** (absolute paths) and **Cleanup**; delete old renders only after listing them.
- Reuse upstream shot recipes by reading the card AND the demo TSX; never re-implement a shot from its name; pitfall parameters must not be downgraded.

## Added in TASK-024 (EP02)
- **Judge sharpness only on full-size renders.** `render --draft` is half size at CRF 30, upscaled by the player: part of the "mist" the user saw was the draft, not the design. Haze comes from the key light, grain, vignette and a chapter wash over the whole frame; content at ≈ 0.45 opacity and translucent fills make it worse. `look: crisp` is the answer.
- **Trimming words does not lower wpm — speed and pauses do.** wpm is a rate. And in Kokoro `sentence_pause` does nothing unless `pause_per_sentence: true` (see VOICE.md).
- A miss or a server that merely left the pool is **not** a failure: neutral grey marker / `LEFT`, never coral.

## Content-quality style (TASK-032, EP01 v12 remake) — the default for EP04+
- **One anchor everyday story for the whole episode** (EP01: a busy restaurant — server = waiter, load balancer = host at the door, request = guest, health check = "are you okay?", L4/L7 = envelope vs letter). Use the same picture as the PDF guide, so video and guide teach together.
- **Problem first, then the idea, then its name:** say it in plain words, then "That's called …". One idea per scene.
- **One memory line per idea, on screen as a short tag** (graph `stamp` `place: bottom`, or a node `badge` at its first mention). The tag may say it in the story's words ("One waiter, too many guests") instead of repeating the voice.
- **A mid-video Quick check** (one FlipCard + a 3 s think-pause) after the core chapter; it reuses an interview question so the Interview corner can ask a new one.
- **Recap = 3 things to remember**, not a list of every topic. **Outro teases the next episode** with the problem it solves ("we'll fix the IP hash problem with consistent hashing").
- **Calm pace = pauses, not fewer words:** plain-language scripts use short words, so at the same voice settings they run *faster* (v12 at `sentence_pause` 0.35 measured 178 wpm vs v11's 169). Use the series value `sentence_pause: 0.55` with `pause_per_sentence: true`, and give every chapter's key idea ≥ 1 s of still (`tail` 60–110).
- *(Replaced in part from EP05 on: no PDF mention or pill at the start, see `LESSONS-EP05.md`; the badge stays.)* **Welcome line names the episode number and the free PDF guide** in the first chapter scene (with an "EP NN · <topic>" badge + a timed "Free PDF guide ↓" pill); the channel intro itself is the same clip for every episode, so it carries **no episode title**: the badge must name the topic (fresh-eyes did not learn the topic until 1:40 without it).
- **Short sentences + per-sentence synthesis = Whisper "hears" the release of the last word** as an extra word (big big, session session, a trailing "out"/"1"). Listen once; if the speech is right, add `asr:`. A trailing "…" in the lexicon does not help.
- **Restaurant badges need an `until`** when the node collects failure tags above it (the S01 503 stack ran into "waiter").
- **Final (TASK-032):** approved as is (0.55 pause, 32 s outro, v11 thumbnails). The YouTube end screen takes the outro's last 20 s, so a 6 s `tail` after the voice is enough when the card leaves the right side free. Remaking an uploaded video = a **new** upload with a fresh SRT and new chapters (all times move); export does not update `youtube\chapters.txt`, so sync it.

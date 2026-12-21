# REPORT-032 — EP01 remake v12
Task: docs/tasks/episode-1/TASK-032.md · Date: 2026-12-18 · Status: **done**. The draft was approved by message (answers in "Questions"), then `APPROVED` was written and the final v12 was exported. Nothing is committed yet; say the word for a local commit.

## Summary
- **Final (step 6):** `renders\final\ep01-load-balancer-v12.mp4`.
  - 7:52.9, 1920×1080, h264/AAC, 159 MB.
  - Audio −14.1 LUFS / −1.5 dBTP.
  - Subtitles: `youtube\captions-v12.en.srt` (139 cues).
  - `chapters.txt`: 8 chapters, 0:00 · 0:34 · 1:16 · 1:55 · 4:12 · 4:51 · 5:31 · 6:04.
  - **Outro last-frame check passed** (3 pills, none touching the card edge). Frame saved: `renders\review\ep01-load-balancer-v12-lastframe.png`.
- **upload.md (step 7) updated:**
  - v12 file names and duration, the new chapters, and the new Q2 in the description.
  - "Next: Consistent hashing (Wed Dec 23)".
  - Captions: `captions-v12.en.srt`.
  - End screen: the last 20 s (7:33–7:53).
  - Re-upload steps: v12 as a new video scheduled Sun 20 Dec, 8:30 PM Sri Lanka time; then delete the old scheduled v9 or make it private.
  - The PDF guide link https://uncodedev-org.github.io/ep01/ is live (HTTP 200 on 2026-12-18).
  - The previous file is kept as `youtube\upload-v11.md`.
- **Draft:** `ep01-load-balancer-draft.mp4`.
  - 7:52.9, 1920×1080, 16 scenes, `captions: off`.
  - Audio −14.1 LUFS / −1.5 dBTP; BGM sits 28–31 dB under the voice.
  - All `expect:` story checks pass.
  - The outro last-frame check passes on the draft: 3 pills, none clipped.
- **Script:** v12 (1,147 words) from `remake-v12\SCRIPT-DRAFT.md`.
  - New S10 is the Quick check. Old S10–S15 became S11–S16.
  - Chapters: Health checks = 04 … Interview = 07.
  - v11 `script\`, `storyboard\`, `episode.yaml`, lexicon and audio are backed up in `legacy\v11\`. Nothing deleted.
- **Restaurant story on screen:**
  - "waiter" badges (S01, S03) and "host at the door" (S04).
  - Tags "decides who serves" (S04) and "“Are you okay?”" (S11).
  - Envelope/letter row in the S12 table.
  - Quick check card with a 3 s think-hold (S10).
  - Sticky-session Q2 (S14), 3-item recap (S15).
  - S03 badge "EP 01 · Load balancing" and a timed "Free PDF guide ↓" pill.
- **Channel intro clip** replaces the S02 card.
  - Kit `ChannelIntro`; `channel.branding.intro: clip`.
  - Plays 1.5 s → 8.0 s, muted under our swell.
  - From 5.6 s the logo settles into the ring, then "UncodeDev" + "The systems behind the code."
  - Fallback when the clip is missing: logo-only sting.
- **Outro background clip** (`background: clip`): `outro-loop.mp4` loops for the whole scene, not dimmed, right side free.
  - Without the clip: orbs, as before. Old episodes' props are unchanged.
- **Engine checks:**
  - Kit tests: 214 passed (new `task032.test.ts`).
  - Typecheck: 0 errors.

## Decisions
- **`sentence_pause` 0.55, not 0.35.**
  - At 0.35 the plain-language script measured 178 wpm, faster than v11 (169).
  - 0.55 (the EP02/EP03 series value) gives 170 wpm overall.
  - Four scenes are still above 180: S01 181, S06 189, S07 197, S15 182.
- **Intro clip audio muted.** Our `swell` sfx carries the sting.
- **The intro clip is 7.9 s, not 8.0.** The last 3 frames hold the final clip frame (`Freeze`).
- **The clip intro has no episode title.** The S03 badge therefore names the topic ("EP 01 · Load balancing"); fresh-eyes did not learn the topic until 1:40 without it.
- **Outro `tail: 180`** (6 s after the voice), as in v11/EP03.
  - The outro scene is 32 s; the last 10 s after "subscribe" are free for the end screen.
  - I read "tail ≥ 20 s" as the outro length. See Question 2.
- **New kit pieces** (props-driven, tested):
  - graph `corner_pills`: the EP badge and PDF pill on graph scenes (they had no pill overlay);
  - `stamp place: bottom`;
  - FlipCards 1-card width (960 px);
  - intro `clip_from`/`clip_to`.
  - The empty-stage lint now counts corner pills.
- **`asr:` lines** on S01, S03, S08, S14.
  - The cause: with pauses after each sentence, Whisper "hears" the release of the last word as an extra word ("big big", "session, session", a trailing "out"/"1").
  - A trailing "…" in the lexicon did not stop it, so I reverted that.
  - The speech itself is correct as far as the timings show (≈ 0.1 s quiet releases). Please listen.
- **v11 `storyboard\APPROVED` moved to `legacy\v11\`**, so the v11 approval does not carry over to v12.
- **S08:** the dinner now starts on "Another orders" while the coffee is still on server 1, and r7 was dropped (a 3-way tie). The story check caught both.

## Problems
- **I cannot listen.** Please check:
  - "Un-code Dev's" (S03);
  - the S06/S07 pace;
  - the four `asr:` spots.
- **Fresh-eyes, one round, frames only** (`renders\review\fresh-eyes.md`).
  - It understood the topic and every idea in order, including the Quick check and the ending.
  - Fixed:
    - S01 "waiter" badge under the 503 stack (it now leaves at "The waiter can't keep up");
    - S15 line 2 ran past its box (shortened);
    - no topic title (the badge now names it).
  - Left (unchanged v11 scene visuals):
    - large "queue 0/4";
    - DOWN badges touching box borders;
    - "326 mod 3" origin unexplained;
    - DNS box has no lines;
    - the "dinner" tag on the wire in S08.
- **Empty-stage lint:** ≈ 17 stretches of 3–6 s remain, mostly S12/S14 while the voice explains a table row or answer card. Accepted for the draft.
- **Pre-existing uncommitted changes, not mine, left as they were:** `tools/guide/publish.mjs`, and the TASK-032 row in `docs/README.md`.

## Questions (answered 2026-12-18, draft approved by message)
- Answers: 1) keep `sentence_pause` 0.55; 2) keep the 32 s outro (tail 180), the end screen uses the last 20 s; 3) keep the v11 YouTube thumbnails (`youtube\thumbnail-1…4`, recommended `thumbnail-4-one-server.png`).
- Export still writes its 3 candidate stills to `final\thumbnail-ep01-load-balancer-v12-*.png`. They are not used for upload.
- Export did not sync the copy of `chapters.txt` in `youtube\`. I synced it by hand; the old one is `youtube\chapters-v11.txt`.

The draft questions were:
1. Pace: keep `sentence_pause` 0.55 (170 wpm), or slow S06/S07 further?
2. Outro: is a 32 s outro with 10 s after "subscribe" enough for the end screen, or do you want a literal 20 s tail (the video grows to ≈ 8:07)?
3. Thumbnails: the intro frame changed (clip instead of card). Keep the v11 YouTube thumbnail set (`youtube\thumbnail-1…4`), or make new ones?

## Watch these
- Review page: `D:\my-works\video-lab\explainer-episodes\ep01-load-balancer\renders\review\index.html`.
- Timestamps: `watch.md`. Covers restaurant labels, intro clip, EP/PDF pills, Quick check, pace, and outro pills on the loop background.
- Final: `D:\my-works\video-lab\explainer-episodes\ep01-load-balancer\renders\final\ep01-load-balancer-v12.mp4`. Picture and audio are the approved draft, now rendered at final settings.
- Last frame: `...\renders\review\ep01-load-balancer-v12-lastframe.png` (Like · Share · Subscribe).
- Upload steps: `...\renders\final\youtube\upload.md`, section "Re-upload (v9 → v12)".

## Cleanup (nothing deleted; say the word)
`D:\my-works\video-lab\explainer-episodes\ep01-load-balancer\renders\`:

| Item | Size | Note |
|---|---|---|
| `final\` v8 | 149 MB | mp4 147 MB + manifest + 3 thumbnails |
| `final\` v9 | 153 MB | mp4 152 MB |
| `final\` v10 | 143 MB | |
| `final\` v11 | 143 MB | keep until v12 is uploaded |
| `audio-draft\` | 347 MB | v12 stems; can go after the final |
| `review-task027\` | 7 MB | |
| `review-task027b\` | 6 MB | |
| `youtube\captions-v8…v11.en.srt` | | also `chapters-v11.txt` and `upload-v11.md` |
| new: `final\` v12 | 159 MB | mp4 + manifest + 3 candidate stills: keep |

Fresh-eyes frames are only in the session scratchpad.

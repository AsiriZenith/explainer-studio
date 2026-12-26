# REPORT-038: first vertical short, "One waiter, 100 guests" (draft)
Task: docs/tasks/shorts/TASK-038.md · Date: 2026-12-26 · Status: draft ready, waiting for Asiri (sections 1 to 4 done, section 5 not started)

> **Before the next episode or course run: `git switch master`.** This work is on the local branch `shorts`. Nothing is pushed.

## Summary
- The draft is ready: `short-01-one-waiter`, 1080 × 1920, 30 fps, **33.1 s**, -14.0 LUFS, true peak -1.8 dBTP.
- The seven scenes look like one take. The change at each cut is as small as between two normal frames, and the last frame flows into the first one, so it loops.
- A reviewer who saw only the frames, without sound or script, told the story correctly and explained a load balancer as "the host at the door for servers".
- All words can be read at 360 px width. Everything important is inside the safe area.
- The engine part can be used again: a next short needs a script, a storyboard and maybe one new picture.

## What is new
- **Engine:** id `short-NN-slug`, `studio new` with a short template, tall pictures in `stills`, QA, `review` and `export` (chapters, end screen and Subscribe check are left out for shorts).
- **Safe area:** one file, `packages/kit/src/theme/tall.ts`.
- **`HostStory`:** one tall picture (guests, host, waiters). A small simulation decides who goes where. The story checks of the task are `expect:` lines in the storyboard; a wrong story stops the build.
- **One take:** all scenes of the short share one timeline (`packages/kit/src/spec/oneTake.ts`). Voice, sounds and word anchors stay per scene.
- **Guards:** a wide component in a short, a tall one in an episode, captions in a short, or any other size stop the build.
- **Two small options:** `bgm.start` (skip the quiet intro of the music), and silent holds now count as pauses in the pace on the review page.

## Checks
| Check | Result |
|---|---|
| Story checks: one server gets everything and guests are lost; with the host nobody is lost, everybody meets the host first, three numbers at most 1 apart; nobody new after the light goes off | pass |
| Voice offset / music under the voice | 0.15 frames / -42.9 LUFS (as in the episodes) |
| Kit tests, Python tests, Node tests, type checks | 948 (1 skipped), 51, 6, 2: all pass |
| Reference stills of EP05 and lesson 5.6, new engine against old | 36 of 36 identical, pixel by pixel (one chapter title in motion needed extra tries, a known effect) |
| Safe area, one still per scene | nothing important outside; some guests at the edge and falling orders go under the buttons |
| 360 px width | all words readable |

## Decisions
1. **S04 changes back to the restaurant.** The voice says "you add more servers", so two servers land. On "But who goes where?" the picture is three waiters and a confused crowd, as in the approved table.
2. **Names on the screen:** besides the big words there are small names (44 px): Waiter, Server, Host. In S06 "Host" stays in the box until "Load balancer" replaces it.
3. **Pace:** the speed stays 1.0. Kokoro alone reads 220 to 250 words per minute in S03 to S07, so there are short silent holds between the sentences. With them every scene is at 161 to 180 words per minute.
4. **"home sick":** the voice said "homesick". `lexicon.yaml` gives the voice a small comma. The script text is unchanged.
5. **S01 `asr:` line:** the speech check wrote "100" for "a hundred". The words match; only the spelling of the number differs. I cannot listen, so please check it by ear.
6. **S07:** new requests pile up in front of the dark box. Nobody new reaches a server.

## Problems
- Without sound, S07 can be read as "load balancers fail". The question is only in the voice. I added no words, because the task allows only the big words.
- The intake table still warns about the pace, because it measures the voice files without the holds.
- For a one-take short, `build --scenes S03` is refused: always build all scenes (`stills --scenes` works).

## Questions
1. S04: is the change back to the waiters on "But who goes where?" all right?
2. S07: is the ending clear enough, or do you want a big "What if it fails?" there?
3. Is the time for the closing words (1.5 s after the voice) enough?

## Watch these
1. `D:\my-works\video-lab\explainer-episodes\shorts\short-01-one-waiter\renders\review\index.html`: video, scenes, and the list of moments to check (`watch.md`). Best on a phone too, in a loop.
2. `D:\my-works\video-lab\explainer-episodes\shorts\short-01-one-waiter\renders\review\safe-area\`: one picture per scene with the button areas in red. Nothing important is under red.
3. `D:\my-works\video-lab\explainer-episodes\shorts\short-01-one-waiter\renders\review\fresh-eyes.md`: what the reviewer said and what I changed.

## Cleanup
Nothing deleted.
- Short folder: about 470 MB (`build` 350 MB, `renders\review` about 70 MB, the draft video 7 MB). Everything in `build` can be made again.
- `.cache\look-regression` in the repo (not in git): about 350 MB of comparison pictures. Proposed for deletion, only with your OK.

## Next step
After your OK: section 5 of the task (final, captions file, upload text, `LESSONS-SHORTS.md`). I have not started it.

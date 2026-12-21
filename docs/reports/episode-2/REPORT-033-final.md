# REPORT-033-final — EP02 remake v4: Gate C (final)
Task: docs/tasks/episode-2/TASK-033.md, section "Gate B passed — run Gate C now" (steps 6–8) · Date: 2026-12-21 · Status: **done**, ready to upload. Nothing uploaded, nothing committed, nothing deleted.

## Summary
- **Approval:** Asiri approved the 8:38 draft (REPORT-033) by message on 2026-12-21, with no changes. I wrote `storyboard\APPROVED` (`all` + "approved by Asiri by message 2026-12-21 (REPORT-033 draft, 8:38)"). No scene was changed, and every REPORT-033 question keeps its drafted answer: `sentence_pause` 0.7, the respellings, count-off colours = count mod N, the guide's sticker hours in S11, and the StepList drift cap.
- **Final (step 6):** `make ep02-consistent-hashing --until final`. Voice, intake and align were cache hits. The final build gave 15,539 f, identical to the draft, with the same 36 lint warnings. The full render took 21 min.
  - Output: **`renders\final\ep02-consistent-hashing-v4.mp4`**: 8:38 (517.97 s), H.264 High 1080p30, AAC 192k, 85.6 MB.
  - Final vs draft: the same picture. Frames sampled at 13 points match at 44–52 dB PSNR, which is encode difference only. The length is identical.
  - **Outro last-frame check passed:** 3 pills (Like · Share · Subscribe), none clipped, right side free. Saved as `renders\review\ep02-consistent-hashing-v4-lastframe.png`.
  - Captions: `renders\final\youtube\captions-v4.en.srt` (147 cues). No burned-in captions.
  - `chapters.txt`, also in `youtube\chapters.txt`: 0:00 Hook · 0:29 The setup · 1:20 Counting off · 2:33 The clock trick · 3:22 Add and remove · 4:26 Quick check · 4:48 Fair shares · 5:50 Real world · 6:33 Interview · 7:28 Recap. The v3 list is kept as `final\chapters-v3.txt` and `youtube\chapters-v3.txt`.
- **upload.md (step 7):** rewritten for v4. The v3 file is kept as `youtube\upload-v3.md`. It contains:
  - The same title.
  - New description bullets: counting off, the clock, add/remove, unlucky spots and virtual nodes, real world and hot keys, quick check and 3 interview questions.
  - The new chapters, the PDF guide link (HTTP 200 on 2026-12-21), "Next: Caching (Sun Dec 27)" and the captions file `captions-v4.en.srt`.
  - End screen 8:18–8:38, right side only.
  - Schedule: **Wed 23 Dec 2026, 8:30 PM Sri Lanka time, as a NEW upload**, plus re-upload steps (v3 → v4).
  - Thumbnails: the v3 set is kept.
- **Docs (step 8):**
  - `LESSONS-EP02.md` § "v4 remake" covers clock vs pie, gym count-off, colour = rule and pace. It records that this remake is **the default way to make every upcoming episode**, and that Asiri runs it in Claude Code with Opus at high effort.
  - `PROJECT-CONTEXT.md` gets the same default-process note.
  - `docs/README.md`: the TASK-033 and EP02 rows.

## Decisions
- **chapters.txt was finished by hand.** `export` only lists scenes that have a `chapter:`, so its file read "0:00 Intro …" with no Quick check or Recap. I wrote the script's chapter line with the final times. Each chapter is ≥ 10 s (Quick check 22 s, Recap 70 s with the outro). The exporter is unchanged. A small engine follow-up would let label-only scenes (`label:`) and a named opening chapter come out of `export` automatically.
- **The review page shows Gate C:** `watch.md` now lists the final checks (listen spots and outro). The draft list is kept as `watch-draft.md`.
- `upload.md` notes that YouTube cannot swap a file: if v3 is already uploaded or scheduled, delete it or make it private after v4 is scheduled.

## Problems
- **True peak is −1.1 dBTP, not the −1.5 target.** Loudness is on target at −14.1 LUFS. The draft Asiri approved was also −1.1 dBTP, from the same mixer and limiter. EP01 v12 was −1.5 and EP03 −1.4. I did not re-master, because the task says the audio must be the approved draft. It is still under −1 dBTP. If you want −1.5, it takes one re-master of the audio only and a re-export as v5. Say so if you want it.
- **The thumbnails still show the old neon ring picture**, not the v4 clock. They still fit the topic.
- The listen-once speech spots from REPORT-033 are unchanged. They are listed in `watch.md`: "Un-code Dev's", "cache", "eigh", "Ee-lie", "be at six", "about one in N".
- **The first `make` call stopped at `voice`** because I ran it with the system Python, which has no `kokoro-onnx`. I re-ran it with `.venv\Scripts\python`, as documented. Nothing was written by the failed run.
- Uncommitted TASK-032/033 engine changes are still in the working tree, so the manifest records `workingTreeDirty: true`. Asked not to commit.

## Questions
1. Keep −1.1 dBTP, or re-master to −1.5 as v5?
2. Keep the v3 thumbnails, or make a clock thumbnail?
3. Commit the TASK-032/033 engine changes locally now?

## Watch these
`D:\my-works\video-lab\explainer-episodes\ep02-consistent-hashing\renders\review\index.html` (Gate C) and `renders\review\watch.md`. The main points:
- 0:00–0:45: the hook, the intro clip, and the EP/PDF pills.
- 2:33–4:20: the listen spots.
- 4:26: the quick check.
- 7:52–8:38: the outro and the end-screen space.

Video: `D:\my-works\video-lab\explainer-episodes\ep02-consistent-hashing\renders\final\ep02-consistent-hashing-v4.mp4`.
Upload steps: `D:\my-works\video-lab\explainer-episodes\ep02-consistent-hashing\renders\final\youtube\upload.md`.

## Cleanup (sizes, nothing deleted)
| Path (`…\ep02-consistent-hashing\`) | Size | Note |
|---|---|---|
| `renders\final\` v1 · v2 · v3 mp4 | 262 MB together | keep until v4 is uploaded and v3 is removed from YouTube |
| `renders\final\` v4 | 85.6 MB | new: mp4, manifest and 3 candidate stills (not used for upload) |
| `renders\audio-draft\` | 380 MB | v4 draft stems; can go now that the final passed |
| `renders\ep02-consistent-hashing-draft.mp4` · `scenes-draft\` · `qa-draft\` | 37 · 25 · 34 MB | draft outputs |
| `renders\audio\` · `scenes\` · `qa\` · `ep02-consistent-hashing.mp4` | 380 · 70 · 35 · 82 MB | final cache (v4), kept |
| `legacy\v3\` | 18 MB | v3 backup |
| `build\` | 461 MB | cache |
| `renders\review\` | 25 MB | review page, fresh-eyes frames, last frames |

## Project files to re-upload
`LESSONS-EP02.md`, `PROJECT-CONTEXT.md`, `README.md`.

## Proposed next step
Asiri uploads v4 on Wed 23 Dec, 8:30 PM SL, as a new video, then removes v3 from YouTube. After that, the v1–v3 files and the draft stems can go.

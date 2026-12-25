# Night report: finals of module 2, "Messages API" (2026-12-25)

**Lessons 2.2 to 2.8 are final (v1), and module 2 is joined with all eight lessons: 43:22.** No push, no upload, nothing of yours deleted.
**Joined video:** `D:\my-works\video-lab\explainer-episodes\ai\claude-course\_full-course\final\claude-developer-m02-v2.mp4` (captions in `youtube\` beside it). The old `m02-v1` is unchanged.

| Lesson | Length | Starts at | Loudness | Peak |
|---|---|---|---|---|
| `claude-course-02-01-life-of-one-request` (old v1, not exported again) | 6:41 | 0:00 | −14.1 LUFS | −1.0 dB |
| `claude-course-02-02-conversations-that-remember` | 5:08 | 6:40 | −14.1 LUFS | −1.3 dB |
| `claude-course-02-03-streaming` | 5:17 | 11:48 | −14.1 LUFS | −1.6 dB |
| `claude-course-02-04-ways-a-reply-can-stop` | 5:16 | 17:05 | −14.1 LUFS | −1.7 dB |
| `claude-course-02-05-images-pdfs-files` | 5:23 | 22:21 | −14.1 LUFS | −1.1 dB |
| `claude-course-02-06-errors-limits-retries` | 5:30 | 27:44 | −14.1 LUFS | −1.0 dB |
| `claude-course-02-07-where-claude-ends` | 4:59 | 33:14 | −14.1 LUFS | −1.3 dB |
| `claude-course-02-08-settings-secrets-ci` | 5:09 | 38:13 | −14.1 LUFS | −1.2 dB |
| Module 2 | 43:22 | | −14.1 LUFS | **+0.2 dB** |

Each lesson: `<lesson>\renders\final\<lesson>-v1.mp4`, captions in `renders\final\youtube\captions-v1.en.srt`.

**Checks**
- Script, voice, storyboard and word times did not change (checksums). The sound of each final is identical to its draft, sample by sample.
- Pictures: two per second compared by program (brightness), and at least 11 places per lesson looked at in colour beside the draft. Only compression noise differs, so the later engine changes did not change these lessons.
- Joined video: all 78,081 pictures are the same data as in the lessons, the sound level is the same in every second (within 0.1 dB), 811 captions.
- Kit tests 626 passed, 1 skipped; Python 47; node 5; type checks clean.

**Problems**
- **Peak of the joined file:** +0.2 dB at 10:04.6 (lesson 2.2, 3:24), a few samples long. It comes from encoding the sound again when joining; lesson 2.2 itself is fine there. No sample is cut off in the file. I cannot listen: please hear 10:00 to 10:10. Not changed; a cure would be a little headroom in `studio course`, and joining again.
- The first queue start failed at once (system Python, no Kokoro). It ran with `.venv`, in two parts (4 + 3 lessons); the failed try is in `queue-log.md`.

**Changed:** `storyboard\APPROVED` in the seven lessons; 2.2 to 2.8 in `course.yaml`. For 2.2 to 2.4 the file has your approval date, 2026-12-24, and the quote of 2026-12-25.
**`clean-lesson` (list only):** it would free 1.0 to 1.1 GB per lesson, 7.5 GB together; the finals stay. May I run it with `--yes`?

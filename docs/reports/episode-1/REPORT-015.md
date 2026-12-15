# REPORT-015 — EP01 final: UncodeDev branding, teaching fixes, upload package → v5
Task: docs/tasks/TASK-015.md · Date: 2026-12-09 · Status: done, except the music original (preview kept) · stopped at the gate: you upload

## Summary
- v5 is exported (6:15). QA passes: audio rules, VO offset under 0.2 frame, speech check on all 14 narrated scenes.
- The outro shows UncodeDev · @uncodedev, runs 20.2 s and leaves the right side free for the end screen.
- The three should-fix items, the camera cropping and the three small items are fixed.
- The upload package is in `renders\final\youtube\`; start with `upload.md`.

## Deliverables
All under `D:\my-works\video-lab\explainer-episodes\ep01-load-balancer\`:
- `renders\final\ep01-load-balancer-v5.mp4`, `manifest-ep01-load-balancer-v5.json`
- `renders\final\youtube\`: `upload.md`, `thumbnail-1..3.png`, `thumbnails-preview.png`, `captions-v5.en.srt`, `chapters.txt`
- Episode content: `episode.yaml` (`channel`), `thumbnails.json`, storyboard S03, S09, S10, S11, S12, S15.

Engine (**uncommitted**; the v5 manifest therefore records a dirty tree): `GraphCamera.tsx`, `NetworkGraph.tsx`, `network/dnsPhase.ts`,
`network/DnsSpread.tsx`, `GlowOrbIntro.tsx`, `Outro.tsx`, `thumbnail/Thumbnail.tsx`, `Root.tsx`, `spec/schema.ts`, `spec/build.ts`,
`SceneRenderer.tsx`, `studio/src/kit.ts`, `tools/studio.py`, `tools/studio/thumbnails.mjs`, `tools/templates/episode.yaml`,
`test/camera.test.ts`, `test/task015.test.ts`. Step 0 commit: `b960f41`. No push.

## Branding
- Name and handle come from `episode.yaml` `channel: {name, handle}` (also in the template).
- **End-screen safe zone:** x 1200–1860, y 120–860 on 1920×1080. The card ends near x 1155; captions sit below y 880.
- **Window:** 6:00 to 6:14. S15 is 607 frames (20.2 s; its tail went from 60 to 180 frames).

## Fixes
Before (v4) and after (v5): `renders\qa\task015\before-after.png`.

| Scene | Fix |
|---|---|
| S03 | A burst fills 4 workers and the 4-slot queue (coral `4/4`) through "feels it", with no 503. Normal traffic resumes later. |
| S09 | An extra request puts cart A on Server 3 on "shopping cart". The hash chip is narrower (two lines of arithmetic) and starts at "IP hash". A lost cart stays as a coral ✗. |
| S12 | After "At larger scale" the graph hands over to a DNS node and three active LBs; each client looks up, then connects to a different one. |
| S12 | The VIP pill shrinks and bows left during its slide, clear of both cards. |
| S11 | Both trade-off cells land on "more work per request". |
| S10 | The trace ring around Server 2 clears before it recovers. |
| Camera | The zoom is capped so the whole graph stays in frame; unit test added. |

All story checks pass unchanged.

## Music
The original was **not** fetched. `sfx-source.py` only downloads Freesound's MP3 previews, and originals need a signed-in account.
The 128 k preview stays, with the same level and loop points. To swap it: download sound 746329 while signed in and give me the file.

## Audio QA
VO −14.0 LUFS · BGM alone −29.2 to −29.8 · BGM under VO mean −43.2 · loudest moment without VO −22.7 · intro −22.7 ·
margins 28.4 dB or more · file −14.1 LUFS / −1.8 dBTP · VO offset under 0.2 frame. Kit tests 95 pass, tool tests pass.

## Independent review (changed scenes)
It ran on the first v5 render and found one must-fix (VIP pill still over "LB 1 · down") and three should-fix items (empty DNS
transition, weak S03 overload, S10 trace ring). I fixed all four and rendered v5 again. I checked the VIP, S03 and DNS fixes on
stills; the reviewer did not see the second render, and I did not view the S10 ring change.

Left as they are (minor):
- S09: about 2 s between cart A vanishing and its ✗; a request tag brushes User A's IP.
- S08: the `report` tag brushes the load balancer.
- S11: about 3 s of empty stage before the first column; the L4 trade-off text is never spoken.
- S12: the DNS end state shows no servers.
- S03: requests to the DOWN server show no failure mark.
- S03: the server card itself is not tinted during the overload; the queue and load bar carry it.

## Upload package
`D:\my-works\video-lab\explainer-episodes\ep01-load-balancer\renders\final\youtube\upload.md` holds titles, description, tags, settings,
captions, pinned comment, AI-use answer, end screen and checklist.

## Decisions made (and why)
- No node is cropped, dimmed or not. The task asked only for undimmed ones, but the review complaint was about dimmed cards.
  The cost is gentler push-ins (about 1.17 instead of 1.2–1.3 on full-width graphs), including S08.
- The VIP, S09 cart and camera rules are engine behaviour, so later episodes get them.

## Problems / risks found
- Nobody has listened to v5.
- AI-use answer "No" is my reading of YouTube's help page, which does not mention text-to-speech narration either way.

## Questions for the creative director
1. Commit the TASK-015 engine changes? yes / no
2. Upload with the preview music, or fetch the original first?

## Effort log
One session. Most time: two full renders (about 40 and 27 min). Reusable: channel branding, thumbnail tool, DNS phase, camera rule.

## For you to verify
All in `D:\my-works\video-lab\explainer-episodes\ep01-load-balancer\renders\final\ep01-load-balancer-v5.mp4` unless noted.
1. Whole video by ear: voice natural, music quiet.
2. 0:31: queue full and coral on "every user feels it".
3. 2:34: cart A appears on Server 3; the hash panel never covers a cart.
4. 4:30: VIP pill slides without covering "LB 1 · down".
5. 4:33–4:41: the DNS picture matches the sentence.
6. 6:00–6:14: name and pills readable, right side empty.
7. `…\renders\final\youtube\thumbnails-preview.png`: pick a thumbnail that reads at the small size.

## Cleanup
Deleted (about 226 MB), under `…\ep01-load-balancer\` unless noted:
- v3 video, manifest, thumbnails: 175.1 MB
- v4 frame-grab thumbnails, and the same kind from v5: 3.5 MB
- `audio\source\higgsfield\`: 8.4 MB
- `captions-v1..v3.en.srt`: under 0.1 MB
- old comparison files in `renders\qa\`: 32.6 MB
- old render logs in `D:\my-works\video-lab\explainer-studio\.cache\`: 6.6 MB

I also replaced my own first v5 render. Kept: the v4 mp4 (delete after you approve v5), other `audio\source\` originals, `legacy\script.md`.

## Proposed next step
Watch v5, then follow `upload.md`.

# REPORT-015 — feedback (creative director decisions)

Date: 2026-12-15 · Reviewer: user (creative director) · Written by: Claude (chat)

Newest feedback wins over older docs.

## Verdict

v5 (`renders/final/ep01-load-balancer-v5.mp4`, 6:15) is accepted as the content baseline.
**Do not upload v5.** Before the first upload, the channel branding must be added (TASK-016 → v6).

## Answers to REPORT-015 questions

- **Q1. Commit the engine changes?** Yes. Commit the uncommitted TASK-015 engine changes as the first step
  of TASK-016 (a separate commit, before any branding work).
- **Q2. Music: preview or original?** Keep the CC0 Freesound preview (`calm-lofi-ambient`, 128k).
  At −30 LUFS alone and −42/−43 LUFS under the voice, the quality difference is inaudible. Close this item.
- **AI-use disclosure "No" in `upload.md`.** Keep "No". The visuals are programmatic (Remotion/code).
  The voice is synthetic TTS narrating my own script, with no realistic person depicted or impersonated.
  I make the final call at upload time.

## Minor leftovers from REPORT-015

None of these block the upload. TASK-016 fixes them only if a fix is cheap (≤ ~30 min each);
otherwise list them in REPORT-016 as carried over to EP02 hardening.

- S09: ~2 s delay before ✗; tag brushes.
- S08: report tag brushes the LB.
- S11: ~3 s empty stage. The L4 trade-off is not spoken — leave the script as is.
- S12: DNS end state shows no servers.
- S03: no failure marks on DOWN nodes; card not tinted.

## Branding decisions (input for TASK-016)

- **Logo source:** `UncodeDev.png` (1254×1254, black background). No transparent or vector version exists.
  Extract the alpha from this PNG.
- **Logo "throughout the video":** use YouTube's own **Video watermark** (Studio → Customization → Branding,
  display "Entire video"). **No burned-in logo for now.**
  - **Fallback (decided in advance):** if I'm not satisfied after watching, switch to a burned-in corner
    mark (option 2). Build it now as a kit component that is **off by default** (`branding.bug.enabled: false`),
    so switching is a config change plus a re-render, not new work.
- **Intro card (~0:18–0:23):** prefer **option B, a brand sting**, but only if it feels natural for YouTube.
  This means the logo reveal is part of the card's own entrance, not a separate "channel intro" that stops the flow.
  If it does not feel natural, use **option A**: logo mark + "UncodeDev" on the card, with the series line as a subtitle.
  Claude Code picks one, renders both as stills or a short preview, and explains the choice in REPORT-016.
- **Hook first:** S01 (hook) stays before any branding. Retention matters more than the logo.
- **Outro, thumbnails, channel art:** add the logo (details in TASK-016).

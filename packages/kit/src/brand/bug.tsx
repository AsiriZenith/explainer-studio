// BrandBug (TASK-016) — OPTIONAL burned-in corner mark (episode.yaml channel.branding.bug). FALLBACK to YouTube's own video watermark: off by default.
// Fades in/out over 0.5 s; hidden during the intro, the outro and chapter titles; uses mark-noring.png (the thin ring turns to mush when small).
import React from 'react';
import { Img, staticFile, useCurrentFrame } from 'remotion';
import { DEMOTE_FRAMES } from '../chapter/timing';
import { CAPTION_SAFE } from './safe';
import type { Branding } from '../spec/schema';

export const BUG_FADE_FRAMES = 15;
export type Interval = { from: number; to: number };

/** 1 outside every hidden interval; ramps to 0 over BUG_FADE_FRAMES before an interval starts and back up after it ends */
export const bugOpacity = (frame: number, hidden: Interval[], fade = BUG_FADE_FRAMES): number => {
  let o = 1;
  for (const h of hidden) {
    const into = Math.min(1, Math.max(0, (frame - (h.from - fade)) / fade));   // 0 → 1 while approaching
    const outOf = Math.min(1, Math.max(0, (frame - h.to) / fade));              // 0 → 1 while leaving
    const inside = frame >= h.from - fade && frame < h.to + fade;
    if (inside) o = Math.min(o, frame < h.to ? 1 - into : outOf);
  }
  return o;
};

type SceneLike = { id: string; type: string; start: number; frames: number; custom?: { component: string }; chapter: { intro: boolean; demoteAt?: number } | null };
/** the intervals (episode frames) in which the bug is hidden, from the built scenes */
export const bugHiddenIntervals = (scenes: SceneLike[], hide: Branding['bug']['hide_during'], chapterTitleFrames = DEMOTE_FRAMES + 20): Interval[] => {
  const out: Interval[] = [];
  for (const s of scenes) {
    const a = s.start, b = s.start + s.frames;
    if (s.type === 'intro' && hide.includes('intro')) out.push({ from: a, to: b });
    else if (s.type === 'custom' && s.custom?.component === 'Outro' && hide.includes('outro')) out.push({ from: a, to: b });
    else if (hide.includes('chapter_title')) {
      if (s.type === 'chapter') out.push({ from: a, to: b });
      else if (s.chapter?.intro) out.push({ from: a, to: a + (s.chapter.demoteAt ?? 0) + chapterTitleFrames });
    }
  }
  return out;
};

const MARGIN = 40;
export const BrandBug: React.FC<{ bug: Branding['bug']; hidden: Interval[]; offset: number }> = ({ bug, hidden, offset }) => {
  const f = useCurrentFrame() + offset;
  if (!bug.enabled) return null;
  const o = bugOpacity(f, hidden) * bug.opacity;
  if (o <= 0.001) return null;
  const [v, h] = bug.corner.split('-') as ['top' | 'bottom', 'left' | 'right'];
  // keep clear of the caption band and of YouTube's own bottom-right overlay
  const vOffset = v === 'bottom' ? CAPTION_SAFE.bottomMargin : MARGIN;
  return <Img src={staticFile('brand/mark-noring.png')} style={{ position: 'absolute', [v]: vOffset, [h]: MARGIN, width: bug.size_px, height: bug.size_px, opacity: o }} />;
};

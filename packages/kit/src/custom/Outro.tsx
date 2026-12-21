// Outro — closing call-to-action card: GlowOrbIntro in its outro variant (series line, title, three pills landing on their words; true still to
// the end, the last 15 frames fade to black). Props come from the spec (`custom: Outro`).
import React from 'react';
import { GlowOrbIntro, type OutroAction } from '../intro/GlowOrbIntro';
import type { CustomTimeline } from './timeline';

/**
 * Activity windows (TASK-018, lint): the card's entrance (title, channel line / logo lockup, first 60f), each pill's landing (+ the swell of a `pulse` pill),
 * the orbs converging before the last still 25f, and the fade to black. Mirrors GlowOrbIntro's outro timing (tide start = sceneFrames − 15 − 25 − 30 − 30).
 */
export const timeline: CustomTimeline = (props, _fps, sceneFrames) => {
  const { actions } = props as unknown as { actions: OutroAction[] };
  const w = [{ from: 0, to: 60 }, ...actions.map((a) => ({ from: a.at, to: (a.until !== undefined ? a.until + 10 : a.at + 14) + (a.pulse ? 30 : 0) }))];
  if (sceneFrames) w.push({ from: Math.max(115, sceneFrames - 100), to: sceneFrames });
  return w;
};

export const Outro: React.FC<{ sceneFrames: number; props: Record<string, unknown> }> = ({ props }) => {
  const p = props as { series?: string; title: string; actions: OutroAction[]; channel?: { name: string; handle: string; tagline?: string; branding?: { outro_logo?: boolean } }; bgClip?: { durationS: number } };
  return <GlowOrbIntro outro series={p.series ?? ''} title={p.title} actions={p.actions} channel={p.channel} subtitle="" topics={[]} runtime="" {...(p.bgClip ? { bgClip: p.bgClip } : {})} />;
};

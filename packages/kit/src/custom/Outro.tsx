// Outro — "Next episode" card: GlowOrbIntro in its outro variant (no chips, no runtime; the subtitle is typed in on its word; true still to the end,
// the last 15 frames fade to black). Props come from the spec (`custom: Outro`).
import React from 'react';
import { GlowOrbIntro } from '../intro/GlowOrbIntro';

export const Outro: React.FC<{ sceneFrames: number; props: Record<string, unknown> }> = ({ props }) => {
  const p = props as { series?: string; episode: string; title: string; subtitle: string; subtitleAt: number };
  return <GlowOrbIntro outro series={p.series ?? ''} episode={p.episode} title={p.title} subtitle={p.subtitle} subtitleAt={p.subtitleAt} topics={[]} runtime="" />;
};

// Outro — closing call-to-action card: GlowOrbIntro in its outro variant (series line, title, three pills landing on their words; true still to
// the end, the last 15 frames fade to black). Props come from the spec (`custom: Outro`).
import React from 'react';
import { GlowOrbIntro, type OutroAction } from '../intro/GlowOrbIntro';

export const Outro: React.FC<{ sceneFrames: number; props: Record<string, unknown> }> = ({ props }) => {
  const p = props as { series?: string; title: string; actions: OutroAction[] };
  return <GlowOrbIntro outro series={p.series ?? ''} title={p.title} actions={p.actions} subtitle="" topics={[]} runtime="" />;
};

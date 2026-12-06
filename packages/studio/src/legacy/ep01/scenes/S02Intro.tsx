// S02 — Episode intro card (storyboard S02-intro.md). INTRO · glow-flyline-moves · glow-orb-ambient (GlowOrbIntro, kit #1).
// No narration, no captions. Fixed 170f (true still from f145). Runtime = generated episode length.
import React from 'react';
import { GlowOrbIntro, GLOW_ORB_INTRO_DURATION, SfxLayer, resolveSfx, type GlowOrbIntroProps } from '../../../kit';
import { EP01, scene } from '../data';

const runtime = (frames: number) => {
  const s = Math.round(frames / EP01.fps);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

export const S02_DEFAULTS: GlowOrbIntroProps = {
  series: 'System Design · Interview Prep',
  episode: 'Episode 01',
  title: 'Load Balancer',
  subtitle: 'One address in front, many servers behind',
  topics: ['Algorithms', 'Health checks', 'L4 vs L7', 'Interview Qs'],
  runtime: runtime(EP01.totalFrames),
};

export const s02Duration = () => GLOW_ORB_INTRO_DURATION;

export const S02Intro: React.FC<Partial<GlowOrbIntroProps>> = (props) => (
  <>
    <GlowOrbIntro {...S02_DEFAULTS} {...props} />
    <SfxLayer cues={resolveSfx(scene('S02'), {})} />
  </>
);

import React from 'react';
import { Composition } from 'remotion';
import { GlowOrbAmbient, GLOW_ORB_AMBIENT_DURATION } from './shots/glow-flyline-moves/GlowOrbAmbient';
import { GlowOrbIntro, GLOW_ORB_INTRO_DURATION, GLOW_ORB_INTRO_DEFAULTS } from './shots/explainer/GlowOrbIntro';

export const Root: React.FC = () => (
  <>
    {/* Untouched library demo — the quality reference */}
    <Composition id="GlowOrbAmbient" component={GlowOrbAmbient}
      durationInFrames={GLOW_ORB_AMBIENT_DURATION} fps={30} width={1920} height={1080} />
    {/* Explainer episode intro — edit defaultProps (or pass --props) per episode */}
    <Composition id="GlowOrbIntro" component={GlowOrbIntro}
      durationInFrames={GLOW_ORB_INTRO_DURATION} fps={30} width={1920} height={1080}
      defaultProps={GLOW_ORB_INTRO_DEFAULTS} />
  </>
);

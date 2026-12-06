// Series background (dark "abyss" look): teal-black gradient + key light + grain + vignette.
// Draw ONE per frame (shared base): stacking two doubles the grain and vignette (Look.tsx Stage note).
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { LOOKS, Stage } from '../fixtures/Look';
import { FONT } from '../fixtures/Polish';
import { COLORS } from '../theme/tokens';

export const SeriesStage: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ background: COLORS.bg[1], fontFamily: FONT.sans, overflow: 'hidden' }}>
    <Stage look={LOOKS.abyss} keyLight={{ x: 0.5, y: 0.0 }} fill={{ x: 0.85, y: 0.95 }} intensity={0.55} vignette={0.5} grain={0.07} />
    {children}
  </AbsoluteFill>
);

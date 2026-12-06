// GrowIn — title-demote content growth (card "Grow"): the content opens from the left (0.3 → 1), rises 30px and fades in; 20f.
// Moved from the hand-coded EP01 S04 scene into the kit (TASK-008): the SceneRenderer wraps chapter-intro graph scenes in it.
import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';

export const GrowIn: React.FC<{ at: number; children: React.ReactNode }> = ({ at, children }) => {
  const f = useCurrentFrame();
  const p = ramp(f, at, 20, EASE.out);
  return (
    <AbsoluteFill style={{
      opacity: Math.min(1, p * 1.6), transform: `translateY(${((1 - p) * 30).toFixed(2)}px)`,
      // the card's left→right reveal (0.3 → 1 of the width) as a soft-edged mask: a hard clip cut a visible
      // vertical edge through the ambient orbs (TASK-004 review F7)
      ...(p < 1 ? (() => {
        const edge = (0.3 + 0.7 * p) * 112; // % of width, overshoots so the soft edge clears the frame at p = 1
        const m = `linear-gradient(90deg, #000 ${(edge - 12).toFixed(2)}%, transparent ${edge.toFixed(2)}%)`;
        return { WebkitMaskImage: m, maskImage: m };
      })() : {}),
    }}>
      {children}
    </AbsoluteFill>
  );
};

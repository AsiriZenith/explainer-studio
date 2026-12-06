// Dev-only scaffolding: series background (abyss Stage), a static section label (the animated
// title-demote-to-label is kit #2, built in TASK-004) and a small dev note in the caption band.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { LOOKS, Stage } from '../fixtures/Look';
import { FONT } from '../fixtures/Polish';
import { COLORS, LAYOUT } from '../theme/tokens';

export const DevStage: React.FC<{
  label?: { no: string; title: string; sub?: string };
  note?: string;
  children: React.ReactNode;
}> = ({ label, note, children }) => (
  <AbsoluteFill style={{ background: COLORS.bg[1], fontFamily: FONT.sans }}>
    <Stage look={LOOKS.abyss} keyLight={{ x: 0.5, y: 0.0 }} fill={{ x: 0.85, y: 0.95 }} intensity={0.55} vignette={0.5} grain={0.07} />
    {children}
    {label && (
      <div style={{ position: 'absolute', left: LAYOUT.sectionLabel.x, top: LAYOUT.sectionLabel.y, display: 'flex', alignItems: 'baseline', whiteSpace: 'nowrap' }}>
        <span style={{ fontSize: 36, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: COLORS.ink2 }}>
          {label.no} / {label.title}
        </span>
        {label.sub && <span style={{ fontSize: 40, fontWeight: 600, color: COLORS.teal, marginLeft: 14 }}>· {label.sub}</span>}
      </div>
    )}
    {note && (
      <div style={{ position: 'absolute', left: 0, right: 0, top: 960, textAlign: 'center', fontFamily: FONT.mono, fontSize: 32, color: COLORS.ink3 }}>
        {note}
      </div>
    )}
  </AbsoluteFill>
);

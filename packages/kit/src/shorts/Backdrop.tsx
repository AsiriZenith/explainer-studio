// Shorts motion kit (TASK-040): a living background. Three soft glows (teal, blue, gold) breathe and drift, small motes rise, both with a little
// parallax against the camera, so no frame of a short is ever still. Deterministic.
import React from 'react';
import { alpha } from '../fixtures/Look';
import { TALL } from '../theme/tall';
import { COLORS } from '../theme/tokens';

const rnd = (i: number, k: number) => { const v = Math.sin(i * 127.1 + k * 311.7 + 74.7) * 43758.5453; return v - Math.floor(v); };

export const ShortsBackdrop: React.FC<{ f: number; cameraX?: number; cameraScale?: number; gold?: string; /** the two large glows */ colors?: [string, string] }> = ({ f, cameraX = 0, cameraScale = 1, gold = '#e2c43c', colors = [COLORS.teal, COLORS.blue] }) => {
  const orbs = [{ x: 190, y: 560, r: 620, c: colors[0], a: 0.17, p: 71 }, { x: 930, y: 1180, r: 660, c: colors[1], a: 0.17, p: 89 }, { x: 320, y: 1690, r: 560, c: gold, a: 0.08, p: 61 }];
  return (
    <svg width={TALL.w} height={TALL.h} style={{ position: 'absolute', inset: 0 }}>
      <defs>{orbs.map((o, i) => <radialGradient key={i} id={`shortOrb${i}`}><stop offset="0" stopColor={o.c} stopOpacity={1} /><stop offset="1" stopColor={o.c} stopOpacity={0} /></radialGradient>)}</defs>
      <g transform={`translate(${(cameraX * 0.35).toFixed(2)} 0) translate(540 960) scale(${(1 + (cameraScale - 1) * 0.4).toFixed(4)}) translate(-540 -960)`}>
        {orbs.map((o, i) => <circle key={i} cx={o.x + 70 * Math.sin(f / o.p + i * 2)} cy={o.y + 90 * Math.cos(f / (o.p * 1.3) + i)} r={o.r * (1 + 0.06 * Math.sin(f / 23 + i * 2.1))} fill={`url(#shortOrb${i})`} opacity={o.a} />)}
        {Array.from({ length: 34 }, (_, i) => {
          const speed = 0.7 + 1.4 * rnd(i, 2), y = TALL.h - ((((rnd(i, 1) * TALL.h + f * speed) % TALL.h) + TALL.h) % TALL.h);
          return <circle key={i} cx={rnd(i, 3) * TALL.w + 18 * Math.sin(f / 27 + i)} cy={y} r={2 + 3.5 * rnd(i, 4)} fill={alpha(COLORS.tealHi, 0.1 + 0.22 * rnd(i, 5))} />;
        })}
      </g>
    </svg>
  );
};

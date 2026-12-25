// ThreeSigns: somebody walks along a path with three signs. Each sign asks one short question, and behind it stands the thing that answers it: the oven, the open door, the recipe book.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { BackDoor, Crate, Oven, RecipeBook } from './cookThings';
import { SIGNS, signsWindows, type ThreeSignsProps } from './cookModel';
import { Walker } from './doorThings';
import { ROUND, bump } from './flowShared';
import { Badge } from './hotelThings';
import { Skyline } from './taxiThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => signsWindows(props as unknown as ThreeSignsProps);

export const ThreeSigns: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as ThreeSignsProps, f = useCurrentFrame(), c = usePalette(), G = SIGNS, S = G.sign, on = (at: number, len = 16) => ramp(f, at, len, EASE.out), go = [p.walkAt, p.signs[1].at - 34, p.signs[2].at - 34].map((a) => ramp(f, a, 40, EASE.smooth)), stops = [-90, ...G.xs.map((x) => x + G.post - 6)], wx = stops[0] + go.reduce((a, k, i) => a + k * (stops[i + 1] - stops[i]), 0), moving = go.some((k) => k > 0.02 && k < 0.97);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <Skyline y={G.floor} opacity={0.5} /><path d={`M 72 ${G.floor} H 1848`} stroke={mixHex(c.structure, c.bg[2], 0.3)} strokeWidth={14} {...ROUND} /><path d={`M 96 ${G.floor} H 1824`} stroke={c.ink} strokeWidth={5} strokeDasharray="34 30" opacity={0.5} {...ROUND} />
        {p.signs.map((s, i) => { const x = G.xs[i], up = ramp(f, p.signsAt + 7 * i, 20, EASE.out), now = on(s.at, 14), yes = on(s.yesAt, 18), px = x + G.post, h = Math.max(bump(f, s.at, 44), bump(f, s.yesAt, 50), s.hintAt === undefined ? 0 : bump(f, s.hintAt, 50)), ax = x + G.art.dx, hint = s.hintAt === undefined ? 0 : on(s.hintAt, 20), half = Math.max(yes, 0.5 * hint), o = 0.16 + 0.84 * half, y = G.floor - 6; return <g key={i} opacity={up} transform={`translate(0 ${(40 * (1 - up)).toFixed(1)})`} {...ROUND}>
          <path d={`M ${px} ${S.y + S.h} V ${G.floor - 6}`} stroke={mixHex(c.structure, c.ink, 0.3)} strokeWidth={17} />
          <g opacity={o} transform={`translate(0 ${(-16 * bump(f, s.yesAt, 30)).toFixed(1)})`}>{s.art === 'oven' ? <Oven x={ax} y={y} s={1.18} on={yes} hot={h} /> : s.art === 'door' ? <g><BackDoor x={ax} y={y} s={0.9} open={0.25 + 0.75 * half} hot={h} id={`sign-door-${i}`} /><Crate x={ax + 30} y={y} s={0.76 * (0.5 + 0.5 * half)} what="food" opacity={half} /></g> : <RecipeBook x={ax} y={y - 184} s={2.05} hot={Math.max(0.3 * yes, h)} />}</g>
          <rect x={x - S.w / 2} y={S.y} width={S.w} height={S.h} rx={20} fill={mixHex(c.surface, c.activeSoft, now)} stroke={mixHex(mixHex(c.structure, c.ink2, 0.2), c.activeHi, Math.max(h, 0.6 * now))} strokeWidth={8 + 3 * h} />{now < 0.99 && <SvgText x={x} y={S.y + S.h / 2 + 2} size={96} weight={700} fill={c.ink2} opacity={1 - now} halo={false}>?</SvgText>}{s.lines.map((l, j) => <SvgText key={l} x={x} y={S.y + S.h / 2 + (j - (s.lines.length - 1) / 2) * S.line + 2} size={S.size} weight={700} opacity={now} halo={false}>{l}</SvgText>)}
          <Badge x={x + S.w / 2 - 8} y={S.y + 6} is="ok" k={ramp(f, s.yesAt, 14, EASE.overshoot)} r={42} /><SvgText x={ax} y={G.name.y} size={G.name.size} weight={700} fill={c.activeHi} opacity={yes} halo={false}>{s.name}</SvgText></g>; })}
        <Walker x={wx} y={G.floor - 2} s={G.walker.s} hair="short" tone="a" side={1} arm={0.55 * Math.max(...p.signs.map((s) => bump(f, s.yesAt, 50)))} step={moving ? f / 3.4 : 0} happy={0.8} opacity={on(p.walkAt, 8)} />
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

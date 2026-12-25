// PoliteRuns: "Answer only with JSON" is a polite request. Thirty nights, one tick for each night that went well, and one night that did not.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { OrderNote, creamOf } from './cakeThings';
import { mixHex } from './color';
import { Label, place } from './exampleThings';
import { Check, Cross, bump } from './flowShared';
import { RUNS, type PoliteRunsProps } from './formModel';
import { frameWindows } from './keyModel';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => { const p = props as unknown as PoliteRunsProps; return [...frameWindows(p), { from: p.runs.fillAt, to: p.runs.fillAt + 2 * p.runs.count + 12 }]; };

export const PoliteRuns: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as PoliteRunsProps, f = useCurrentFrame(), c = usePalette(), N = RUNS, T = N.note, C = N.cell, q = p.runs, k0 = ramp(f, p.at, 18, EASE.out), bad = ramp(f, q.badAt, 14, EASE.overshoot), st = ramp(f, p.stamp.at, 14, EASE.overshoot), pl = ramp(f, p.please.at, 16, EASE.out), every = ramp(f, p.every.at, 16, EASE.out), most = ramp(f, p.most.at, 16, EASE.out), mid = T.x + T.w / 2;
  const done = Array.from({ length: q.count }, (_, i) => i).filter((i) => i + 1 !== q.bad && f >= q.fillAt + 2 * i + 4).length, moon = creamOf(c);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <OrderNote x={T.x} y={T.y + 40 * (1 - k0)} w={T.w} h={T.h} lines={p.lines.map((t) => ({ text: t }))} size={T.size} line={T.line} top={118} opacity={k0} tilt={-2} hot={bump(f, p.at + 8, 50)} />
        <g transform={place(T.x + T.w - 150, T.y - 4, 1, -5)}><Label x={0} y={0} text={p.stamp.text} tone={c.activeHi} size={52} k={st} /></g>
        {pl > 0.01 && <g opacity={pl} transform={`translate(0 ${(20 * (1 - pl)).toFixed(2)})`}><rect x={T.x + T.w - 330} y={T.y + T.h - 46} width={282} height={84} rx={30} fill={c.surface} stroke={c.ink2} strokeWidth={6} /><SvgText x={T.x + T.w - 189} y={T.y + T.h - 3} size={52} weight={700} fill={c.ink} halo={false}>{p.please.text}</SvgText></g>}
        {/* the count */}
        {most > 0.01 && <g opacity={most}><SvgText x={mid} y={676} size={N.big} weight={700} fill={bad > 0.4 ? c.fail : c.activeHi} halo={false}>{`${done} of ${q.count}`}</SvgText><SvgText x={mid} y={790} size={60} weight={700} fill={c.ink} opacity={1 - every} halo={false}>{p.most.text}</SvgText><SvgText x={mid} y={790} size={60} weight={700} fill={c.ink} opacity={every} halo={false}>{p.every.text}</SvgText></g>}
        {/* the runs */}
        <SvgText x={N.x + (N.cols * (C.w + C.gap) - C.gap) / 2} y={186} size={44} weight={600} fill={c.ink2} opacity={ramp(f, q.at, 16, EASE.out)} halo={false}>{q.title}</SvgText>
        {Array.from({ length: q.count }, (_, i) => { const x = N.x + (i % N.cols) * (C.w + C.gap), y = N.y + Math.floor(i / N.cols) * (C.h + C.gap), k = ramp(f, q.at + i, 14, EASE.out), no = i + 1 === q.bad, seen = ramp(f, q.fillAt + 2 * i, 12, EASE.out), t = no ? 0 : seen, fail = no && bad > 0.4, wave = bump(f, p.every.at + i, 26); return k <= 0.01 ? null : <g key={i} opacity={k * (no ? 1 : 1 - 0.35 * bad)} transform={place(x + C.w / 2, y + C.h / 2, no ? 1 + 0.12 * bad : 1)}><rect x={-C.w / 2} y={-C.h / 2} width={C.w} height={C.h} rx={18} fill={fail ? mixHex(c.fail, c.bg[2], 0.75) : mixHex(c.structure, c.bg[2], 0.78 - 0.2 * t - 0.2 * wave)} stroke={fail ? c.fail : mixHex(c.structure, c.ok, t)} strokeWidth={fail ? 7 : 5} strokeDasharray={fail ? '16 11' : undefined} />
          <path transform="translate(-38 -20) scale(0.42)" d="M 6 -50 a 52 52 0 1 0 44 78 a 42 42 0 0 1 -44 -78 Z" fill={moon} opacity={0.9} />{t > 0.01 && <g opacity={t}><Check x={20} y={16} s={1.35} w={10} /></g>}{no && bad > 0.01 && <g opacity={Math.min(1, bad)}><Cross x={24} y={14} s={1.6} w={12} /></g>}{no && bad < 0.99 && <path d="M -4 16 h .1 M 22 16 h .1 M 48 16 h .1" stroke={c.ink2} strokeWidth={13} strokeLinecap="round" opacity={(1 - Math.min(1, bad)) * seen} />}</g>; })}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

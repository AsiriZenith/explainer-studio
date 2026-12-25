// RipeApples: three red apples teach a child the word "ripe". Then a green pear, ripe too. The child says no, because the red has run into its thoughts.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { RIPE, type RipeApplesProps } from './exampleModel';
import { APPLE_RED, Apple, Cloud, Label, PEAR_GREEN, Pear } from './exampleThings';
import { bump, lerp } from './flowShared';
import { Badge, Person } from './hotelThings';
import { frameWindows } from './keyModel';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => frameWindows(props);
const soft = (f: number, at: number, len: number) => ramp(f, at, len, EASE.smooth);

export const RipeApples: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as RipeApplesProps, f = useCurrentFrame(), c = usePalette(), R = RIPE, A = R.apple, K = R.child, C = R.cloud;
  const mv = soft(f, p.pear.at - 12, 28), s = lerp(A.first.s, A.then.s, mv), ay = (k: number) => R.floor - 104 * k - 4, pk = ramp(f, p.pear.at, 24, EASE.out), py = R.floor - 146 * R.pear.s - 4, no = ramp(f, p.pear.noAt, 14, EASE.overshoot), drain = ramp(f, p.drainAt, 70, EASE.linear), red = soft(f, p.drainAt + 22, 60), know = ramp(f, p.learnedAt, 14, EASE.out), share = soft(f, p.shareAt, 26), stuck = Math.max(bump(f, p.stuckAt, 50), bump(f, p.learnedAt, 40)), shake = f >= p.pear.noAt - 14 && f < p.pear.noAt + 34 ? 15 * Math.sin((f - p.pear.noAt + 14) / 3.8) * (1 - (f - p.pear.noAt + 14) / 48) : 0;
  const cloud = ramp(f, p.wordAt, 18, EASE.out), at = (i: number) => lerp(A.first.x[i], A.then.x[i], mv);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <path d={`M 96 ${R.floor + 6} H 1290`} stroke={c.ink} strokeWidth={16} strokeLinecap="round" /><path d={`M 180 ${R.floor + 14} v 44 M 1206 ${R.floor + 14} v 44`} stroke={mixHex(c.ink, c.bg[2], 0.35)} strokeWidth={16} strokeLinecap="round" />
        <Person x={K.x + shake} y={K.y} s={K.s} hair="short" tone="a" happy={lerp(0.8, -0.3, no)} opacity={ramp(f, p.child.at, 20, EASE.out)} />
        <Cloud x={C.x} y={C.y} w={C.w} h={C.h} k={cloud} tail={{ x: K.x + 40, y: K.y - 116 }} id="ripeCloud" red={red} edge={mixHex(c.ink2, c.activeHi, stuck)}><g transform={`scale(${(1 + 0.07 * stuck).toFixed(4)})`}><SvgText x={0} y={4} size={C.size} weight={700} fill={c.ink} opacity={1 - know} halo={false}>{`${p.word} = ?`}</SvgText><SvgText x={0} y={4} size={C.size} weight={700} fill="#ffffff" opacity={know} halo={false}>{`${p.word} = ${p.learned}`}</SvgText></g></Cloud>
        {p.apples.map((a, i) => { const k = ramp(f, a.at, 20, EASE.overshoot), x = at(i), l = ramp(f, a.okAt, 14, EASE.overshoot), hot = p.pulses.reduce((m, q) => Math.max(m, bump(f, q + 5 * i, 40)), 0); return k <= 0.01 ? null : <g key={i}><Apple x={x} y={ay(s) - 130 * (1 - k)} s={s} opacity={Math.min(1, 2 * k)} ring={share} /><g opacity={Math.min(1, l)}><path d={`M ${x} ${ay(s) - 128 * s} V ${ay(s) - 128 * s - 38}`} stroke={c.ink2} strokeWidth={6} /></g><Label x={x} y={ay(s) - 128 * s - 78} text={p.word} tone={c.activeHi} size={lerp(R.label * 1.2, R.label, mv)} k={l * (1 + 0.12 * hot)} /></g>; })}
        {share > 0.01 && <path d={`M ${at(0) + 120 * s} ${ay(s)} H ${at(1) - 120 * s} M ${at(1) + 120 * s} ${ay(s)} H ${at(2) - 120 * s}`} stroke={APPLE_RED} strokeWidth={9} strokeLinecap="round" opacity={share} />}
        {pk > 0.01 && <g><Pear x={R.pear.x} y={py - 160 * (1 - pk)} s={R.pear.s} opacity={pk} turn={5 * Math.sin(f / 14) * bump(f, p.pear.softAt, 44)} />{[[-150, -130], [188, -60], [-176, 60]].map(([dx, dy], i) => { const t = bump(f, p.pear.softAt + 9 * i, 46); return t <= 0.01 ? null : <path key={i} d={`M ${R.pear.x + dx} ${py + dy - 30 * t} v ${60 * t} M ${R.pear.x + dx - 30 * t} ${py + dy} h ${60 * t}`} stroke={PEAR_GREEN} strokeWidth={9} strokeLinecap="round" />; })}
          <Label x={R.pear.x} y={py - 296} text={`${p.word}?`} tone={no > 0.4 ? c.fail : c.activeHi} size={R.label} k={ramp(f, p.pear.askAt, 14, EASE.overshoot)} /><Badge x={R.pear.x + 128} y={py - 296} is="fail" k={no} r={46} /></g>}
        {drain > 0 && drain < 1 && Array.from({ length: 15 }, (_, i) => { const t = (f - p.drainAt - 3 * i) / 34; if (t <= 0 || t >= 1) return null; const e = EASE.smooth(t), x0 = at(i % 3) + [0, 40, -40, 20, -20][i % 5], y0 = ay(s) - 40; return <circle key={i} cx={lerp(x0, C.x - 160 + 26 * (i % 9), e)} cy={lerp(y0, C.y + 40, e) - 170 * Math.sin(Math.PI * e)} r={lerp(20, 12, e)} fill={APPLE_RED} opacity={Math.min(1, 5 * t, 5 * (1 - t))} />; })}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

// EffortDial: one large dial with the five effort levels. The needle turns on the words, and three bars beside it grow with it (thinking, tool calls, checking).
// DialFace is the dial alone; RoutePlan uses it small. The dial is a setting of your app, so it is blue and teal, never orange.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { ROUND, bump, inOut } from './flowShared';
import { DIAL, LEVELS, dialAngle, dialValue, dialWindows, type DialProps } from './effortModel';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => dialWindows(props as unknown as DialProps);

const pol = (x: number, y: number, r: number, a: number) => ({ x: x + r * Math.cos(a), y: y - r * Math.sin(a) });
/** `lit` 0..1 per level = its name is known; without `lit` the face carries no names */
export const DialFace: React.FC<{ x: number; y: number; r: number; value: number; lit?: number[]; label?: number; hub?: string }> = ({ x, y, r, value, lit, label = 46, hub }) => {
  const c = usePalette(), w = r * 0.15, a0 = dialAngle(0), a1 = dialAngle(4), av = dialAngle(value), arc = (a: number, b: number, rr: number) => { const p = pol(x, y, rr, a), q = pol(x, y, rr, b); return `M ${p.x.toFixed(2)} ${p.y.toFixed(2)} A ${rr} ${rr} 0 ${a - b > Math.PI ? 1 : 0} 1 ${q.x.toFixed(2)} ${q.y.toFixed(2)}`; };
  const tip = pol(x, y, r * 0.8, av), l = pol(x, y, r * 0.075, av + Math.PI / 2), m = pol(x, y, r * 0.075, av - Math.PI / 2);
  return (
    <g>
      <path d={arc(a0, a1, r)} fill="none" stroke={c.soft} strokeWidth={w} strokeLinecap="round" />
      {value > 0.02 && <path d={arc(a0, av, r)} fill="none" stroke={c.active} strokeWidth={w} strokeLinecap="round" />}
      <path d={arc(a0, a1, r + w * 0.85)} fill="none" stroke={c.structure} strokeWidth={Math.max(3, r * 0.012)} strokeLinecap="round" />
      {LEVELS.map((n, i) => {
        const a = dialAngle(i), k = lit ? lit[i] : 1, on = Math.max(0, 1 - Math.abs(value - i) * 1.6) * k, p = pol(x, y, r, a), t = pol(x, y, r + w * 0.85 + label * 0.95, a), anchor = i < 2 ? 'end' : i > 2 ? 'start' : 'middle';
        return (
          <g key={n}>
            <circle cx={p.x} cy={p.y} r={w * 0.3} fill={mixHex(c.structure, c.ink, on)} opacity={0.45 + 0.55 * k} />
            {lit && <SvgText x={t.x + (i < 2 ? 12 : i > 2 ? -12 : 0)} y={t.y} size={label * (1 + 0.16 * on)} weight={700} mono anchor={anchor} fill={mixHex(c.ink2, c.activeHi, on)} opacity={k} halo={false}>{n}</SvgText>}
          </g>
        );
      })}
      <path d={`M ${l.x} ${l.y} L ${tip.x} ${tip.y} L ${m.x} ${m.y} Z`} fill={c.ink} stroke={c.ink} strokeWidth={r * 0.02} {...ROUND} />
      <circle cx={x} cy={y} r={r * (hub ? 0.24 : 0.13)} fill={c.surface} stroke={c.ink} strokeWidth={r * 0.028} />
      {hub && <SvgText x={x} y={y + 2} size={r * 0.125} weight={700} fill={c.ink} halo={false}>{hub}</SvgText>}
    </g>
  );
};

export const EffortDial: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as DialProps, f = useCurrentFrame(), c = usePalette(), v = dialValue(p, f), D = DIAL, B = D.bars, named = ramp(f, p.nameAt, 20, EASE.out), lit = p.steps.map((a) => ramp(f, a, 16, EASE.out));
  // while the levels are named one after the other, a light runs along the dial
  const run = Math.max(0, ...p.steps.map((a) => bump(f, a, 30))), n = p.not;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, opacity: ramp(f, 0, 18, EASE.out) }}>
        <g opacity={0.4 + 0.6 * named}><DialFace x={D.x} y={D.y} r={D.r} value={v} lit={lit} label={50} hub={named > 0.5 ? p.name : ''} /></g>
        {p.steps.map((a, i) => { const q = pol(D.x, D.y, D.r, dialAngle(i)), b = bump(f, a, 30); return b > 0 ? <circle key={i} cx={q.x} cy={q.y} r={24 + 26 * (f - a) / 30} fill="none" stroke={c.activeHi} strokeWidth={6} opacity={b * run} /> : null; })}
        {n && f >= 0 && f < n.until + 14 && (() => { const o = 1 - ramp(f, n.until, 12, EASE.swift), k = ramp(f, n.at, 18, EASE.out); return (
          <g opacity={o}>
            {Array.from({ length: 9 }, (_, i) => { const q = ramp(f, 2 + i * 4, 16, EASE.out); return <rect key={i} x={B.x + 170 + ((i * 7) % 5) * 5} y={560 - i * 20 - (1 - q) * 60} width={230} height={17} rx={4} fill={mixHex(c.ink, c.bg[2], 0.12 + (i % 2) * 0.14 + 0.4 * k)} opacity={q} />; })}
            <SvgText x={B.x + 292} y={640} size={46} weight={700} fill={mixHex(c.ink, c.ink2, k)} halo={false}>{n.text}</SvgText>
            <path d={`M ${B.x + 130} 600 L ${B.x + 130 + 320 * k} ${600 - 250 * k}`} stroke={c.ink} strokeWidth={12} opacity={k > 0.01 ? 1 : 0} {...ROUND} />
          </g>); })()}
        {(() => { // before the bars: the level the needle stands on, large
          const from = Math.max(p.not?.until ?? 0, p.steps[0]), o = ramp(f, from, 16, EASE.out) * (p.bars.length ? 1 - ramp(f, p.bars[0].at - 10, 12, EASE.swift) : 1), x = B.x + B.w / 2;
          return o <= 0.01 ? null : <g opacity={o}><SvgText x={x} y={420} size={48} weight={700} fill={c.ink2} halo={false}>{p.name}</SvgText><SvgText x={x} y={530} size={146} weight={700} mono fill={c.activeHi} halo={false}>{LEVELS[Math.round(v)]}</SvgText></g>;
        })()}
        {p.bars.map((b, i) => {
          const k = ramp(f, b.at, 20, EASE.out), y = B.y + i * B.step, grow = k * (0.12 + 0.88 * (v / 4)), hot = bump(f, b.at, 40);
          return k <= 0.01 ? null : (
            <g key={b.name} opacity={k} transform={`translate(${(1 - k) * 40} 0)`}>
              <SvgText x={B.x} y={y - 38} size={44} weight={700} anchor="start" fill={mixHex(c.ink, c.activeHi, hot)} halo={false}>{b.name}</SvgText>
              <rect x={B.x} y={y} width={B.w} height={B.h} rx={14} fill={c.soft} />
              <rect x={B.x} y={y} width={B.w * grow} height={B.h} rx={14} fill={c.active} />
            </g>
          );
        })}
        {p.says.map((s) => { const o = f >= s.at ? inOut(f, s.at, s.until) : 0; return o <= 0.01 ? null : <SvgText key={s.text} x={D.x} y={D.says + (1 - ramp(f, s.at, 16, EASE.out)) * 16} size={D.size} weight={700} fill={s.quote ? c.ink : c.activeHi} opacity={o} halo={false}>{s.quote ? `“${s.text}”` : s.text}</SvgText>; })}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

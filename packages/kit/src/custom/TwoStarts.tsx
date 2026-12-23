// TwoStarts: the four vehicles on four steps, from the smallest to the strongest. A marker starts small and moves up when the test fails, or starts strong and moves down.
// Then the effort dial: turn it before you move to another step.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { DialFace } from './EffortDial';
import { levelNo } from './effortModel';
import { Check, Cross, ROUND, bump, inOut, lerp } from './flowShared';
import { STARTS, VEHICLES, dialAt, pinY, startsWindows, stepTop, stepX, type StartsProps } from './vehicleModel';
import { Vehicle } from './vehicles';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => startsWindows(props as unknown as StartsProps);

export const TwoStarts: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as StartsProps, f = useCurrentFrame(), c = usePalette(), S = STARTS, m0 = p.moves[0], D = p.dial, dk = D ? ramp(f, D.at, 18, EASE.out) : 0, glow = Math.max(0, ...p.pulses.map((a) => bump(f, a, 44)));
  const idx = p.moves.filter((m) => f >= m.at).length - 1, m = p.moves[Math.max(0, idx)], prev = p.moves[idx - 1], fresh = m.fresh || !prev, k = ramp(f, m.at, S.hop, EASE.smooth), next = p.moves[idx + 1], away = next?.fresh ? 1 - ramp(f, Math.min(next.at - 14, Math.max(m.at + S.hop, ...p.paths.map((x) => x.until).filter((u) => u < next.at))), 12, EASE.swift) : 1;
  const px = fresh ? stepX(m.to) : lerp(stepX(prev.to), stepX(m.to), k), py = fresh ? pinY(m.to) - (1 - k) * 50 : lerp(pinY(prev.to), pinY(m.to), k) - 70 * Math.sin(Math.PI * k), on = (f >= m0.at ? 1 : 0) * (fresh ? k : 1) * away, n = fresh ? m.to : lerp(prev.to, m.to, k);
  const mark = p.marks.find((x) => f >= x.at && f < x.until + 10);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {VEHICLES.map((v, i) => { const e = ramp(f, i * 5, 22, EASE.out), hot = Math.max(0, 1 - Math.abs(n - i) * 1.4) * on, y = stepTop(i), col = mixHex(c.structure, c.active, hot); return (
          <g key={v} opacity={e} transform={`translate(0 ${(1 - e) * 60})`}>
            <rect x={stepX(i) - S.w / 2} y={y} width={S.w} height={S.base - y} rx={14} fill={mixHex(c.surface, c.activeSoft, hot)} stroke={col} strokeWidth={5} />
            <g transform={`translate(${stepX(i)} ${y - 3}) scale(${S.s[v]})`}><Vehicle kind={v} color={mixHex(c.structure, c.activeHi, hot)} loadColor={c.ink2} turn={0} lift={0.6} /></g>
            {(i === 0 || i === 3) && <SvgText x={stepX(i)} y={S.base - 46} size={46} weight={700} fill={c.ink} halo={false}>{p.ends[i ? 1 : 0]}</SvgText>}
          </g>); })}
        {D?.ghost && f >= D.ghost.at && (() => { const g = ramp(f, D.ghost.at, 30, EASE.smooth), a = { x: px - 30, y: py - 30 }, b = { x: stepX(D.ghost.to) + 20, y: pinY(D.ghost.to) - 20 }; return <g opacity={0.85}><path d={`M ${a.x} ${a.y} Q ${(a.x + b.x) / 2} ${Math.min(a.y, b.y) - 90} ${b.x} ${b.y}`} pathLength={1} fill="none" stroke={c.ink2} strokeWidth={7} strokeDasharray="0.045 0.03" {...ROUND} opacity={g} /><g opacity={g}><circle cx={b.x - 6} cy={b.y - 26} r={30} fill={c.surface} stroke={c.ink2} strokeWidth={5} /><SvgText x={b.x - 6} y={b.y - 24} size={40} weight={700} fill={c.ink2} halo={false}>?</SvgText></g></g>; })()}
        {on > 0.01 && <g opacity={on} transform={`translate(${px} ${py}) scale(${1 + 0.12 * glow})`} stroke={c.activeHi} strokeWidth={6} {...ROUND}>
          <path d="M 0 0 C -18 -28 -40 -44 -40 -70 A 40 40 0 0 1 40 -70 C 40 -44 18 -28 0 0 Z" fill={mark?.is === 'fail' ? c.surface : c.active} stroke={mark?.is === 'fail' ? c.fail : c.activeHi} strokeDasharray={mark?.is === 'fail' ? '10 8' : undefined} />
          {!mark && <circle cx={0} cy={-70} r={14} fill={c.bg[2]} stroke="none" />}
          {mark?.is === 'test' && [0, 1, 2].map((i) => <circle key={i} cx={-18 + i * 18} cy={-70} r={7} fill={c.bg[2]} stroke="none" opacity={0.35 + 0.65 * Math.max(0, Math.sin((f - mark.at) * 0.35 - i))} />)}
          {mark?.is === 'ok' && <Check x={0} y={-69} s={0.95} w={9} color={c.bg[2]} />}
          {mark?.is === 'fail' && <Cross x={0} y={-70} s={0.95} w={9} />}
        </g>}
        {p.paths.map((x) => { const a = f >= x.whenAt ? inOut(f, x.whenAt, x.until) : 0, b = ramp(f, x.thenAt, 16, EASE.out); return a <= 0.01 ? null : <g key={x.when} opacity={a}><SvgText x={S.text.x} y={240} size={S.text.when} weight={600} anchor="start" fill={c.ink} halo={false}>{x.when}</SvgText><SvgText x={S.text.x + (1 - b) * -20} y={340} size={S.text.then} weight={700} anchor="start" fill={c.activeHi} opacity={b} halo={false}>{x.then}</SvgText></g>; })}
        {D && dk > 0.01 && <g opacity={dk}><DialFace x={520} y={470} r={222} value={dialAt(p, f, levelNo)} lit={[1, 1, 1, 1, 1]} label={36} hub="effort" /></g>}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

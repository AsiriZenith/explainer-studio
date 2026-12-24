// CacheClock: how long the cache lives. The ring runs down; every use puts it back to the full time. Beside it a longer clock that costs more to write.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { DIAL2, clockWindows, minutesLeft, mmss, type ClockProps } from './cachingModel';
import { mixHex } from './color';
import { OpenBook, RowSign } from './deskThings';
import { ROUND, bump, lerp } from './flowShared';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => clockWindows(props as unknown as ClockProps);
const arc = (x: number, y: number, r: number, k: number) => { const a = -Math.PI / 2 + 2 * Math.PI * Math.min(0.9999, Math.max(0.0001, k)); return `M ${x} ${y - r} A ${r} ${r} 0 ${k > 0.5 ? 1 : 0} 1 ${(x + r * Math.cos(a)).toFixed(2)} ${(y + r * Math.sin(a)).toFixed(2)}`; };

export const CacheClock: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as ClockProps, f = useCurrentFrame(), c = usePalette(), A = DIAL2.a, B = DIAL2.b, left = minutesLeft(p, f), k = left / p.minutes, on = ramp(f, p.at, 20, EASE.out), lk = ramp(f, p.long.at, 20, EASE.out), hit = Math.max(0, ...p.uses.map((u) => bump(f, u, 30))), ck = ramp(f, p.cost.at, 30, EASE.out), max = Math.max(...p.cost.values);
  const ticks = (d: { x: number; y: number; r: number }, n: number) => Array.from({ length: n }, (_, i) => { const a = (2 * Math.PI * i) / n; return `M ${(d.x + (d.r - 34) * Math.sin(a)).toFixed(1)} ${(d.y - (d.r - 34) * Math.cos(a)).toFixed(1)} L ${(d.x + (d.r - 50) * Math.sin(a)).toFixed(1)} ${(d.y - (d.r - 50) * Math.cos(a)).toFixed(1)}`; }).join(' ');
  const cost = (x: number, i: number) => ck <= 0.01 ? null : <g opacity={ck}><rect x={x - 300} y={802} width={600} height={56} rx={14} fill={c.soft} /><rect x={x - 300} y={802} width={(600 * p.cost.values[i] * ck) / max} height={56} rx={14} fill={i ? c.structure : c.active} /><SvgText x={x} y={892} size={44} weight={700} fill={c.ink} halo={false}>{`${p.cost.text} ${p.cost.values[i]}×`}</SvgText></g>;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <g opacity={on} transform={`translate(${lerp(400, 0, lk)} 0)`}>
          <circle cx={A.x} cy={A.y} r={A.r} fill={c.surface} stroke={c.soft} strokeWidth={36} /><path d={ticks(A, p.minutes)} stroke={c.ink3} strokeWidth={6} {...ROUND} />
          {k > 0.001 && <path d={arc(A.x, A.y, A.r, k)} stroke={mixHex(c.active, c.activeHi, hit)} strokeWidth={36 + 10 * hit} fill="none" strokeLinecap="round" />}
          <OpenBook x={A.x} y={A.y - 66} w={104} h={138} open={1} hot={hit} />
          <SvgText x={A.x} y={A.y + 78} size={104} weight={700} mono fill={c.ink} halo={false}>{mmss(left)}</SvgText><SvgText x={A.x} y={A.y + 156} size={38} weight={700} fill={c.ink2} halo={false}>{p.book}</SvgText>
          {p.uses.map((u, i) => { const q = ramp(f, u - 18, 18, EASE.swift), o = f < u - 18 ? 0 : Math.min(1, (f - u + 18) / 6) * (1 - ramp(f, u + 2, 10, EASE.out)); return o <= 0.01 ? null : <g key={i} opacity={o} transform={`translate(${lerp(A.x + 520, A.x + 130, q)} ${A.y - 66})`}><rect x={-104} y={-44} width={208} height={88} rx={22} fill={c.user} stroke={c.active} strokeWidth={5} /><RowSign icon="chat" x={-58} y={0} s={1.1} color={c.activeHi} /><SvgText x={-16} y={1} size={42} weight={700} anchor="start" fill={c.ink} halo={false}>use</SvgText></g>; })}
        </g>
        {lk > 0.01 && <g opacity={lk} transform={`translate(${(1 - lk) * 120} 0)`}><circle cx={B.x} cy={B.y} r={B.r} fill={c.surface} stroke={c.structure} strokeWidth={36} /><path d={ticks(B, 12)} stroke={c.ink3} strokeWidth={6} {...ROUND} /><OpenBook x={B.x} y={B.y - 66} w={104} h={138} open={1} /><SvgText x={B.x} y={B.y + 84} size={92} weight={700} fill={c.ink} halo={false}>{p.long.text}</SvgText></g>}
        {cost(A.x, 0)}{cost(B.x, 1)}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

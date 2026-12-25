// FrontNames: two houses at night, a restaurant and a hotel. The word over the door flies down and becomes the front part of the tool's name; then nobody can mix the two up.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { monoWidth } from '../theme/textWidth';
import { creamOf } from './cakeThings';
import { mixHex } from './color';
import { ROUND, bump, lerp } from './flowShared';
import { Badge } from './hotelThings';
import { FRONT, frontWindows, fullName, type FrontNamesProps } from './switchModel';
import { DinnerTable, HotelBed } from './switchThings';
import { Skyline } from './taxiThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => frontWindows(props as unknown as FrontNamesProps);

export const FrontNames: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as FrontNamesProps, f = useCurrentFrame(), c = usePalette(), G = FRONT, H = G.house, L = G.plate, cream = creamOf(c), dark = c.bg[2], sure = ramp(f, p.sureAt, 16, EASE.overshoot), wall = mixHex(c.structure, c.bg[2], 0.66), glass = mixHex(c.structure, cream, 0.32);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <Skyline y={G.floor} opacity={0.9} moon /><path d={`M 0 ${G.floor} H 1920`} stroke={c.structure} strokeWidth={8} />
        {p.houses.map((h, i) => {
          const x = G.xs[i], k = ramp(f, h.at, 22, EASE.overshoot), dim = 0.24 * ramp(f, p.namesAt, 30, EASE.out), kk = Math.min(1, k), top = G.floor - H.h, hot = Math.max(bump(f, h.at, 40), bump(f, h.prefixAt, 36)), rest = h.icon === 'table', n = 8, aw = (H.w + 20) / n, say = bump(f, h.sayAt, 70);
          return <g key={i} opacity={lerp(dim, 1, kk)} transform={`translate(0 ${((1 - Math.max(kk, dim / 0.24)) * 60 - 10 * (k - kk)).toFixed(2)})`} {...ROUND}>
            {rest ? <path d={`M ${x - H.w / 2 + 30} ${top + 96} V ${top + 24} H ${x + H.w / 2 - 30} V ${top + 96}`} fill={mixHex(wall, c.bg[2], 0.3)} stroke={c.ink} strokeWidth={7} /> : <path d={`M ${x - H.w / 2 - 14} ${top + 100} L ${x} ${top - 16} L ${x + H.w / 2 + 14} ${top + 100} Z`} fill={mixHex(c.structure, c.bg[2], 0.3)} stroke={c.ink} strokeWidth={7} />}
            <rect x={x - H.w / 2} y={top + 96} width={H.w} height={H.h - 96} fill={wall} stroke={c.ink} strokeWidth={7} /><rect x={x - 262} y={top + 206} width={524} height={222} rx={12} fill={glass} stroke={c.ink} strokeWidth={7} />
            {rest ? <DinnerTable x={x} y={top + 424} s={0.98} set={1} f={f} hot={say} /> : <HotelBed x={x} y={top + 420} s={1.14} hot={say} />}
            {rest && Array.from({ length: n }, (_, j) => <path key={j} d={`M ${x - H.w / 2 - 10 + j * aw} ${top + 140} h ${aw} v 42 a ${aw / 2} 22 0 0 1 ${-aw} 0 Z`} fill={j % 2 ? mixHex(c.ink, c.structure, 0.2) : mixHex(c.code.keyword, c.bg[2], 0.35)} stroke={c.ink} strokeWidth={6} />)}
            <rect x={x - 220} y={top + (rest ? 44 : 62)} width={440} height={88} rx={16} fill={mixHex(c.bg[2], c.activeSoft, hot)} stroke={mixHex(c.ink, c.activeHi, hot)} strokeWidth={7} /><SvgText x={x} y={top + (rest ? 90 : 108)} size={56} weight={700} fill={c.ink} opacity={kk} halo={false}>{h.sign}</SvgText></g>;
        })}
        {p.houses.map((h, i) => {
          const x = G.xs[i], o = ramp(f, p.namesAt + i * 8, 16, EASE.out), u = ramp(f, h.prefixAt, G.fly, EASE.smooth), full = monoWidth(fullName(h), L.size), pre = monoWidth(h.prefix, L.size), own = monoWidth(h.name, L.size), x0 = x - lerp(own, full, u) / 2, nx = x0 + pre * u, top = G.floor - H.h + (h.icon === 'table' ? 90 : 108), say = bump(f, h.sayAt, 70), mix = p.mixAt === undefined ? 0 : bump(f, p.mixAt, 50) * (1 - u), sway = mix * 40 * Math.sin((f - (p.mixAt ?? 0)) / 6) * (i ? -1 : 1), y = L.y + L.h / 2;
          return <g key={i} opacity={o} transform={`translate(${sway.toFixed(2)} 0)`}><path d={`M ${x} ${G.floor + 4} V ${L.y}`} stroke={mixHex(c.structure, c.activeHi, sure)} strokeWidth={10} opacity={u} /><rect x={x - L.w / 2} y={L.y} width={L.w} height={L.h} rx={22} fill={cream} stroke={mixHex(c.structure, c.activeHi, Math.max(say, sure))} strokeWidth={8 + 4 * Math.max(say, sure)} />
            {u > 0.01 && <rect x={x0 - 10} y={L.y + 18} width={pre * u + 14} height={L.h - 36} rx={12} fill={h.icon === 'table' ? c.code.keyword : c.active} opacity={0.55 * u} />}
            <SvgText x={nx} y={y + 2} size={L.size} weight={700} mono anchor="start" fill={dark} halo={false}>{h.name}</SvgText>{u > 0.01 && <SvgText x={lerp(x - pre / 2, x0, u)} y={lerp(top, y + 2, u)} size={L.size} weight={700} mono anchor="start" fill={u > 0.75 ? dark : c.ink} opacity={Math.min(1, 3 * u)} halo={false}>{h.prefix}</SvgText>}
            <Badge x={x + L.w / 2 - 6} y={L.y + 2} is="ok" k={sure} r={38} /></g>;
        })}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

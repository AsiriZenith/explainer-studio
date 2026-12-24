// CacheCoins: what caching costs, in stacks of one-cent coins. Ten questions without a cache, ten with one: the first stack is higher, the others are one coin.
// At the end all later questions disappear: written once, never read, so the bill is bigger.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { COINS, coinTotals, coinsOf, coinsWindows, money, type CoinsProps } from './cachingModel';
import { mixHex } from './color';
import { Cross, bump, lerp } from './flowShared';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => coinsWindows(props as unknown as CoinsProps);

export const CacheCoins: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as CoinsProps, f = useCurrentFrame(), c = usePalette(), C = COINS, t = coinTotals(p), gone = p.alone ? ramp(f, p.alone.at, 24, EASE.swift) : 0, worse = p.alone ? ramp(f, p.alone.worseAt, 16, EASE.out) : 0;
  const stack = (row: 0 | 1, i: number, cents: number, at: number, label: string, o: { extraFrom?: number; extraAt?: number; tone: string; hot?: number }) => {
    const x = C.x + i * C.step, y = C.base[row], coins = coinsOf(cents), drop = i ? 1 - gone : 1, lk = ramp(f, o.extraAt !== undefined ? o.extraAt + 20 : at + Math.min(coins.length, 10) + 6, 14, EASE.out);
    if (f < at || drop <= 0.01) return null;
    return (
      <g key={i} opacity={drop} transform={`translate(${x} ${gone > 0 && i ? 60 * gone : 0})`}>
        {coins.map((k, j) => { const extra = o.extraFrom !== undefined && j >= o.extraFrom, a = extra ? o.extraAt! + (j - o.extraFrom!) * 4 : at + j * 1.6, q = ramp(f, a, C.fall, EASE.out); return q <= 0.01 ? null : <rect key={j} x={0} y={y - (j + 1) * C.pitch - (1 - q) * 70} width={C.w * k} height={C.h} rx={8} opacity={q} fill={extra ? c.activeHi : o.tone} stroke={mixHex(c.bg[1], c.activeHi, o.hot ?? 0)} strokeWidth={2 + 3 * (o.hot ?? 0)} />; })}
        <SvgText x={C.w / 2} y={y - Math.ceil(cents) * C.pitch - 30} size={36} weight={700} fill={c.ink} opacity={lk} halo={false}>{label}</SvgText>
      </g>
    );
  };
  const hot = Math.max(0, ...p.hot.map((a) => bump(f, a, 50))), cmp = p.compareAt !== undefined ? bump(f, p.compareAt, 60) : 0, whole = p.price, writeCents = p.price * p.write, grey = mixHex(c.ink2, c.surface, 0.25);
  const total = (row: 0 | 1, at: number, v: number, alone: number, tone: string) => { const k = ramp(f, at, 16, EASE.out), n = lerp(v * ramp(f, at, 26, EASE.out), alone, gone), y = C.base[row] - 96; return k <= 0.01 ? null : <g opacity={k}><SvgText x={C.total.x} y={y} size={C.total.size * (row === 0 ? 1 + 0.08 * cmp : 1)} weight={700} anchor="end" fill={row === 1 && worse > 0.4 ? c.fail : tone} halo={false}>{money(n)}</SvgText></g>; };
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <g transform={`translate(0 ${C.down * (1 - ramp(f, p.cacheAt - 12, 26, EASE.smooth))})`}>
        <SvgText x={C.x} y={C.head[0]} size={48} weight={700} anchor="start" fill={c.ink} opacity={ramp(f, 0, 16, EASE.out)} halo={false}>{p.names[0]}</SvgText>
        <path d={`M ${C.x} ${C.base[0] + 6} h ${1728 * ramp(f, 4, 20, EASE.out)}`} stroke={c.structure} strokeWidth={5} strokeLinecap="round" />
        {Array.from({ length: p.count }, (_, i) => stack(0, i, p.price, i ? p.restAt + (i - 1) * 5 : p.oneAt, money(p.price), { tone: grey }))}
        {total(0, p.totalAt, t.plain, t.alone.plain, c.ink)}
        </g>
        {f >= p.cacheAt && <g opacity={ramp(f, p.cacheAt, 16, EASE.out)}><SvgText x={C.x} y={C.head[1]} size={48} weight={700} anchor="start" fill={c.activeHi} halo={false}>{p.names[1]}</SvgText><path d={`M ${C.x} ${C.base[1] + 6} h ${1728 * ramp(f, p.cacheAt, 24, EASE.out)}`} stroke={c.active} strokeWidth={5} strokeLinecap="round" /></g>}
        {stack(1, 0, writeCents, p.writeAt, money(writeCents), { extraFrom: whole, extraAt: p.extraAt, tone: c.active, hot })}
        {f >= p.writeAt && <SvgText x={C.x + C.w + 22} y={C.base[1] - 5.5 * C.pitch} size={44} weight={700} anchor="start" fill={c.ink} opacity={ramp(f, p.writeAt + 10, 16, EASE.out) * (1 - ramp(f, p.readAt - 10, 12, EASE.swift)) + ramp(f, p.alone?.worseAt ?? 1e9, 16, EASE.out)} halo={false}>{p.words.write}</SvgText>}
        {Array.from({ length: p.count - 1 }, (_, j) => stack(1, j + 1, p.price * p.read, j ? p.readRestAt + (j - 1) * 5 : p.readAt, money(p.price * p.read), { tone: c.active }))}
        {f >= p.readAt && <SvgText x={C.x + C.step} y={C.base[1] - 110} size={44} weight={700} anchor="start" fill={c.ink} opacity={ramp(f, p.readAt + 6, 16, EASE.out) * (1 - gone) * (p.note ? 1 - ramp(f, p.note.at, 12, EASE.swift) * (1 - ramp(f, p.note.until, 12, EASE.swift)) : 1)} halo={false}>{p.words.read}</SvgText>}
        {p.note && f >= p.note.at && <SvgText x={C.x + C.step} y={C.base[1] - 110} size={44} weight={700} anchor="start" fill={c.activeHi} opacity={ramp(f, p.note.at + 8, 14, EASE.out) * (1 - ramp(f, p.note.until, 12, EASE.swift))} halo={false}>{p.note.text}</SvgText>}
        {total(1, p.cachedAt, t.cached, t.alone.cached, c.activeHi)}
        {worse > 0.01 && <g opacity={worse}><rect x={1480} y={C.base[1] - 172} width={368} height={150} rx={22} fill="none" stroke={c.fail} strokeWidth={6} strokeDasharray="18 12" /><circle cx={1480} cy={C.base[1] - 172} r={38} fill={c.bg[2]} stroke={c.fail} strokeWidth={5} /><Cross x={1480} y={C.base[1] - 172} s={1.1} w={9} /></g>}
        <SvgText x={1824} y={C.head[0]} size={36} weight={600} anchor="end" fill={c.ink2} opacity={ramp(f, 8, 16, EASE.out)} halo={false}>{p.label}</SvgText>
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

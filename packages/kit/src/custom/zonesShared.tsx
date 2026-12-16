// Zones / Road shared drawing parts (TASK-021): owner patterns, key dots, arrows, share bars, counter + mod N strip, and the per-frame state both views read.
// Ownership is told by PATTERN + NAME (solid / stripes / dots / grid at different strengths of the chapter hue), never by hue alone. Coral = crashed only.
import React, { useMemo } from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, FONT, ramp } from '../fixtures/Polish';
import { alpha } from '../fixtures/Look';
import { COLORS, SERIES_HUE } from '../theme/tokens';
import { useCrisp } from '../theme/look';
import {
  HOP, buildZones, counterAt, keyFlashAt, keyOwned, keyOwnerAt, keyShown, modNAt, viewAt,
  type XY, type ZonesModel, type ZonesProps, type ZonesView,
} from './zonesModel';

export const TAU = Math.PI * 2;
const STRENGTH = [0.62, 0.8, 0.8, 0.8];

const hexRgb = (h: string) => { const n = parseInt(h.replace('#', ''), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const toward = (hue: string, to: string, k: number) => { const a = hexRgb(hue), b = hexRgb(to); return `#${a.map((v, i) => Math.round(v + (b[i] - v) * k).toString(16).padStart(2, '0')).join('')}`; };
/** crisp: a solid tone per server index (no translucency, no tiny patterns): the hue, a light, a dark and a mid-light tone of it */
export const crispTone = (i: number, hue: string): string => [hue, toward(hue, '#ffffff', 0.55), toward(hue, '#02090b', 0.5), toward(hue, '#ffffff', 0.25)][Math.max(0, Math.min(3, i))];
/** area / key fill of the server with input index `i`. `crisp` (look: crisp): areas get a solid, fully saturated base; keys / points a solid tone. */
export const fillOf = (i: number, hue: string, key = false, crisp = false): string => {
  if (crisp && key) return crispTone(i, hue);
  return i <= 0 ? (crisp ? hue : alpha(hue, STRENGTH[0])) : `url(#${key ? 'zk' : 'zp'}${Math.min(i, 3)})`;
};

export const PatternDefs: React.FC<{ hue: string }> = ({ hue }) => {
  const crisp = useCrisp();
  // crisp: a deeper ground and fully solid marks (stronger pattern contrast, no translucent strokes)
  const [g1, g2, g3, m1, m2, m3] = crisp ? [0.3, 0.26, 0.28, 1, 1, 1] : [0.14, 0.1, 0.12, 0.82, 0.88, 0.78];
  const mk = (id: string, i: number, k: number) => {
    const s = 22 * k;
    if (i === 1) return <pattern key={id} id={id} width={s} height={s} patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width={s} height={s} fill={alpha(hue, g1)} /><rect width={s * 0.42} height={s} fill={alpha(hue, m1)} /></pattern>;
    if (i === 2) return <pattern key={id} id={id} width={s} height={s} patternUnits="userSpaceOnUse"><rect width={s} height={s} fill={alpha(hue, g2)} /><circle cx={s / 2} cy={s / 2} r={s * 0.27} fill={alpha(hue, m2)} /></pattern>;
    return <pattern key={id} id={id} width={s} height={s} patternUnits="userSpaceOnUse"><rect width={s} height={s} fill={alpha(hue, g3)} /><rect width={s} height={s * 0.24} fill={alpha(hue, m3)} /><rect width={s * 0.24} height={s} fill={alpha(hue, m3)} /></pattern>;
  };
  return <defs>{[1, 2, 3].map((i) => mk(`zp${i}`, i, 1))}{[1, 2, 3].map((i) => mk(`zk${i}`, i, 0.42))}</defs>;
};

export const SvgText: React.FC<{ x: number; y: number; size: number; children: React.ReactNode; fill?: string; weight?: number; anchor?: 'start' | 'middle' | 'end'; mono?: boolean; opacity?: number; halo?: boolean }> = ({ x, y, size, children, fill = COLORS.ink, weight = 650, anchor = 'middle', mono, opacity = 1, halo = true }) => (
  <text x={x} y={y} fontSize={size} fontWeight={weight} fill={fill} textAnchor={anchor} dominantBaseline="central" fontFamily={mono ? FONT.mono : FONT.sans} opacity={opacity}
    {...(halo ? { stroke: COLORS.bg[2], strokeWidth: Math.max(6, size * 0.2), paintOrder: 'stroke', strokeLinejoin: 'round' as const } : {})}>{children}</text>
);

/** a key dot: hollow until it knows its owner, then the owner's pattern; a moved key dips into the picture and flashes teal */
export const KeyDot: React.FC<{ x: number; y: number; r?: number; idx: number | null; hue: string; pop: number; flash: number | null; dx?: number; dy?: number }> = ({ x, y, r: r0, idx, hue, pop, flash, dx = 0, dy = 0 }) => {
  const crisp = useCrisp();
  const r = r0 ?? (crisp ? 21 : 14);
  const hop = flash === null ? 0 : Math.sin(Math.PI * Math.min(1, flash));
  const ring = flash === null ? 0 : flash;
  return (
    <g opacity={Math.min(1, pop * 1.6)} transform={`translate(${x + dx * hop} ${y + dy * hop}) scale(${(0.4 + 0.6 * pop) * (1 + 0.35 * hop)})`}>
      {flash !== null && <circle r={r + 6 + 34 * ring} fill="none" stroke={COLORS.tealHi} strokeWidth={5} opacity={(1 - ring) * 0.9} />}
      {idx === null
        ? <circle r={r} fill={COLORS.bg[2]} stroke={COLORS.ink2} strokeWidth={4} />
        : <circle r={r} fill={fillOf(idx, hue, true, crisp)} stroke={flash !== null ? COLORS.tealHi : COLORS.ink} strokeWidth={crisp ? 5 : 4} />}
    </g>
  );
};

/** polyline with an arrowhead at its last point */
export const Arrow: React.FC<{ pts: XY[]; color?: string; w?: number; head?: number; opacity?: number }> = ({ pts, color = COLORS.teal, w = 6, head = 20, opacity = 1 }) => {
  if (pts.length < 2) return null;
  const a = pts[pts.length - 2], b = pts[pts.length - 1];
  const th = Math.atan2(b.y - a.y, b.x - a.x);
  const tip = { x: b.x + Math.cos(th) * head * 0.4, y: b.y + Math.sin(th) * head * 0.4 };
  const hp = (da: number) => `${tip.x - Math.cos(th + da) * head},${tip.y - Math.sin(th + da) * head}`;
  return (
    <g opacity={opacity}>
      <polyline points={pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
      <polygon points={`${tip.x},${tip.y} ${hp(0.5)} ${hp(-0.5)}`} fill={color} />
    </g>
  );
};
/** sample fn(u) for u in [0, p] */
export const sampleTo = (fn: (u: number) => XY, p: number, n = 28): XY[] => Array.from({ length: Math.max(2, Math.ceil(n * p) + 1) }, (_, i) => fn((i / Math.max(1, Math.ceil(n * p))) * p));

export type BarRow = { label: string; idx: number; pct: number; dead: boolean; tag?: { text: string; k: number } };
export const Bars: React.FC<{ x: number; y: number; rows: BarRow[]; hue: string; k: number; barW?: number; gap?: number; inline?: boolean }> = ({ x, y, rows, hue, k, barW = 5.4, gap = 120, inline }) => {
  const crisp = useCrisp();
  const up = crisp ? 1.12 : 1; // crisp: bigger labels and percentages (phone legibility)
  return (
  <g opacity={k}>
    {rows.map((r, i) => {
      const by = y + i * gap;
      const w = Math.max(2, r.pct * barW);
      const bx = inline ? x + 250 : x, byBar = inline ? by - 21 : by + 28, h = inline ? 42 : 52;
      return (
        <g key={i} opacity={r.dead && w < 4 ? 0.45 : 1}>
          <SvgText x={x} y={by} size={(inline ? 36 : 38) * up} anchor="start" fill={r.dead ? COLORS.coral : COLORS.ink}>{r.label}</SvgText>
          {r.dead && <line x1={x} x2={x + r.label.length * 21} y1={by} y2={by} stroke={COLORS.coral} strokeWidth={5} />}
          <rect x={bx} y={byBar} width={w} height={h} rx={10} fill={r.dead ? alpha(COLORS.coral, 0.4) : fillOf(r.idx, hue, false, crisp)} stroke={r.dead ? COLORS.coral : COLORS.ink} strokeWidth={4} />
          <SvgText x={bx + w + 18} y={inline ? by : by + 54} size={(inline ? 36 : 40) * up} anchor="start" mono weight={crisp ? 700 : 600}>{`${Math.round(r.pct)} %`}</SvgText>
          {r.tag && r.tag.k > 0 && <SvgText x={bx + w + 18 + 150 * up} y={inline ? by : by + 54} size={(inline ? 34 : 36) * up} anchor="start" weight={700} fill={COLORS.tealHi} opacity={r.tag.k}>{r.tag.text}</SvgText>}
        </g>
      );
    })}
  </g>
  );
};

export const Pips: React.FC<{ x: number; y: number; n: number; total: number; color: string }> = ({ x, y, n, total, color }) => (
  <g>{Array.from({ length: total }, (_, i) => <rect key={i} x={x + i * 46} y={y} width={34} height={34} rx={8} fill={i < n ? color : 'none'} stroke={color} strokeWidth={4} opacity={i < n ? 1 : 0.5} />)}</g>
);

/** the whole per-frame state both views read */
export type ZonesFrame = {
  m: ZonesModel; f: number; hue: string; v: ZonesView;
  keys: Array<{ key: string; hash: number; pop: number; idx: number | null; flash: number | null; dead: boolean }>;
  bars: BarRow[]; barsK: number;
  counter: { n: number; total: number; pips: number } | null; modN: { n: number; total: number; pips: number } | null; chipK: number;
  /** dim factor per server (focus beats) */
  dim: (server: string) => number;
  /** 1 to 1.2 to 1 scale pulse of a server's name when a focus beat lands on it */
  emph: (server: string) => number;
  /** dead-area flash (0..1) around event.arcAt */
  arcFlash: number;
};
export const useZonesFrame = (props: Record<string, unknown>): ZonesFrame => {
  const P = props as unknown as ZonesProps;
  const m = useMemo(() => buildZones(P), [props]);
  const f = useCurrentFrame();
  const hue = P.hue ?? SERIES_HUE;
  const v = viewAt(m, f);
  const keys = P.keys.map((key, i) => {
    const o = keyOwnerAt(m, v, key);
    const shown = keyShown(m, key, f);
    const owned = keyOwned(m, key, f);
    return { key, hash: m.sim.keyHash[key], pop: shown ? ramp(f, m.shownFrom[key] + (P.lookups.some((l) => l.key === key && l.showAt !== undefined) ? 0 : (i % 8) * 2), 10, EASE.snappy) : 0, idx: owned && o.server ? m.serverIndex[o.server] : null, flash: keyFlashAt(m, key, f), dead: o.dead };
  });
  const barsOn = P.barsAt !== undefined && f >= P.barsAt;
  const rows = P.servers.filter((s) => s.active || (v.shares[s.id] ?? 0) > 0);
  const bars = rows.map((s) => ({ label: s.label, idx: m.serverIndex[s.id], pct: (v.shares[s.id] ?? 0) * 1, dead: v.state.crashed.includes(s.id) || (v.runs.some((r) => r.server === s.id && r.dead)), ...(P.barTag && P.barTag.server === s.id ? { tag: { text: P.barTag.text, k: ramp(f, P.barTag.at, 12, EASE.out) } } : {}) }));
  const chipK = P.chip ? ramp(f, P.chip.at, 14, EASE.out) * (P.chip.len !== undefined ? 1 - ramp(f, P.chip.at + P.chip.len, 14, EASE.swift) : 1) : 0;
  const dim = (server: string): number => {
    const fo = (P.focus ?? []).filter((x) => f >= x.at);
    if (!fo.length) return 1;
    const cur = fo[fo.length - 1];
    const list = Array.isArray(cur.server) ? cur.server : [cur.server];
    return list.includes('*') || list.includes(server) ? 1 : 1 - 0.7 * ramp(f, cur.at, 12, EASE.out);
  };
  const emph = (server: string): number => {
    const fo = (P.focus ?? []).filter((x) => f >= x.at && (Array.isArray(x.server) ? x.server : [x.server]).includes(server));
    if (!fo.length) return 1;
    const u = (f - fo[fo.length - 1].at) / 22;
    return u >= 0 && u < 1 ? 1 + 0.2 * Math.sin(Math.PI * u) : 1;
  };
  const arcFlash = Math.max(0, ...P.events.map((e) => (e.arcAt !== undefined && f >= e.arcAt && f < e.arcAt + 24 ? Math.sin((Math.PI * (f - e.arcAt)) / 24) : 0)));
  return { m, f, hue, v, keys, bars, barsK: barsOn ? ramp(f, P.barsAt as number, 14, EASE.out) * (P.barsOff !== undefined ? 1 - ramp(f, P.barsOff, 14, EASE.swift) * (1 - (P.barsBack !== undefined ? ramp(f, P.barsBack, 14, EASE.out) : 0)) : 1) : 0, counter: counterAt(m, f), modN: modNAt(m, f), chipK, dim, emph, arcFlash };
};

const cpulse = (z: ZonesFrame): number => {
  const u = (z.m.props.counter?.pulses ?? []).map((p) => (z.f - p) / 20).find((q) => q >= 0 && q < 1);
  return u === undefined ? 1 : 1 + 0.16 * Math.sin(Math.PI * u);
};
/** a flash box around a block (share bars) */
export const BoxPulse: React.FC<{ x: number; y: number; w: number; h: number; u: number }> = ({ x, y, w, h, u }) => (u >= 0 && u < 1 ? <rect x={x - 14 * u} y={y - 14 * u} width={w + 28 * u} height={h + 28 * u} rx={18} fill="none" stroke={COLORS.tealHi} strokeWidth={5} opacity={1 - u} /> : null);
/** "moved N / total" + "mod N: M / total" with pips */
export const CounterBlock: React.FC<{ z: ZonesFrame; x: number; y: number; row?: boolean; chip: { x: number; y: number; anchor: 'start' | 'middle' } }> = ({ z, x, y, row, chip }) => {
  const P = z.m.props;
  const k = (1 - z.chipK) * (z.counter ? ramp(z.f, P.counter!.at, 12, EASE.out) : 0);
  const k2 = (1 - z.chipK) * (z.modN ? ramp(z.f, P.modN!.at, 12, EASE.out) : 0);
  const x2 = row ? x + 760 : x, y2 = row ? y : y + 190;
  return (
    <g>
      {z.counter && <g opacity={k} transform={`translate(${x} ${y}) scale(${cpulse(z)}) translate(${-x} ${-y})`}><SvgText x={x} y={y - 52} size={34} anchor="start" weight={600} fill={COLORS.ink2}>consistent ring</SvgText><SvgText x={x} y={y} size={68} anchor="start" mono fill={COLORS.tealHi} weight={700}>{`moved ${z.counter.n} / ${z.counter.total}`}</SvgText><Pips x={x} y={y + 52} n={z.counter.pips} total={z.counter.total} color={COLORS.teal} /></g>}
      {z.modN && <g opacity={k2}><SvgText x={x2} y={y2 - 46} size={34} anchor="start" weight={600} fill={COLORS.ink2}>mod N (old way)</SvgText><SvgText x={x2} y={y2} size={60} anchor="start" mono fill={COLORS.blueSoft} weight={700}>{`moved ${z.modN.n} / ${z.modN.total}`}</SvgText><Pips x={x2} y={y2 + 48} n={z.modN.pips} total={z.modN.total} color={COLORS.blueSoft} /></g>}
      {P.chip && z.chipK > 0 && <g opacity={z.chipK}><SvgText x={chip.x} y={chip.y} size={80} anchor={chip.anchor} mono fill={COLORS.tealHi} weight={700}>{P.chip.text}</SvgText></g>}
    </g>
  );
};

export { HOP };

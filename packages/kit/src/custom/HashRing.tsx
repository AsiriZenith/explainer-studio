// HashRing — kit component (TASK-020, EP02 gap G1/G2): a consistent-hash ring drawn from ring/simulate.ts. Nothing here is hand-placed: points, arcs, owners,
// moved keys and counts all come from the simulation (custom/hashRingModel.ts), so what you see is what the ring does.
//
// BEATS (all anchored to narration words by the spec build; props are frames): number line 0–99 curls into the ring · server points land (pop) · keys land ·
// the owner tint comes on (arcs: the chapter hue at a different strength per server, + shape glyph and number inside the ring) · lookup = a clockwise sweep from
// the key to its owner, then the key is tagged with the owner's shape · events: crash (coral flash + ✕, point fades, the arc recolours as a wave clockwise from the
// dead point, moved keys glide clockwise as tokens, unmoved keys pulse "stay") · join (pop, arc split, moved keys glide to it) · setVnodes (points pop, arcs recolour).
// PANELS (optional): per-server bars (keys or share of the ring, also the legend: shape + name), moved-keys counter "moved 4 / 12", mod N comparison strip
// ("ring 4 / 12 · mod N 8 / 12" on the SAME keys).
// IDENTITY: servers are told apart by SHAPE + NAME (never by hue). Teal = on the ring, coral = crashed only. "toy hash" is shown in the centre (EP01 D7).
// LEGIBILITY: text ≥ 32 px, strokes ≥ 3 px, nothing below y 860; labels sit in two radial lanes and are pushed apart along the circle (hashRingModel.layoutLabels).
import React, { useMemo } from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, FONT, mix, ramp } from '../fixtures/Polish';
import { alpha, springAt } from '../fixtures/Look';
import { COLORS, SERIES_HUE } from '../theme/tokens';
import { RING_SIZE, lookupWalk } from '../ring';
import type { CustomTimeline } from './timeline';
import {
  BAND, CX, CY, GLIDE_DUR, LOOKUP_SWEEP, LOOKUP_TAIL, POP, R, STAY_DUR, FADE_DUR,
  barValue, buildRingModel, cellOwners, hashAngle, labelBox, layoutLabels, movedSoFar, ringWindows, ringXY, shownOwner, stateAt, textW,
  type HashRingProps, type LabelItem, type RingModel,
} from './hashRingModel';

export type { HashRingProps } from './hashRingModel';
export const timeline: CustomTimeline = (props) => ringWindows(props as unknown as HashRingProps);

export const SHAPES = ['circle', 'square', 'triangle', 'diamond', 'hexagon', 'pentagon'] as const;
export type Shape = (typeof SHAPES)[number];
/** owner tint strength per server (input order) — different strengths, never different hues */
export const TINT = [0.95, 0.6, 0.34, 0.78, 0.48, 0.22];
const KEY_R = 9;
const CIRCLE_LAYER = { token: -30, tick: -62, glyph: -102 };

const poly = (pts: Array<[number, number]>) => pts.map((p) => p.join(',')).join(' ');
export const Glyph: React.FC<{ shape: Shape; x: number; y: number; r: number; stroke: string; fill?: string; sw?: number; opacity?: number }> = ({ shape, x, y, r, stroke, fill = COLORS.surface2, sw = 3.5, opacity = 1 }) => {
  const c = { stroke, strokeWidth: sw, fill, strokeLinejoin: 'round' as const, opacity };
  switch (shape) {
    case 'circle': return <circle cx={x} cy={y} r={r} {...c} />;
    case 'square': return <rect x={x - r * 0.88} y={y - r * 0.88} width={r * 1.76} height={r * 1.76} rx={r * 0.22} {...c} />;
    case 'triangle': return <polygon points={poly([[x, y - r * 1.12], [x + r * 1.02, y + r * 0.8], [x - r * 1.02, y + r * 0.8]])} {...c} />;
    case 'diamond': return <polygon points={poly([[x, y - r * 1.2], [x + r * 1.2, y], [x, y + r * 1.2], [x - r * 1.2, y]])} {...c} />;
    case 'hexagon': return <polygon points={poly([0, 1, 2, 3, 4, 5].map((i) => [x + r * 1.08 * Math.cos((Math.PI / 3) * i), y + r * 1.08 * Math.sin((Math.PI / 3) * i)] as [number, number]))} {...c} />;
    default: return <polygon points={poly([0, 1, 2, 3, 4].map((i) => [x + r * 1.08 * Math.sin((TAU5 * i)), y - r * 1.08 * Math.cos(TAU5 * i)] as [number, number]))} {...c} />;
  }
};
const TAU5 = (Math.PI * 2) / 5;

const arcPath = (h0: number, h1: number, off: number, t: number, step = 1): string => {
  const pts: string[] = [];
  const n = Math.max(1, Math.ceil(Math.abs(h1 - h0) / step));
  for (let i = 0; i <= n; i++) { const p = ringXY(h0 + ((h1 - h0) * i) / n, off, t); pts.push(`${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`); }
  return pts.join(' ');
};
const angDiff = (a: number, b: number) => ((b - a + Math.PI * 3) % (Math.PI * 2)) - Math.PI;

type Layouts = Array<Record<string, number>>;
const buildLayouts = (m: RingModel): Layouts => {
  const p = m.props;
  return m.sim.states.map((st) => {
    const items: LabelItem[] = [];
    if (p.keyLabels) for (const k of p.keys) items.push({ id: `K:${k}`, angle: hashAngle(m.sim.keyHash[k]), w: textW(k, 19.5) + 62, h: 40, edge: 24 });
    for (const sid of st.active) {
      const pt = st.points.filter((x) => x.server === sid).sort((a, b) => a.n - b.n)[0];
      const a = hashAngle(pt.hash);
      items.push({ id: `L:${sid}`, angle: a, w: textW(m.sim.labels[sid], 20.5) + 52, h: 44, edge: 96 + 14 * Math.abs(Math.sin(a)) });
    }
    return layoutLabels(items);
  });
};

export const HashRing: React.FC<{ sceneFrames: number; props: Record<string, unknown> }> = ({ props }) => {
  const f = useCurrentFrame();
  const p = props as unknown as HashRingProps;
  const m = useMemo(() => buildRingModel(p), [props]);
  const layouts = useMemo(() => buildLayouts(m), [m]);
  const hue = p.hue ?? SERIES_HUE;
  const t = p.curl ? ramp(f, p.curl.at, 44, EASE.smooth) : 1;
  const k = stateAt(m, f);
  const cur = m.sim.states[k];
  const blend = k > 0 ? ramp(f, m.timings[k - 1].recolorAt, 40, EASE.smooth) : 1;
  const shapeOf = (sid: string): Shape => SHAPES[m.order[sid] % SHAPES.length];
  const keyAt = (i: number) => p.keysAt + Math.min(i * 3, 36);
  const arcsOn = p.arcsAt === undefined ? 0 : ramp(f, p.arcsAt, 24, EASE.out);

  const angleOf = (id: string): number => {
    const a1 = layouts[k][id] ?? layouts[k - 1]?.[id];
    const a0 = layouts[k - 1]?.[id] ?? a1;
    if (a1 === undefined) return 0;
    return a0 + angDiff(a0, a1) * blend;
  };

  // ── band: neutral ring + owner tint runs ──
  const cells = t >= 1 ? cellOwners(m, f) : [];
  const val = (c: { a?: string; b?: string; p: number }) => (c.a === undefined && c.b === undefined ? 0 : ((c.a ? TINT[m.order[c.a] % TINT.length] : 0) * (1 - c.p) + (c.b ? TINT[m.order[c.b] % TINT.length] : 0) * c.p));
  const runs: Array<{ h0: number; h1: number; o: number }> = [];
  cells.forEach((c, h) => {
    const o = Math.round(val(c) * arcsOn * 50) / 50;
    const last = runs[runs.length - 1];
    if (last && last.o === o && last.h1 === h - 1) last.h1 = h; else runs.push({ h0: h, h1: h, o });
  });
  // owner glyphs inside long runs (settled owner)
  const glyphRuns: Array<{ server: string; mid: number }> = [];
  if (arcsOn > 0.5 && t >= 1) {
    const st = k > 0 && f < m.timings[k - 1].recolorAt + 44 ? m.sim.states[k - 1] : cur;
    st.arcs.forEach((a) => { const len = a.length; if (len >= 12 && a.length < RING_SIZE) glyphRuns.push({ server: a.server, mid: (a.from + len / 2) % RING_SIZE }); });
  }

  // ── points ──
  const lifeK = (l: { from: number }) => stateAt(m, l.from);
  const points = m.lives.filter((l) => f >= l.from && f < l.to + FADE_DUR + 2 && t >= 1).map((l) => {
    const count = m.sim.states[Math.min(lifeK(l), m.sim.states.length - 1)].points.filter((x) => x.server === l.server).length || 1;
    const r = count > 1 ? 13 : 20;
    const pop = springAt(f, l.from, { damping: 13, stiffness: 230 });
    const coralOn = l.crashed && f >= l.goneAt;
    const fade = f >= l.to ? ramp(f, l.to, FADE_DUR, EASE.exit) : 0;
    const flash = ramp(f, l.from, 20, EASE.out);
    return { l, r, pop, coralOn, fade, flash, shape: shapeOf(l.server) };
  });

  // ── keys ──
  const resolvedAt = (key: string, i: number): number => {
    const cand: number[] = [];
    const lk = p.lookups.find((x) => x.key === key); if (lk) cand.push(lk.at + LOOKUP_SWEEP);
    if (p.resolveAllAt !== undefined) cand.push(p.resolveAllAt);
    if (!p.lookups.length && p.resolveAllAt === undefined) cand.push(keyAt(i) + 14);
    return cand.length ? Math.min(...cand) : Infinity;
  };

  const servers = p.servers;
  const seen = servers.filter((s) => m.lives.some((l) => l.server === s.id && l.from <= f));
  const crashedNow = new Set(cur.crashed);
  const movedNow = movedSoFar(m, f);
  const lastEvIdx = k - 1;

  return (
    <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: 'absolute', left: 0, top: 0, fontFamily: FONT.sans }}>
      {/* ── ring band ── */}
      <path d={arcPath(0, 100, 0, t, 1)} fill="none" stroke={COLORS.blueSoft} strokeWidth={BAND} strokeOpacity={0.2} strokeLinecap="butt" />
      {runs.filter((r) => r.o > 0).map((r, i) => {
        // cell h covers (h-1, h]; cell 0 is the wedge 99 → 100 (= the top)
        const paths = r.h0 === 0 ? [arcPath(99, 100, 0, t, 1), ...(r.h1 > 0 ? [arcPath(0, r.h1, 0, t, 1)] : [])] : [arcPath(r.h0 - 1, r.h1, 0, t, 1)];
        return paths.map((d, j) => <path key={`${i}-${j}`} d={d} fill="none" stroke={hue} strokeWidth={BAND} strokeOpacity={Math.min(0.92, r.o * 0.9)} strokeLinecap="butt" />);
      })}
      {/* hash ticks 0 / 25 / 50 / 75 */}
      {[0, 25, 50, 75].map((h) => {
        const a = ringXY(h, BAND / 2 + 5, t), b = ringXY(h, -BAND / 2 - 5, t), lab = ringXY(h, CIRCLE_LAYER.tick, t);
        return (
          <g key={h} opacity={0.95}>
            <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={COLORS.ink3} strokeWidth={3} />
            <text x={lab.x} y={lab.y} fontFamily={FONT.mono} fontSize={32} fill={COLORS.ink2} textAnchor="middle" dominantBaseline="central">{h}</text>
          </g>
        );
      })}
      {t < 1 && (() => { const e = ringXY(100, -72, t); return <text x={e.x} y={e.y} fontFamily={FONT.mono} fontSize={32} fill={COLORS.ink2} textAnchor="middle" dominantBaseline="central">99</text>; })()}
      {/* arc boundaries */}
      {t >= 1 && cur.points.map((pt, i) => { const a = ringXY(pt.hash, BAND / 2 + 2), b = ringXY(pt.hash, -BAND / 2 - 2); return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={COLORS.ink} strokeOpacity={0.5 * arcsOn} strokeWidth={3} />; })}
      {/* centre tag */}
      <g opacity={ramp(f, p.curl ? p.curl.at + 40 : 0, 18, EASE.out)}>
        <text x={CX} y={CY} fontFamily={FONT.mono} fontSize={34} fontWeight={700} fill={COLORS.ink2} textAnchor="middle" dominantBaseline="central">toy hash</text>
      </g>
      {/* owner glyphs inside the ring */}
      {glyphRuns.map((g, i) => { const q = ringXY(g.mid, CIRCLE_LAYER.glyph), a = ringXY(g.mid, -BAND / 2 - 3), b = ringXY(g.mid, CIRCLE_LAYER.glyph + 22); return (
        <g key={i} opacity={arcsOn}>
          <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={COLORS.ink3} strokeWidth={3} />
          <Glyph shape={shapeOf(g.server)} x={q.x} y={q.y} r={16} stroke={COLORS.ink} sw={3.5} fill={COLORS.bg[1]} />
        </g>); })}

      {/* ── lookup sweeps ── */}
      {p.lookups.map((l, i) => {
        if (f < l.at || t < 1) return null;
        const st = m.sim.states[stateAt(m, l.at)];
        const w = lookupWalk(st, m.sim.keyHash[l.key]);
        const g = ramp(f, l.at, LOOKUP_SWEEP, EASE.smooth);
        const op = 1 - ramp(f, l.at + LOOKUP_SWEEP + 10, LOOKUP_TAIL, EASE.out);
        if (op <= 0) return null;
        const h0 = m.sim.keyHash[l.key], head = ringXY(h0 + w.distance * g, 0);
        return (
          <g key={i} opacity={op}>
            <path d={arcPath(h0, h0 + w.distance * g, 0, 1, 1)} fill="none" stroke={COLORS.tealHi} strokeWidth={9} strokeLinecap="round" />
            <circle cx={head.x} cy={head.y} r={13} fill={COLORS.tealHi} />
          </g>
        );
      })}

      {/* ── points ── */}
      {points.map(({ l, r, pop, coralOn, fade, flash, shape }, i) => {
        const q = ringXY(l.hash, 0), s = (0.2 + 0.8 * pop) * (1 - 0.3 * fade), col = coralOn ? COLORS.coral : COLORS.teal;
        const lk = p.lookups.find((x) => f >= x.at + LOOKUP_SWEEP && f < x.at + LOOKUP_SWEEP + 20 && m.sim.states[stateAt(m, x.at)].owner[x.key] === l.server && lookupWalk(m.sim.states[stateAt(m, x.at)], m.sim.keyHash[x.key]).point.name === l.name);
        const bump = lk ? 1 + 0.35 * Math.sin(((f - lk.at - LOOKUP_SWEEP) / 20) * Math.PI) : 1;
        return (
          <g key={i} opacity={1 - fade} transform={`translate(${q.x} ${q.y}) scale(${(s * bump).toFixed(3)}) translate(${-q.x} ${-q.y})`}>
            {flash < 1 && <circle cx={q.x} cy={q.y} r={r * (1 + 1.6 * flash)} fill="none" stroke={COLORS.teal} strokeWidth={3} strokeOpacity={0.8 * (1 - flash)} />}
            <Glyph shape={shape} x={q.x} y={q.y} r={r} stroke={col} sw={coralOn ? 4 : 3.5} fill={coralOn ? alpha(COLORS.coral, 0.22) : COLORS.surface2} />
            {coralOn && <g stroke={COLORS.coral} strokeWidth={4} strokeLinecap="round"><line x1={q.x - r * 0.5} y1={q.y - r * 0.5} x2={q.x + r * 0.5} y2={q.y + r * 0.5} /><line x1={q.x + r * 0.5} y1={q.y - r * 0.5} x2={q.x - r * 0.5} y2={q.y + r * 0.5} /></g>}
          </g>
        );
      })}

      {/* ── keys ── */}
      {t >= 1 && p.keys.map((key, i) => {
        const at = keyAt(i);
        if (f < at) return null;
        const h = m.sim.keyHash[key], q = ringXY(h, 0);
        const pop = springAt(f, at, { damping: 14, stiffness: 240 });
        const lk = p.lookups.find((x) => x.key === key);
        const sweeping = lk ? f >= lk.at && f < lk.at + LOOKUP_SWEEP + 14 : false;
        const glides = m.timings.flatMap((tm) => tm.glide.filter((g) => g.key === key));
        const gliding = glides.some((g) => f >= g.start && f < g.land + 8);
        const stay = m.timings.map((tm, ei) => ({ tm, ei })).filter(({ tm, ei }) => f >= tm.stayAt && f < tm.stayAt + STAY_DUR && !m.sim.states[ei + 1].moved.some((x) => x.key === key) && ei < m.timings.length);
        const hot = sweeping || gliding;
        return (
          <g key={key}>
            {stay.map(({ tm }, j) => { const g = ramp(f, tm.stayAt, STAY_DUR, EASE.out); return <circle key={j} cx={q.x} cy={q.y} r={KEY_R + 4 + 18 * g} fill="none" stroke={COLORS.teal} strokeWidth={3} strokeOpacity={0.85 * (1 - g)} />; })}
            <circle cx={q.x} cy={q.y} r={(KEY_R + (hot ? 3 : 0)) * (0.3 + 0.7 * pop)} fill={hot ? COLORS.tealHi : COLORS.ink} stroke={COLORS.bg[1]} strokeWidth={3} />
          </g>
        );
      })}

      {/* ── labels (two radial lanes, pushed apart along the circle) ── */}
      {t >= 1 && p.keyLabels && p.keys.map((key, i) => {
        const at = keyAt(i);
        if (f < at + 4) return null;
        const id = `K:${key}`, a = angleOf(id);
        const it: LabelItem = { id, angle: a, w: textW(key, 19.5) + 62, h: 40, edge: 24 };
        const b = labelBox(it);
        const op = ramp(f, at + 4, 12, EASE.out);
        const q = ringXY(m.sim.keyHash[key], KEY_R + 2);
        const own = f >= resolvedAt(key, i) ? shownOwner(m, key, f) : undefined;
        const lk = p.lookups.find((x) => x.key === key);
        const hot = lk ? f >= lk.at && f < lk.at + LOOKUP_SWEEP + 14 : false;
        const owner = own ? { shape: shapeOf(own), no: m.sim.labels[own].match(/(\d+)$/)?.[1] ?? '' } : undefined;
        const tag = owner ? ramp(f, resolvedAt(key, i), 10, EASE.out) : 0;
        return (
          <g key={id} opacity={op}>
            <line x1={q.x} y1={q.y} x2={b.cx} y2={b.cy} stroke={COLORS.ink3} strokeWidth={3} strokeOpacity={0.7} />
            <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={11} fill={alpha(COLORS.bg[1], 0.9)} stroke={hot ? COLORS.tealHi : alpha(COLORS.ink3, 0.55)} strokeWidth={2.5} />
            <text x={b.x + 12} y={b.cy + 1} fontFamily={FONT.mono} fontSize={32} fontWeight={600} fill={hot ? COLORS.tealHi : COLORS.ink} dominantBaseline="central">{key}</text>
            {owner && <g opacity={tag}><Glyph shape={owner.shape} x={b.x + b.w - 26} y={b.cy} r={10} stroke={COLORS.teal} sw={3} fill="none" /></g>}
          </g>
        );
      })}
      {t >= 1 && cur.active.concat(cur.crashed).concat(k > 0 ? m.sim.states[k - 1].active : []).filter((sid, i, arr) => arr.indexOf(sid) === i).map((sid) => {
        const lives = m.lives.filter((l) => l.server === sid && f >= l.from && f < l.to + FADE_DUR);
        if (!lives.length) return null;
        const first = Math.min(...lives.map((l) => l.from));
        const id = `L:${sid}`;
        if (layouts[k][id] === undefined && layouts[k - 1]?.[id] === undefined) return null;
        const a = angleOf(id);
        const a0 = layouts[k][id] ?? layouts[k - 1]?.[id] ?? 0;
        const it: LabelItem = { id, angle: a, w: textW(m.sim.labels[sid], 20.5) + 52, h: 44, edge: 96 + 14 * Math.abs(Math.sin(a0)) };
        const b = labelBox(it);
        const alive = lives.filter((l) => f < l.to);
        const down = alive.length ? alive.some((l) => l.crashed && f >= l.goneAt) : lives.some((l) => l.crashed);
        const op = ramp(f, first + 6, 12, EASE.out) * (alive.length ? 1 : 1 - ramp(f, Math.max(...lives.map((l) => l.to)), FADE_DUR, EASE.exit));
        const col = down ? COLORS.coral : COLORS.ink;
        const pt = lives[0], q = ringXY(pt.hash, BAND / 2 + 4);
        return (
          <g key={sid} opacity={op}>
            <line x1={q.x} y1={q.y} x2={b.cx} y2={b.cy} stroke={COLORS.ink3} strokeWidth={3} strokeOpacity={0.6} />
            <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={13} fill={alpha(COLORS.surface, 0.94)} stroke={down ? COLORS.coral : alpha(COLORS.teal, 0.8)} strokeWidth={3} />
            <Glyph shape={shapeOf(sid)} x={b.x + 28} y={b.cy} r={11} stroke={down ? COLORS.coral : COLORS.teal} sw={3} fill="none" />
            <text x={b.x + 50} y={b.cy + 1} fontFamily={FONT.sans} fontSize={34} fontWeight={650} fill={col} dominantBaseline="central">{m.sim.labels[sid]}</text>
          </g>
        );
      })}

      {/* ── gliding tokens: the moved key walks clockwise to its new owner ── */}
      {t >= 1 && m.timings.flatMap((tm, ei) => tm.glide.map((g) => ({ g, ei }))).map(({ g, ei }) => {
        if (f < g.start || f > g.land + 10) return null;
        const h0 = m.sim.keyHash[g.key];
        const w = lookupWalk(m.sim.states[ei + 1], h0);
        const e = ramp(f, g.start, GLIDE_DUR, EASE.smooth);
        const q = ringXY(h0 + w.distance * e, CIRCLE_LAYER.token);
        const op = f > g.land ? 1 - ramp(f, g.land, 10, EASE.out) : ramp(f, g.start, 6, EASE.out);
        const wd = textW(g.key, 19.5) + 24;
        return (
          <g key={`${ei}-${g.key}`} opacity={op}>
            <rect x={q.x - wd / 2} y={q.y - 20} width={wd} height={40} rx={20} fill={COLORS.surface} stroke={COLORS.tealHi} strokeWidth={3} />
            <text x={q.x} y={q.y + 1} fontFamily={FONT.mono} fontSize={32} fontWeight={700} fill={COLORS.tealHi} textAnchor="middle" dominantBaseline="central">{g.key}</text>
          </g>
        );
      })}

      {/* ── bars panel (also the legend: shape + name) ── */}
      {p.bars && f >= p.bars.at && (() => {
        const metric = p.bars.metric, op = ramp(f, p.bars.at, 18, EASE.out), X = 1210, W = 330;
        const max = metric === 'keys' ? Math.max(1, p.keys.length) : 100;
        return (
          <g opacity={op} transform={`translate(${(1 - op) * 24} 0)`}>
            <text x={X} y={176} fontFamily={FONT.sans} fontSize={34} fontWeight={600} fill={COLORS.ink2} dominantBaseline="central" letterSpacing="0.04em">{metric === 'keys' ? 'KEYS PER SERVER' : 'SHARE OF THE RING'}</text>
            {seen.map((s, i) => {
              const y = 250 + i * 92, down = crashedNow.has(s.id) || (!cur.active.includes(s.id) && m.lives.some((l) => l.server === s.id && l.crashed && f >= l.goneAt));
              const rowOp = ramp(f, Math.min(...m.lives.filter((l) => l.server === s.id).map((l) => l.from)), 14, EASE.out) * (down ? 0.55 : 1);
              const v = barValue(m, s.id, f, metric);
              return (
                <g key={s.id} opacity={rowOp}>
                  <Glyph shape={shapeOf(s.id)} x={X + 22} y={y} r={13} stroke={down ? COLORS.coral : COLORS.teal} sw={3.5} fill="none" />
                  <text x={X + 56} y={y + 1} fontFamily={FONT.sans} fontSize={36} fontWeight={600} fill={down ? COLORS.coral : COLORS.ink} dominantBaseline="central">{m.sim.labels[s.id]}{down ? ' ✕' : ''}</text>
                  <rect x={X + 250} y={y - 18} width={W} height={36} rx={9} fill={alpha(COLORS.blueSoft, 0.16)} />
                  <rect x={X + 250} y={y - 18} width={Math.max(0, (v / max) * W)} height={36} rx={9} fill={hue} fillOpacity={0.9} />
                  <text x={X + 250 + W + 18} y={y + 1} fontFamily={FONT.mono} fontSize={38} fontWeight={700} fill={down ? COLORS.coral : COLORS.ink} dominantBaseline="central">{metric === 'keys' ? Math.round(v) : `${Math.round(v)}%`}</text>
                </g>
              );
            })}
          </g>
        );
      })()}

      {/* ── moved-keys counter + mod N strip ── */}
      {p.moved && f >= p.moved.at && (() => {
        const op = ramp(f, p.moved.at, 18, EASE.out), total = p.keys.length;
        return (
          <g opacity={op} transform={`translate(${(1 - op) * 24} 0)`}>
            <text x={1210} y={640} fontFamily={FONT.mono} fontSize={66} fontWeight={700} fill={COLORS.ink} dominantBaseline="central">moved <tspan fill={movedNow.n > 0 ? COLORS.tealHi : COLORS.ink}>{movedNow.n}</tspan> / {total}</text>
          </g>
        );
      })()}
      {p.modN && f >= p.modN.at && (() => {
        const ev = m.sim.states.find((s) => s.event?.id === p.modN!.event);
        if (!ev) return null;
        const total = p.keys.length, ringN = ev.moved.length, modN = ev.modN.moved.length;
        const op = ramp(f, p.modN.at, 14, EASE.out), CELL = 32, GAP = 6, X = 1340;
        const row = (y: number, label: string, n: number, col: string, delay: number) => (
          <g>
            <text x={1210} y={y} fontFamily={FONT.mono} fontSize={34} fontWeight={700} fill={COLORS.ink2} dominantBaseline="central">{label}</text>
            {Array.from({ length: total }, (_, i) => {
              const on = i < n, g = on ? ramp(f, p.modN!.at + delay + i * 3, 8, EASE.out) : 0;
              return <rect key={i} x={X + i * (CELL + GAP)} y={y - CELL / 2} width={CELL} height={CELL} rx={8} fill={alpha(col, 0.95 * g)} stroke={on ? col : alpha(COLORS.ink3, 0.6)} strokeWidth={3} strokeOpacity={on ? 0.9 : 0.5} />;
            })}
            <text x={X + total * (CELL + GAP) + 6} y={y + 1} fontFamily={FONT.mono} fontSize={36} fontWeight={700} fill={COLORS.ink} dominantBaseline="central">{n}</text>
          </g>
        );
        void lastEvIdx;
        return <g opacity={op}>{row(722, 'ring', ringN, COLORS.teal, 6)}{row(786, 'mod N', modN, COLORS.blueSoft, 6)}</g>;
      })()}
    </svg>
  );
};

/** dev default: the S06 crash scene, frames at 30 fps */
export const HASHRING_DEFAULTS: HashRingProps = {
  servers: [1, 2, 3, 4].map((i) => ({ id: `s${i}`, label: `Server ${i}`, hashName: `Server: ${i}`, vnodes: 1, weight: 1, active: i < 4, at: 0 })),
  keys: Array.from({ length: 12 }, (_, i) => `a${i + 1}`), keysAt: 20, keyLabels: true,
  events: [{ id: 'crash', at: 150, kind: 'crash', server: 's3' }], arcsAt: 0, lookups: [], bars: { at: 30, metric: 'keys' }, moved: { at: 150 }, modN: { at: 300, event: 'crash' },
};
void mix; void POP;

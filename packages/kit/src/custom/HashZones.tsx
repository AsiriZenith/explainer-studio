// HashZones — the EP02 consistent-hash view (TASK-021 variant A, TASK-022 scene type): the hash ring drawn as a PIE. Each server owns a SLICE (from the previous
// server's point up to its own point), filled with its pattern and named in big text; the owner's rim arc is drawn thick so "the arc behind it" can be read.
// Keys are small unnamed dots ON the rim that take their owner's pattern. A crash makes the next slice GROW OVER the dead one; a join adds a slice; virtual nodes
// break each slice into thin slices. Everything comes from ring/simulate.ts via zonesModel (never hand-placed).
import React from 'react';
import { EASE, ramp } from '../fixtures/Polish';
import { alpha } from '../fixtures/Look';
import { COLORS } from '../theme/tokens';
import { RING_SIZE } from '../ring';
import { useCrisp } from '../theme/look';
import { Arrow, Bars, BoxPulse, CounterBlock, KeyDot, PatternDefs, SvgText, TAU, fillOf, sampleTo, useZonesFrame } from './zonesShared';
import { labelMids, labelPulse, LOOKUP_SWEEP, curlPoints, curlT, lookupArrow, pointAlpha, pulseOf, stateIndexOf, zonesWindows, PULSE, type ZonesProps } from './zonesModel';
import type { CustomTimeline } from './timeline';

/** the pie sits left when a right-hand panel (counter / bars / chip) is on screen in the scene, otherwise it is centred */
export const ZONES_GEO = { cy: 495, r: 270, cxPanel: 620, cxCentre: 960 } as const;
const { cy: CY, r: R } = ZONES_GEO;
const L = TAU * R;
const ang = (h: number) => (h / RING_SIZE) * TAU - Math.PI / 2;
export const hasPanel = (p: ZonesProps): boolean => !!(p.counter || p.modN || p.chip || p.barsAt !== undefined);
const KEY_LABEL_FRAMES = 70;
const containsHash = (r: { a: number; b: number }, h: number) => [h, h - RING_SIZE, h + RING_SIZE].some((x) => x >= r.a && x <= r.b);

export const timeline: CustomTimeline = (props) => zonesWindows(props as unknown as ZonesProps);

export const HashZones: React.FC<{ sceneFrames: number; props: Record<string, unknown> }> = ({ props }) => {
  const z = useZonesFrame(props);
  const crisp = useCrisp();
  const { m, f, hue, v } = z;
  const P = m.props;
  const CX = hasPanel(P) ? ZONES_GEO.cxPanel : ZONES_GEO.cxCentre;
  const at = (h: number, r: number) => ({ x: CX + r * Math.cos(ang(h)), y: CY + r * Math.sin(ang(h)) });
  const wedge = (a: number, b: number): string => {
    if (b - a >= RING_SIZE - 0.01) return `M ${CX - R} ${CY} A ${R} ${R} 0 1 1 ${CX + R} ${CY} A ${R} ${R} 0 1 1 ${CX - R} ${CY} Z`;
    const p = at(a, R), q = at(b, R);
    return `M ${CX} ${CY} L ${p.x.toFixed(2)} ${p.y.toFixed(2)} A ${R} ${R} 0 ${b - a > 50 ? 1 : 0} 1 ${q.x.toFixed(2)} ${q.y.toFixed(2)} Z`;
  };
  const rimArc = (a: number, b: number): string => {
    const len = Math.min(b - a, RING_SIZE - 0.01);
    const p = at(a, R), q = at(a + len, R);
    return `M ${p.x.toFixed(2)} ${p.y.toFixed(2)} A ${R} ${R} 0 ${len > 50 ? 1 : 0} 1 ${q.x.toFixed(2)} ${q.y.toFixed(2)}`;
  };
  const areasK = P.areasAt === undefined ? 0 : ramp(f, P.areasAt, 18, EASE.out);
  const t = P.curl ? curlT(P.curl, f) : 1;
  const lineK = P.curl ? ramp(f, P.curl.lineAt, 14, EASE.out) : 1;
  const rim = curlPoints(L, t, { x: 960 + (CX - 960) * t, y: CY - R });
  const p0 = rim[0];
  const zeroK = P.curl ? lineK * (1 - (P.zeroOffAt !== undefined ? ramp(f, P.zeroOffAt, 10, EASE.out) : 0)) : 0;
  const pointLabels = areasK < 1;
  const manyPoints = m.points.filter((p) => pointAlpha(p, f) > 0.05).length > 6;
  const pn = P.pointNames, pnLen = pn?.len ?? 90;
  const pointNamesK = pn ? ramp(f, pn.at, 10, EASE.out) * (1 - ramp(f, pn.at + pnLen - 14, 14, EASE.swift)) : 0; // "Server 1.1" … for a few seconds, then shapes only
  const shareOf = (id: string) => Math.round(v.shares[id] ?? 0);

  // names: stable spot per server (labelMids), inside its slice when the slice is big enough, else outside the rim
  const mids = labelMids(m, stateIndexOf(m, f));
  const names = [...new Set(v.runs.filter((r) => r.server).map((r) => r.server))].map((id) => {
    const mine = v.runs.filter((r) => r.server === id);
    const longest = mine.reduce((a, r) => (r.b - r.a > a.b - a.a ? r : a), mine[0]);
    const holding = mine.find((r) => mids[id] !== undefined && containsHash(r, mids[id]));
    const run = holding ?? longest;
    const mid = holding ? mids[id] : (run.a + run.b) / 2;
    const chord = 2 * 0.62 * R * Math.sin((Math.min(run.b - run.a, 50) / 100) * Math.PI);
    return { id, run, mid, size: Math.min(48, (chord * 0.86) / (0.6 * 8)) };
  });

  // keys: the first one that lands is named once
  const firstKey = P.keyLabel ? z.keys.filter((k) => Number.isFinite(m.shownFrom[k.key])).sort((a, b) => m.shownFrom[a.key] - m.shownFrom[b.key])[0] : undefined;
  const keyLabelK = firstKey ? ramp(f, m.shownFrom[firstKey.key], 8, EASE.out) * (1 - ramp(f, m.shownFrom[firstKey.key] + KEY_LABEL_FRAMES - 14, 14, EASE.swift)) : 0;
  const seamGone = P.seamLabel !== undefined ? ramp(f, P.seamLabel, 10, EASE.out) : 0; // the "0" gives way to the seam label for good
  const seamK = P.seamLabel !== undefined ? ramp(f, P.seamLabel, 12, EASE.out) * (1 - ramp(f, P.seamLabel + 100, 14, EASE.swift)) : 0;

  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
      <PatternDefs hue={hue} />
      {/* the number line / the rim */}
      <g opacity={lineK}>
        {t >= 0.999
          ? <circle cx={CX} cy={CY} r={R} fill={areasK > 0 ? 'none' : alpha(COLORS.surface, 0.5)} stroke={COLORS.ink2} strokeWidth={6} />
          : <polyline points={rim.map((q) => `${q.x.toFixed(1)},${q.y.toFixed(1)}`).join(' ')} fill="none" stroke={COLORS.ink2} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />}
        {zeroK * (1 - seamGone) > 0.01 && <SvgText x={p0.x} y={p0.y - 38} size={44} mono fill={COLORS.ink} opacity={zeroK * (1 - seamGone)}>0</SvgText>}
        {t >= 0.999 && areasK < 1 && <g transform={`translate(${CX} ${CY}) scale(${labelPulse(P.pulses, f)}) translate(${-CX} ${-CY})`}><SvgText x={CX} y={CY} size={40} mono weight={600} fill={labelPulse(P.pulses, f) > 1.001 ? COLORS.tealHi : COLORS.ink2} opacity={(1 - areasK) * (P.curl ? ramp(f, P.curl.at + (P.curl.dur ?? 54), 14, EASE.out) : 1)}>toy hash</SvgText></g>}
        {seamK > 0 && t >= 0.999 && (
          <g opacity={seamK}>
            <line x1={CX} x2={CX} y1={CY - R - 16} y2={CY - R + 16} stroke={COLORS.ink} strokeWidth={6} strokeLinecap="round" />
            <SvgText x={CX} y={CY - R - 44} size={40} weight={600}>0 … 99 meet here</SvgText>
          </g>
        )}
      </g>

      {/* areas */}
      {areasK > 0 && (
        <g opacity={areasK}>
          {v.runs.filter((r) => r.server).map((r, i) => (
            <g key={i} opacity={z.dim(r.server)}>
              <path d={wedge(r.a, r.b)} fill={r.dead ? alpha(COLORS.coral, 0.34 + 0.32 * z.arcFlash) : fillOf(m.serverIndex[r.server], hue, false, crisp)} stroke={r.dead ? COLORS.coral : COLORS.bg[2]} strokeWidth={r.dead ? 5 : 4} strokeLinejoin="round" strokeDasharray={r.dead ? '14 10' : undefined} />
            </g>
          ))}
          <circle cx={CX} cy={CY} r={R} fill="none" stroke={COLORS.ink2} strokeWidth={6} />
          {/* the owner's arc on the rim, thicker than the wedge edge: "the arc behind it" */}
          {v.runs.filter((r) => r.server).map((r, i) => (
            <path key={i} d={rimArc(r.a, r.b)} fill="none" stroke={r.dead ? COLORS.coral : COLORS.ink} strokeWidth={r.dead ? 10 : 10} strokeLinecap="butt" opacity={0.9 * z.dim(r.server)} />
          ))}
          {P.names !== false && names.map(({ id, run, mid, size }) => {
            const showPct = P.pctAt !== undefined && f >= P.pctAt;
            const k = ramp(f, P.pctAt ?? 0, 12, EASE.out);
            const label = m.sim.labels[id];
            const inside = size >= (crisp ? 34 : 30);
            const c = inside ? at(mid, 0.62 * R) : at(mid, R + 66);
            const cosv = Math.cos(ang(mid));
            const sz = inside ? size : 40;
            const ay = c.y - (showPct && inside ? 20 : 0);
            return (
              <g key={id} opacity={z.dim(id)} transform={`translate(${c.x} ${ay}) scale(${z.emph(id)}) translate(${-c.x} ${-ay})`}>
                <SvgText x={c.x} y={ay} size={sz} anchor={inside ? 'middle' : cosv > 0.35 ? 'start' : cosv < -0.35 ? 'end' : 'middle'} fill={run.dead ? COLORS.coral : COLORS.ink}>{label}</SvgText>
                {run.dead && <line x1={c.x - label.length * sz * 0.28} x2={c.x + label.length * sz * 0.28} y1={ay} y2={ay} stroke={COLORS.coral} strokeWidth={6} />}
                {showPct && !run.dead && inside && <SvgText x={c.x} y={c.y + 28} size={Math.max(crisp ? 36 : 32, size - 6)} mono weight={700} opacity={k}>{`${shareOf(id)} %`}</SvgText>}
              </g>
            );
          })}
        </g>
      )}

      {/* look-here beat: trace the owner's arc on the rim, from the previous point up to its own */}
      {(P.pulses ?? []).map(pulseOf).filter((q) => q.server && f >= q.at && f < q.at + (q.dur ?? 40) + 24).map((q, i) => {
        const arcs = v.state.arcs.filter((a) => a.server === q.server);
        if (!arcs.length) return null;
        const a = arcs.reduce((x, y) => (y.length > x.length ? y : x), arcs[0]);
        const len = a.length;
        const u = EASE.smooth(Math.min(1, (f - q.at) / (q.dur ?? 40)));
        const fade = 1 - ramp(f, q.at + (q.dur ?? 40), 24, EASE.swift);
        return <path key={i} d={rimArc(a.from, a.from + Math.max(0.5, len * u))} fill="none" stroke={COLORS.tealHi} strokeWidth={16} strokeLinecap="round" opacity={fade} />;
      })}

      {/* server points on the rim (+ names outside until the areas name them) */}
      {m.points.map((p, i) => {
        const a = pointAlpha(p, f);
        if (a <= 0.01) return null;
        const c = at(p.hash, R), idx = m.serverIndex[p.server];
        const dead = v.dead[Math.round(p.hash * 4 - 1 + 400) % 400] && p.to < Infinity;
        const pop = 1 + 0.5 * Math.max(0, 1 - ramp(f, p.from, 14, EASE.out));
        const lab = at(p.hash, R + 56);
        const cosv = Math.cos(ang(p.hash));
        return (
          <g key={i} opacity={a}>
            <circle cx={c.x} cy={c.y} r={(manyPoints ? (crisp ? 16 : 12) : crisp ? 24 : 19) * pop} fill={fillOf(idx, hue, true, crisp)} stroke={dead ? COLORS.coral : COLORS.ink} strokeWidth={5} />
            {P.pointNames && p.server === P.pointNames.server && pointNamesK > 0 && <SvgText x={lab.x} y={lab.y} size={36} anchor={cosv > 0.35 ? 'start' : cosv < -0.35 ? 'end' : 'middle'} fill={COLORS.tealHi} opacity={pointNamesK}>{`${m.sim.labels[p.server]}.${p.n}`}</SvgText>}
            {pointLabels && p.n === 1 && <SvgText x={lab.x} y={lab.y} size={40} anchor={cosv > 0.35 ? 'start' : cosv < -0.35 ? 'end' : 'middle'} opacity={1 - areasK}>{m.sim.labels[p.server]}</SvgText>}
          </g>
        );
      })}

      {/* keys: small dots ON the rim; the first one is named once */}
      {z.keys.map((k) => {
        if (k.pop <= 0) return null;
        const c = at(k.hash, R), inward = at(k.hash, R - 64);
        return <KeyDot key={k.key} x={c.x} y={c.y} idx={k.idx} hue={hue} pop={k.pop} flash={k.flash} dx={inward.x - c.x} dy={inward.y - c.y} />;
      })}
      {firstKey && keyLabelK > 0 && (() => { const c = at(firstKey.hash, R + 74); return <SvgText x={c.x} y={c.y} size={40} weight={600} fill={COLORS.tealHi} opacity={keyLabelK}>key</SvgText>; })()}

      {/* lookup arrows: a short clockwise arrow just outside the rim */}
      {P.lookups.map((l, i) => {
        const a = lookupArrow(m, l, f);
        if (!a || (a.p >= 1 && f > l.at + LOOKUP_SWEEP + 14)) return null;
        const fade = 1 - ramp(f, l.at + LOOKUP_SWEEP + 4, 12, EASE.swift);
        const pts = sampleTo((u) => at(a.from + a.dist * u, R + 46), a.p, 30);
        return <Arrow key={i} pts={pts} opacity={fade} />;
      })}

      {/* right column: share bars / counters */}
      {z.barsK > 0 && <Bars x={1200} y={330} rows={z.bars} hue={hue} k={z.barsK} barW={7.6} />}
      {(P.pulses ?? []).map(pulseOf).filter((q) => q.bars && f >= q.at && f < q.at + PULSE).map((q, i) => <BoxPulse key={i} x={1170} y={290} w={640} h={380} u={(f - q.at) / PULSE} />)}
      <CounterBlock z={z} x={1200} y={400} chip={{ x: 1200, y: 215, anchor: 'start' }} />
    </svg>
  );
};

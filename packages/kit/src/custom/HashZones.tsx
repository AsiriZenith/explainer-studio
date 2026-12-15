// HashZones — Variant A "Zones" (TASK-021): the hash ring drawn as a PIE. Each server owns a SLICE (from the previous server's point up to its own point),
// filled with its pattern and named in big text. Keys are small unnamed dots on the rim that take their owner's pattern. A crash makes the next slice
// GROW OVER the dead one; a join splits one slice; virtual nodes break each slice into thin slices. Everything comes from ring/simulate.ts via zonesModel.
import React from 'react';
import { EASE, ramp } from '../fixtures/Polish';
import { alpha } from '../fixtures/Look';
import { COLORS } from '../theme/tokens';
import { RING_SIZE } from '../ring';
import { Arrow, Bars, BoxPulse, CounterBlock, KeyDot, PatternDefs, SvgText, TAU, fillOf, sampleTo, useZonesFrame } from './zonesShared';
import { labelPulse, LOOKUP_SWEEP, SWEEP, curlPoints, curlT, lookupArrow, pointAlpha, pulseOf, zonesWindows, PULSE, type ZonesProps } from './zonesModel';
import type { CustomTimeline } from './timeline';

/** the pie sits left when a right-hand panel (counter / bars / chip) is on screen in the scene, otherwise it is centred */
export const ZONES_GEO = { cy: 495, r: 270, cxPanel: 620, cxCentre: 960 } as const;
const { cy: CY, r: R } = ZONES_GEO;
const L = TAU * R;
const ang = (h: number) => (h / RING_SIZE) * TAU - Math.PI / 2;
export const hasPanel = (p: ZonesProps): boolean => !!(p.counter || p.modN || p.chip || p.barsAt !== undefined);

export const timeline: CustomTimeline = (props) => zonesWindows(props as unknown as ZonesProps);

export const HashZones: React.FC<{ sceneFrames: number; props: Record<string, unknown> }> = ({ props }) => {
  const z = useZonesFrame(props);
  const { m, f, hue, v } = z;
  const P = m.props;
  const CX = hasPanel(P) ? ZONES_GEO.cxPanel : ZONES_GEO.cxCentre;
  const at = (h: number, r: number) => ({ x: CX + r * Math.cos(ang(h)), y: CY + r * Math.sin(ang(h)) });
  const wedge = (a: number, b: number, r = R): string => {
    if (b - a >= RING_SIZE - 0.01) return `M ${CX - r} ${CY} A ${r} ${r} 0 1 1 ${CX + r} ${CY} A ${r} ${r} 0 1 1 ${CX - r} ${CY} Z`;
    const p = at(a, r), q = at(b, r);
    return `M ${CX} ${CY} L ${p.x.toFixed(2)} ${p.y.toFixed(2)} A ${r} ${r} 0 ${b - a > 50 ? 1 : 0} 1 ${q.x.toFixed(2)} ${q.y.toFixed(2)} Z`;
  };
  const areasK = P.areasAt === undefined ? 0 : ramp(f, P.areasAt, 18, EASE.out);
  const t = P.curl ? curlT(P.curl, f) : 1;
  const lineK = P.curl ? ramp(f, P.curl.lineAt, 14, EASE.out) : 1;
  const rim = curlPoints(L, t, { x: 960 + (CX - 960) * t, y: CY - R });
  const p0 = rim[0];
  const zeroK = P.curl ? lineK * (1 - (P.zeroOffAt !== undefined ? ramp(f, P.zeroOffAt, 10, EASE.out) : 0)) : 0;

  // names: the longest run of each server
  const longest = new Map<string, { a: number; b: number; dead: boolean }>();
  for (const r of v.runs) { if (!r.server) continue; const c = longest.get(r.server); if (!c || r.b - r.a > c.b - c.a) longest.set(r.server, r); }
  const shareOf = (id: string) => Math.round(v.shares[id] ?? 0);
  const pointLabels = areasK < 1;
  const manyPoints = m.points.filter((p) => pointAlpha(p, f) > 0.05).length > 6;

  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
      <PatternDefs hue={hue} />
      {/* the number line / the rim */}
      <g opacity={lineK}>
        {t >= 0.999
          ? <circle cx={CX} cy={CY} r={R} fill={areasK > 0 ? 'none' : alpha(COLORS.surface, 0.5)} stroke={COLORS.ink2} strokeWidth={6} />
          : <polyline points={rim.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')} fill="none" stroke={COLORS.ink2} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />}
        {zeroK > 0 && <SvgText x={p0.x} y={p0.y - 38} size={44} mono fill={COLORS.ink} opacity={zeroK}>0</SvgText>}
        {t >= 0.999 && areasK < 1 && <g transform={`translate(${CX} ${CY}) scale(${labelPulse(P.pulses, f)}) translate(${-CX} ${-CY})`}><SvgText x={CX} y={CY} size={40} mono weight={600} fill={labelPulse(P.pulses, f) > 1.001 ? COLORS.tealHi : COLORS.ink2} opacity={(1 - areasK) * (P.curl ? ramp(f, P.curl.at + (P.curl.dur ?? 54), 14, EASE.out) : 1)}>toy hash</SvgText></g>}
      </g>

      {/* areas */}
      {areasK > 0 && (
        <g opacity={areasK}>
          {v.runs.filter((r) => r.server).map((r, i) => {
            const idx = m.serverIndex[r.server];
            const dim = z.dim(r.server);
            return (
              <g key={i} opacity={dim}>
                <path d={wedge(r.a, r.b)} fill={r.dead ? alpha(COLORS.coral, 0.34 + 0.32 * z.arcFlash) : fillOf(idx, hue)} stroke={r.dead ? COLORS.coral : COLORS.bg[2]} strokeWidth={r.dead ? 5 : 4} strokeLinejoin="round" strokeDasharray={r.dead ? '14 10' : undefined} />
              </g>
            );
          })}
          <circle cx={CX} cy={CY} r={R} fill="none" stroke={COLORS.ink2} strokeWidth={6} />
          {P.names !== false && [...longest.entries()].map(([id, r]) => {
            const len = r.b - r.a;
            const chord = 2 * 0.62 * R * Math.sin(Math.min(len, 50) / 100 * Math.PI);
            const size = Math.min(48, (chord * 0.86) / (0.6 * 8));
            if (size < 30) return null;
            const mid = (r.a + r.b) / 2, c = at(mid, 0.62 * R);
            const label = m.sim.labels[id];
            const showPct = P.pctAt !== undefined && f >= P.pctAt;
            const k = ramp(f, P.pctAt ?? 0, 12, EASE.out);
            return (
              <g key={id} opacity={z.dim(id)} transform={`translate(${c.x} ${c.y}) scale(${z.emph(id)}) translate(${-c.x} ${-c.y})`}>
                <SvgText x={c.x} y={c.y - (showPct ? 20 : 0)} size={size} fill={r.dead ? COLORS.coral : COLORS.ink}>{label}</SvgText>
                {r.dead && <line x1={c.x - label.length * size * 0.28} x2={c.x + label.length * size * 0.28} y1={c.y - (showPct ? 20 : 0)} y2={c.y - (showPct ? 20 : 0)} stroke={COLORS.coral} strokeWidth={6} />}
                {showPct && !r.dead && <SvgText x={c.x} y={c.y + 28} size={Math.max(32, size - 6)} mono weight={700} opacity={k}>{`${shareOf(id)} %`}</SvgText>}
              </g>
            );
          })}
        </g>
      )}

      {/* split lines of joining points, until their slice is painted */}
      {m.points.filter((p) => p.event >= 0 && f >= Math.max(p.from, P.events[p.event].splitAt ?? 0) && f < m.sweepAt[p.event] + SWEEP).map((p, i) => {
        const a = at(p.hash, 0), b = at(p.hash, R);
        return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={COLORS.ink} strokeWidth={4} strokeDasharray="10 10" opacity={0.75 * pointAlpha(p, f)} />;
      })}

      {/* server points on the rim (+ names outside until the areas name them) */}
      {m.points.map((p, i) => {
        const a = pointAlpha(p, f);
        if (a <= 0.01) return null;
        const c = at(p.hash, R), idx = m.serverIndex[p.server];
        const dead = v.dead[Math.round(p.hash * 4 - 1 + 400) % 400] && p.to < Infinity;
        const pop = 1 + 0.5 * Math.max(0, 1 - ramp(f, p.from, 14, EASE.out)) + (f >= p.from && f < p.from + 6 ? 0.25 : 0);
        const lab = at(p.hash, R + 56);
        const cosv = Math.cos(ang(p.hash));
        return (
          <g key={i} opacity={a}>
            <circle cx={c.x} cy={c.y} r={(manyPoints ? 12 : 19) * pop} fill={fillOf(idx, hue, true)} stroke={dead ? COLORS.coral : COLORS.ink} strokeWidth={5} />
            {pointLabels && p.n === 1 && <SvgText x={lab.x} y={lab.y} size={40} anchor={cosv > 0.35 ? 'start' : cosv < -0.35 ? 'end' : 'middle'} opacity={1 - areasK}>{m.sim.labels[p.server]}</SvgText>}
          </g>
        );
      })}
      {(P.pulses ?? []).map(pulseOf).filter((q) => !q.bars && !q.label && f >= q.at && f < q.at + PULSE).map((q, i) => {
        const u = (f - q.at) / PULSE;
        const pts = q.seam ? [{ x: rim[0].x, y: rim[0].y }] : m.points.filter((p) => pointAlpha(p, f) > 0.5 && (!q.server || p.server === q.server)).map((p) => at(p.hash, R));
        return <g key={i}>{pts.map((c, j) => <circle key={j} cx={c.x} cy={c.y} r={20 + 38 * u} fill="none" stroke={COLORS.tealHi} strokeWidth={5} opacity={1 - u} />)}</g>;
      })}

      {/* keys: small unnamed dots on the rim */}
      {z.keys.map((k) => {
        if (k.pop <= 0) return null;
        const c = at(k.hash, R + 38), inward = at(k.hash, R - 34);
        return <KeyDot key={k.key} x={c.x} y={c.y} idx={k.idx} hue={hue} pop={k.pop} flash={k.flash} dx={inward.x - c.x} dy={inward.y - c.y} />;
      })}

      {/* lookup arrows: a short clockwise arrow along the rim */}
      {P.lookups.map((l, i) => {
        const a = lookupArrow(m, l, f);
        if (!a || a.p >= 1 && f > l.at + LOOKUP_SWEEP + 14) return null;
        const fade = 1 - ramp(f, l.at + LOOKUP_SWEEP + 4, 12, EASE.swift);
        const pts = sampleTo((u) => at(a.from + a.dist * u, R + 74), a.p, 30);
        return <Arrow key={i} pts={pts} opacity={fade} />;
      })}

      {/* right column: share bars / counter */}
      {z.barsK > 0 && <Bars x={1200} y={330} rows={z.bars} hue={hue} k={z.barsK} barW={7.6} />}
      {(P.pulses ?? []).map(pulseOf).filter((q) => q.bars && f >= q.at && f < q.at + PULSE).map((q, i) => <BoxPulse key={i} x={1170} y={290} w={640} h={380} u={(f - q.at) / PULSE} />)}
      <CounterBlock z={z} x={1200} y={380} chip={{ x: 1200, y: 215, anchor: 'start' }} />
    </svg>
  );
};

// HashRoad — Variant B "Road" (TASK-021): the hash space unrolled into a straight ROAD, full width. Servers are posts on the road; each server owns the stretch to
// its LEFT up to the previous post, drawn as a patterned band under the road with its name in it. Keys are dots above the road; the rule is "walk right to the next
// post"; the road's right end wraps to its left end (an arrow; one beat in S04 curls the road into a circle once). Same simulation and beats as Zones.
import React from 'react';
import { EASE, ramp } from '../fixtures/Polish';
import { alpha } from '../fixtures/Look';
import { COLORS } from '../theme/tokens';
import { RING_SIZE } from '../ring';
import { Arrow, Bars, BoxPulse, CounterBlock, KeyDot, PatternDefs, SvgText, fillOf, sampleTo, useZonesFrame } from './zonesShared';
import { labelPulse, LOOKUP_SWEEP, SWEEP, curlPoints, curlT, lookupArrow, pointAlpha, pulseOf, zonesWindows, PULSE, type XY, type ZonesProps } from './zonesModel';
import type { CustomTimeline } from './timeline';

export const ROAD_GEO = { x0: 120, x1: 1800, y: 490, bandTop: 524, bandH: 110 } as const;
const { x0: X0, x1: X1, y: Y, bandTop: BT, bandH: BH } = ROAD_GEO;
const W = X1 - X0;
const rx = (h: number) => X0 + (W * h) / RING_SIZE;
const CIRCLE_TOP = 225;

export const timeline: CustomTimeline = (props) => zonesWindows(props as unknown as ZonesProps);

export const HashRoad: React.FC<{ sceneFrames: number; props: Record<string, unknown> }> = ({ props }) => {
  const z = useZonesFrame(props);
  const { m, f, hue, v } = z;
  const P = m.props;
  const areasK = P.areasAt === undefined ? 0 : ramp(f, P.areasAt, 18, EASE.out);
  const t = P.curl ? curlT(P.curl, f) : 0;
  const lineK = P.curl ? ramp(f, P.curl.lineAt, 14, EASE.out) : 1;
  const sm = EASE.smooth(Math.min(1, t / 0.4));
  const rim = curlPoints(W, t, { x: (X0 + X1) / 2, y: Y + (CIRCLE_TOP - Y) * sm });
  const p0: XY = rim[0];
  const zeroK = P.curl ? lineK * (1 - (P.zeroOffAt !== undefined ? ramp(f, P.zeroOffAt, 10, EASE.out) : 0)) : 0;
  const curling = t > 0.001;
  const pointLabels = areasK < 1;
  const manyPoints = m.points.filter((p) => pointAlpha(p, f) > 0.05).length > 6;

  // each server's biggest piece of road (a run that wraps is split at the end of the road)
  const pieces = v.runs.filter((r) => r.server).flatMap((r) => (r.a < 0 ? [{ ...r, a: r.a + RING_SIZE, b: RING_SIZE }, { ...r, a: 0, b: r.b }] : [r]));
  const longest = new Map<string, { a: number; b: number; dead: boolean }>();
  for (const r of pieces) { const c = longest.get(r.server); if (!c || r.b - r.a > c.b - c.a) longest.set(r.server, r); }
  const shareOf = (id: string) => Math.round(v.shares[id] ?? 0);
  const wrapK = P.wrap ? ramp(f, P.wrap.at, 16, EASE.out) : 0;
  const wrapLabelK = P.wrap?.label ? wrapK * (1 - (P.servers.length ? ramp(f, Math.min(...P.servers.map((s) => s.at)) - 4, 10, EASE.out) : 0)) : 0;
  const wrapPts = Array.from({ length: 40 }, (_, i) => { const u = i / 39, a = 1 - u; return { x: a ** 3 * X1 + 3 * a * a * u * X1 + 3 * a * u * u * X0 + u ** 3 * X0, y: a ** 3 * (Y - 16) + 3 * a * a * u * 290 + 3 * a * u * u * 290 + u ** 3 * (Y - 16) }; });

  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
      <PatternDefs hue={hue} />
      {/* the road (= the number line) */}
      <g opacity={lineK}>
        {curling
          ? <polyline points={rim.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')} fill="none" stroke={COLORS.ink2} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
          : <line x1={X0} x2={X1} y1={Y} y2={Y} stroke={COLORS.ink2} strokeWidth={8} strokeLinecap="round" />}
        {zeroK > 0 && <SvgText x={p0.x} y={p0.y - 40} size={44} mono opacity={zeroK}>0</SvgText>}
      </g>

      {!curling && areasK < 1 && lineK > 0 && (
        <g transform={`translate(960 ${Y - 150}) scale(${labelPulse(P.pulses, f)}) translate(-960 ${-(Y - 150)})`}>
          <SvgText x={960} y={Y - 150} size={40} mono weight={600} fill={labelPulse(P.pulses, f) > 1.001 ? COLORS.tealHi : COLORS.ink2} opacity={(1 - areasK) * (P.curl ? ramp(f, P.curl.unrollAt !== undefined ? P.curl.unrollAt + (P.curl.unrollDur ?? 40) : P.curl.at, 14, EASE.out) : 1)}>toy hash</SvgText>
        </g>
      )}
      {/* bands under the road */}
      {areasK > 0 && !curling && (
        <g opacity={areasK}>
          {pieces.map((r, i) => (
            <rect key={i} x={rx(r.a)} y={BT} width={rx(r.b) - rx(r.a)} height={BH} fill={r.dead ? alpha(COLORS.coral, 0.34 + 0.32 * z.arcFlash) : fillOf(m.serverIndex[r.server], hue)} stroke={r.dead ? COLORS.coral : COLORS.bg[2]} strokeWidth={r.dead ? 5 : 4} strokeDasharray={r.dead ? '14 10' : undefined} opacity={z.dim(r.server)} />
          ))}
          {P.names !== false && [...longest.entries()].map(([id, r]) => {
            const bw = rx(r.b) - rx(r.a);
            const size = Math.min(48, (bw * 0.86) / (0.6 * 8));
            if (size < 30) return null;
            const showPct = P.pctAt !== undefined && f >= P.pctAt;
            const cxm = (rx(r.a) + rx(r.b)) / 2, ny = BT + (showPct ? 36 : BH / 2);
            const label = m.sim.labels[id];
            return (
              <g key={id} opacity={z.dim(id)} transform={`translate(${cxm} ${ny}) scale(${z.emph(id)}) translate(${-cxm} ${-ny})`}>
                <SvgText x={cxm} y={ny} size={size} fill={r.dead ? COLORS.coral : COLORS.ink}>{label}</SvgText>
                {r.dead && <line x1={cxm - label.length * size * 0.28} x2={cxm + label.length * size * 0.28} y1={ny} y2={ny} stroke={COLORS.coral} strokeWidth={6} />}
                {showPct && !r.dead && <SvgText x={cxm} y={BT + 82} size={Math.max(32, size - 6)} mono weight={700} opacity={ramp(f, P.pctAt as number, 12, EASE.out)}>{`${shareOf(id)} %`}</SvgText>}
              </g>
            );
          })}
        </g>
      )}

      {/* split lines of joining posts, until their band is painted */}
      {!curling && m.points.filter((p) => p.event >= 0 && f >= Math.max(p.from, P.events[p.event].splitAt ?? 0) && f < m.sweepAt[p.event] + SWEEP).map((p, i) => (
        <line key={i} x1={rx(p.hash)} x2={rx(p.hash)} y1={Y} y2={BT + BH} stroke={COLORS.ink} strokeWidth={4} strokeDasharray="10 10" opacity={0.75 * pointAlpha(p, f)} />
      ))}

      {/* posts */}
      {!curling && m.points.map((p, i) => {
        const a = pointAlpha(p, f);
        if (a <= 0.01) return null;
        const x = rx(p.hash), idx = m.serverIndex[p.server];
        const dead = v.dead[Math.round(p.hash * 4 - 1 + 400) % 400] && p.to < Infinity;
        const pop = 1 + 0.5 * Math.max(0, 1 - ramp(f, p.from, 14, EASE.out));
        const edge = x > 1500 ? 'end' : x < 360 ? 'start' : 'middle';
        return (
          <g key={i} opacity={a}>
            <line x1={x} x2={x} y1={Y} y2={Y - 46} stroke={dead ? COLORS.coral : COLORS.ink} strokeWidth={5} />
            <circle cx={x} cy={Y} r={(manyPoints ? 12 : 19) * pop} fill={fillOf(idx, hue, true)} stroke={dead ? COLORS.coral : COLORS.ink} strokeWidth={5} />
            {pointLabels && p.n === 1 && <SvgText x={x} y={Y - 80} size={40} anchor={edge} opacity={1 - areasK}>{m.sim.labels[p.server]}</SvgText>}
          </g>
        );
      })}
      {(P.pulses ?? []).map(pulseOf).filter((q) => !q.bars && !q.label && f >= q.at && f < q.at + PULSE && (!!q.seam || !curling)).map((q, i) => {
        const u = (f - q.at) / PULSE;
        const pts = q.seam ? [{ x: rim[0].x, y: rim[0].y }] : m.points.filter((p) => pointAlpha(p, f) > 0.5 && (!q.server || p.server === q.server)).map((p) => ({ x: rx(p.hash), y: Y }));
        return <g key={i}>{pts.map((c, j) => <circle key={j} cx={c.x} cy={c.y} r={20 + 38 * u} fill="none" stroke={COLORS.tealHi} strokeWidth={5} opacity={1 - u} />)}</g>;
      })}

      {/* the end joins the start */}
      {wrapK > 0 && !curling && (
        <g>
          <Arrow pts={wrapPts} w={5} head={22} color={COLORS.ink2} opacity={0.35 + 0.65 * (P.wrap?.label ? wrapLabelK : 0)} />
          {P.wrap?.label && wrapLabelK > 0 && <SvgText x={960} y={252} size={46} opacity={wrapLabelK}>the end joins the start</SvgText>}
        </g>
      )}

      {/* keys */}
      {!curling && z.keys.map((k) => {
        if (k.pop <= 0) return null;
        return <KeyDot key={k.key} x={rx(k.hash)} y={Y - 42} idx={k.idx} hue={hue} pop={k.pop} flash={k.flash} dy={118} />;
      })}

      {/* lookup arrows: walk right to the next post (a walk past the end continues from the start) */}
      {!curling && P.lookups.map((l, i) => {
        const a = lookupArrow(m, l, f);
        if (!a || (a.p >= 1 && f > l.at + LOOKUP_SWEEP + 14)) return null;
        const fade = 1 - ramp(f, l.at + LOOKUP_SWEEP + 4, 12, EASE.swift);
        const hx = (u: number): XY => { const h = a.from + a.dist * u; return { x: rx(h > RING_SIZE ? h - RING_SIZE : h), y: Y - 88 }; };
        const uCross = a.from + a.dist > RING_SIZE ? (RING_SIZE - a.from) / a.dist : 2;
        if (a.p <= uCross) return <Arrow key={i} pts={sampleTo(hx, a.p, 24)} opacity={fade} />;
        const seg1 = sampleTo(hx, uCross - 1e-4, 18), seg2 = Array.from({ length: 18 }, (_, j) => hx(uCross + 1e-4 + (a.p - uCross) * (j / 17)));
        return <g key={i} opacity={fade}><polyline points={seg1.map((p) => `${p.x},${p.y}`).join(' ')} fill="none" stroke={COLORS.teal} strokeWidth={6} strokeLinecap="round" /><Arrow pts={seg2} /></g>;
      })}

      {/* below the road: share bars / counter */}
      {(P.pulses ?? []).map(pulseOf).filter((q) => q.bars && f >= q.at && f < q.at + PULSE).map((q, i) => <BoxPulse key={i} x={120} y={668} w={1100} h={186} u={(f - q.at) / PULSE} />)}
      {z.barsK > 0 && <Bars x={140} y={706} rows={z.bars} hue={hue} k={z.barsK} barW={11} gap={58} inline />}
      <CounterBlock z={z} x={140} y={730} row chip={{ x: 960, y: 215, anchor: 'middle' }} />
    </svg>
  );
};

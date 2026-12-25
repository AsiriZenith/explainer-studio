// RightsGate: somebody you know brings the server, and a gate lets through only what it needs: reading goes to the calendar, deleting bounces off.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { Walker } from './doorThings';
import { ROUND, bump, lerp } from './flowShared';
import { Badge } from './hotelThings';
import { RIGHTS, rightsWindows, type RightsGateProps } from './plugModel';
import { PlugHead, ServiceArt } from './plugThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => rightsWindows(props as unknown as RightsGateProps);

export const RightsGate: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as RightsGateProps, f = useCurrentFrame(), c = usePalette(), G = RIGHTS, D = G.gate, K = G.cal, on = (at: number | undefined, len = 16) => (at === undefined ? 0 : ramp(f, at, len, EASE.out)), wk = on(p.who.at, 18), gk = on(p.gateAt, 20), sk = on(p.service.at, 18), edge = D.x - D.w / 2;
  const read = p.asks.find((a) => a.allowed), got = on(read === undefined ? undefined : read.at + G.go + 8, 14);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <path d={`M 96 ${G.floor} H 1824`} stroke={c.structure} strokeWidth={9} {...ROUND} />
        <Walker x={G.who.x} y={G.floor} s={G.who.s} hair="dev" tone="a" side={1} arm={0.62} happy={0.9} opacity={wk} /><g opacity={wk} {...ROUND}><path d={`M ${G.who.x + 176} 584 H 470`} stroke={c.ink2} strokeWidth={14} opacity={0} /><PlugHead x={G.who.x + 268} y={634} s={1.16} hot={0.5} turn={0} />{p.what && <SvgText x={G.who.x + 212} y={544} size={42} weight={700} fill={c.activeHi} halo={false}>{p.what}</SvgText>}</g><Badge x={G.who.x + 96} y={384} is="ok" k={ramp(f, p.who.knownAt, 14, EASE.overshoot)} r={46} />
        {/* the calendar */}
        <g opacity={sk}><path d={`M ${K.x} ${K.y + 200} V ${G.floor - 8} M ${K.x - 110} ${G.floor - 8} H ${K.x + 110}`} stroke={c.ink} strokeWidth={17} {...ROUND} /><ServiceArt x={K.x} y={K.y} s={3.5} kind="calendar" hot={got * 0.8} /><Badge x={K.x + 206} y={K.y - 172} is="ok" k={got} r={46} /></g>
        {/* the gate: one opening per right */}
        <g opacity={gk} transform={`translate(0 ${(-40 * (1 - gk)).toFixed(1)})`} {...ROUND}>{p.asks.map((a, i) => { const y = G.lanes[i], near = Math.max(0, Math.min(1, (f - a.at) / 10)); return a.allowed ? <path key={i} d={`M ${D.x + D.w / 2} ${y} H ${K.x - 230}`} stroke={mixHex(c.structure, c.activeHi, near)} strokeWidth={8} strokeDasharray="4 22" strokeDashoffset={-f * 2} opacity={near} /> : null; })}
          <rect x={edge + 5} y={D.y + 10} width={D.w - 10} height={G.floor - D.y - 20} fill={mixHex(c.structure, c.bg[2], 0.76)} />
          {[[D.y, G.lanes[0] - 76], [G.lanes[0] + 76, G.lanes[1] - 76], [G.lanes[1] + 76, G.floor - 6]].map(([a, b], i) => <rect key={i} x={edge} y={a} width={D.w} height={b - a} rx={14} fill={mixHex(c.structure, c.bg[2], 0.4)} stroke={c.ink} strokeWidth={8} />)}
          {p.asks.map((a, i) => { const y = G.lanes[i], hit = on(a.at + G.go - 4, 8); return a.allowed ? <path key={i} d={`M ${edge + 8} ${y - 70} H ${edge + D.w - 8} M ${edge + 8} ${y + 70} H ${edge + D.w - 8}`} stroke={mixHex(c.ink2, c.ok, hit)} strokeWidth={9} /> : <g key={i} stroke={mixHex(c.ink, c.fail, hit)} strokeWidth={13}>{[-28, 0, 28].map((dx) => <path key={dx} d={`M ${D.x + dx} ${y - 70} V ${y + 70}`} />)}</g>; })}</g>
        {/* what the server asks for */}
        {p.asks.map((a, i) => { const y = G.lanes[i], k = on(a.at - 8, 10), go = ramp(f, a.at, G.go, EASE.smooth), W = G.card, stop = edge - W.w / 2 - 6, through = a.allowed ? ramp(f, a.at + G.go - 8, 24, EASE.smooth) : 0, back = a.allowed ? 0 : 74 * Math.sin(Math.PI * Math.min(1, Math.max(0, (f - a.at - G.go) / 20))) * 0.6 + 36 * on(a.at + G.go + 6, 14), x = lerp(lerp(G.start - 60, stop, go), K.x - 400, through) - back, hit = on(a.at + G.go, 8), e = a.allowed ? mixHex(c.activeHi, c.ok, hit) : hit > 0.4 ? c.fail : c.activeHi; return k <= 0.01 ? null : <g key={i} opacity={k}><rect x={x - W.w / 2} y={y - W.h / 2} width={W.w} height={W.h} rx={20} fill={!a.allowed && hit > 0.4 ? mixHex(c.surface, c.fail, 0.25) : c.activeSoft} stroke={e} strokeWidth={8} strokeDasharray={!a.allowed && hit > 0.4 ? '20 14' : undefined} /><SvgText x={x} y={y + 2} size={W.size} weight={700} mono halo={false}>{a.text}</SvgText>{!a.allowed && <Badge x={x + W.w / 2 - 8} y={y - W.h / 2} is="fail" k={ramp(f, a.at + G.go, 14, EASE.overshoot)} r={40} />}{a.allowed && <Badge x={x + W.w / 2 - 8} y={y - W.h / 2} is="ok" k={ramp(f, a.at + G.go + 10, 14, EASE.overshoot)} r={40} />}</g>; })}
        <SvgText x={G.who.x + 60} y={G.name} size={44} weight={700} opacity={wk} halo={false}>{p.who.badge}</SvgText><SvgText x={D.x} y={G.name} size={46} weight={700} opacity={gk} fill={mixHex(c.ink, c.activeHi, bump(f, p.gateAt, 50))} halo={false}>{p.gate}</SvgText><SvgText x={K.x} y={G.name} size={46} weight={700} opacity={sk} halo={false}>{p.service.name}</SvgText>
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

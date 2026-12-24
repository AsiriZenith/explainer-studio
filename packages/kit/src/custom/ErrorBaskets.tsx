// ErrorBaskets: the door is the API now, and it answers with a number. Every number is read large, then it falls into its basket. At the end a ticket (the request ID) goes into the log.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { BAKERY, CODES, chipSpot, codeLines, codesWindows, doorX, type ErrorBasketsProps } from './doorModel';
import { Bakery, Basket, SignText } from './doorThings';
import { bump, lerp } from './flowShared';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => codesWindows(props as unknown as ErrorBasketsProps);

export const ErrorBaskets: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as ErrorBasketsProps, f = useCurrentFrame(), c = usePalette(), H = CODES.house, C = CODES.card, B = CODES.basket, K = CODES.chip, T = p.ticket, on = ramp(f, p.at, 22, EASE.out), hatch = { x: H.x + doorX(false) * H.s, y: H.y + (BAKERY.hatch.y + 80) * H.s }, bk = ramp(f, p.baskets.at, 22, EASE.out);
  const said = Math.max(0, ...p.codes.map((q) => bump(f, q.at - 10, 60)), T ? bump(f, T.at - 10, 60) : 0), hot = (s: 'fix' | 'wait') => Math.max(0, ...p.baskets.pulses.filter((x) => x.side === s).map((x) => bump(f, x.at, 44)));
  const chip = (i: number, layer: 'back' | 'front') => {
    const q = p.codes[i], k = ramp(f, q.at, 22, EASE.out), u = ramp(f, q.dropAt, 28, EASE.smooth), low = u > 0.7; if (k <= 0.01 || (layer === 'back') !== low) return null;
    const to = chipSpot(p.codes, i), edge = q.basket === 'fix' ? c.fail : c.active, w = lerp(C.w, K.w, u), h = lerp(C.h, K.h, u), s0 = lerp(0.12, 1, k), x = lerp(lerp(hatch.x, C.x + C.w / 2, k), to.x, u), y = lerp(lerp(hatch.y, C.y + C.h / 2, k), to.y, u), lines = codeLines(q.text), size = lerp(C.code, K.code, u);
    return <g key={i} opacity={Math.min(1, 2 * k)} transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${s0.toFixed(4)})`}><rect x={-w / 2} y={-h / 2} width={w} height={h} rx={lerp(34, 18, u)} fill={mixHex(c.surface, edge, 0.18)} stroke={edge} strokeWidth={lerp(7, 5, u)} />
      <SvgText x={lerp(-w / 2 + 240, 0, u)} y={lerp(4, -22, u)} size={size} weight={700} mono fill={c.ink} halo={false}>{q.code}</SvgText>{u < 0.4 && lines.map((l, j) => <SvgText key={j} x={-C.w / 2 + 476} y={(j - (lines.length - 1) / 2) * 76 + 2} size={C.text} weight={700} anchor="start" fill={c.ink} opacity={ramp(f, q.at + 10, 14, EASE.out) * (1 - 2.5 * u)} halo={false}>{l}</SvgText>)}<SvgText x={0} y={36} size={K.gist} weight={600} fill={c.ink2} opacity={Math.max(0, 4 * u - 3)} halo={false}>{q.gist}</SvgText></g>;
  };
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <Bakery x={H.x} y={H.y} s={H.s} sign={<SignText name={p.sign} />} open={Math.min(1, 2 * said)} happy={0.5} hot={0.7 * said} opacity={on} />
        {(['fix', 'wait'] as const).map((s, i) => <Basket key={s} x={B.x[i]} y={B.y} w={B.w} h={B.h} back={B.y - B.back} name={p.baskets[s]} size={B.size} is={s} k={bk} hot={hot(s)}>{p.codes.map((q, j) => (q.basket === s ? chip(j, 'back') : null))}</Basket>)}
        {p.codes.map((_, i) => chip(i, 'front'))}
        {T && (() => { const k = ramp(f, T.at, 22, EASE.out), G = CODES.ticket, L = CODES.log, lk = ramp(f, T.saveAt - 14, 16, EASE.out), u = ramp(f, T.saveAt, 30, EASE.smooth), nk = T.note ? ramp(f, T.note.at, 16, EASE.out) : 0, hw = G.w / 2, hh = G.h / 2, fx = lerp(G.x + hw, L.x + L.w / 2, u), fy = lerp(C.y + C.h / 2, C.y + 176, u); return k <= 0.01 ? null : <>
          {lk > 0.01 && <g opacity={lk}><rect x={L.x} y={C.y} width={L.w} height={C.h} rx={24} fill={c.surface} stroke={mixHex(c.structure, c.activeHi, nk)} strokeWidth={5 + 2 * nk} /><path d={`M ${L.x} ${C.y + 76} h ${L.w}`} stroke={c.structure} strokeWidth={4} /><SvgText x={L.x + 32} y={C.y + 40} size={42} weight={700} anchor="start" fill={c.ink} halo={false}>{T.log}</SvgText>
            <rect x={L.x + 18} y={C.y + 142} width={L.w - 36} height={68} rx={14} fill={c.activeSoft} opacity={ramp(f, T.saveAt + 26, 12, EASE.out)} /><SvgText x={L.x + 34} y={C.y + 112} size={L.size} weight={500} mono anchor="start" fill={c.ink2} opacity={0.7} halo={false}>08:59 200 ok</SvgText><SvgText x={L.x + 34} y={C.y + 178} size={L.size} weight={700} mono anchor="start" fill={c.ink} opacity={ramp(f, T.saveAt + 24, 12, EASE.out)} halo={false}>{T.line}</SvgText>{T.note && <SvgText x={L.x + L.w / 2} y={C.y + 254} size={40} weight={700} fill={c.activeHi} opacity={nk} halo={false}>{T.note.text}</SvgText>}</g>}
          {[0, 1].map((n) => { const v = n ? u : 0, x = n ? fx : G.x + hw, y = n ? fy : lerp(hatch.y, C.y + C.h / 2, k), x1 = n ? x : lerp(hatch.x, x, k); return n && (u <= 0.001 || u > 0.98) ? null : <g key={n} opacity={Math.min(1, 2 * k) * (n ? 1 - ramp(f, T.saveAt + 20, 10, EASE.linear) : 1)} transform={`translate(${x1.toFixed(2)} ${y.toFixed(2)}) scale(${(lerp(0.15, 1, k) * lerp(1, 0.6, v)).toFixed(4)})`}><path d={`M ${-hw + 22} ${-hh} H ${hw - 22} Q ${hw} ${-hh} ${hw} ${-hh + 22} V -22 a 22 22 0 0 0 0 44 V ${hh - 22} Q ${hw} ${hh} ${hw - 22} ${hh} H ${-hw + 22} Q ${-hw} ${hh} ${-hw} ${hh - 22} V 22 a 22 22 0 0 0 0 -44 V ${-hh + 22} Q ${-hw} ${-hh} ${-hw + 22} ${-hh} Z`} fill={mixHex(c.ink, c.structure, 0.1)} stroke={c.active} strokeWidth={7} strokeLinejoin="round" /><SvgText x={0} y={2} size={G.size} weight={700} mono fill={c.bg[2]} halo={false}>{T.text}</SvgText></g>; })}
        </>; })()}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

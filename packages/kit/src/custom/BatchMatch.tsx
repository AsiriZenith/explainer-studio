// BatchMatch: the results of a batch come back in a mixed order. Every request has its own id; lines connect the pairs and each result goes to its place.
// Then the limit: a person who waits gets a normal request, work that can wait goes into the batch.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { PAIR, batchMatchWindows, pairY, resultY, type BatchMatchProps } from './cachingModel';
import { mixHex } from './color';
import { Face, Sheet } from './deskThings';
import { Check, ROUND, bump, lerp } from './flowShared';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => batchMatchWindows(props as unknown as BatchMatchProps);

export const BatchMatch: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as BatchMatchProps, f = useCurrentFrame(), c = usePalette(), P = PAIR, W = p.wait, out = W ? 1 - ramp(f, W.at, 14, EASE.swift) : 1, home = ramp(f, p.homeAt, P.go, EASE.smooth), done = ramp(f, p.homeAt + P.go - 4, 16, EASE.out);
  const card = (x: number, y: number, o: number, id: string, text: string, idk: number, ok: number, key: string) => (
    <g key={key} opacity={o} transform={`translate(${x} ${y})`}>
      <rect width={P.w} height={P.h} rx={22} fill={mixHex(c.surface, c.activeSoft, ok)} stroke={mixHex(c.structure, c.active, Math.max(ok, idk * 0.5))} strokeWidth={5} />
      <SvgText x={34} y={P.h / 2 + 1} size={P.size} weight={700} anchor="start" fill={c.ink} halo={false}>{text}</SvgText>
      {idk > 0.01 && <g opacity={idk}><rect x={P.w - 268} y={26} width={244} height={P.h - 52} rx={16} fill={c.bg[2]} stroke={c.active} strokeWidth={4} /><SvgText x={P.w - 146} y={P.h / 2 + 1} size={38} weight={700} mono fill={c.activeHi} halo={false}>{id}</SvgText></g>}
      {idk <= 0.5 && <SvgText x={P.w - 146} y={P.h / 2 + 1} size={52} weight={700} fill={c.ink2} opacity={1 - 2 * idk} halo={false}>?</SvgText>}
    </g>
  );
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {out > 0.01 && <g opacity={out}>
          {p.heads.map((h, i) => <SvgText key={h} x={P.x[i] + 8} y={P.head} size={44} weight={700} anchor="start" fill={c.ink} opacity={ramp(f, i ? p.backAt - 6 : 0, 16, EASE.out)} halo={false}>{h}</SvgText>)}
          {f >= p.matchAt && p.items.map((x, i) => { const k = ramp(f, p.matchAt + i * 5, 18, EASE.smooth), y0 = pairY(i) + P.h / 2, y1 = resultY(p, i, f) + P.h / 2, x0 = P.x[0] + P.w + 6, x1 = P.x[1] - 8; return <path key={x.id} d={`M ${x0} ${y0} L ${lerp(x0, x1, k)} ${lerp(y0, y1, k)}`} stroke={c.active} strokeWidth={9} {...ROUND} opacity={Math.min(1, k * 3)} />; })}
          {p.items.map((x, i) => card(P.x[0], pairY(i), ramp(f, i * 5, 16, EASE.out), x.id, x.ask, ramp(f, p.idAt + i * 5, 14, EASE.out), done, `a${i}`))}
          {p.items.map((x, i) => { const a = p.backAt + p.back.indexOf(i) * p.every, k = ramp(f, a, 18, EASE.out); return k <= 0.01 ? null : card(P.x[1] + (1 - k) * 140, resultY(p, i, f), k, x.id, x.answer, ramp(f, p.idAt + 8 + i * 5, 14, EASE.out), done, `b${i}`); })}
          {done > 0.01 && home > 0.9 && p.items.map((x, i) => <g key={x.id} opacity={done}><circle cx={(P.x[0] + P.w + P.x[1]) / 2} cy={pairY(i) + P.h / 2} r={38} fill={c.bg[2]} stroke={c.ok} strokeWidth={5} /><Check x={(P.x[0] + P.w + P.x[1]) / 2} y={pairY(i) + P.h / 2 + 1} s={1.05} w={8} /></g>)}
        </g>}
        {W && [W.now, W.later].map((q, i) => { const k = ramp(f, W.at + 8 + i * 8, 18, EASE.out), t = ramp(f, q.at, 16, EASE.out), C = P.card; return k <= 0.01 ? null : (
          <g key={q.text} opacity={k} transform={`translate(${C.x[i]} ${C.y + (1 - k) * 36})`}>
            <rect width={C.w} height={C.h} rx={30} fill={c.surface} stroke={mixHex(c.structure, c.active, t)} strokeWidth={6} />
            {i === 0 ? <g><Face x={330} y={208} s={1.15} happy={0.1} /><g><rect x={490} y={80} width={230} height={120} rx={30} fill={c.user} stroke={c.active} strokeWidth={5} /><path d="M 502 180 L 460 216 L 540 198" fill={c.user} stroke={c.active} strokeWidth={5} {...ROUND} />{[0, 1, 2].map((j) => <circle key={j} cx={550 + j * 55} cy={140 - 12 * Math.max(0, Math.sin(((f - W.at) / 30) * 2 * Math.PI - j * 0.9))} r={14} fill={c.activeHi} />)}</g></g>
              : <g>{Array.from({ length: 9 }, (_, j) => <Sheet key={j} x={420 - j * 3} y={268 - j * 9} w={250} h={290} seed={j} tilt={(((j * 37) % 7) - 3) * 0.6} />)}</g>}
            <SvgText x={C.w / 2} y={492} size={56} weight={700} fill={c.ink} halo={false}>{q.text}</SvgText>
            <g opacity={t}><path d={`M ${C.w / 2} 540 v 36 m -15 -14 l 15 15 l 15 -15`} stroke={c.active} strokeWidth={8} fill="none" {...ROUND} /><SvgText x={C.w / 2} y={630} size={56} weight={700} fill={c.activeHi} halo={false}>{q.then}</SvgText></g>
            <rect width={C.w} height={C.h} rx={30} fill="none" stroke={c.activeHi} strokeWidth={8} opacity={bump(f, q.at, 40)} />
          </g>
        ); })}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

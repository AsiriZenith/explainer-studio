// FitWords: an answer grows like a puzzle. Every piece fits, the row looks perfect, and the handbook under it was never opened.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { ROUND, bump, lerp } from './flowShared';
import { FIT, pieceSpots, type FitWordsProps } from './groundModel';
import { Firm, Handbook, Piece } from './groundThings';
import { Badge } from './hotelThings';
import { frameWindows } from './keyModel';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => frameWindows(props);

export const FitWords: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as FitWordsProps, f = useCurrentFrame(), c = usePalette(), F = FIT, spots = pieceSpots(p), y0 = F.y - F.h / 2, row = ramp(f, p.at, 20, EASE.out), shine = bump(f, p.shineAt, 60), born = bump(f, p.bornAt, 60), bk = ramp(f, p.book.at, 22, EASE.out), shut = ramp(f, p.book.closedAt, 16, EASE.out), all = F.firms.n * F.firms.w + (F.firms.n - 1) * F.firms.gap, second = spots[1], bx = lerp(960, F.book.x, ramp(f, p.book.closedAt - 6, 20, EASE.smooth));
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {spots.map((s, i) => <Piece key={`e${i}`} x={s.x} y={y0} w={s.w} h={F.h} knob={F.knob} left={i > 0} right={i < spots.length - 1} text="" size={F.size} tone={c.structure} empty opacity={row * (1 - ramp(f, p.pieces[i].at + 14, 14))} />)}
        {/* many companies have a rule like that: the second piece comes from what is usual */}
        {Array.from({ length: F.firms.n }, (_, i) => { const k = ramp(f, p.firms.at + 5 * i, 16, EASE.overshoot), x = 960 - all / 2 + F.firms.w / 2 + i * (F.firms.w + F.firms.gap), t = ramp(f, p.firms.at + 14 + 5 * i, 20, EASE.smooth), tx = second.x + second.w * (0.2 + 0.12 * i); return k <= 0.01 ? null : <g key={i}>{t > 0.01 && <path d={`M ${x} ${F.firms.y + 6} L ${lerp(x, tx, t).toFixed(1)} ${lerp(F.firms.y + 6, y0 - 12, t).toFixed(1)}`} stroke={c.active} strokeWidth={6} strokeDasharray="4 15" {...ROUND} />}<Firm x={x} y={F.firms.y} w={F.firms.w} i={i} s={0.7 + 0.3 * k} opacity={Math.min(1, k)} /></g>; })}
        {/* right to left, so the knob of a piece lies over the next one */}
        {p.pieces.map((q, i) => i).reverse().map((i) => { const q = p.pieces[i], k = ramp(f, q.at, 18, EASE.smooth), click = bump(f, q.at + 16, 26), hot = Math.max(click, shine, i === 2 ? born : 0, ...q.pulses.map((a) => bump(f, a, 44))); return f < q.at ? null : <Piece key={i} x={spots[i].x} y={y0 + 240 * (1 - k)} w={spots[i].w} h={F.h} knob={F.knob} left={i > 0} right={i < spots.length - 1} text={q.text} size={F.size} tone={i ? c.code.keyword : c.structure} hot={hot} opacity={Math.min(1, 2.5 * k)} turn={(i % 2 ? 7 : -7) * (1 - k)} />; })}
        {[shine, born].map((k, j) => k > 0.01 && <g key={j} stroke={c.activeHi} strokeWidth={8} opacity={k} {...ROUND}>{(j ? [spots[2].x + 40, spots[2].x + spots[2].w - 40] : [spots[0].x + 40, spots[2].x + spots[2].w - 40]).map((x, i) => [y0 - 34, y0 + F.h + 34].map((y) => <path key={`${i}${y}`} d={`M ${x - 18} ${y} h 36 M ${x} ${y - 18} v 36`} />))}</g>)}
        {/* the book lay there all the time */}
        <Handbook x={bx} y={F.book.y + 30 * (1 - bk)} w={F.book.w} h={F.book.h} open={0} name={p.book.name} opacity={bk * (0.62 + 0.38 * shut)} bad={shut} /><Badge x={bx + F.book.w / 2 + 6} y={F.book.y - F.book.h / 2} is="fail" k={ramp(f, p.book.closedAt + 8, 14, EASE.overshoot)} r={42} />
        <SvgText x={F.text.x} y={F.text.y} size={F.text.size} weight={700} anchor="start" fill={c.ink} opacity={shut} halo={false}>{p.book.text}</SvgText>
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

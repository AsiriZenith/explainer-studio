// CutPiece: a piece of a manual that nobody understands alone. The title above it said what it is about, the scissors cut that off, and a small label on top brings it back.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { creamOf } from './cakeThings';
import { mixHex } from './color';
import { ROUND, bump, lerp } from './flowShared';
import { Scissors } from './groundThings';
import { Badge } from './hotelThings';
import { CUT, cutWindows, type CutPieceProps } from './searchModel';
import { FilterArt, HoseArt } from './searchThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => cutWindows(props as unknown as CutPieceProps);
const soft = (f: number, at: number, len: number) => ramp(f, at, len, EASE.smooth);

export const CutPiece: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as CutPieceProps, f = useCurrentFrame(), c = usePalette(), C = CUT, P = C.page, Q = C.piece, dark = c.bg[2], cream = creamOf(c), k = ramp(f, p.piece.at, 20, EASE.overshoot), page = soft(f, p.page.at, 26), title = ramp(f, p.page.titleAt, 16, EASE.out), cut = ramp(f, p.cut.at, Math.max(1, p.cut.until - p.cut.at), EASE.swift), away = soft(f, p.cut.until - 4, 34), lb = soft(f, p.label.at, 30), glue = ramp(f, p.label.glueAt, 16, EASE.overshoot), ok = ramp(f, p.label.okAt, 14, EASE.overshoot), ask = ramp(f, p.askAt, 14, EASE.overshoot) * (1 - soft(f, p.page.titleAt, 16)) + ramp(f, p.cut.until + 8, 14, EASE.overshoot) * (1 - soft(f, p.label.glueAt, 14));
  const grey = (y: number, n: number, seed: number) => <path d={Array.from({ length: n }, (_, i) => `M ${P.x + 50} ${y + i * 40} h ${(P.w - 100) * [0.94, 0.7, 1, 0.56, 0.86][(i + seed) % 5]}`).join(' ')} stroke={dark} strokeWidth={13} opacity={0.24} {...ROUND} />, on = page * (1 - away);
  /** alone the piece is big; it steps back when the guesses come */
  const big = 1 + 0.52 * (1 - soft(f, p.guesses[0].at - 24, 26)), tx = p.piece.textAt === undefined ? 1 : ramp(f, p.piece.textAt, 18, EASE.out), mid = Q.y + Q.h / 2;
  const lx = 960 - C.label.w / 2, ly = lerp(150, Q.y - C.label.h + 14, lb);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {/* what could be meant */}
        {p.guesses.map((g, i) => { const gk = ramp(f, g.at, 18, EASE.overshoot), mine = g.sign === p.meant, x = C.guess.xs[i], y = C.guess.y - 40, dim = mine ? 0 : ok, Art = g.sign === 'filter' ? FilterArt : HoseArt; return gk <= 0.01 ? null : <g key={g.name} opacity={Math.min(1, gk) * (1 - 0.6 * Math.min(1, dim)) * (1 - 0.85 * on)}><Art x={x} y={y} s={1.16 * (0.8 + 0.2 * gk)} hot={mine ? Math.min(1, ok) : 0} /><SvgText x={x} y={y + 188} size={C.guess.size} weight={700} fill={mine && ok > 0.5 ? c.activeHi : c.ink} halo={false}>{g.name}</SvgText>{mine && <Badge x={x + 112} y={y - 118} is="ok" k={ok} r={46} />}</g>; })}
        {/* the whole page: the title says it */}
        {on > 0.01 && <g {...ROUND}><g opacity={on}><path d={`M ${P.x} ${C.cutY} H ${P.x + P.w} V ${P.y + P.h - 20} Q ${P.x + P.w} ${P.y + P.h} ${P.x + P.w - 20} ${P.y + P.h} H ${P.x + 20} Q ${P.x} ${P.y + P.h} ${P.x} ${P.y + P.h - 20} Z`} fill={mixHex(cream, dark, 0.12)} stroke={c.structure} strokeWidth={6} />{grey(730, 3, 1)}{grey(478, 1, 0)}</g>
          <g opacity={page * (1 - away)} transform={`translate(${(-150 * away).toFixed(1)} ${(-90 * away - 14 * cut).toFixed(1)}) rotate(${(-7 * away).toFixed(2)} ${P.x + P.w / 2} ${P.y + 100})`}><path d={`M ${P.x} ${C.cutY} V ${P.y + 20} Q ${P.x} ${P.y} ${P.x + 20} ${P.y} H ${P.x + P.w - 20} Q ${P.x + P.w} ${P.y} ${P.x + P.w} ${P.y + 20} V ${C.cutY} Z`} fill={mixHex(cream, dark, 0.12)} stroke={c.structure} strokeWidth={6} />{title > 0.01 && <rect x={P.x + 34} y={C.title.y - 58} width={(P.w - 68) * title} height={116} rx={18} fill={c.active} opacity={0.55} />}<SvgText x={P.x + P.w / 2} y={C.title.y + 3} size={C.title.size} weight={700} fill={dark} halo={false}>{p.page.title}</SvgText>{grey(354, 2, 2)}</g></g>}
        {/* the piece */}
        {k > 0.01 && <g opacity={Math.min(1, k)} transform={`translate(960 ${(mid + 40 * (1 - Math.min(1, k))).toFixed(2)}) scale(${big.toFixed(4)}) translate(-960 ${-mid})`} {...ROUND}><rect x={Q.x} y={Q.y} width={Q.w} height={Q.h} rx={16} fill={cream} stroke={mixHex(c.structure, c.activeHi, Math.max(glue, bump(f, p.piece.textAt ?? p.piece.at, 50)))} strokeWidth={8} /><SvgText x={Q.x + Q.w / 2} y={Q.y + Q.h / 2 + 4} size={Q.size} weight={700} fill={dark} opacity={tx} halo={false}>{p.piece.text}</SvgText>{tx < 0.99 && <path d={`M ${Q.x + 50} ${mid - 22} h ${Q.w - 100} M ${Q.x + 50} ${mid + 24} h ${Q.w - 320}`} stroke={dark} strokeWidth={13} opacity={0.24 * (1 - tx)} />}</g>}
        {cut > 0.001 && cut < 0.999 && <><path d={`M ${P.x - 20} ${C.cutY} H ${P.x + (P.w + 20) * cut}`} stroke={dark} strokeWidth={8} /><Scissors x={P.x + (P.w - 130) * cut} y={C.cutY} s={1.7} cut={f / 3} turn={0} /></>}
        {/* a small label on top */}
        {lb > 0.01 && <g opacity={Math.min(1, 2.5 * lb)} transform={`rotate(${(-5 * (1 - lb)).toFixed(2)} 960 ${ly})`} {...ROUND}><rect x={lx} y={ly} width={C.label.w} height={C.label.h} rx={16} fill={c.activeSoft} stroke={c.activeHi} strokeWidth={8} /><SvgText x={960} y={ly + C.label.h / 2 + 2} size={C.label.size} weight={700} fill={c.ink} halo={false}>{p.label.text}</SvgText>{glue > 0.01 && [lx + 28, lx + C.label.w - 28].map((x) => <rect key={x} x={x - 26} y={ly + C.label.h - 34} width={52} height={66 * Math.min(1, glue)} rx={5} fill={c.ink} opacity={0.72} />)}</g>}
        {ask > 0.01 && <g opacity={Math.min(1, ask)} transform={`translate(${960 + (Q.x + Q.w - 966) * big} ${mid + (Q.y - mid) * big}) scale(${(0.6 + 0.4 * Math.min(1.1, ask)).toFixed(4)})`}><circle r={58} fill={dark} stroke={c.activeHi} strokeWidth={8} /><SvgText x={0} y={4} size={82} weight={700} fill={c.activeHi} halo={false}>?</SvgText></g>}<Badge x={Q.x + Q.w - 6} y={Q.y} is="ok" k={ok} r={58} />
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

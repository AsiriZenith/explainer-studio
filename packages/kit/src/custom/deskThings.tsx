// Things of lesson 1.5, flat lines: a book that opens and turns its pages, a sheet of paper, a face, small row signs. (0, 0) is the middle of the thing.
import React from 'react';
import { usePalette } from '../theme/palette';
import type { MatchIcon } from './cachingModel';
import { mixHex } from './color';
import { ROUND } from './flowShared';

const linesOf = (x: number, y: number, w: number, h: number, n: number, seed = 0) => Array.from({ length: n }, (_, i) => `M ${x} ${y + (h / (n - 1)) * i} h ${w * [1, 0.9, 0.96, 0.7, 1, 0.84][(i + seed) % 6]}`).join(' ');
/** `open` 0 = closed cover, 1 = two pages; `page` 0..1 = one page on its way from right to left. `w` × `h` is one page */
export const OpenBook: React.FC<{ x: number; y: number; w: number; h: number; open: number; page?: number; hot?: number; edge?: string; tilt?: number }> = ({ x, y, w, h, open, page = 0, hot = 0, edge, tilt = 0 }) => {
  const c = usePalette(), paper = mixHex(c.ink, c.structure, 0.1), dark = c.bg[2], u = w / 296, line = mixHex(edge ?? c.structure, c.active, hot), cover = mixHex(c.structure, c.surface, 0.55), n = Math.max(3, Math.round(h / (46 * u)));
  const side = (cs: number, inside: React.ReactNode) => <g transform={`scale(${cs.toFixed(4)} 1)`}>{inside}</g>, leaf = (seed: number) => <><path d={`M 0 ${-h / 2} H ${w - 8 * u} V ${h / 2} H 0 Z`} fill={paper} stroke={mixHex(paper, c.bg[1], 0.45)} strokeWidth={3 * u} strokeLinejoin="round" /><path d={linesOf(30 * u, -h / 2 + 46 * u, w - 72 * u, h - 92 * u, n, seed)} stroke={dark} strokeWidth={8 * u} opacity={0.34} fill="none" {...ROUND} /></>;
  const face = <><rect x={0} y={-h / 2 - 10 * u} width={w + 6 * u} height={h + 20 * u} rx={12 * u} fill={cover} stroke={line} strokeWidth={6 * u} /><path d={`M ${26 * u} ${-h / 2 - 8 * u} V ${h / 2 + 8 * u}`} stroke={line} strokeWidth={4 * u} opacity={0.7} /><rect x={62 * u} y={-h * 0.3} width={w - 100 * u} height={h * 0.24} rx={8 * u} fill={paper} /><path d={`M ${86 * u} ${-h * 0.215} h ${w - 148 * u} M ${86 * u} ${-h * 0.145} h ${(w - 148 * u) * 0.6}`} stroke={dark} strokeWidth={8 * u} opacity={0.5} {...ROUND} /></>;
  const cs = Math.cos(Math.PI * open), turn = Math.cos(Math.PI * page);
  return (
    <g transform={`translate(${x - (w / 2) * (1 - open)} ${y}) rotate(${tilt})`}>
      <rect x={0} y={-h / 2 - 10 * u} width={w + 6 * u} height={h + 20 * u} rx={12 * u} fill={cover} stroke={line} strokeWidth={6 * u} />
      {leaf(0)}
      {cs < 0 && side(cs, <><rect x={0} y={-h / 2 - 10 * u} width={w + 6 * u} height={h + 20 * u} rx={12 * u} fill={cover} stroke={line} strokeWidth={6 * u} />{leaf(3)}</>)}
      {open > 0.98 && page > 0.001 && side(turn, leaf(2))}
      {cs >= 0 && side(Math.max(cs, 0.001), face)}
      {open > 0.5 && <path d={`M 0 ${-h / 2} V ${h / 2}`} stroke={dark} strokeWidth={5 * u} opacity={0.45} />}
    </g>
  );
};
/** a white sheet with lines; `mark` 0..1 = a tick grows in its corner */
export const Sheet: React.FC<{ x: number; y: number; w: number; h: number; tilt?: number; mark?: number; seed?: number; hot?: number; opacity?: number; dim?: number }> = ({ x, y, w, h, tilt = 0, mark = 0, seed = 0, hot = 0, opacity = 1, dim = 0 }) => {
  const c = usePalette(), paper = mixHex(mixHex(c.ink, c.structure, 0.1), c.surface, dim), dark = c.bg[2], u = w / 232, n = Math.max(3, Math.round(h / (44 * u)));
  return opacity <= 0.01 ? null : (
    <g opacity={opacity} transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${tilt})`}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={9 * u} fill={paper} stroke={mixHex(mixHex(paper, c.bg[1], 0.5), c.active, hot)} strokeWidth={(4 + 4 * hot) * Math.max(0.6, u)} />
      <path d={linesOf(-w / 2 + 28 * u, -h / 2 + 38 * u, w - 56 * u, h - 76 * u, n, seed)} stroke={dark} strokeWidth={7.5 * u} opacity={0.36} fill="none" {...ROUND} />
      {mark > 0.01 && <g opacity={Math.min(1, mark)} transform={`translate(${w / 2 - 44 * u} ${h / 2 - 44 * u}) scale(${(0.7 + 0.3 * mark) * u})`}><circle r={42} fill={c.bg[2]} stroke={c.ok} strokeWidth={5} /><path d="M -18 2 l 13 14 l 25 -29" fill="none" stroke={c.ok} strokeWidth={9} {...ROUND} /></g>}
    </g>
  );
};
/** `happy` 0 = a straight mouth, 1 = a smile */
export const Face: React.FC<{ x: number; y: number; s?: number; happy: number }> = ({ x, y, s = 1, happy }) => { const c = usePalette(); return (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={c.ink} strokeWidth={8} fill="none" {...ROUND}>
    <path d="M -128 190 Q -128 104 -44 96 H 44 Q 128 104 128 190" fill={c.soft} /><circle r={88} fill={c.soft} /><path d="M -86 -18 Q -70 -96 0 -94 Q 70 -96 86 -18 Q 40 -30 20 -62 Q -20 -20 -86 -18 Z" fill={c.structure} stroke={c.ink} strokeWidth={6} />
    <path d={`M -30 4 v 5 M 30 4 v 5 M -34 ${40 - 7 * happy} Q 0 ${40 + 32 * happy} 34 ${40 - 7 * happy}`} />
  </g>
); };
export const RowSign: React.FC<{ icon: MatchIcon; x: number; y: number; s?: number; color: string; /** seconds on the small clock */ sec?: number }> = ({ icon, x, y, s = 1, color, sec = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={color} strokeWidth={5} fill="none" {...ROUND}>
    {icon === 'clock' && <><circle r={25} /><path d="M 0 0 L -9 -9" /><path d="M 0 0 V -17" transform={`rotate(${sec * 6})`} /></>}
    {icon === 'tools' && <path d="M -20 20 L 4 -4 M 4 -4 Q -4 -20 12 -24 L 8 -12 L 14 -6 L 25 -10 Q 22 6 6 3 M -20 20 l 6 5 L 10 2" />}
    {icon === 'rules' && <path d="M -20 -16 l 5 5 l 8 -10 M 4 -14 H 24 M -20 4 l 5 5 l 8 -10 M 4 6 H 24 M -18 23 H 24" />}
    {icon === 'book' && <path d="M 0 -14 Q -12 -24 -26 -20 V 18 Q -12 14 0 24 Q 12 14 26 18 V -20 Q 12 -24 0 -14 V 24" />}
    {icon === 'chat' && <path d="M -25 -20 H 25 V 12 H -4 L -16 24 V 12 H -25 Z M -12 -5 H 12" />}
  </g>
);

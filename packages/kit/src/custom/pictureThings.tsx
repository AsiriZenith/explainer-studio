// Things of lesson 2.5: a picture drawn sharp or with a counted number of squares, tiles over it, a book, a coat, a ticket. For use in other components. Orange only for Claude.
import React from 'react';
import { usePalette, type Palette } from '../theme/palette';
import { mixHex } from './color';
import { ROUND } from './flowShared';
import { TILE, cellPaths, faceArt, letterArt, measure, receiptArt, tilesOf, type Art } from './pictureArt';
import type { Picture } from './pictureModel';
import { SvgText } from './zonesShared';

export const artOf = (p: Picture): Art => (p.art === 'receipt' ? receiptArt(p.total, p.head) : p.art === 'letter' ? letterArt() : faceArt());
/** the colours of the pictures; no orange, no rose */
export const artTable = (c: Palette): Record<string, string> => {
  const paper = mixHex(c.ink, c.structure, 0.1), b = c.structure, d = c.bg[2], v = c.code.keyword;
  return { desk: mixHex(b, d, 0.72), desk2: mixHex(b, d, 0.82), cup: mixHex(b, c.ink, 0.45), cup2: paper, coffee: mixHex(v, d, 0.75), paper, dark: d, grey: mixHex(paper, d, 0.42), faint: mixHex(paper, d, 0.24), old: mixHex(paper, c.ink2, 0.28), fold: mixHex(paper, c.ink2, 0.75), inkblue: mixHex(b, d, 0.45), wall: mixHex(c.active, d, 0.68), halo: mixHex(c.active, d, 0.46), hair: mixHex(b, d, 0.42), shirt: mixHex(v, d, 0.38), skin: mixHex(c.ink, b, 0.16), skin2: mixHex(c.ink, b, 0.42), blush: mixHex(v, c.ink, 0.35), white: c.ink, iris: mixHex(c.active, d, 0.15), lip: mixHex(v, b, 0.3), lip2: mixHex(v, d, 0.5) };
};
const pts = (p: ReadonlyArray<readonly [number, number]>, s: number) => p.map(([x, y]) => `${(x * s).toFixed(1)},${(y * s).toFixed(1)}`).join(' ');
/** the sharp picture, a square with its top left corner at (0, 0) */
export const SharpArt: React.FC<{ picture: Picture; s: number; id: string; /** without the cup, when a close view would cut it */ noCup?: boolean }> = React.memo(({ picture, s, id, noCup }) => {
  const c = usePalette(), t = artTable(c), a = artOf(picture);
  return <g clipPath={`url(#${id})`}><defs><clipPath id={id}><rect width={s} height={s} /></clipPath></defs>{a.shapes.map((q, i) => noCup && (q.c === 'cup' || q.c === 'cup2' || q.c === 'coffee') ? null : q.k === 'ell' ? <ellipse key={i} cx={q.x * s} cy={q.y * s} rx={q.rx * s} ry={q.ry * s} fill={t[q.c]} /> : q.k === 'poly' ? <polygon key={i} points={pts(q.p, s)} fill={t[q.c]} /> : <polyline key={i} points={pts(q.p, s)} fill="none" stroke={t[q.c]} strokeWidth={q.w * s} {...ROUND} />)}</g>;
});
/** the same picture with n × n squares, measured. `gap` = joints, as in a mosaic */
export const CellArt: React.FC<{ picture: Picture; s: number; n: number; gap?: number; show?: (col: number, row: number) => boolean }> = ({ picture, s, n, gap = 0, show }) => {
  const c = usePalette(), m = React.useMemo(() => measure(artOf(picture), n, artTable(c)), [picture.art, picture.total, n, c]), still = React.useMemo(() => (show ? null : cellPaths(m, s, gap)), [m, s, gap, show === undefined]);
  return <g shapeRendering={gap ? undefined : 'crispEdges'}>{(still ?? cellPaths(m, s, gap, show)).map((q) => <path key={q.c} d={q.d} fill={q.c} />)}</g>;
};
/** the edges of the tiles that lie on a picture of `px` pixels: 28 pixels each, the last ones are cut off by the edge. `cols` = how many columns are there already */
export const TileLines: React.FC<{ px: number; s: number; cols: number; w?: number; color: string; opacity?: number }> = ({ px, s, cols, w = 3, color, opacity = 0.7 }) => {
  const step = (TILE / px) * s, n = tilesOf(px), full = Math.min(s, cols * step), k = Math.floor(cols);
  return cols <= 0.01 || opacity <= 0.01 ? null : <path d={`${Array.from({ length: n - 1 }, (_, i) => (i + 1 <= k ? `M ${((i + 1) * step).toFixed(2)} 0 V ${s}` : '')).join(' ')} ${Array.from({ length: n - 1 }, (_, i) => `M 0 ${((i + 1) * step).toFixed(2)} H ${full.toFixed(2)}`).join(' ')}`} fill="none" stroke={color} strokeWidth={w} opacity={opacity} />;
};
export const Frame: React.FC<{ s: number; h?: number; color: string; w?: number; dash?: boolean }> = ({ s, h = s, color, w = 6, dash }) => <rect x={-w / 2} y={-w / 2} width={s + w} height={h + w} rx={8} fill="none" stroke={color} strokeWidth={w} strokeDasharray={dash ? '20 14' : undefined} />;

/** a closed book or manual, its middle at (x, y); `open` 0..1 */
export const Manual: React.FC<{ x: number; y: number; w: number; h: number; name?: string; size?: number; hot?: number; opacity?: number; tilt?: number }> = ({ x, y, w, h, name, size = 34, hot = 0, opacity = 1, tilt = 0 }) => {
  const c = usePalette(), cover = mixHex(mixHex(c.structure, c.bg[2], 0.35), c.active, 0.45 * hot), paper = mixHex(c.ink, c.structure, 0.1);
  return opacity <= 0.01 ? null : <g opacity={opacity} transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${tilt})`}>
    <rect x={-w / 2 + 10} y={-h / 2 + 10} width={w} height={h} rx={10} fill={paper} stroke={mixHex(paper, c.bg[2], 0.5)} strokeWidth={3} /><rect x={-w / 2} y={-h / 2} width={w} height={h} rx={12} fill={cover} stroke={mixHex(c.ink, c.activeHi, hot)} strokeWidth={5} /><path d={`M ${-w / 2 + w * 0.13} ${-h / 2} V ${h / 2}`} stroke={mixHex(c.ink, cover, 0.4)} strokeWidth={4} />
    {name ? <SvgText x={w * 0.06} y={0} size={size} weight={700} fill={c.ink} halo={false}>{name}</SvgText> : <path d={`M ${-w * 0.2} ${-h * 0.18} H ${w * 0.32} M ${-w * 0.2} ${h * 0.02} H ${w * 0.18}`} stroke={c.ink} strokeWidth={Math.max(4, w * 0.05)} {...ROUND} />}
  </g>;
};
/** a coat on its hook; (x, y) is the hook */
export const Coat: React.FC<{ x: number; y: number; s?: number; fill: string; no?: string; opacity?: number; bad?: number; tilt?: number }> = ({ x, y, s = 1, fill, no, opacity = 1, bad = 0, tilt = 0 }) => {
  const c = usePalette(), edge = bad > 0.5 ? c.fail : c.ink;
  return opacity <= 0.01 ? null : <g opacity={opacity} transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${tilt}) scale(${s})`} stroke={edge} strokeWidth={5} fill="none" {...ROUND}>
    <path d="M 0 0 v 16 M -34 34 L 0 16 L 34 34" stroke={c.ink2} strokeWidth={6} /><path d="M -22 26 L -58 44 L -70 176 L -46 180 L -42 96 L -48 262 H 48 L 42 96 L 46 180 L 70 176 L 58 44 L 22 26 L 0 58 Z" fill={fill} strokeDasharray={bad > 0.5 ? '14 10' : undefined} /><path d="M 0 58 V 262 M -22 26 L -14 84 L 0 58 L 14 84 L 22 26" strokeWidth={4} /><path d="M 12 116 v 1 M 12 156 v 1 M 12 196 v 1" strokeWidth={9} />
    {no && <g stroke="none"><rect x={-30} y={206} width={60} height={42} rx={8} fill={c.ink} stroke="none" /><SvgText x={0} y={228} size={32} weight={700} fill={c.bg[2]} halo={false}>{no}</SvgText></g>}
  </g>;
};
/** a paper ticket with a hole; its middle at (x, y) */
export const Ticket: React.FC<{ x: number; y: number; text: string; s?: number; hot?: number; bad?: number; opacity?: number; tilt?: number }> = ({ x, y, text, s = 1, hot = 0, bad = 0, opacity = 1, tilt = 0 }) => {
  const c = usePalette(), wd = Math.max(150, [...text].length * 22 + 84), paper = mixHex(c.ink, c.structure, 0.1);
  return opacity <= 0.01 ? null : <g opacity={opacity} transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${tilt}) scale(${s})`}>
    <path d={`M ${-wd / 2 + 22} -36 H ${wd / 2} V 36 H ${-wd / 2 + 22} L ${-wd / 2} 14 V -14 Z`} fill={mixHex(paper, c.active, 0.4 * hot)} stroke={bad > 0.5 ? c.fail : mixHex(c.structure, c.active, hot)} strokeWidth={6} strokeDasharray={bad > 0.5 ? '14 10' : undefined} strokeLinejoin="round" /><circle cx={-wd / 2 + 26} r={7} fill={c.bg[2]} /><SvgText x={16} y={2} size={36} weight={700} mono fill={c.bg[2]} halo={false}>{text}</SvgText>
  </g>;
};
/** a cup of coffee from the side, steam moves with t (seconds) */
export const CoffeeCup: React.FC<{ x: number; y: number; s?: number; t: number; opacity?: number }> = ({ x, y, s = 1, t, opacity = 1 }) => {
  const c = usePalette();
  return opacity <= 0.01 ? null : <g opacity={opacity} transform={`translate(${x} ${y}) scale(${s})`} fill="none" stroke={c.ink} strokeWidth={6} {...ROUND}>
    {[-26, 4, 34].map((d, i) => <path key={d} d={`M ${d} -62 q ${10 * Math.sin(t * 1.6 + i)} -18 0 -34 q ${-10 * Math.sin(t * 1.6 + i)} -16 0 -30`} strokeWidth={5} stroke={c.ink2} />)}
    <path d="M 58 -26 q 46 -4 38 32 q -8 30 -50 24" /><path d="M -62 -40 H 66 L 54 40 Q 50 56 32 56 H -28 Q -46 56 -50 40 Z" fill={mixHex(c.structure, c.bg[2], 0.35)} /><path d="M -84 68 H 90" strokeWidth={8} />
  </g>;
};
/** where the total on the receipt is, in a lens: a clipped, enlarged part of a picture */
export const Lens: React.FC<{ x: number; y: number; w: number; h: number; box: { x: number; y: number; w: number; h: number }; id: string; children: (s: number) => React.ReactNode }> = ({ x, y, w, h, box, id, children }) => {
  const z = Math.min(w / box.w, h / box.h), cx = box.x + box.w / 2, cy = box.y + box.h / 2;
  return <g><defs><clipPath id={id}><rect x={x} y={y} width={w} height={h} rx={24} /></clipPath></defs><g clipPath={`url(#${id})`}><g transform={`translate(${(x + w / 2 - cx * z).toFixed(2)} ${(y + h / 2 - cy * z).toFixed(2)})`}>{children(z)}</g></g></g>;
};
/** a photo, a speech bubble with a question mark, or the photo with the question under it, in the middle of a box */
export const PhotoAndQuestion: React.FC<{ x: number; y: number; w: number; h: number; what: 'photo' | 'question' | 'both' }> = ({ x, y, w, h, what }) => {
  const c = usePalette(), both = what === 'both', s = both ? 220 : 300, px = x + (w - s) / 2, py = y + (both ? 26 : (h - s) / 2 + 6), bh = both ? 110 : 170, bw = both ? 220 : 270, by = both ? y + h - bh - 20 : y + (h - bh) / 2 - 10, bx = x + (w - bw) / 2;
  return <g>{what !== 'question' && <g transform={`translate(${px} ${py})`}><SharpArt picture={{ art: 'receipt', total: '8.80' }} s={s} id={`codeArt-${what}`} /><rect width={s} height={s} fill="none" stroke={c.ink2} strokeWidth={5} /></g>}
    {what !== 'photo' && <g><path d={`M ${bx + 24} ${by} H ${bx + bw - 24} Q ${bx + bw} ${by} ${bx + bw} ${by + 24} V ${by + bh - 24} Q ${bx + bw} ${by + bh} ${bx + bw - 24} ${by + bh} H ${bx + 92} L ${bx + 56} ${by + bh + (both ? 0 : 38)} L ${bx + 52} ${by + bh} H ${bx + 24} Q ${bx} ${by + bh} ${bx} ${by + bh - 24} V ${by + 24} Q ${bx} ${by} ${bx + 24} ${by} Z`} fill={c.activeSoft} stroke={c.active} strokeWidth={6} strokeLinejoin="round" /><SvgText x={x + w / 2} y={by + bh / 2 + 3} size={both ? 76 : 120} weight={700} fill={c.ink} halo={false}>?</SvgText></g>}</g>;
};

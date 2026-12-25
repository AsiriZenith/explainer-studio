// Things of lesson 3.6, flat lines: a washing machine, dishes of a cookbook, a pile of pages, a bookcase, a search robot with a magnifying glass, a piece of a document, a filter and a hose. For use in other components.
import React from 'react';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { creamOf } from './cakeThings';
import type { SearchPicName } from './codeModel';
import { mixHex } from './color';
import { Loaf, waterOf } from './doorThings';
import { Pear, place } from './exampleThings';
import { ROUND, bump, lerp } from './flowShared';
import { Badge } from './hotelThings';
import { BOOKS_ROW, RIGHT_BOOK, TAKEN_BOOKS, TRIP, bookAt, type Dish } from './searchModel';
import { SvgText } from './zonesShared';

type At = { x: number; y: number; s?: number; opacity?: number };

/** a washing machine; (x, base) is its lower left corner. `turn` = angle of the drum in degrees, `water` 0..1, `run` 0..1 = the display shows `time` instead of `code` */
export const Washer: React.FC<{ x: number; base: number; w: number; h: number; code: string; codeK: number; time?: string; run?: number; turn?: number; water?: number; wave?: number; hot?: number; opacity?: number; id: string }> = ({ x, base, w, h, code, codeK, time, run = 0, turn = 0, water = 0.6, wave = 0, hot = 0, opacity = 1, id }) => {
  const c = usePalette(), u = w / 384, dark = c.bg[2], body = mixHex(creamOf(c), c.structure, 0.2), top = base - 24 * u - h, ph = 128 * u, r = 134 * u, cx = x + w / 2, cy = top + ph + (h - ph) / 2 + 2 * u, lvl = cy + r - 2 * r * 0.62 * water, dw = 236 * u, dx = x + w - dw - 22 * u, tone = run > 0.5 ? c.activeHi : c.fail, wv = 9 * u;
  return opacity <= 0.01 ? null : (
    <g opacity={opacity} {...ROUND}>
      {[0.14, 0.86].map((q) => <path key={q} d={`M ${x + w * q} ${base - 24 * u} v ${20 * u}`} stroke={c.ink} strokeWidth={30 * u} strokeLinecap="butt" />)}
      <rect x={x} y={top} width={w} height={h} rx={26 * u} fill={body} stroke={mixHex(c.ink, c.activeHi, hot)} strokeWidth={8} />
      <path d={`M ${x + 4} ${top + ph} H ${x + w - 4}`} stroke={mixHex(c.structure, dark, 0.3)} strokeWidth={6} />
      <circle cx={x + 66 * u} cy={top + ph / 2} r={34 * u} fill={mixHex(c.structure, dark, 0.35)} stroke={dark} strokeWidth={6} /><path d={`M ${x + 66 * u} ${top + ph / 2} l ${16 * u} ${-18 * u}`} stroke={c.ink} strokeWidth={7} />
      <rect x={dx} y={top + 16 * u} width={dw} height={ph - 32 * u} rx={14 * u} fill={dark} stroke={codeK > 0.5 && run < 0.5 ? c.fail : mixHex(c.structure, c.activeHi, run)} strokeWidth={6} strokeDasharray={codeK > 0.5 && run < 0.5 ? '18 12' : undefined} />
      <SvgText x={dx + dw / 2} y={top + ph / 2 + 4} size={82 * u} weight={700} mono fill={tone} opacity={run > 0.5 ? run : codeK} halo={false}>{run > 0.5 && time ? time : code}</SvgText>
      <circle cx={cx} cy={cy} r={r + 24 * u} fill={mixHex(c.structure, c.ink, 0.35)} stroke={dark} strokeWidth={6} /><circle cx={cx} cy={cy} r={r} fill={mixHex(dark, c.structure, 0.14)} stroke={dark} strokeWidth={6} />
      <clipPath id={id}><circle cx={cx} cy={cy} r={r - 3} /></clipPath>
      <g clipPath={`url(#${id})`}>
        <g transform={`rotate(${turn.toFixed(2)} ${cx} ${cy})`} stroke={dark} strokeWidth={5}>
          <path d={`M ${cx - 96 * u} ${cy + 66 * u} q ${40 * u} ${-70 * u} ${86 * u} ${-20 * u} q ${40 * u} ${40 * u} ${8 * u} ${60 * u} q ${-60 * u} ${20 * u} ${-94 * u} ${-40 * u} Z`} fill={c.code.keyword} /><path d={`M ${cx + 6 * u} ${cy + 88 * u} q ${10 * u} ${-76 * u} ${64 * u} ${-64 * u} q ${44 * u} ${14 * u} ${20 * u} ${58 * u} q ${-40 * u} ${36 * u} ${-84 * u} ${6 * u} Z`} fill={c.active} /><path d={`M ${cx - 44 * u} ${cy + 22 * u} q ${40 * u} ${-54 * u} ${82 * u} ${-8 * u} q ${10 * u} ${36 * u} ${-34 * u} ${40 * u} q ${-46 * u} 0 ${-48 * u} ${-32 * u} Z`} fill={c.ink} />
        </g>
        {water > 0.01 && <path d={`M ${cx - r} ${lvl} ${[0, 1, 2, 3].map((i) => `q ${r / 4} ${(i % 2 ? 1 : -1) * wv * Math.cos(wave)} ${r / 2} 0`).join(' ')} V ${cy + r} H ${cx - r} Z`} fill={waterOf(c)} opacity={0.62} />}
      </g>
      <path d={`M ${cx - r * 0.62} ${cy - r * 0.42} A ${r * 0.76} ${r * 0.76} 0 0 1 ${cx - r * 0.12} ${cy - r * 0.74}`} fill="none" stroke={c.ink} strokeWidth={9 * u} opacity={0.6} />
    </g>
  );
};

/** a dish of the cookbook with its middle at (x, y), about 170 wide. None is orange or red on purpose */
export const DishArt: React.FC<At & { dish: Dish; steam?: number }> = ({ x, y, s = 1, opacity = 1, dish, steam = 0 }) => {
  const c = usePalette(), d = c.bg[2], cream = mixHex(c.ink, c.structure, 0.05), bowl = mixHex(c.structure, d, 0.25); if (opacity <= 0.01) return null;
  if (dish === 'pear') return <Pear x={x} y={y} s={0.56 * s} opacity={opacity} />;
  if (dish === 'bread') return <g opacity={opacity} transform={place(x, y, s)}><Loaf x={0} y={34} s={1.5} /></g>;
  return <g opacity={opacity} transform={place(x, y, s)} stroke={d} strokeWidth={6} {...ROUND}>
    {dish === 'rice' && <><path d="M -72 6 Q -60 -52 0 -56 Q 60 -52 72 6 Z" fill={cream} /><path d="M -40 -14 l 10 -6 M -12 -34 l 10 5 M 16 -18 l 11 -5 M 38 -8 l 9 5 M -14 -6 l 11 3" stroke={mixHex(cream, d, 0.45)} strokeWidth={5} /><path d="M -88 4 H 88 Q 84 74 30 78 H -30 Q -84 74 -88 4 Z" fill={c.active} /><path d="M -64 34 q 14 14 28 0 q 14 14 28 0 q 14 14 28 0 q 14 14 28 0" fill="none" stroke={d} strokeWidth={5} opacity={0.6} /></>}
    {dish === 'egg' && <><path d="M -46 20 Q -46 -72 0 -78 Q 46 -72 46 20 Z" fill={cream} /><path d="M -58 6 H 58 Q 54 50 14 54 V 74 H 38 M -14 54 V 74 H -38 M 14 74 H -14 M -14 54 Q -54 50 -58 6 Z" fill={bowl} /></>}
    {dish === 'mushroom' && <><path d="M -26 4 Q -18 50 -30 72 H 30 Q 18 50 26 4 Z" fill={cream} /><path d="M -82 10 Q -76 -72 0 -74 Q 76 -72 82 10 Q 0 28 -82 10 Z" fill={c.code.keyword} /><circle cx={-32} cy={-26} r={11} fill={cream} stroke="none" /><circle cx={22} cy={-40} r={13} fill={cream} stroke="none" /><circle cx={48} cy={-8} r={9} fill={cream} stroke="none" /></>}
    {dish === 'fish' && <><path d="M 44 0 L 92 -40 V 40 Z" fill={bowl} /><path d="M -88 0 Q -40 -58 22 -36 Q 52 -20 58 0 Q 52 20 22 36 Q -40 58 -88 0 Z" fill={mixHex(c.structure, c.ink, 0.45)} /><circle cx={-50} cy={-8} r={7} fill={d} stroke="none" /><path d="M -20 -30 Q -4 0 -20 30 M 14 -22 q 8 22 0 44" fill="none" strokeWidth={5} /></>}
    {dish === 'pot' && <><path d="M -70 -14 H 70 V 40 Q 70 68 42 68 H -42 Q -70 68 -70 40 Z" fill={bowl} /><path d="M -80 -16 H 80 M -70 10 h -22 M 70 10 h 22 M 0 -34 v -16" stroke={c.ink} strokeWidth={12} /><path d="M -58 -20 Q -50 -36 0 -36 Q 50 -36 58 -20 Z" fill={mixHex(c.structure, c.ink, 0.3)} /></>}
    {steam > 0.01 && [-30, 4, 38].map((q, i) => <path key={q} d={`M ${q} -76 q 14 -16 0 -32 q -14 -16 0 -32`} fill="none" stroke={c.ink} strokeWidth={7} opacity={steam * (0.35 + 0.4 * Math.abs(Math.sin(steam * 3 + i)))} />)}
  </g>;
};
/** the dish on a round sign, for the wish of a reader and for the right book */
export const DishSign: React.FC<At & { dish: Dish; hot?: number }> = ({ x, y, s = 1, opacity = 1, dish, hot = 0 }) => { const c = usePalette(); return opacity <= 0.01 ? null : <g opacity={opacity} transform={place(x, y, s)}><circle r={62} fill={mixHex(c.surface, c.activeSoft, hot)} stroke={mixHex(c.ink2, c.activeHi, hot)} strokeWidth={7} /><DishArt x={0} y={0} s={0.5} dish={dish} /></g>; };

/** a pile of pages seen from the side; (x, base) is its lower left corner, `h` its height */
export const PagePile: React.FC<{ x: number; base: number; w: number; h: number; hot?: number; edge?: string; opacity?: number }> = ({ x, base, w, h, hot = 0, edge, opacity = 1 }) => {
  const c = usePalette(), cream = creamOf(c), n = Math.max(1, Math.round(h / 9)), off = (i: number) => ((i * 7) % 5) - 2; return h < 3 || opacity <= 0.01 ? null : <g opacity={opacity} {...ROUND}><path d={`M ${x} ${base} ${Array.from({ length: n }, (_, i) => `H ${x + off(i)} V ${(base - (h * (i + 1)) / n).toFixed(1)}`).join(' ')} H ${x + w} ${Array.from({ length: n }, (_, i) => `H ${x + w + off(n - i)} V ${(base - h + (h * (i + 1)) / n).toFixed(1)}`).join(' ')} Z`} fill={cream} stroke={mixHex(edge ?? c.structure, c.activeHi, hot)} strokeWidth={6} />
    <path d={Array.from({ length: n - 1 }, (_, i) => `M ${x + 5} ${(base - (h * (i + 1)) / n).toFixed(1)} H ${x + w - 5 - ((i * 13) % 4) * 12}`).join(' ')} stroke={c.bg[2]} strokeWidth={2.4} opacity={0.36} /></g>;
};

/** places of the books in one row, from the left */
const rowBooks = (row: number, x: number, w: number) => { const out: Array<{ i: number; x: number; w: number; h: number; tone: number }> = []; let at = x + 16; for (let i = 0; i < BOOKS_ROW; i++) { const b = bookAt(row, i), bw = row === RIGHT_BOOK.row && i === RIGHT_BOOK.i ? 36 : b.w; if (at + bw > x + w - 14) break; out.push({ i, x: at, w: bw, h: b.h, tone: b.tone }); at += bw + 3; } return out; };
/** the middle and the size of one book on its shelf */
export const bookSpot = (row: number, i: number) => { const S = TRIP.shelf, rh = (TRIP.floor - S.y) / S.rows, b = rowBooks(row, S.x, S.full).find((q) => q.i === i)!, h = (rh - 22) * (row === RIGHT_BOOK.row && i === RIGHT_BOOK.i ? 0.94 : b.h); return { x: b.x + b.w / 2, y: S.y + rh * (row + 1) - 8 - h / 2, w: b.w, h }; };
/** a wall of books; `gone` 0..1 = the five that somebody took are away; `right` 0..1 = the right one glows */
export const Bookcase: React.FC<{ w: number; k: number; gone?: number; right?: number; pulse?: number; opacity?: number }> = ({ w, k, gone = 0, right = 0, pulse = 0, opacity = 1 }) => {
  const c = usePalette(), S = TRIP.shelf, rh = (TRIP.floor - S.y) / S.rows, wood = mixHex(c.structure, c.bg[2], 0.62), tones = [mixHex(c.structure, c.bg[2], 0.2), mixHex(c.structure, c.ink, 0.35), mixHex(c.code.keyword, c.bg[2], 0.35)];
  return opacity <= 0.01 ? null : <g opacity={opacity} {...ROUND}><rect x={S.x} y={S.y - 6} width={w} height={TRIP.floor - S.y + 6} rx={10} fill={mixHex(c.bg[2], c.structure, 0.08)} stroke={wood} strokeWidth={14} />
    {Array.from({ length: S.rows }, (_, r) => { const base = S.y + rh * (r + 1) - 8, rk = ramp(k, r * 0.12, 0.5, EASE.out); return <g key={r}><path d={`M ${S.x + 6} ${base + 4} H ${S.x + w - 6}`} stroke={wood} strokeWidth={9} />
      {rowBooks(r, S.x, w).map((b) => { const mine = r === RIGHT_BOOK.row && b.i === RIGHT_BOOK.i, away = TAKEN_BOOKS.some((t) => t.row === r && t.i === b.i), h = (rh - 22) * (mine ? 0.94 : b.h) * rk; return away && gone > 0.5 ? null : <g key={b.i}><rect x={b.x} y={base - h - (mine ? 6 * pulse : 0)} width={b.w} height={h} rx={3} fill={mine ? mixHex(tones[0], c.activeHi, right) : tones[b.tone]} stroke={mine && right > 0.1 ? c.ink : 'none'} strokeWidth={4} />{b.i % 4 === 1 && <path d={`M ${b.x + 5} ${base - h * 0.72} h ${b.w - 10}`} stroke={c.ink} strokeWidth={4} opacity={0.55} />}</g>; })}</g>; })}</g>;
};
/** one book that somebody carries: its middle at (x, y), `turn` 90 = it lies */
export const LooseBook: React.FC<{ x: number; y: number; w: number; h: number; turn?: number; i: number; hot?: number; opacity?: number }> = ({ x, y, w, h, turn = 0, i, hot = 0, opacity = 1 }) => { const c = usePalette(), tone = [mixHex(c.structure, c.bg[2], 0.2), mixHex(c.code.keyword, c.bg[2], 0.3), mixHex(c.structure, c.ink, 0.35), mixHex(c.structure, c.bg[2], 0.35), mixHex(c.code.keyword, c.ink, 0.12)][i % 5]; return opacity <= 0.01 ? null : <g opacity={opacity} transform={place(x, y, 1, turn)} {...ROUND}><rect x={-w / 2} y={-h / 2} width={w} height={h} rx={Math.min(8, w / 5)} fill={mixHex(tone, c.active, hot)} stroke={mixHex(c.ink, c.activeHi, hot)} strokeWidth={Math.min(6, w / 7)} /><path d={`M ${-w * 0.24} ${-h * 0.26} H ${w * 0.24} M ${-w * 0.24} ${-h * 0.14} H ${w * 0.12}`} stroke={c.ink} strokeWidth={w / 11} opacity={0.75} /></g>; };

/** the search: a neutral little machine that is a magnifying glass (never orange: it is not Claude) */
export const SearchBot: React.FC<At & { hot?: number; look?: number; tilt?: number; bad?: number }> = ({ x, y, s = 1, opacity = 1, hot = 0, look = 0, tilt = 0, bad = 0 }) => {
  const c = usePalette(), e = bad > 0.5 ? c.fail : mixHex(c.structure, c.activeHi, hot); return opacity <= 0.01 ? null : <g opacity={opacity} transform={place(x, y, s, tilt)} {...ROUND}><path d="M 46 46 L 84 84" stroke={c.ink} strokeWidth={34} /><path d="M 46 46 L 84 84" stroke={e} strokeWidth={20} /><circle r={66} cx={-6} cy={-6} fill={mixHex(c.bg[2], e, 0.34)} stroke={c.ink} strokeWidth={22} /><circle r={66} cx={-6} cy={-6} fill="none" stroke={e} strokeWidth={13} /><circle cx={-28 + 12 * look} cy={-14} r={9} fill={c.ink} /><circle cx={16 + 12 * look} cy={-14} r={9} fill={c.ink} /><path d={`M ${-24 + 8 * look} 18 q 18 ${14 - 14 * bad} 36 0`} fill="none" stroke={c.ink} strokeWidth={7} /></g>;
};
/** a piece of a document; (x, y) = its top left corner. With `text` it says it, without it has grey lines */
export const PieceCard: React.FC<{ x: number; y: number; w: number; h: number; seed?: number; text?: string; size?: number; hot?: number; bad?: number; dim?: number; opacity?: number; joined?: number }> = ({ x, y, w, h, seed = 0, text, size = 36, hot = 0, bad = 0, dim = 0, opacity = 1, joined = 0 }) => {
  const c = usePalette(), cream = mixHex(mixHex(creamOf(c), c.active, 0.32 * hot), c.surface, dim), n = Math.max(2, Math.round(h / 27)), g = h / (n + 0.2); return opacity <= 0.01 ? null : <g opacity={opacity} {...ROUND}><rect x={x} y={y} width={w + joined} height={h + joined} rx={8 * (1 - joined)} fill={cream} stroke={joined > 0.5 ? 'none' : bad > 0.5 ? c.fail : mixHex(c.structure, c.activeHi, hot)} strokeWidth={4 + 3 * Math.max(hot, bad)} strokeDasharray={bad > 0.5 ? '14 10' : undefined} />
    {text ? <SvgText x={x + w / 2} y={y + h / 2 + 2} size={size} weight={700} fill={c.bg[2]} halo={false}>{text}</SvgText> : <path d={Array.from({ length: n }, (_, i) => `M ${x + 13} ${(y + g * (i + 0.6)).toFixed(1)} h ${((w - 26) * [0.94, 0.66, 1, 0.5, 0.82][(i + seed) % 5]).toFixed(1)}`).join(' ')} stroke={c.bg[2]} strokeWidth={7} opacity={0.36} />}</g>;
};

/** a round water filter with a net; middle at (x, y), about 200 wide */
export const FilterArt: React.FC<At & { hot?: number }> = ({ x, y, s = 1, opacity = 1, hot = 0 }) => { const c = usePalette(), e = mixHex(c.ink, c.activeHi, hot); return opacity <= 0.01 ? null : <g opacity={opacity} transform={place(x, y, s)} {...ROUND}><rect x={-38} y={-124} width={76} height={40} rx={10} fill={mixHex(c.structure, c.bg[2], 0.35)} stroke={e} strokeWidth={7} /><rect x={-78} y={-88} width={156} height={176} rx={22} fill={mixHex(c.structure, c.bg[2], 0.55)} stroke={e} strokeWidth={8} /><path d="M -76 -40 L -8 86 M -70 -76 L 40 86 M -30 -86 L 73 70 M 26 -86 L 76 -10 M 76 -40 L 8 86 M 70 -76 L -40 86 M 30 -86 L -73 70 M -26 -86 L -76 -10" stroke={e} strokeWidth={4} opacity={0.55} /><path d="M -96 96 H 96" stroke={e} strokeWidth={18} /></g>; };
/** a grey hose with two ends */
export const HoseArt: React.FC<At & { hot?: number }> = ({ x, y, s = 1, opacity = 1, hot = 0 }) => { const c = usePalette(), e = mixHex(c.ink, c.activeHi, hot), d = 'M -92 -84 Q 60 -120 70 -40 Q 74 30 -20 16 Q -96 8 -78 62 Q -56 106 92 84'; return opacity <= 0.01 ? null : <g opacity={opacity} transform={place(x, y, s)} fill="none" {...ROUND}><path d={d} stroke={e} strokeWidth={46} /><path d={d} stroke={mixHex(c.structure, c.bg[2], 0.45)} strokeWidth={30} /><path d={d} stroke={e} strokeWidth={30} strokeDasharray="4 18" strokeLinecap="butt" opacity={0.5} /><path d="M -92 -112 V -58 M 92 56 V 112" stroke={e} strokeWidth={20} /></g>; };

/** small pictures beside code (CodePanel `pics`) for lesson 3.6; `t` = frames since the picture came. The big block stays, the small question under it changes */
export const SearchPic: React.FC<{ x: number; y: number; w: number; h: number; what: SearchPicName; t: number }> = ({ x, y, w, what, t }) => {
  const c = usePalette(), k = (a: number, n = 16) => ramp(t, a, n, EASE.out), bx = x + 34, bw = w - 68, by = y + 26, bh = 258, hot = what === 'cachedblock' ? k(10) : 1, mark = what === 'cacheline' ? k(6) : 0, turn = 34, i = what === 'newquestion' ? Math.min(3, Math.floor(t / turn)) : 0, u = what === 'newquestion' && i > 0 ? ramp(t - i * turn, 0, 16, EASE.smooth) : 1, tones = [c.code.keyword, c.structure, c.ink2, c.code.keyword];
  const ask = (n: number, o: number, dx: number) => o <= 0.01 ? null : <g opacity={o} transform={`translate(${dx.toFixed(2)} 0)`}><rect x={bx} y={y + 312} width={bw} height={84} rx={20} fill={mixHex(tones[n], c.surface, 0.62)} stroke={tones[n]} strokeWidth={6} /><path d={`M ${bx + 30} ${y + 354} h ${[150, 110, 170, 130][n]}`} stroke={c.ink} strokeWidth={12} opacity={0.7} /><SvgText x={bx + bw - 42} y={y + 356} size={58} weight={700} fill={c.ink} halo={false}>?</SvgText></g>;
  return <g {...ROUND}><rect x={bx} y={by} width={bw} height={bh} rx={20} fill={mixHex(c.surface, c.active, 0.55 * hot)} stroke={mixHex(c.structure, c.activeHi, hot)} strokeWidth={8 + 3 * bump(t, 10, 40)} /><path d={[0, 1, 2, 3].map((q) => `M ${bx + 34} ${by + 48 + q * 40} h ${(bw - 68) * [1, 0.8, 0.94, 0.7][q]}`).join(' ')} stroke={c.ink} strokeWidth={12} opacity={0.5} />
    <path d={`M ${bx + 10} ${by + bh - 42} H ${bx + bw - 10}`} stroke={c.activeHi} strokeWidth={10 + 12 * bump(t, 6, 40)} strokeDasharray={`${bw * (what === 'cachedblock' ? hot : mark || 1)} 999`} /><Badge x={bx + bw - 8} y={by + 8} is="ok" k={what === 'cacheline' ? k(18) : 0} r={36} />
    {ask(Math.max(0, i - 1), i > 0 ? 1 - u : 0, -120 * u)}{ask(i, u, 120 * (1 - u))}</g>;
};

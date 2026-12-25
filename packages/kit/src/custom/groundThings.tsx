// Things of lesson 3.5, flat lines: a dog, a handbook that opens, a stone tower with a sign, a small company, a puzzle piece, a door, a quote, an arm that points. For use in other components.
import React from 'react';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette, type Palette } from '../theme/palette';
import { creamOf } from './cakeThings';
import type { GroundPicName } from './codeModel';
import { mixHex } from './color';
import { place } from './exampleThings';
import { ROUND, lerp } from './flowShared';
import { GUIDES } from './groundModel';
import { Badge } from './hotelThings';
import { Toggle } from './keyThings';
import { SvgText } from './zonesShared';

type At = { x: number; y: number; s?: number; opacity?: number };
/** the dog is cream and slate on purpose: brown would look like Claude's orange */
const furOf = (c: Palette) => mixHex(creamOf(c), c.structure, 0.1);
const patchOf = (c: Palette) => mixHex(c.structure, c.bg[2], 0.42);

const DogHead: React.FC<{ happy: number; ear?: number }> = ({ happy, ear = 0 }) => {
  const c = usePalette(), fur = furOf(c), patch = patchOf(c);
  return <g stroke={c.ink} strokeWidth={8} {...ROUND}>
    {happy > 0.3 && <path d={`M 62 58 q 2 ${30 + 14 * happy} 22 ${28 + 14 * happy} q 20 0 16 -46 Z`} fill={mixHex(c.code.keyword, c.ink, 0.2)} strokeWidth={6} />}
    <path d="M -74 4 Q -78 -82 10 -84 Q 70 -84 82 -30 Q 146 -26 148 12 Q 148 52 90 56 Q 44 84 -10 78 Q -70 66 -74 4 Z" fill={fur} />
    <path d={`M 40 48 Q 84 ${50 + 16 * happy} 120 ${36 - 6 * happy}`} fill="none" strokeWidth={7} /><ellipse cx={136} cy={-8} rx={20} ry={16} fill={c.bg[2]} />
    <circle cx={42} cy={-24} r={11} fill={c.bg[2]} stroke="none" /><circle cx={46} cy={-28} r={4} fill={c.ink} stroke="none" />
    <path d="M -22 -76 Q -84 -84 -98 -20 Q -106 50 -70 62 Q -34 52 -26 -10 Z" fill={patch} transform={`rotate(${(10 * ear).toFixed(2)} -30 -70)`} /></g>;
};
/** a big friendly dog that looks to the right; its paws stand at y. `wag` and `step` are angles in radians */
export const Dog: React.FC<At & { wag?: number; step?: number; happy?: number; flip?: boolean }> = ({ x, y, s = 1, opacity = 1, wag = 0, step = 0, happy = 1, flip }) => {
  const c = usePalette(), fur = furOf(c), patch = patchOf(c), leg = (lx: number, ph: number, back: boolean) => { const d = 26 * Math.sin(step + ph), q = `M ${lx} -130 L ${(lx + d).toFixed(1)} -20 h 14`; return <g fill="none" strokeLinecap="round" strokeLinejoin="round"><path d={q} stroke={c.ink} strokeWidth={50} /><path d={q} stroke={back ? mixHex(fur, c.structure, 0.35) : fur} strokeWidth={34} /></g>; };
  return opacity <= 0.01 ? null : (
    <g opacity={opacity} transform={`${place(x, y, s)}${flip ? ' scale(-1 1)' : ''}`} {...ROUND}>
      {leg(-86, Math.PI, true)}{leg(96, 0, true)}
      <g transform={`rotate(${(17 * Math.sin(wag)).toFixed(2)} -146 -214)`} fill="none"><path d="M -140 -210 Q -206 -226 -214 -312" stroke={c.ink} strokeWidth={44} /><path d="M -140 -210 Q -206 -226 -214 -312" stroke={fur} strokeWidth={28} /></g>
      <path d="M -164 -186 Q -166 -254 -96 -254 H 60 L 116 -330 L 196 -270 Q 176 -210 164 -176 Q 150 -104 84 -104 H -98 Q -160 -108 -164 -186 Z" fill={fur} stroke={c.ink} strokeWidth={8} />
      <path d="M -96 -250 H 6 Q 12 -180 -46 -176 Q -106 -178 -96 -250 Z" fill={patch} />
      {leg(-120, 0, false)}{leg(62, Math.PI, false)}
      <path d="M 92 -292 Q 130 -246 186 -244" stroke={c.ink} strokeWidth={32} fill="none" /><path d="M 92 -292 Q 130 -246 186 -244" stroke={c.active} strokeWidth={19} fill="none" /><circle cx={136} cy={-238} r={15} fill={c.activeHi} stroke={c.ink} strokeWidth={5} />
      <g transform={`translate(166 ${(-342 + 5 * Math.sin(wag / 2)).toFixed(2)})`}><DogHead happy={happy} ear={Math.sin(wag / 2)} /></g>
    </g>
  );
};
/** the dog's head alone, its middle at (x, y): a small sign */
export const DogSign: React.FC<At> = ({ x, y, s = 1, opacity = 1 }) => opacity <= 0.01 ? null : <g opacity={opacity} transform={place(x, y, s)}><DogHead happy={1} /></g>;
/** a parked car on a P sign: what page 14 is about */
export const ParkingArt: React.FC<At> = ({ x, y, s = 1, opacity = 1 }) => { const c = usePalette(), d = c.bg[2]; return opacity <= 0.01 ? null : <g opacity={opacity} transform={place(x, y, s)} {...ROUND}><rect x={-110} y={-74} width={74} height={88} rx={14} fill={mixHex(c.structure, d, 0.2)} stroke={d} strokeWidth={6} /><SvgText x={-73} y={-28} size={62} weight={700} fill={c.ink} halo={false}>P</SvgText><path d="M -73 14 V 62" stroke={d} strokeWidth={9} /><path d="M -14 58 V 26 Q -12 8 10 6 L 28 -26 H 84 L 104 6 Q 122 10 122 30 V 58 Z" fill={mixHex(c.structure, c.ink, 0.45)} stroke={d} strokeWidth={6} /><path d="M 38 -12 H 52 V 6 H 28 Z M 66 -12 H 78 L 88 6 H 66 Z" fill={d} /><circle cx={20} cy={60} r={16} fill={d} /><circle cx={92} cy={60} r={16} fill={d} /></g>; };

/** a handbook; x = the middle when closed, the spine when open. `w` = one page, `turn` 0..1 = one more page turns over */
export const Handbook: React.FC<At & { w: number; h: number; open: number; turn?: number; name: string; hot?: number; bad?: number; left?: React.ReactNode; right?: React.ReactNode; /** grey lines on the pages */ lines?: boolean }> = ({ x, y, w, h, s = 1, opacity = 1, open, turn = 0, name, hot = 0, bad = 0, left, right, lines = true }) => {
  const c = usePalette(), cream = creamOf(c), dark = c.bg[2], edge = bad > 0.5 ? c.fail : mixHex(c.structure, c.activeHi, hot), cover = mixHex(c.structure, dark, 0.5), cs = Math.cos(Math.PI * open), grey = (n: number, sg: 1 | -1) => <path d={Array.from({ length: n }, (_, i) => `M ${sg * 34} ${-h / 2 + 46 + i * ((h - 80) / Math.max(1, n - 1))} h ${sg * (w - 70) * [0.94, 0.76, 1, 0.62, 0.88][i % 5]}`).join(' ')} stroke={dark} strokeWidth={9} opacity={0.26} />;
  const page = (sg: 1 | -1) => <path d={`M 0 ${-h / 2} H ${sg * (w - 8)} V ${h / 2} H 0 Z`} fill={cream} stroke={mixHex(cream, dark, 0.4)} strokeWidth={4} />, size = Math.min(46, (w - 62) / (name.length * 0.58));
  const back = (sg: 1 | -1) => <rect x={sg > 0 ? 0 : -w - 8} y={-h / 2 - 11} width={w + 8} height={h + 22} rx={14} fill={cover} stroke={edge} strokeWidth={7} strokeDasharray={bad > 0.5 ? '18 13' : undefined} />;
  return opacity <= 0.01 ? null : (
    <g opacity={opacity} transform={`${place(x, y, s)} translate(${(-(w / 2) * (1 - open)).toFixed(2)} 0)`} {...ROUND}>
      {back(1)}{page(1)}{open > 0.5 && (right ?? (lines && grey(7, 1)))}
      {cs < 0 && <g transform={`scale(${(-cs).toFixed(4)} 1)`}>{back(-1)}{page(-1)}{open > 0.9 && (left ?? (lines && grey(7, -1)))}</g>}
      {turn > 0.01 && turn < 0.99 && <g transform={`scale(${Math.cos(Math.PI * turn).toFixed(4)} 1)`}>{page(1)}{grey(7, 1)}</g>}
      {cs >= 0 && <g transform={`scale(${Math.max(0.001, cs).toFixed(4)} 1)`}>{back(1)}<path d={`M 24 ${-h / 2 - 8} V ${h / 2 + 8}`} stroke={edge} strokeWidth={5} opacity={0.7} /><SvgText x={w / 2 + 16} y={-h * 0.2} size={size} weight={700} fill={c.ink} halo={false}>{name}</SvgText><path d={`M ${w * 0.26} ${-h * 0.2 + size} H ${w * 0.86}`} stroke={c.ink2} strokeWidth={6} /></g>}
      {open > 0.5 && <path d={`M 0 ${-h / 2} V ${h / 2}`} stroke={dark} strokeWidth={6} opacity={0.4} />}
    </g>
  );
};

/** an old stone tower on the ground line; `s` 0..1 grows out of the ground */
export const Tower: React.FC<{ k: number; dim?: number; id: string }> = ({ k, dim = 0, id }) => {
  const c = usePalette(), T = GUIDES.tower, F = GUIDES.floor, stone = mixHex(mixHex(c.structure, c.ink, 0.28), c.bg[2], 0.52 + 0.24 * dim), line = mixHex(c.ink, c.bg[2], 0.1 + 0.5 * dim), l = T.x - T.w / 2, top = T.top + 74, wall = `M ${l} ${F} V ${top} H ${l + T.w} V ${F} Z`;
  return k <= 0.01 ? null : <g transform={`translate(0 ${((F - T.top + 20) * (1 - k)).toFixed(2)})`} {...ROUND}><clipPath id={id}><path d={wall} /></clipPath><path d={wall} fill={stone} />
    <g clipPath={`url(#${id})`} stroke={line} strokeWidth={4} opacity={0.32}>{Array.from({ length: 10 }, (_, r) => <path key={r} d={`M ${l} ${top + 62 * r} h ${T.w} ${Array.from({ length: 5 }, (_, i) => `M ${l + (r % 2 ? 50 : 0) + i * 100} ${top + 62 * r} v 62`).join(' ')}`} />)}</g>
    <path d={wall} fill="none" stroke={line} strokeWidth={9} /><path d={`M ${l - 26} ${top + 4} V ${T.top} h 72 v 38 h 54 v -38 h 72 v 38 h 56 v -38 h 72 v 38 h 54 v -38 h 72 V ${top + 4} Z`} fill={stone} stroke={line} strokeWidth={9} />
    {[-92, 92].map((d) => <path key={d} d={`M ${T.x + d - 28} ${top + 142} v -58 q 0 -28 28 -28 q 28 0 28 28 v 58 Z`} fill={c.bg[2]} stroke={line} strokeWidth={7} />)}<path d={`M ${T.x - 56} ${F} v -68 q 0 -54 56 -54 q 56 0 56 54 v 68 Z`} fill={c.bg[2]} stroke={line} strokeWidth={8} /></g>;
};
/** the ground with a few low houses behind it */
export const OldTown: React.FC<{ y: number; k?: number }> = ({ y, k = 1 }) => { const c = usePalette(), col = mixHex(c.structure, c.bg[2], 0.74); return <g opacity={k} {...ROUND}>{[[96, 200, 170], [330, 150, 120], [520, 190, 150], [1230, 170, 140], [1440, 210, 178], [1688, 136, 124]].map(([x, w, h], i) => <path key={i} d={`M ${x} ${y} v ${-h} l ${w / 2} ${-w * 0.4} l ${w / 2} ${w * 0.4} v ${h} Z`} fill={col} stroke={mixHex(c.structure, c.bg[2], 0.5)} strokeWidth={5} opacity={0.6} />)}<path d={`M 96 ${y} H 1824`} stroke={c.structure} strokeWidth={9} /></g>; };
/** an arm with a finger from `a` to `b` (0..1 long): it points at something */
export const PointArm: React.FC<{ a: { x: number; y: number }; b: { x: number; y: number }; k: number; claude?: boolean }> = ({ a, b, k, claude }) => { const c = usePalette(), x = lerp(a.x, b.x, k), y = lerp(a.y, b.y, k), th = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI, e = claude ? c.claude : c.ink, i = claude ? c.claudeSoft : mixHex(c.code.keyword, c.surface, 0.42), d = `M ${a.x} ${a.y} L ${x.toFixed(2)} ${y.toFixed(2)}`; return k <= 0.03 ? null : <g {...ROUND}><path d={d} stroke={e} strokeWidth={42} /><path d={d} stroke={i} strokeWidth={27} /><g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${th.toFixed(2)})`}><path d="M 0 -5 H 54" stroke={e} strokeWidth={27} /><circle r={27} fill={i} stroke={e} strokeWidth={7} /><path d="M 6 -5 H 53" stroke={i} strokeWidth={14} /></g></g>; };
/** a small company with a paw over its door: "many companies have a rule like that" */
export const Firm: React.FC<At & { w: number; i: number }> = ({ x, y, w, i, s = 1, opacity = 1 }) => { const c = usePalette(), h = [150, 126, 164, 138, 156, 130][i % 6], e = mixHex(c.structure, c.ink, 0.35); return opacity <= 0.01 ? null : <g opacity={opacity} transform={place(x, y, s)} {...ROUND}><rect x={-w / 2} y={-h} width={w} height={h} rx={8} fill={mixHex(c.structure, c.bg[2], 0.62)} stroke={e} strokeWidth={6} /><path d={`M -14 0 V -34 H 14 V 0`} fill={c.bg[2]} stroke={e} strokeWidth={5} />{[-1, 1].map((q) => <rect key={q} x={q * w * 0.33 - 13} y={-38} width={26} height={24} rx={4} fill={c.bg[2]} />)}<DogSign x={-8} y={-h + 50} s={0.4} /></g>; };
/** a puzzle piece: a hole on the left, a knob on the right. (x, y) = its top left corner */
export const Piece: React.FC<{ x: number; y: number; w: number; h: number; knob: number; left: boolean; right: boolean; text: string; size: number; tone: string; hot?: number; empty?: boolean; opacity?: number; turn?: number }> = ({ x, y, w, h, knob: r, left, right, text, size, tone, hot = 0, empty, opacity = 1, turn = 0 }) => {
  const c = usePalette(), m = h / 2, n = r * 0.62, d = `M 0 0 H ${w} ${right ? `V ${m - n} C ${w + 6} ${m - n + 4} ${w + 8} ${m - r - 6} ${w + r} ${m - r} C ${w + r * 2.1} ${m - r} ${w + r * 2.1} ${m + r} ${w + r} ${m + r} C ${w + 8} ${m + r + 6} ${w + 6} ${m + n - 4} ${w} ${m + n}` : ''} V ${h} H 0 ${left ? `V ${m + n} C 6 ${m + n - 4} 8 ${m + r + 6} ${r} ${m + r} C ${r * 2.1} ${m + r} ${r * 2.1} ${m - r} ${r} ${m - r} C 8 ${m - r - 6} 6 ${m - n + 4} 0 ${m - n}` : ''} Z`;
  return opacity <= 0.01 ? null : <g opacity={opacity} transform={`translate(${(x + w / 2).toFixed(2)} ${(y + h / 2).toFixed(2)}) rotate(${turn.toFixed(2)}) translate(${-w / 2} ${-h / 2})`} {...ROUND}><path d={d} fill={empty ? 'none' : mixHex(mixHex(tone, c.bg[2], 0.55), c.active, 0.3 * hot)} stroke={empty ? c.ink3 : mixHex(tone, c.activeHi, hot)} strokeWidth={empty ? 5 : 7 + 3 * hot} strokeDasharray={empty ? '18 14' : undefined} />{!empty && <SvgText x={w / 2 + (left ? r * 0.75 : 0)} y={m + 3} size={size} weight={700} fill={c.ink} halo={false}>{text}</SvgText>}</g>;
};
/** a door in a wall, the middle of its foot at (x, y). `open` 0..1, `wall` 0..1 = there is no door yet, only bricks */
export const HallDoor: React.FC<At & { w: number; h: number; open: number; glow: string; hot?: number; bricks?: number }> = ({ x, y, w, h, open, glow, hot = 0, bricks = 0, opacity = 1 }) => {
  const c = usePalette(), wood = mixHex(c.structure, c.bg[2], 0.36), e = mixHex(c.structure, c.activeHi, hot), q = 1 - 0.74 * open; return opacity <= 0.01 ? null : <g opacity={opacity} transform={place(x, y)} {...ROUND}><rect x={-w / 2} y={-h} width={w} height={h} fill={open > 0.02 ? mixHex(c.bg[2], glow, 0.42 * open) : c.bg[2]} stroke={e} strokeWidth={14 + 3 * hot} />
    {bricks > 0.01 && <g opacity={bricks}><rect x={-w / 2} y={-h} width={w} height={h} fill={mixHex(c.structure, c.bg[2], 0.8)} stroke={c.ink3} strokeWidth={7} strokeDasharray="20 15" /></g>}
    {bricks < 0.99 && <g opacity={1 - bricks}><path d={`M ${-w / 2 + 6} ${-h + 6} L ${-w / 2 + 6 + (w - 12) * q} ${-h + 6 + 34 * open} V ${-34 * open} L ${-w / 2 + 6} -2 Z`} fill={wood} stroke={c.ink} strokeWidth={6} />{open < 0.4 && [0.12, 0.54].map((t) => <rect key={t} x={-w / 2 + 44} y={-h + h * t} width={(w - 88) * q} height={h * 0.33} rx={8} fill="none" stroke={mixHex(wood, c.ink, 0.35)} strokeWidth={6} opacity={1 - 2.5 * open} />)}<circle cx={-w / 2 + 6 + (w - 12) * q - 30} cy={-h * 0.46} r={12} fill={c.ink} /></g>}
    <path d={`M ${-w / 2 - 34} 0 H ${w / 2 + 34}`} stroke={e} strokeWidth={10} /></g>;
};
/** a card with the words of a document, in quotation marks. (x, y) = its top left corner */
export const QuoteSlip: React.FC<{ x: number; y: number; w: number; h: number; text: string; size: number; no?: number; hot?: number; opacity?: number; typed?: number }> = ({ x, y, w, h, text, size, no, hot = 0, opacity = 1, typed = 1 }) => { const c = usePalette(), t = `“${text}”`; return opacity <= 0.01 ? null : <g opacity={opacity} {...ROUND}><rect x={x} y={y} width={w} height={h} rx={14} fill={creamOf(c)} stroke={mixHex(c.structure, c.activeHi, hot)} strokeWidth={6 + 3 * hot} /><path d={`M ${x + 15} ${y + 16} V ${y + h - 16}`} stroke={c.active} strokeWidth={9} /><SvgText x={x + 36} y={y + h / 2 + 3} size={size} weight={700} anchor="start" fill={c.bg[2]} halo={false}>{t.slice(0, Math.round(t.length * typed))}</SvgText>{no !== undefined && <NoDot x={x + w - 4} y={y + 4} no={no} r={27} />}</g>; };
/** the number of a sentence */
export const NoDot: React.FC<{ x: number; y: number; no: number; r: number; hot?: number; k?: number }> = ({ x, y, no, r, hot = 0, k = 1 }) => { const c = usePalette(); return k <= 0.01 ? null : <g opacity={Math.min(1, k)} transform={place(x, y, 0.6 + 0.4 * k)}><circle r={r} fill={mixHex(mixHex(c.structure, c.bg[2], 0.3), c.active, hot)} stroke={mixHex(c.structure, c.activeHi, hot)} strokeWidth={5} /><SvgText x={0} y={2} size={r * 1.25} weight={700} fill={hot > 0.6 ? c.bg[2] : c.ink} halo={false}>{no}</SvgText></g>; };
/** scissors; `turn` 90 = they point down, 180 = to the left */
export const Scissors: React.FC<At & { cut: number; turn?: number }> = ({ x, y, s = 1, opacity = 1, cut, turn = 90 }) => { const c = usePalette(), a = 7 + 15 * Math.abs(Math.sin(cut)); return opacity <= 0.01 ? null : <g opacity={opacity} transform={place(x, y, s, turn)} fill="none" {...ROUND}>{[1, -1].map((q) => <g key={q} transform={`rotate(${q * a})`}><path d={`M -10 0 H 92`} stroke={c.ink} strokeWidth={15} /><path d={`M -10 0 L -48 ${q * 18}`} stroke={c.activeHi} strokeWidth={13} /><circle cx={-70} cy={q * 26} r={22} stroke={c.activeHi} strokeWidth={13} /></g>)}<circle r={7} fill={c.bg[2]} /></g>; };

/** small pictures beside code (CodePanel `pics`) for lesson 3.5; `t` = frames since the picture came */
export const GroundPic: React.FC<{ x: number; y: number; w: number; h: number; what: GroundPicName; t: number }> = ({ x, y, w, h, what, t }) => {
  const c = usePalette(), cx = x + w / 2, k = (a: number, n = 16) => ramp(t, a, n, EASE.out), book = (yy: number, bw: number) => <Handbook x={cx} y={yy} w={bw} h={bw * 1.26} open={0} name="Handbook" opacity={k(2)} />;
  if (what === 'docblock') return book(y + 212, 230);
  if (what === 'citeon') { const on = ramp(t, 14, 16, EASE.smooth); return <g>{book(y + 146, 164)}<Toggle x={cx} y={y + 338} s={1.25} on={on} /></g>; }
  if (what === 'asksecond') return <g>{book(y + 116, 130)}<g opacity={k(14)} transform={`translate(0 ${(30 * (1 - k(14))).toFixed(2)})`} {...ROUND}><rect x={x + 44} y={y + 236} width={w - 88} height={148} rx={26} fill={mixHex(c.active, c.surface, 0.66)} stroke={c.active} strokeWidth={6} /><DogSign x={cx - 62} y={y + 312} s={0.62} /><SvgText x={cx + 84} y={y + 314} size={92} weight={700} fill={c.ink} halo={false}>?</SvgText></g></g>;
  const block = (i: number, kk: number, cited: boolean) => <g key={i} opacity={kk} {...ROUND}><rect x={x + 32} y={y + 28 + i * 124} width={w - 64} height={102} rx={16} fill={c.claudeSoft} stroke={c.claude} strokeWidth={6} /><path d={`M ${x + 58} ${y + 62 + i * 124} h ${[190, 226, 170][i]} M ${x + 58} ${y + 96 + i * 124} h ${[130, 90, 206][i]}`} stroke={c.ink} strokeWidth={11} opacity={0.6} />{cited && <NoDot x={x + w - 62} y={y + 79 + i * 124} no={[2, 0, 4][i]} r={26} hot={1} k={ramp(t, 24 + 8 * i, 14, EASE.overshoot)} />}</g>;
  if (what === 'citeblocks') return <g>{[0, 1, 2].map((i) => block(i, k(2 + 7 * i), i !== 1))}</g>;
  // quoteunder / oneclick: a sentence of the answer, its quote right under it; then a finger on it
  const q = what === 'quoteunder' ? ramp(t, 10, 20, EASE.smooth) : 1, tap = what === 'oneclick' ? ramp(t, 8, 20, EASE.smooth) : 0; return <g {...ROUND}><rect x={x + 32} y={y + 44} width={w - 64} height={126} rx={18} fill={c.claudeSoft} stroke={c.claude} strokeWidth={6} /><path d={`M ${x + 64} ${y + 86} h 226 M ${x + 64} ${y + 128} h 150`} stroke={c.ink} strokeWidth={13} opacity={0.65} /><g opacity={q} transform={`translate(0 ${(-60 * (1 - q)).toFixed(2)})`}><rect x={x + 60} y={y + 204} width={w - 92} height={126} rx={14} fill={creamOf(c)} stroke={mixHex(c.structure, c.activeHi, tap)} strokeWidth={6 + 3 * tap} /><SvgText x={x + 96} y={y + 262} size={88} weight={700} fill={c.active} halo={false}>“</SvgText><path d={`M ${x + 134} ${y + 246} h 170 M ${x + 134} ${y + 288} h 120`} stroke={c.bg[2]} strokeWidth={13} opacity={0.55} /></g>{tap > 0.01 && <g opacity={Math.min(1, 3 * tap)} transform={place(x + w - 96 + 60 * (1 - tap), y + 316 + 60 * (1 - tap), 1)}><path d="M 0 0 L 0 74 L 19 57 L 33 88 L 49 80 L 35 50 L 60 48 Z" fill={c.ink} stroke={c.bg[2]} strokeWidth={6} /></g>}<Badge x={x + w - 44} y={y + 206} is="ok" k={what === 'oneclick' ? ramp(t, 32, 14, EASE.overshoot) : 0} r={36} /></g>;
};

// Things of lesson 3.4, flat lines: a kitchen from above, a hotel desk, a plane in the window, a pinned card, a board on the wall, chat bars, small signs. For use in other components.
import React from 'react';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette, type Palette } from '../theme/palette';
import { creamOf } from './cakeThings';
import type { SessionPicName } from './codeModel';
import { mixHex } from './color';
import { place } from './exampleThings';
import { Check, ROUND, lerp } from './flowShared';
import { Badge, Clerk } from './hotelThings';
import { KITCHEN, SHIFT, type KeepIcon } from './sessionModel';
import { SvgText } from './zonesShared';

type At = { x: number; y: number; s?: number; opacity?: number };
export const pipeOf = (c: Palette) => mixHex(c.code.keyword, c.ink, 0.15);

/** a small flame in a disc: gas */
export const Flame: React.FC<At> = ({ x, y, s = 1, opacity = 1 }) => { const c = usePalette(), v = pipeOf(c); return opacity <= 0.01 ? null : <g opacity={opacity} transform={place(x, y, s)} {...ROUND}><circle r={42} fill={c.bg[2]} stroke={v} strokeWidth={6} /><path d="M 2 -28 Q 22 -8 20 10 Q 16 28 0 28 Q -18 26 -19 8 Q -18 -4 -8 -10 Q -4 -2 0 0 Q 6 -12 2 -28 Z" fill={v} /></g>; };
/** a pin: its needle ends at (x, y) */
export const Pin: React.FC<At & { color?: string }> = ({ x, y, s = 1, opacity = 1, color }) => { const c = usePalette(); return opacity <= 0.01 ? null : <g opacity={opacity} transform={place(x, y, s)} {...ROUND}><path d="M 0 0 L 8 -26" stroke={c.ink} strokeWidth={6} /><circle cx={13} cy={-40} r={20} fill={color ?? c.active} stroke={c.bg[2]} strokeWidth={5} /></g>; };
/** a card with one rule, its middle at (x, y) */
export const RuleCard: React.FC<At & { w: number; h: number; text: string; size: number; pin?: boolean; /** where the pin sits, from the middle */ pinX?: number; hot?: number; lost?: number; ok?: number; /** where the tick sits, from the middle */ okX?: number; turn?: number }> = ({ x, y, s = 1, opacity = 1, w, h, text, size, pin = true, pinX, hot = 0, lost = 0, ok = 0, okX, turn = 0 }) => {
  const c = usePalette(), cream = creamOf(c), gone = lost > 0.5; return opacity <= 0.01 ? null : <g opacity={opacity} transform={place(x, y, s, turn)} {...ROUND}><rect x={-w / 2} y={-h / 2} width={w} height={h} rx={14} fill={mixHex(cream, c.bg[2], 0.72 * lost)} stroke={gone ? c.fail : mixHex(c.structure, c.active, 0.4 + 0.6 * hot)} strokeWidth={6 + 3 * hot} strokeDasharray={gone ? '18 13' : undefined} />
    <SvgText x={0} y={3} size={size} weight={700} fill={mixHex(c.bg[2], c.ink, lost)} halo={false}>{text}</SvgText>{pin && <Pin x={pinX ?? -w / 2 + 28} y={-h / 2 + 16} color={gone ? c.ink3 : c.active} />}<Badge x={okX ?? w / 2 - 6} y={-h / 2 + 4} is="ok" k={ok} r={32} /></g>;
};
/** the kitchen from above. `wall` 0..1 is there, `ghost` 0..1 its rose outline, the things 0..1, `light` 0..1 sun over the whole room */
export const KitchenArt: React.FC<{ wall: number; hot: number; ghost: number; pipe: number; cupboards: number; lamps: number; tiles: number; light: number; id: string }> = ({ wall, hot, ghost, pipe, cupboards, lamps, tiles, light, id }) => {
  const c = usePalette(), H = KITCHEN.house, W = KITCHEN.wall, kx = W.x + W.w, kw = H.x + H.w - kx, v = pipeOf(c), floor = mixHex(c.surface, c.structure, 0.14), wood = mixHex(c.structure, c.bg[2], 0.42), top = mixHex(c.ink, c.structure, 0.28), yw = H.y + 10, hw = H.h - 20, lift = (k: number) => `translate(0 ${(-34 * (1 - k)).toFixed(2)})`;
  return (
    <g {...ROUND}><clipPath id={`${id}-house`}><rect x={H.x} y={H.y} width={H.w} height={H.h} /></clipPath><rect x={H.x} y={H.y} width={H.w} height={H.h} fill={floor} />
      <g clipPath={`url(#${id}-house)`}>
        {tiles > 0.01 && Array.from({ length: 8 * 6 }, (_, i) => { const col = i % 8, row = Math.floor(i / 8), k = Math.min(1, Math.max(0, tiles * 2.2 - (col + row) * 0.09)), d = 98; return <rect key={i} x={kx + col * d + 3} y={H.y + row * d + 3} width={d - 6} height={d - 6} rx={6} fill={(col + row) % 2 ? mixHex(top, floor, 0.62) : mixHex(top, floor, 0.76)} opacity={k} />; })}
        {light > 0.01 && [0, 1, 2].map((i) => <path key={i} d={`M ${H.x + H.w - 40 - 330 * i} ${H.y} h -170 l -300 ${H.h} h 170 Z`} fill={c.ink} opacity={0.13 * light} />)}</g>
      {/* the living room: a sofa and a rug */}
      <rect x={H.x + 40} y={H.y + 300} width={250} height={210} rx={105} fill={mixHex(c.structure, floor, 0.66)} /><g stroke={c.ink} strokeWidth={5} fill={mixHex(c.structure, c.surface, 0.5)}><rect x={H.x + 26} y={H.y + 300} width={84} height={216} rx={22} /><path d={`M ${H.x + 56} ${H.y + 372} h 50 M ${H.x + 56} ${H.y + 444} h 50`} /></g>
      {/* cupboards along two walls, with a stove and a sink; a table in the middle */}
      {cupboards > 0.01 && <g opacity={cupboards} transform={lift(cupboards)} stroke={c.ink} strokeWidth={5} fill={wood}>{[0, 1, 2, 3, 4].map((i) => <rect key={i} x={kx + 26 + i * 122} y={H.y + 16} width={116} height={86} rx={6} />)}{[0, 1, 2].map((i) => <rect key={i} x={H.x + H.w - 102} y={H.y + 16 + i * 126} width={86} height={120} rx={6} />)}<g fill="none" stroke={top} strokeWidth={5}><circle cx={kx + 176} cy={H.y + 42} r={14} /><circle cx={kx + 216} cy={H.y + 42} r={14} /><circle cx={kx + 176} cy={H.y + 78} r={14} /><circle cx={kx + 216} cy={H.y + 78} r={14} /><rect x={kx + 398} y={H.y + 34} width={84} height={50} rx={14} /><path d={`M ${kx + 440} ${H.y + 24} v 24`} /></g><rect x={kx + 214} y={H.y + 292} width={300} height={130} rx={18} fill={mixHex(top, c.bg[2], 0.3)} />{[0, 1, 2].map((i) => <circle key={i} cx={kx + 268 + i * 96} cy={H.y + 466} r={28} fill={wood} />)}</g>}
      {lamps > 0.01 && [0, 1, 2].map((i) => { const k = Math.min(1, Math.max(0, lamps * 1.6 - 0.3 * i)), x = kx + 268 + i * 96, y = H.y + 356; return <g key={i} opacity={k} transform={lift(k)}><circle cx={x} cy={y} r={66} fill={c.ink} opacity={0.16} /><circle cx={x} cy={y} r={27} fill={c.ink} stroke={c.bg[2]} strokeWidth={5} /><circle cx={x} cy={y} r={10} fill={c.bg[2]} /></g>; })}
      <rect x={H.x} y={H.y} width={H.w} height={H.h} fill="none" stroke={c.ink} strokeWidth={20} strokeLinejoin="miter" />
      <path d={`M ${kx + 150} ${H.y + H.h} h 250`} stroke={floor} strokeWidth={24} strokeLinecap="butt" /><path d={`M ${kx + 150} ${H.y + H.h - 8} h 250 M ${kx + 150} ${H.y + H.h + 8} h 250`} stroke={c.structure} strokeWidth={5} />
      {/* the wall on the left of the kitchen, with a pipe inside */}
      {ghost > 0.01 && <rect x={W.x} y={yw} width={W.w} height={hw} fill="none" stroke={c.fail} strokeWidth={7} strokeDasharray="22 16" opacity={ghost} />}
      {wall > 0.01 && <rect x={W.x} y={yw + (hw / 2) * (1 - wall)} width={W.w} height={hw * wall} fill={mixHex(c.ink, c.activeHi, hot)} stroke={hot > 0.02 ? c.active : c.ink} strokeWidth={4 + 12 * hot} />}
      {pipe > 0.01 && <g><path d={`M ${W.x + W.w / 2} ${H.y + 4} v ${(H.h - 8) * pipe}`} stroke={c.bg[2]} strokeWidth={22} strokeLinecap="butt" /><path d={`M ${W.x + W.w / 2} ${H.y + 4} v ${(H.h - 8) * pipe}`} stroke={v} strokeWidth={13} strokeLinecap="butt" /></g>}
      <SvgText x={H.x + 172} y={H.y + H.h - 38} size={36} weight={600} fill={c.ink2} halo={false}>living room</SvgText><SvgText x={H.x + H.w - 116} y={H.y + H.h - 38} size={36} weight={600} fill={c.ink2} halo={false}>kitchen</SvgText></g>
  );
};
/** the front of a hotel desk with a bell; people stand behind it (draw them first) */
export const HotelCounter: React.FC<{ sign: string; names: Array<{ x: number; name: string; k: number; hot?: number }>; k?: number }> = ({ sign, names, k = 1 }) => {
  const c = usePalette(), C = SHIFT.counter; return <g opacity={k} {...ROUND}><rect x={C.x + 24} y={C.y + 20} width={C.w - 48} height={C.h - 20} fill={mixHex(c.structure, c.bg[2], 0.62)} stroke={c.structure} strokeWidth={6} /><rect x={C.x} y={C.y} width={C.w} height={34} rx={14} fill={mixHex(c.structure, c.ink, 0.3)} stroke={c.structure} strokeWidth={6} />
    <SvgText x={836} y={C.y + 102} size={60} weight={700} fill={c.ink} halo={false}>{sign}</SvgText>{names.map((n) => n.k > 0.01 && <g key={n.name} opacity={n.k}><rect x={n.x - 104} y={C.y + 62} width={208} height={76} rx={16} fill={c.bg[2]} stroke={mixHex(c.structure, c.activeHi, n.hot ?? 0)} strokeWidth={6} /><SvgText x={n.x} y={C.y + 102} size={48} weight={700} fill={c.ink} halo={false}>{n.name}</SvgText></g>)}
    <g transform={`translate(1430 ${C.y})`} stroke={c.ink} strokeWidth={6}><path d="M -46 -6 Q -46 -56 0 -56 Q 46 -56 46 -6 Z" fill={mixHex(c.ink, c.structure, 0.3)} /><path d="M -58 -4 H 58" strokeWidth={10} /><circle cy={-64} r={8} fill={c.ink} /></g></g>;
};
/** a plane from the side that climbs to the right */
export const Plane: React.FC<At & { turn?: number }> = ({ x, y, s = 1, opacity = 1, turn = -16 }) => { const c = usePalette(); return opacity <= 0.01 ? null : <g opacity={opacity} transform={place(x, y, s, turn)} stroke={c.bg[2]} strokeWidth={5} fill={c.ink} {...ROUND}><path d="M -84 -4 L -98 -46 H -74 L -48 -12 H 56 Q 88 -8 92 4 Q 84 18 52 18 H -62 Q -80 16 -84 -4 Z" /><path d="M -8 6 L -44 48 H -18 L 34 8 Z" /></g>; };
export const Suitcase: React.FC<At> = ({ x, y, s = 1, opacity = 1 }) => { const c = usePalette(); return opacity <= 0.01 ? null : <g opacity={opacity} transform={place(x, y, s)} stroke={c.ink} strokeWidth={7} {...ROUND}><path d="M -20 -112 V -144 H 20 V -112" fill="none" /><rect x={-52} y={-112} width={104} height={104} rx={14} fill={mixHex(c.active, c.bg[2], 0.45)} /><path d="M -26 -108 V -12 M 26 -108 V -12" strokeWidth={5} /></g>; };
/** a note between two shifts, its middle at (x, y): grey lines and one empty place */
export const Slip: React.FC<At & { w: number; h: number; turn?: number; empty?: number }> = ({ x, y, s = 1, opacity = 1, w, h, turn = 0, empty = 0 }) => { const c = usePalette(), n = 4, g = h / (n + 0.6); return opacity <= 0.01 ? null : <g opacity={opacity} transform={place(x, y, s, turn)} {...ROUND}><rect x={-w / 2} y={-h / 2} width={w} height={h} rx={w * 0.05} fill={creamOf(c)} stroke={c.structure} strokeWidth={6} />{[0.66, 0.5, 0.6].map((q, i) => <path key={i} d={`M ${-w * 0.38} ${-h / 2 + g * (i + 0.85)} h ${w * q}`} stroke={c.bg[2]} strokeWidth={Math.max(8, h * 0.055)} opacity={0.42} />)}{empty > 0.01 && <rect x={-w * 0.41} y={-h / 2 + g * 3.38} width={w * 0.82} height={g * 0.86} rx={10} fill="none" stroke={c.fail} strokeWidth={6} strokeDasharray="18 13" opacity={empty} />}</g>; };
/** a board on the wall with two screws, its top left corner at (x, y) */
export const WallBoardArt: React.FC<{ x: number; y: number; w: number; h: number; title: string; titleSize: number; hot?: number; opacity?: number; children?: React.ReactNode }> = ({ x, y, w, h, title, titleSize, hot = 0, opacity = 1, children }) => { const c = usePalette(), hd = titleSize * 1.6; return opacity <= 0.01 ? null : <g opacity={opacity} {...ROUND}><rect x={x} y={y} width={w} height={h} rx={20} fill={mixHex(c.surface, c.structure, 0.12)} stroke={mixHex(c.structure, c.active, hot)} strokeWidth={10 + 4 * hot} /><path d={`M ${x + 26} ${y + hd} h ${w - 52}`} stroke={c.structure} strokeWidth={5} /><SvgText x={x + w / 2} y={y + hd / 2 + 6} size={titleSize} weight={700} fill={c.ink} halo={false}>{title}</SvgText>{[x + 32, x + w - 32].map((q) => <circle key={q} cx={q} cy={y + 34} r={9} fill={c.ink2} />)}{children}</g>; };
/** one message of a chat as a bar: the person right (teal), the assistant left (orange) */
export const ChatBar: React.FC<{ x: number; y: number; w: number; h: number; i: number; k?: number; dim?: number }> = ({ x, y, w, h, i, k = 1, dim = 0 }) => { const c = usePalette(), me = i % 2 === 1, q = [0.62, 0.74, 0.5, 0.68, 0.56, 0.78][i % 6] * w, col = me ? c.active : c.claude; return k <= 0.01 ? null : <g opacity={k}><rect x={me ? x + w - q : x} y={y + 14 * (1 - k)} width={q} height={h} rx={h * 0.36} fill={mixHex(mixHex(col, c.bg[2], 0.62), c.surface, dim)} stroke={mixHex(col, c.ink3, dim)} strokeWidth={4} /><path d={`M ${(me ? x + w - q : x) + h * 0.55} ${y + h / 2 + 14 * (1 - k)} h ${q - h * 1.1}`} stroke={c.ink} strokeWidth={Math.max(6, h * 0.2)} opacity={0.55 - 0.3 * dim} {...ROUND} /></g>; };
/** what kind of line this is: a pin, a reason, a question, a number */
export const KeepSign: React.FC<At & { icon: KeepIcon }> = ({ x, y, s = 1, opacity = 1, icon }) => { const c = usePalette(); return opacity <= 0.01 ? null : <g opacity={opacity} transform={place(x, y, s)} {...ROUND}><circle r={34} fill={c.bg[2]} />{icon === 'rule' ? <Pin x={-6} y={22} s={0.86} color={c.activeHi} /> : icon === 'why' ? <Check x={-2} y={1} s={1.05} w={8} color={c.activeHi} /> : <SvgText x={0} y={2} size={46} weight={700} fill={c.activeHi} halo={false}>{icon === 'ask' ? '?' : '#'}</SvgText>}</g>; };

/** small pictures beside code (CodePanel `pics`) for lesson 3.4; `t` = frames since the picture came */
export const SessionPic: React.FC<{ x: number; y: number; w: number; h: number; what: SessionPicName; t: number }> = ({ x, y, w, h, what, t }) => {
  const c = usePalette(), cx = x + w / 2, bars = (n: number, k: (i: number) => number) => Array.from({ length: n }, (_, i) => <ChatBar key={i} x={cx - 150} y={y + 14 + i * 44} w={300} h={34} i={i} k={k(i)} />);
  if (what === 'asksummary') { const g = ramp(t, 14, 34, EASE.smooth); return <g><Clerk x={cx} y={y + 166} s={0.9} m={1} /><Slip x={lerp(cx - 270, cx, g)} y={y + 330} w={190} h={150} turn={-6 * (1 - g)} opacity={Math.min(1, 3 * g)} /></g>; }
  if (what === 'gotsummary') return <g><Slip x={cx} y={y + 210} w={270} h={300} opacity={ramp(t, 2, 16, EASE.out)} /><Badge x={cx + 130} y={y + 70} is="ok" k={ramp(t, 18, 14, EASE.overshoot)} r={44} /></g>;
  // swaphistory: the long history shrinks to one block
  const g = ramp(t, 6, 26, EASE.smooth); return <g><g transform={`translate(0 ${((y + 210) * g).toFixed(2)}) scale(1 ${(1 - g).toFixed(4)})`} opacity={1 - g}>{bars(9, () => 1)}</g><Slip x={cx} y={y + 210} w={280} h={200} s={0.7 + 0.3 * g} opacity={ramp(t, 16, 14, EASE.out)} /><Badge x={cx + 136} y={y + 116} is="ok" k={ramp(t, 40, 14, EASE.overshoot)} r={40} /></g>;
};

// Things of lesson 2.6, flat lines: a bakery with one door, somebody who knocks, a basket, a bucket under a tap, a cup, a phone, a calendar. For use in other components. No orange: none of this is Claude.
import React from 'react';
import { usePalette, type Palette } from '../theme/palette';
import type { DoorPicName } from './codeModel';
import { mixHex } from './color';
import { BAKERY, clamp01, doorX, type DoorIcon } from './doorModel';
import { Cross, ROUND, lerp } from './flowShared';
import { Badge, Person } from './hotelThings';
import type { Hair, Tone } from './hotelModel';
import { SvgText } from './zonesShared';

export const waterOf = (c: Palette) => mixHex(c.structure, c.active, 0.6);

/** a loaf, its middle at (x, y) */
export const Loaf: React.FC<{ x: number; y: number; s?: number; opacity?: number }> = ({ x, y, s = 1, opacity = 1 }) => {
  const c = usePalette(); return opacity <= 0.01 ? null : <g opacity={opacity} transform={`translate(${x} ${y}) scale(${s})`} stroke={c.bg[2]} strokeWidth={5} {...ROUND}><path d="M -48 24 Q -60 -6 -40 -20 Q 0 -40 40 -20 Q 60 -6 48 24 Z" fill={mixHex(c.ink, c.structure, 0.28)} /><path d="M -22 -18 l 12 20 M 2 -24 l 12 22 M 26 -20 l 8 16" fill="none" /></g>;
};
export type BakeryLook = { x: number; y: number; s?: number; /** the door on the left */ flip?: boolean; sign: React.ReactNode; /** 0..1: the small window in the door */ open?: number; happy?: number; /** loaves in the window, 0 to 6 */ loaves?: number; full?: { text: string; k: number }; hot?: number; opacity?: number };
/** the bakery, its top left corner at (x, y), 684 × 690; the baker looks through a small window in the door */
export const Bakery: React.FC<BakeryLook> = ({ x, y, s = 1, flip = false, sign, open = 0, happy = 0.7, loaves = 6, full, hot = 0, opacity = 1 }) => {
  const c = usePalette(), B = BAKERY, dx = doorX(flip), D = B.door, H = B.hatch, W = B.window, wx = flip ? B.w - W.x - W.w : W.x, wall = mixHex(c.structure, c.bg[2], 0.74), wood = mixHex(c.structure, c.bg[2], 0.42), n = 9, sw = (B.w + 24) / n;
  return opacity <= 0.01 ? null : (
    <g opacity={opacity} transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={20} y={150} width={B.w - 40} height={B.h - 150} fill={wall} stroke={c.ink} strokeWidth={7} strokeLinejoin="round" />
      <rect x={wx} y={W.y} width={W.w} height={W.h} rx={10} fill={mixHex(c.ink, c.structure, 0.55)} fillOpacity={0.22 + 0.1 * Math.min(1, loaves)} stroke={c.ink} strokeWidth={7} /><path d={`M ${wx + 6} ${W.y + 108} h ${W.w - 12}`} stroke={c.ink} strokeWidth={6} />
      {Array.from({ length: 6 }, (_, i) => <Loaf key={i} x={wx + 72 + (i % 3) * 113} y={W.y + (i < 3 ? 76 : 188)} opacity={clamp01(loaves - i)} />)}
      <path d={`M ${wx + 14} ${W.y + W.h + 44} h ${W.w - 28} M ${wx + 14} ${W.y + W.h + 92} h ${W.w - 28}`} stroke={mixHex(c.structure, c.bg[2], 0.35)} strokeWidth={6} strokeLinecap="round" />
      <rect x={dx - D.w / 2} y={D.y} width={D.w} height={B.h - D.y} rx={10} fill={mixHex(wood, c.activeSoft, hot)} stroke={mixHex(c.ink, c.activeHi, hot)} strokeWidth={7 + 3 * hot} />
      <clipPath id={`hatch${flip ? 'f' : 'n'}${Math.round(x)}`}><rect x={dx - H.w / 2} y={H.y} width={H.w} height={H.h} rx={8} /></clipPath>
      <rect x={dx - H.w / 2} y={H.y} width={H.w} height={H.h} rx={8} fill={c.bg[2]} stroke={c.ink} strokeWidth={6} />
      <g clipPath={`url(#hatch${flip ? 'f' : 'n'}${Math.round(x)})`}><g transform={`translate(${dx} ${H.y + 98}) scale(0.6)`}><Person x={0} y={0} hair="short" tone="n" happy={happy} /><path d="M -62 -58 V -96 Q -104 -104 -92 -140 Q -76 -170 -40 -154 Q 0 -184 40 -154 Q 76 -170 92 -140 Q 104 -104 62 -96 V -58 Q 0 -74 -62 -58 Z" fill={c.ink} stroke={c.bg[2]} strokeWidth={5} {...ROUND} /></g>
        <rect x={dx - H.w / 2} y={H.y - H.h * clamp01(open)} width={H.w} height={H.h} fill={wood} stroke={c.ink} strokeWidth={6} /></g>
      <circle cx={dx + (flip ? -1 : 1) * (D.w / 2 - 26)} cy={D.y + 226} r={9} fill={c.ink} />
      {full && full.k > 0.01 && <g opacity={clamp01(full.k)} transform={`translate(${dx} ${D.y + 284}) scale(${(0.8 + 0.2 * full.k).toFixed(3)})`}><path d="M -40 -34 L 0 -64 L 40 -34" fill="none" stroke={c.ink} strokeWidth={5} /><rect x={-76} y={-36} width={152} height={74} rx={12} fill={c.ink} /><SvgText x={0} y={2} size={44} weight={700} fill={c.bg[2]} halo={false}>{full.text}</SvgText></g>}
      {Array.from({ length: n }, (_, i) => <path key={i} d={`M ${-12 + i * sw} 104 h ${sw} v 74 a ${sw / 2} 26 0 0 1 ${-sw} 0 Z`} fill={i % 2 ? mixHex(c.ink, c.structure, 0.2) : mixHex(c.structure, c.bg[2], 0.25)} stroke={c.ink} strokeWidth={6} strokeLinejoin="round" />)}
      <rect x={B.w / 2 - 215} y={B.sign.y} width={430} height={B.sign.h} rx={16} fill={c.surface} stroke={c.ink} strokeWidth={6} />{sign}
    </g>
  );
};
/** the words on the sign, in the bakery's own coordinates; `then` replaces them */
export const SignText: React.FC<{ name: string; then?: string; k?: number }> = ({ name, then, k = 0 }) => { const c = usePalette(), S = BAKERY.sign; return <><SvgText x={BAKERY.w / 2} y={S.y + S.h / 2 + 2 - 12 * k} size={S.size} weight={700} fill={c.ink} opacity={1 - k} halo={false}>{name}</SvgText>{then && <SvgText x={BAKERY.w / 2} y={S.y + S.h / 2 + 2 + 12 * (1 - k)} size={S.size} weight={700} fill={c.activeHi} opacity={k} halo={false}>{then}</SvgText>}</>; };

/** a whole person who stands with the feet at (x, y) and looks at us; `arm` 0..1 = the arm to the left or right is up and knocks */
export const Walker: React.FC<{ x: number; y: number; s?: number; hair: Hair; tone: Tone; happy?: number; arm?: number; side?: 1 | -1; step?: number; opacity?: number; cap?: string }> = ({ x, y, s = 1, hair, tone, happy = 0.5, arm = 0, side = -1, step = 0, opacity = 1, cap }) => {
  const c = usePalette(), shirt = mixHex(tone === 'a' ? c.active : tone === 'b' ? c.code.keyword : c.structure, c.surface, 0.42), sw = 24 * Math.sin(step), hx = side * lerp(150, 196, arm), hy = lerp(256, 118, arm);
  return opacity <= 0.01 ? null : (
    <g opacity={opacity} transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${s})`} {...ROUND}><g transform="translate(0 -404)">
      <path d={`M -42 330 L ${-42 + sw} 396 M 42 330 L ${42 - sw} 396`} stroke={c.ink} strokeWidth={34} /><path d="M -118 180 L -98 336 H 98 L 118 180 Z" fill={shirt} stroke={c.ink} strokeWidth={7} />
      <Person x={0} y={0} hair={hair} tone={tone} happy={happy} /><path d="M -108 190 H 108" stroke={shirt} strokeWidth={19} strokeLinecap="butt" />
      <path d={`M ${side * 106} 152 Q ${side * lerp(140, 150, arm)} ${lerp(210, 190, arm)} ${hx} ${hy}`} fill="none" stroke={c.ink} strokeWidth={42} /><path d={`M ${side * 106} 152 Q ${side * lerp(140, 150, arm)} ${lerp(210, 190, arm)} ${hx} ${hy}`} fill="none" stroke={shirt} strokeWidth={28} /><circle cx={hx} cy={hy} r={23} fill={mixHex(c.soft, c.ink, 0.13)} stroke={c.ink} strokeWidth={6} />
      {cap && <><path d="M -88 -44 Q -84 -128 0 -128 Q 84 -128 88 -44 Z" fill={c.active} stroke={c.ink} strokeWidth={7} /><path d={`M ${side * -60} -46 H ${side * 128}`} stroke={c.ink} strokeWidth={14} /><SvgText x={0} y={-82} size={48} weight={700} fill={c.bg[2]} halo={false}>{cap}</SvgText></>}
    </g></g>
  );
};
/** three arcs that run away from a knock at (x, y); t 0..1 */
export const Knock: React.FC<{ x: number; y: number; t: number; dir?: 1 | -1; s?: number; color?: string }> = ({ x, y, t, dir = 1, s = 1, color }) => { const c = usePalette(); return t <= 0 || t >= 1 ? null : <g opacity={Math.min(1, 3 * (1 - t))} fill="none" stroke={color ?? c.activeHi} strokeWidth={8} strokeLinecap="round">{[0, 1, 2].map((i) => { const r = (18 + 22 * i) * s * (0.5 + 0.8 * t); return t * 4 < i * 0.6 ? null : <path key={i} d={`M ${x + dir * r * 0.5} ${y - r} A ${r} ${r} 0 0 ${dir > 0 ? 1 : 0} ${x + dir * r * 0.5} ${y + r}`} />; })}</g>; };

/** an icon for an answer: the wrong door, the wrong key, a clock */
export const DoorIconArt: React.FC<{ x: number; y: number; icon: DoorIcon; s?: number; color?: string }> = ({ x, y, icon, s = 1, color }) => { const c = usePalette(), k = color ?? c.ink; return (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" stroke={k} strokeWidth={7} {...ROUND}>
    {icon === 'door' ? <><rect x={-24} y={-36} width={48} height={72} rx={5} /><path d="M 10 2 v 1 M -36 36 H 36" /></> : icon === 'key' ? <><circle cx={-20} cy={0} r={17} /><path d="M -3 0 H 38 M 24 0 V 15 M 36 0 V 12" /></> : <><circle r={34} /><path d="M 0 -19 V 2 L 14 11" /></>}
  </g>); };

/** a basket, front and name; what lies in it stands behind the front. `is` gives the edge: fix = failure colour (dashed), wait = active */
export const Basket: React.FC<{ x: number; y: number; w: number; h: number; back?: number; name: string; size: number; is: 'fix' | 'wait'; k: number; hot?: number; children?: React.ReactNode }> = ({ x, y, w, h, back = 100, name, size, is, k, hot = 0, children }) => { const c = usePalette(), edge = is === 'fix' ? c.fail : c.active; return k <= 0.01 ? null : (
  <g opacity={k} transform={`translate(0 ${((1 - k) * 46 - 8 * hot).toFixed(2)})`}>
    <path d={`M ${x + 14} ${y + 10} L ${x + 4} ${y - back} H ${x + w - 4} L ${x + w - 14} ${y + 10} Z`} fill={mixHex(c.bg[2], edge, 0.1 + 0.08 * hot)} stroke={mixHex(edge, c.bg[2], 0.35)} strokeWidth={5} strokeLinejoin="round" />{children}
    <path d={`M ${x} ${y} H ${x + w} L ${x + w - 20} ${y + h - 14} Q ${x + w - 22} ${y + h} ${x + w - 38} ${y + h} H ${x + 38} Q ${x + 22} ${y + h} ${x + 20} ${y + h - 14} Z`} fill={mixHex(c.surface, edge, 0.24 + 0.16 * hot)} stroke={edge} strokeWidth={6 + 3 * hot} strokeLinejoin="round" strokeDasharray={is === 'fix' ? '20 13' : undefined} /><SvgText x={x + w / 2} y={y + h / 2 + 2} size={size} weight={700} fill={c.ink} halo={false}>{name}</SvgText>
  </g>); };

/** a bucket, the middle of its rim at (x, y); 340 wide at the top, 330 high. The tap stands above it. */
export const Bucket: React.FC<{ x: number; y: number; s?: number; level: number; f: number; id: string; /** 0..1 how far the tap is open */ drip?: number; lock?: number; dry?: number; hot?: number; opacity?: number; tap?: boolean }> = ({ x, y, s = 1, level, f, id, drip = 1, lock = 0, dry = 0, hot = 0, opacity = 1, tap = true }) => {
  const c = usePalette(), wt = waterOf(c), h = 330, a = 170, b = 131, l = clamp01(level), wy = h - 14 - (h - 50) * l, half = (yy: number) => a + (b - a) * (yy / h), hw = half(wy) - 6, wave = (k: number) => 5 * Math.sin(f / 9 + k), body = `M ${-a} 0 L ${-b} ${h - 16} Q ${-b + 2} ${h} ${-b + 20} ${h} H ${b - 20} Q ${b - 2} ${h} ${b} ${h - 16} L ${a} 0 Z`, edge = dry > 0.4 ? c.fail : mixHex(c.ink, c.activeHi, hot), dt = (f % 26) / 26;
  return opacity <= 0.01 ? null : (
    <g opacity={opacity} transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${s.toFixed(4)})`} {...ROUND}>
      {tap && <g><path d="M -96 -118 H 14 Q 30 -118 30 -100 V -84" fill="none" stroke={c.ink} strokeWidth={34} /><path d="M -96 -118 H 14 Q 30 -118 30 -100 V -86" fill="none" stroke={mixHex(c.structure, c.bg[2], 0.35)} strokeWidth={21} /><path d="M -30 -138 V -156 M -58 -158 H -2" stroke={c.ink} strokeWidth={14} />
        {drip > 0.01 && [0, 0.5].map((q) => { const t = (dt + q) % 1, yy = lerp(-70, wy - 6, t * t); return <path key={q} d={`M 30 ${yy - 13} q 11 15 0 24 q -11 -9 0 -24`} fill={wt} opacity={drip * Math.min(1, 6 * t)} />; })}
        {lock > 0.01 && <g opacity={lock} transform="translate(-30 -150)"><path d="M -17 -12 V -28 a 17 17 0 0 1 34 0 V -12" fill="none" stroke={c.fail} strokeWidth={8} /><rect x={-29} y={-14} width={58} height={46} rx={9} fill={mixHex(c.surface, c.fail, 0.3)} stroke={c.fail} strokeWidth={6} /></g>}</g>}
      <clipPath id={id}><path d={body} /></clipPath><path d={body} fill={mixHex(c.structure, c.bg[2], 0.82)} />
      <g clipPath={`url(#${id})`}>{l > 0.004 && <><path d={`M ${-hw - 20} ${wy + wave(0)} Q ${-hw / 2} ${wy - 8 + wave(1)} 0 ${wy + wave(2)} T ${hw + 20} ${wy + wave(3)} V ${h + 10} H ${-hw - 20} Z`} fill={wt} fillOpacity={0.78} /><path d={`M ${-hw - 20} ${wy + wave(0)} Q ${-hw / 2} ${wy - 8 + wave(1)} 0 ${wy + wave(2)} T ${hw + 20} ${wy + wave(3)}`} fill="none" stroke={c.activeHi} strokeWidth={5} /></>}</g>
      <path d={body} fill="none" stroke={edge} strokeWidth={8 + 2 * hot} strokeDasharray={dry > 0.4 ? '20 14' : undefined} /><path d={`M ${-a - 14} 0 H ${a + 14}`} stroke={edge} strokeWidth={16} strokeDasharray={dry > 0.4 ? '20 18' : undefined} />
    </g>
  );
};
/** a cup with a handle, its middle at (x, y); `fill` 0..1 = water in it */
export const Cup: React.FC<{ x: number; y: number; s?: number; fill: number; bad?: number; label?: string; own?: number; opacity?: number }> = ({ x, y, s = 1, fill, bad = 0, label, own = 0, opacity = 1 }) => {
  const c = usePalette(), wt = waterOf(c), top = 42 - 78 * clamp01(fill); return opacity <= 0.01 ? null : <g opacity={opacity} transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${s})`} {...ROUND}>
    <path d="M 46 -22 Q 86 -22 82 8 Q 78 32 42 28" fill="none" stroke={bad > 0.4 ? c.fail : c.ink} strokeWidth={9} /><path d="M -52 -44 H 52 L 42 44 H -42 Z" fill={c.bg[1]} />{fill > 0.02 && <path d={`M ${-52 + (top + 44) * 0.114} ${top} H ${52 - (top + 44) * 0.114} L 42 44 H -42 Z`} fill={own > 0 ? mixHex(wt, c.ok, own) : wt} fillOpacity={0.85} />}
    <path d="M -52 -44 H 52 L 42 44 H -42 Z" fill="none" stroke={bad > 0.4 ? c.fail : c.ink} strokeWidth={8} strokeDasharray={bad > 0.4 ? '14 11' : undefined} />{label && <SvgText x={-2} y={82} size={34} weight={700} fill={c.ink}>{label}</SvgText>}{bad > 0.4 && <Badge x={48} y={-46} is="fail" k={bad} r={26} />}
  </g>;
};
/** a small phone with a state: ok = a lesson, wait = a turning ring, fail = ✗ */
export const MiniPhone: React.FC<{ x: number; y: number; w: number; h: number; fail: number; wait: number; f: number; k?: number }> = ({ x, y, w, h, fail, wait, f, k = 1 }) => { const c = usePalette(), cx = x + w / 2, cy = y + h / 2, bad = fail > 0.5; return k <= 0.01 ? null : (
  <g opacity={k}><rect x={x} y={y} width={w} height={h} rx={8} fill={bad ? mixHex(c.surface, c.fail, 0.3) : mixHex(c.surface, c.active, 0.22 * (1 - wait))} stroke={bad ? c.fail : wait > 0.5 ? c.ink2 : c.active} strokeWidth={4} strokeDasharray={bad ? '8 6' : undefined} />
    {bad ? <Cross x={cx} y={cy} s={0.62} w={5} /> : wait > 0.5 ? <path d={`M ${cx} ${cy - 10} a 10 10 0 1 1 -9 6`} fill="none" stroke={c.ink2} strokeWidth={4} strokeLinecap="round" transform={`rotate(${(f * 9) % 360} ${cx} ${cy})`} /> : <path d={`M ${x + 9} ${y + 18} h ${w - 18} M ${x + 9} ${y + 32} h ${w - 24} M ${x + 9} ${y + 46} h ${w - 20}`} stroke={c.activeHi} strokeWidth={4} strokeLinecap="round" />}</g>); };
/** a tear-off calendar, its top left at (x, y) */
export const Calendar: React.FC<{ x: number; y: number; w: number; h: number; day: number; flip?: number; ok?: number }> = ({ x, y, w, h, day, flip = 0, ok = 0 }) => { const c = usePalette(); return <g><rect x={x} y={y} width={w} height={h} rx={16} fill={mixHex(c.ink, c.structure, 0.1)} stroke={ok > 0.5 ? c.ok : c.ink} strokeWidth={6} /><path d={`M ${x} ${y + h * 0.26} V ${y + 16} Q ${x} ${y} ${x + 16} ${y} H ${x + w - 16} Q ${x + w} ${y} ${x + w} ${y + 16} V ${y + h * 0.26} Z`} fill={mixHex(c.structure, c.bg[2], 0.3)} stroke={ok > 0.5 ? c.ok : c.ink} strokeWidth={6} strokeLinejoin="round" /><path d={`M ${x + w * 0.28} ${y - 14} v 28 M ${x + w * 0.72} ${y - 14} v 28`} stroke={c.ink} strokeWidth={9} strokeLinecap="round" /><SvgText x={x + w / 2} y={y + h * 0.64 - 10 * flip} size={h * 0.46} weight={700} fill={c.bg[2]} opacity={1 - 0.5 * flip} halo={false}>{day}</SvgText></g>; };

/** pictures beside the code (CodePanel `pics`): what the user or the log gets when the retries did not help */
export const DoorPic: React.FC<{ x: number; y: number; w: number; h: number; what: DoorPicName; f: number }> = ({ x, y, w, h, what, f }) => {
  const c = usePalette(), cx = x + w / 2, cy = y + h / 2;
  if (what === 'retries') return <g fill="none" stroke={c.activeHi} {...ROUND}><g strokeWidth={18} transform={`rotate(${(f * 1.6) % 360} ${cx} ${cy})`}><path d={`M ${cx + 98} ${cy - 40} A 106 106 0 1 0 ${cx + 104} ${cy + 24}`} /><path d={`M ${cx + 104} ${cy - 92} L ${cx + 98} ${cy - 38} L ${cx + 46} ${cy - 50}`} /></g><g stroke="none"><SvgText x={cx} y={cy + 4} size={64} weight={700} fill={c.ink} halo={false}>×4</SvgText></g></g>;
  if (what === 'log') return <g {...ROUND}><rect x={cx - 128} y={y + 50} width={256} height={316} rx={16} fill={mixHex(c.ink, c.structure, 0.1)} stroke={c.ink2} strokeWidth={6} />{[0, 1, 2, 3].map((i) => <path key={i} d={`M ${cx - 128} ${y + 92 + i * 76} h -18 h 36`} stroke={c.ink2} strokeWidth={9} />)}<path d={`M ${cx - 80} ${y + 110} h 176 M ${cx - 80} ${y + 158} h 130`} stroke={mixHex(c.ink2, c.bg[2], 0.3)} strokeWidth={10} /><rect x={cx - 92} y={y + 196} width={206} height={110} rx={14} fill={c.activeSoft} stroke={c.active} strokeWidth={6} /><SvgText x={cx + 11} y={y + 228} size={44} weight={700} mono fill={c.ink} halo={false}>400</SvgText><SvgText x={cx + 11} y={y + 276} size={38} weight={600} mono fill={c.code.string} halo={false}>req_…</SvgText></g>;
  const bad = what === 'offline';
  return <g {...ROUND}><rect x={cx - 104} y={y + 28} width={208} height={360} rx={30} fill={c.surface} stroke={c.ink} strokeWidth={8} /><path d={`M ${cx - 26} ${y + 52} h 52`} stroke={c.ink2} strokeWidth={8} />
    {bad ? <g fill="none" stroke={c.ink2} strokeWidth={14}><path d={`M ${cx - 66} ${cy - 40} Q ${cx} ${cy - 96} ${cx + 66} ${cy - 40} M ${cx - 38} ${cy - 6} Q ${cx} ${cy - 40} ${cx + 38} ${cy - 6}`} /><circle cx={cx} cy={cy + 28} r={8} fill={c.ink2} stroke="none" /><path d={`M ${cx - 62} ${cy - 84} L ${cx + 62} ${cy + 46}`} stroke={c.fail} strokeWidth={12} strokeDasharray="22 16" /></g> : <g fill="none" stroke={c.activeHi} strokeWidth={12}><circle cx={cx} cy={cy - 26} r={58} /><path d={`M ${cx} ${cy - 60} V ${cy - 24} L ${cx + 24} ${cy - 10}`} /></g>}
    <rect x={cx - 74} y={y + 302} width={148} height={40} rx={20} fill={bad ? mixHex(c.surface, c.ink2, 0.4) : c.active} /></g>;
};

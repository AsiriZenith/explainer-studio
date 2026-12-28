// Drawing parts shared by EP06's pictures, ServiceMap, PizzaCall and ServerGrid (TASK-039). One colour and one place per service, for the whole video.
// Service colours: Order blue, Payment purple, Restaurant green, Delivery cyan; the pizza is warm yellow. Meaning colours always come with a word or an icon:
// mint = OK, amber = slow or waiting, coral = a real failure. Everything is drawn for `stage: navy` (theme/tokens.ts NAVY).
import React from 'react';
import { alpha } from '../fixtures/Look';
import { EASE, ramp } from '../fixtures/Polish';
import { interWidth, monoWidth } from '../theme/textWidth';
import { NAVY } from '../theme/tokens';
import type { Place, Svc } from '../services';
import { mixHex } from './color';
import { SvgText } from './zonesShared';

export const N = NAVY;
export type Rect = { x: number; y: number; w: number; h: number };
export type XY = { x: number; y: number };
export type Tone = 'ok' | 'wait' | 'fail' | 'idle';
export const TONE: Record<Tone, string> = { ok: N.ok, wait: N.wait, fail: N.failSoft, idle: N.ink2 };
export const SVC: Record<Svc, { name: string; color: string; icon: IconName }> = {
  order: { name: 'Order', color: N.blue, icon: 'receipt' }, payment: { name: 'Payment', color: N.purple, icon: 'card' },
  restaurant: { name: 'Restaurant', color: N.green, icon: 'slice' }, delivery: { name: 'Delivery', color: N.cyan, icon: 'truck' },
};
/** the one layout: phone, Order, and the right column */
export const BOX = { w: 430, h: 195 } as const;
export const PHONE: Rect = { x: 110, y: 352, w: 190, h: 340 };
export const PLACE: Record<Svc, Rect> = { order: { x: 440, y: 425, ...BOX }, payment: { x: 1390, y: 150, ...BOX }, restaurant: { x: 1390, y: 425, ...BOX }, delivery: { x: 1390, y: 700, ...BOX } };
export const ROUND = { strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const lerpRect = (a: Rect, b: Rect, t: number): Rect => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), w: lerp(a.w, b.w, t), h: lerp(a.h, b.h, t) });
export const on = (f: number, at: number | undefined, d = 16) => (at === undefined ? 0 : ramp(f, at, d, EASE.out));
export const sm = (f: number, at: number | undefined, d = 24) => (at === undefined ? 0 : ramp(f, at, d, EASE.smooth));
/** in at `at`, out at `until` */
export const win = (f: number, at?: number, until?: number, d = 16) => on(f, at, d) * (until === undefined ? 1 : 1 - ramp(f, until, 12, EASE.swift));
/** 0 → 1 → 0 */
export const bump = (f: number, at: number, len = 44) => (f >= at && f < at + len ? Math.sin((Math.PI * (f - at)) / len) : 0);
export const pop = (f: number, at: number, d = 14) => ramp(f, at, d, EASE.overshoot);

/** text in this picture: no halo, Inter; sizes are real pixels */
export const T: React.FC<{ x: number; y: number; size: number; children: React.ReactNode; fill?: string; weight?: number; anchor?: 'start' | 'middle' | 'end'; mono?: boolean; opacity?: number }> = ({ fill = N.ink, weight = 700, ...p }) => <SvgText {...p} fill={fill} weight={weight} halo={false} />;
export const tw = (t: string, size: number, mono = false) => (mono ? monoWidth(t, size) : interWidth(t, size, 700));

const ICONS = {
  receipt: 'M-20,-26 h40 v52 l-10,-7 -10,7 -10,-7 -10,7 z M-9,-10 h18 M-9,4 h18',
  card: 'M-28,-19 h56 v38 h-56 z M-28,-6 h56 M-17,8 h12',
  slice: 'M0,-28 L28,22 Q0,32 -28,22 z M-6,0 h.1 M8,8 h.1 M-8,14 h.1',
  truck: 'M-30,-16 h36 v30 h-36 z M6,-4 h14 l10,10 v8 h-24 M-18,20 a6,6 0 1 0 .1,0 M16,20 a6,6 0 1 0 .1,0',
  handset: 'M-24,-20 c-2,-5 2,-9 6,-9 h6 c3,0 4,2 5,5 l3,9 c1,3 0,5 -2,6 l-5,4 c4,8 9,13 17,17 l4,-5 c2,-2 4,-3 6,-2 l9,3 c3,1 5,2 5,5 v6 c0,4 -4,8 -9,6 C0,19 -18,2 -24,-20 z',
  machine: 'M-20,-30 h40 v60 h-40 z M-12,-21 h24 v14 h-24 z M-10,4 h.1 M0,4 h.1 M10,4 h.1 M-10,16 h.1 M0,16 h.1 M10,16 h.1',
  oven: 'M-28,-28 h56 v56 h-56 z M-28,-13 h56 M-18,-20.5 h.1 M-6,-20.5 h.1 M-19,-3 h38 v21 h-38 z',
  key: 'M-8,0 a11,11 0 1 0 -22,0 a11,11 0 1 0 22,0 M-8,0 h38 v10 M18,0 v8',
  clock: 'M0,-26 a26,26 0 1 0 .1,0 M0,-14 V2 L11,9',
  wait: 'M-20,-26 h40 M-20,26 h40 M-14,-26 C-14,-7 14,7 14,26 M14,-26 C14,-7 -14,7 -14,26',
  server: 'M-28,-24 h56 v20 h-56 z M-28,4 h56 v20 h-56 z M-17,-14 h.1 M-17,14 h.1 M4,-14 h12 M4,14 h12',
  search: 'M-6,-24 a17,17 0 1 0 .1,0 M7,6 L24,24',
  wallet: 'M-28,-14 h54 v38 h-54 z M-28,-14 L14,-25 v11 M12,5 h.1',
  shield: 'M0,-28 L24,-18 V2 C24,16 12,24 0,29 C-12,24 -24,16 -24,2 V-18 z',
  list: 'M-20,-28 h40 v56 h-40 z M-10,-13 h20 M-10,0 h20 M-10,13 h12',
  check: 'M-20,2 L-6,16 L20,-16', cross: 'M-15,-15 L15,15 M15,-15 L-15,15', up: 'M0,22 V-20 M-16,-5 L0,-21 L16,-5', lost: 'M-28,0 h12 M16,0 h12 M-8,-8 L8,8 M8,-8 L-8,8',
  db: 'M-24,-18 a24,9 0 1 0 48,0 a24,9 0 1 0 -48,0 M-24,-18 v36 a24,9 0 0 0 48,0 v-36 M-24,0 a24,9 0 0 0 48,0',
} as const;
export type IconName = keyof typeof ICONS;
/** line icon, about ±30 units, scaled to `size` px */
export const Icon: React.FC<{ name: IconName; x: number; y: number; size?: number; color: string; w?: number; opacity?: number }> = ({ name, x, y, size = 62, color, w = 5, opacity = 1 }) => {
  const k = size / 62;
  return <path d={ICONS[name]} transform={`translate(${x} ${y}) scale(${k})`} fill="none" stroke={color} strokeWidth={w / Math.max(0.6, Math.sqrt(k))} opacity={opacity} {...ROUND} />;
};

/** a soft light around a rounded box, made of strokes (no blur filter: the same pixels every time) */
export const Glow: React.FC<{ r: Rect; rx: number; color: string; k: number }> = ({ r, rx, color, k }) => k <= 0.01 ? null : (
  <g fill="none" stroke={color}>{[[34, 0.05], [24, 0.07], [15, 0.1], [8, 0.16]].map(([w, o]) => <rect key={w} x={r.x} y={r.y} width={r.w} height={r.h} rx={rx} strokeWidth={w} opacity={o * k} />)}</g>
);
/** a softly filled box: dark ground, its own colour on top (stronger at the top left), an edge, and a light only while it is active */
export const Panel: React.FC<{ r: Rect; color: string; rx?: number; active?: number; w?: number; dashed?: boolean; opacity?: number; fill?: number }> = ({ r, color, rx = 26, active = 0, w = 3.5, dashed, opacity = 1, fill = 0.13 }) => {
  const id = `pg${color.slice(1)}${Math.round(fill * 100)}`;
  return (
    <g opacity={opacity}>
      <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={color} stopOpacity={fill * 1.6} /><stop offset="1" stopColor={color} stopOpacity={fill * 0.55} /></linearGradient></defs>
      <Glow r={r} rx={rx} color={color} k={active} />
      <rect x={r.x} y={r.y} width={r.w} height={r.h} rx={rx} fill={N.surface} />
      <rect x={r.x} y={r.y} width={r.w} height={r.h} rx={rx} fill={`url(#${id})`} />
      {active > 0.01 && <rect x={r.x} y={r.y} width={r.w} height={r.h} rx={rx} fill={color} opacity={0.1 * active} />}
      <rect x={r.x} y={r.y} width={r.w} height={r.h} rx={rx} fill="none" stroke={color} strokeWidth={lerp(w, 5, active)} strokeDasharray={dashed ? '18 13' : undefined} />
      <path d={`M${r.x + rx} ${r.y + 5} H${r.x + r.w - rx}`} stroke="#ffffff" strokeWidth={2} opacity={0.1} strokeLinecap="round" />
    </g>
  );
};
export const Tile: React.FC<{ x: number; y: number; s?: number; color: string; icon: IconName; opacity?: number; ink?: string }> = ({ x, y, s = 84, color, icon, opacity = 1, ink }) => (
  <g opacity={opacity}><rect x={x} y={y} width={s} height={s} rx={s * 0.24} fill={color} fillOpacity={0.22} /><Icon name={icon} x={x + s / 2} y={y + s / 2} size={s * 0.7} color={ink ?? color} /></g>
);
/** a word with its dot; ok also in greyscale: a failure has a cross, waiting has a ring */
export const Status: React.FC<{ x: number; y: number; text: string; tone: Tone; size?: number; opacity?: number }> = ({ x, y, text, tone, size = 32, opacity = 1 }) => {
  const c = TONE[tone];
  return <g opacity={opacity}>{tone === 'fail' ? <Icon name="cross" x={x} y={y} size={36} color={N.fail} w={6} /> : tone === 'wait' ? <circle cx={x} cy={y} r={8} fill="none" stroke={c} strokeWidth={5} /> : <circle cx={x} cy={y} r={9} fill={c} opacity={tone === 'idle' ? 0.6 : 1} />}<T x={x + 20} y={y + 1} size={size} weight={650} anchor="start" fill={c}>{text}</T></g>;
};

export type BoxView = { svc: Svc; r: Rect; active?: number; down?: number; slow?: number; status?: { text: string; tone: Tone }; statusK?: number; db?: number; opacity?: number; ring?: number; children?: React.ReactNode };
/** one service: icon, name, one status line and its own small database */
export const ServiceBox: React.FC<BoxView> = ({ svc, r, active = 0, down = 0, slow = 0, status, statusK = 1, db = 1, opacity = 1, ring = 0, children }) => {
  if (opacity <= 0.01) return null;
  const s = SVC[svc], c = mixHex(s.color, N.fail, down);
  return (
    <g opacity={opacity}>
      <Panel r={r} color={c} active={active * (1 - down)} dashed={down > 0.5} fill={lerp(0.14, 0.1, down)} />
      {slow > 0.01 && <rect x={r.x - 9} y={r.y - 9} width={r.w + 18} height={r.h + 18} rx={34} fill="none" stroke={N.wait} strokeWidth={5} opacity={slow} strokeDasharray="3 15" {...ROUND} />}
      <Tile x={r.x + 26} y={r.y + 26} color={s.color} icon={s.icon} opacity={1 - 0.45 * down} />
      <T x={r.x + 132} y={r.y + 70} size={44} anchor="start">{s.name}</T>
      {status && <Status x={r.x + 42} y={r.y + 152} text={status.text} tone={status.tone} opacity={statusK} />}
      {db > 0.01 && <g opacity={db}><ellipse cx={r.x + 366} cy={r.y + 130} rx={28} ry={9.5} fill={s.color} fillOpacity={0.3} /><Icon name="db" x={r.x + 366} y={r.y + 150} size={72} color={mixHex(s.color, N.ink3, 0.7 * down)} w={4} /></g>}
      {children}
      {ring > 0.01 && <rect x={r.x - 13 * ring} y={r.y - 13 * ring} width={r.w + 26 * ring} height={r.h + 26 * ring} rx={36} fill="none" stroke={N.ink} strokeWidth={5} opacity={ring} />}
    </g>
  );
};

// ── the lines ───────────────────────────────────────────────────────────────────────────────────────────
type Curve = [XY, XY, XY, XY];
const OUT: Record<Svc, number> = { order: 0, payment: -30, restaurant: 0, delivery: 30 };
/** phone → Order is straight; Order → the others are soft curves. The first place is where the curve starts. */
export const curveOf = (a: Place, b: Place): Curve => {
  if (a === 'phone' || b === 'phone') { const y = PHONE.y + PHONE.h / 2, p: XY = { x: PHONE.x + PHONE.w, y }, q: XY = { x: PLACE.order.x, y }, m = { x: (p.x + q.x) / 2, y }; return a === 'phone' ? [p, m, m, q] : [q, m, m, p]; }
  const other = a === 'order' ? b : a, o = PLACE.order, t = PLACE[other as Svc], y0 = o.y + o.h / 2 + OUT[other as Svc], y1 = t.y + t.h / 2, p0 = { x: o.x + o.w, y: y0 }, p3 = { x: t.x, y: y1 }, mid = (p0.x + p3.x) / 2;
  const c: Curve = [p0, { x: mid, y: y0 }, { x: mid, y: y1 }, p3];
  return a === 'order' ? c : [c[3], c[2], c[1], c[0]];
};
export const onCurve = ([a, b, c, d]: Curve, t: number): XY => { const u = 1 - t, q = (k: 'x' | 'y') => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]; return { x: q('x'), y: q('y') }; };
export const pathOf = ([a, b, c, d]: Curve) => `M${a.x},${a.y} C${b.x},${b.y} ${c.x},${c.y} ${d.x},${d.y}`;
export const Line: React.FC<{ a: Place; b: Svc; color: string; k?: number; hot?: number; draw?: number; dashed?: boolean }> = ({ a, b, color, k = 1, hot = 0, draw = 1, dashed }) => k <= 0.01 || draw <= 0.01 ? null : (
  <g opacity={k} fill="none" stroke={color} strokeLinecap="round">
    {hot > 0.01 && <path d={pathOf(curveOf(a, b))} strokeWidth={18} opacity={0.14 * hot} />}
    <path d={pathOf(curveOf(a, b))} strokeWidth={lerp(4, 6, hot)} opacity={lerp(0.5, 0.95, hot)} {...(dashed ? { strokeDasharray: '4 16' } : draw < 1 ? { pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - draw } : {})} />
  </g>
);

// ── what travels ────────────────────────────────────────────────────────────────────────────────────────
export type ChipSpec = { text: string; icon?: IconName; color: string; key?: string };
export const chipWidth = (c: ChipSpec, size = 30) => tw(c.text, size) + 44 + (c.icon ? 42 : 0);
const CH = 60;
export const KeyTag: React.FC<{ x: number; y: number; text: string; opacity?: number; scale?: number; size?: number }> = ({ x, y, text, opacity = 1, scale = 1, size = 28 }) => {
  if (opacity <= 0.01) return null;
  const w = tw(text, size, true) + 74 * (size / 28), h = size * 1.72;
  return <g opacity={opacity} transform={`translate(${x} ${y}) scale(${scale})`}><rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill={N.ink} /><Icon name="key" x={-w / 2 + 32 * (size / 28)} y={0} size={size * 1.25} color={N.bg[1]} w={5.5} /><T x={-w / 2 + 54 * (size / 28)} y={1} size={size} mono weight={780} anchor="start" fill={N.bg[1]}>{text}</T></g>;
};
export const PacketChip: React.FC<{ x: number; y: number; c: ChipSpec; opacity?: number; scale?: number; size?: number }> = ({ x, y, c, opacity = 1, scale = 1, size = 30 }) => {
  if (opacity <= 0.01) return null;
  const w = chipWidth(c, size);
  return (
    <g opacity={opacity} transform={`translate(${x} ${y}) scale(${scale})`}>
      <rect x={-w / 2 - 6} y={-CH / 2 - 6} width={w + 12} height={CH + 12} rx={22} fill={c.color} opacity={0.16} />
      <rect x={-w / 2} y={-CH / 2} width={w} height={CH} rx={17} fill={mixHex(N.surface, c.color, 0.34)} stroke={c.color} strokeWidth={4} />
      {c.icon && <Icon name={c.icon} x={-w / 2 + 40} y={0} size={38} color={c.icon === 'slice' ? N.yellow : c.color} w={5} />}
      <T x={-w / 2 + (c.icon ? 64 : 22)} y={1} size={size} anchor="start">{c.text}</T>
      {c.key && <KeyTag x={0} y={CH / 2 + 26} text={c.key} />}
    </g>
  );
};
/** the short tail of something that moves; `at(u)` = where it was */
export const Trail: React.FC<{ at: (u: number) => XY; u: number; color: string }> = ({ at, u, color }) => (
  <g fill={color}>{[1, 2, 3, 4, 5, 6].map((i) => { const v = u - i * 0.035; if (v <= 0) return null; const p = at(v); return <circle key={i} cx={p.x} cy={p.y} r={11 - 1.4 * i} opacity={0.42 - 0.06 * i} />; })}</g>
);
const SHARDS: Array<[number, number, number, number]> = [[-46, -62, 9, 0], [12, -78, 12, 23], [30, -44, 14, 46], [-8, 74, 9, 69], [-40, 62, 12, 92], [44, 58, 15, 40], [-70, 20, 8, 15], [72, -18, 9, 60]];
/** a lost packet: two halves with a jagged edge, a few splinters and a soft coral light. `k` 0…1 = how far it has come apart */
export const Broken: React.FC<{ id: string; x: number; y: number; c: ChipSpec; k: number; opacity?: number; label?: string; labelY?: number }> = ({ id, x, y, c, k, opacity = 1, label, labelY = -106 }) => {
  if (opacity <= 0.01) return null;
  const w = chipWidth(c), h = CH + 8, d = lerp(2, 30, k), jag = (s: number) => [[0, -1], [-7, -0.35], [8, 0.1], [-5, 0.5], [2, 1]].map(([q, v]) => `${q * s},${(v * h) / 2}`);
  const half = (left: boolean) => (left ? [`${-w / 2 - 6},${-h / 2 - 4}`, ...jag(1), `${-w / 2 - 6},${h / 2 + 4}`] : [`${w / 2 + 6},${-h / 2 - 4}`, ...jag(1), `${w / 2 + 6},${h / 2 + 4}`]).join(' ');
  const face = (left: boolean) => (
    <g transform={`translate(${left ? -d : d} ${lerp(0, left ? 5 : -5, k)}) rotate(${(left ? -9 : 10) * k})`}>
      <g clipPath={`url(#${id}${left ? 'l' : 'r'})`}><rect x={-w / 2} y={-CH / 2} width={w} height={CH} rx={17} fill={N.failFill} stroke={N.fail} strokeWidth={4} />{c.icon && <Icon name={c.icon} x={-w / 2 + 40} y={0} size={38} color={N.failSoft} w={5} />}<T x={-w / 2 + (c.icon ? 64 : 22)} y={1} size={30} anchor="start" fill="#ffc4be">{c.text}</T></g>
      <polyline points={jag(1).join(' ')} fill="none" stroke={N.fail} strokeWidth={4} {...ROUND} />
    </g>
  );
  return (
    <g opacity={opacity} transform={`translate(${x} ${y})`}>
      <defs><clipPath id={`${id}l`}><polygon points={half(true)} /></clipPath><clipPath id={`${id}r`}><polygon points={half(false)} /></clipPath><radialGradient id={`${id}g`}><stop offset="0" stopColor={N.fail} stopOpacity={0.5} /><stop offset="1" stopColor={N.fail} stopOpacity={0} /></radialGradient></defs>
      <circle r={lerp(60, 118, k)} fill={`url(#${id}g)`} opacity={0.85} />
      {SHARDS.map(([a, b, s, r], i) => <rect key={i} x={a * lerp(0.35, 1, k) - s / 2} y={b * lerp(0.35, 1, k) - s / 2} width={s} height={s} fill={N.failSoft} opacity={0.85 * k} transform={`rotate(${r + 40 * k} ${a * k} ${b * k})`} />)}
      {face(true)}{face(false)}
      {label && <T x={0} y={labelY} size={34} weight={650} fill={N.failSoft} opacity={k}>{label}</T>}
      {c.key && <KeyTag x={0} y={CH / 2 + 34} text={c.key} opacity={0.55} />}
    </g>
  );
};

/** a small label in a chip; `end` = right-aligned */
export const Label: React.FC<{ x: number; y: number; text: string; size?: number; opacity?: number; color?: string; anchor?: 'middle' | 'end' | 'start'; tone?: Tone }> = ({ x, y, text, size = 34, opacity = 1, color, anchor = 'middle', tone }) => {
  if (opacity <= 0.01) return null;
  const w = tw(text, size) + size * 1.3, h = size * 1.72, x0 = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x, c = color ?? (tone ? (tone === 'fail' ? N.fail : TONE[tone]) : N.ink3);
  return <g opacity={opacity}><rect x={x0} y={y - h / 2} width={w} height={h} rx={h / 2} fill={mixHex(N.surface, c, 0.14)} stroke={c} strokeWidth={3} /><T x={x0 + w / 2} y={y + 1} size={size} weight={650} fill={tone ? TONE[tone] : N.ink}>{text}</T></g>;
};

// ── the pizza and the phone ─────────────────────────────────────────────────────────────────────────────
export const Pizza: React.FC<{ x: number; y: number; r: number; opacity?: number; spin?: number }> = ({ x, y, r, opacity = 1, spin = 0 }) => (
  <g opacity={opacity} transform={`translate(${x} ${y}) rotate(${spin}) scale(${r / 100})`} stroke={N.yellow} {...ROUND}>
    <circle r={97} fill={mixHex(N.surface, '#e8953a', 0.8)} strokeWidth={7} /><circle r={78} fill={mixHex(N.surface, N.yellow, 0.95)} stroke="none" />
    <g strokeWidth={4} opacity={0.6} stroke={mixHex(N.surface, N.yellow, 0.45)}>{[0, 45, 90, 135].map((a) => <path key={a} d="M-78 0 H78" transform={`rotate(${a})`} />)}</g>
    {[[34, 14], [-14, 38], [-42, -8], [-10, -46], [40, -34], [10, 62], [-52, 34], [58, -4]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r={11} fill={i % 3 === 2 ? '#3d8f5a' : '#a8482f'} stroke="none" />)}
  </g>
);
export type Screen = 'order' | 'pick' | 'spin' | 'timeout' | 'paid' | 'call' | 'dead';
export type PhoneView = { screen: Screen; /** 0…1: the newest screen fades in */ k?: number; /** 0…1 a finger tap on the button */ tap?: number; pick?: number; spin?: number; line?: string };
const PW = 380, PH = 680;
/** the phone, drawn at 380 × 680 and scaled; half size (190 × 340) in the map, so the smallest text is still 28 px there */
export const Phone: React.FC<{ r: Rect; v: PhoneView; glow?: number; opacity?: number }> = ({ r, v, glow = 0, opacity = 1 }) => {
  const s = r.w / PW, k = v.k ?? 1, tap = v.tap ?? 0;
  const two = (a: string, b: string, y: number, color: string) => <><T x={0} y={y} size={60} fill={color}>{a}</T><T x={0} y={y + 72} size={60} fill={color}>{b}</T></>;
  return (
    <g opacity={opacity}>
      <Glow r={r} rx={60 * s} color={N.ink2} k={glow} />
      <g transform={`translate(${r.x + r.w / 2} ${r.y + r.h / 2}) scale(${s})`}>
        <rect x={-PW / 2} y={-PH / 2} width={PW} height={PH} rx={60} fill={N.surface} stroke="#cfe0ff" strokeWidth={8} />
        <rect x={-PW / 2 + 18} y={-PH / 2 + 18} width={PW - 36} height={PH - 36} rx={44} fill={mixHex(N.surface, N.blue, 0.07)} />
        <rect x={-50} y={-PH / 2 + 36} width={100} height={15} rx={8} fill="#cfe0ff" opacity={0.55} />
        <g opacity={k}>
          {(v.screen === 'order' || v.screen === 'pick') && (
            <>
              {v.screen === 'order' ? <><T x={0} y={-198} size={62}>Order 42</T><Pizza x={0} y={-22} r={116} /></> : (
                [0, 1, 2].map((i) => { const y = -176 + i * 124, hot = i === 1 ? v.pick ?? 0 : 0; return <g key={i}><rect x={-150} y={y - 54} width={300} height={108} rx={26} fill={alpha(N.yellow, 0.06 + 0.16 * hot)} stroke={mixHex(N.ink3, N.yellow, hot)} strokeWidth={4 + 3 * hot} /><Pizza x={-88} y={y} r={39} spin={i * 25} opacity={i === 1 ? 1 : 1 - 0.5 * (v.pick ?? 0)} /><path d={`M-28 ${y - 13} h130 M-28 ${y + 17} h${[80, 104, 64][i]}`} stroke={N.ink2} strokeWidth={13} opacity={0.35 + 0.35 * hot} {...ROUND} /></g>; })
              )}
              {v.screen === 'pick' ? <g transform="translate(0 230)"><rect x={-146} y={-58} width={292} height={116} rx={34} fill="none" stroke={N.ink3} strokeWidth={5} strokeDasharray="16 14" /><T x={0} y={2} size={56} fill={N.ink2}>Pick one</T></g>
                : <g transform={`translate(0 230) scale(${1 - 0.07 * tap})`}><rect x={-146} y={-58} width={292} height={116} rx={34} fill={mixHex(N.blue, '#ffffff', 0.25 * tap)} /><T x={0} y={2} size={62} weight={780} fill="#04101f">Pay $20</T></g>}
              {tap > 0.01 && <circle cx={60} cy={238} r={34 + 60 * tap} fill="none" stroke={N.ink} strokeWidth={9} opacity={1 - tap * 0.6} />}
            </>
          )}
          {v.screen === 'spin' && <><T x={0} y={-198} size={62}>Paying</T><circle r={92} cy={6} fill="none" stroke={alpha(N.ink3, 0.4)} strokeWidth={22} /><path d="M0 -86 A92 92 0 0 1 92 6" fill="none" stroke={N.wait} strokeWidth={22} strokeLinecap="round" transform={`rotate(${v.spin ?? 0} 0 6)`} /></>}
          {v.screen === 'timeout' && <><circle r={92} cy={-92} fill={alpha(N.wait, 0.13)} stroke={N.wait} strokeWidth={13} /><path d="M0 -146 V-92 L38 -66" fill="none" stroke={N.wait} strokeWidth={14} {...ROUND} />{two('Payment', 'timed out', 78, N.ink)}</>}
          {v.screen === 'paid' && <><circle r={96} cy={-50} fill={alpha(N.ok, 0.16)} stroke={N.ok} strokeWidth={13} /><path d="M-42 -48 L-12 -16 L46 -86" fill="none" stroke={N.ok} strokeWidth={17} {...ROUND} /><T x={0} y={130} size={70} fill={N.ok}>Paid</T></>}
          {v.screen === 'call' && <><circle r={100} cy={-70} fill={alpha(N.blue, 0.2)} stroke={N.blue} strokeWidth={9} /><Icon name="handset" x={0} y={-70} size={112} color={N.ink} w={7} />{two('Pizza', 'shop', 100, N.ink)}</>}
          {v.screen === 'dead' && <><Icon name="handset" x={0} y={-110} size={112} color={N.ink3} w={7} />{[-1, 0, 1].map((i) => <circle key={i} cx={i * 62} cy={60} r={19} fill={N.ink} />)}<T x={0} y={170} size={60} fill={N.ink2}>silence</T></>}
        </g>
      </g>
    </g>
  );
};

// PayRetry (TASK-041): the drawings and the places. Phone, Payment Service with its notebook, bank statement, the key. Colours as in EP06:
// phone blue, Payment Service purple, mint = OK, amber = waiting or timeout, coral = only the second charge. A key has its own colour AND its own shape.
import React from 'react';
import { alpha } from '../fixtures/Look';
import { EASE, FONT, ramp } from '../fixtures/Polish';
import { interWidth, monoWidth } from '../theme/textWidth';
import { mixHex } from './color';

export const PAY = {
  bg: ['#0d1c3c', '#08101f', '#04070d'], ink: '#f2f6ff', ink2: '#aebbd6', ink3: '#5f7096', surface: '#0a1526', surface2: '#101f38',
  phone: '#3b9dff', service: '#9b7bff', bank: '#aebbd6', ok: '#5ff0b4', wait: '#ffc247', bad: '#ff6b5e', keys: ['#35dcff', '#ff86d3'], dark: '#06101f',
} as const;
export type Rect = { x: number; y: number; w: number; h: number };

// ── the places: they never change ───────────────────────────────────────────────────────────────────────
/** everything that travels goes straight up and down here */
export const LANE = 309;
export const PHONE: Rect = { x: 150, y: 345, w: 318, h: 415 };
export const SERVICE: Rect = { x: 144, y: 905, w: 792, h: 275 };
export const BANK: Rect = { x: 144, y: 1300, w: 792, h: 248 };
/** beside the phone: what the app holds (pizza, clock, key) */
export const SLOT = { cx: 712, cy: 545, key: 446, tag: 574, label: 676 } as const;
export const BUTTON = { y: 686, w: 278, h: 82 } as const;
/** where a request meets its key */
export const JOIN_Y = 832;
export const PORT_Y = 955;
export const bookY = (row: number) => 1050 + row * 82;
export const lineY = (row: number) => 1417 + row * 78;
export const DISC_X = 198;

export const TAG = { size: 44, h: 74, pad: 10, icon: 58, gap: 6, end: 14 } as const;
export const tagWidth = (name: string) => TAG.pad + TAG.icon + TAG.gap + monoWidth(name, TAG.size) + TAG.end;
export const BALL = 48;
/** the middle of a tag beside a ball on the lane, and in the notebook */
export const tagAtJoin = (name: string) => LANE + BALL + 10 + tagWidth(name) / 2;
export const BOOK_X = SERVICE.x + 22;
export const tagInBook = (name: string) => BOOK_X + tagWidth(name) / 2;
export const RESULT = { text: 'paid $20', size: 44 } as const;
export const resultWidth = () => interWidth(RESULT.text, RESULT.size, 700);
/** left edge of "paid $20" in the notebook, right-aligned */
export const RESULT_X = SERVICE.x + SERVICE.w - 26 - resultWidth();

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const ROUND = { strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
export const pop = (f: number, at: number, d = 14) => ramp(f, at, d, EASE.overshoot);
export const on = (f: number, at: number, d = 14) => ramp(f, at, d, EASE.out);
export const off = (f: number, at: number, d = 12) => 1 - ramp(f, at, d, EASE.swift);
export const bump = (f: number, at: number, len = 40) => (f >= at && f < at + len ? Math.sin((Math.PI * (f - at)) / len) : 0);

export const T: React.FC<{ x: number; y: number; size: number; children: React.ReactNode; fill?: string; weight?: number; anchor?: 'start' | 'middle' | 'end'; mono?: boolean; opacity?: number }> = ({ x, y, size, children, fill = PAY.ink, weight = 700, anchor = 'middle', mono, opacity = 1 }) => (
  <text x={x} y={y + size * 0.04} fontSize={size} fontWeight={weight} fill={fill} textAnchor={anchor} dominantBaseline="central" fontFamily={mono ? FONT.mono : FONT.sans} opacity={opacity}>{children}</text>
);
const Glow: React.FC<{ r: Rect; rx: number; color: string; k: number }> = ({ r, rx, color, k }) => k <= 0.01 ? null : (
  <g fill="none" stroke={color}>{[[44, 0.05], [30, 0.07], [18, 0.1], [9, 0.16]].map(([w, o]) => <rect key={w} x={r.x} y={r.y} width={r.w} height={r.h} rx={rx} strokeWidth={w} opacity={o * k} />)}</g>
);
/** a softly filled rounded box that glows while it is active */
export const Panel: React.FC<{ id: string; r: Rect; color: string; active?: number; rx?: number }> = ({ id, r, color, active = 0, rx = 38 }) => (
  <g>
    <defs><linearGradient id={`pay-${id}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={color} stopOpacity={0.24} /><stop offset="1" stopColor={color} stopOpacity={0.08} /></linearGradient></defs>
    <rect x={r.x + 4} y={r.y + 16} width={r.w - 8} height={r.h} rx={rx} fill="#000" opacity={0.28} />
    <Glow r={r} rx={rx} color={color} k={0.25 + 0.75 * active} />
    <rect x={r.x} y={r.y} width={r.w} height={r.h} rx={rx} fill={PAY.surface} />
    <rect x={r.x} y={r.y} width={r.w} height={r.h} rx={rx} fill={`url(#pay-${id})`} />
    <rect x={r.x} y={r.y} width={r.w} height={r.h} rx={rx} fill={color} opacity={0.09 * active} />
    <rect x={r.x} y={r.y} width={r.w} height={r.h} rx={rx} fill="none" stroke={color} strokeWidth={lerp(4, 6.5, active)} />
    <path d={`M${r.x + rx} ${r.y + 6} H${r.x + r.w - rx}`} stroke="#fff" strokeWidth={2.5} opacity={0.14} {...ROUND} />
  </g>
);
export const Check: React.FC<{ x: number; y: number; s?: number; color?: string; w?: number; k?: number }> = ({ x, y, s = 1, color = PAY.dark, w = 8, k = 1 }) => (
  <path d={`M${x - 15 * s} ${y + 1 * s} l${11 * s} ${12 * s} l${20 * s} ${-24 * s}`} fill="none" stroke={color} strokeWidth={w * s} strokeDasharray={60 * s} strokeDashoffset={60 * s * (1 - k)} {...ROUND} />
);

/** the key. Key 1 has a round head, key 2 a square one, so "same" and "new" can be seen without reading. About 300 × 130 at s = 1, middle at (x, y) */
export const Key: React.FC<{ x: number; y: number; s: number; idx: number; turn?: number; color?: string; glow?: number }> = ({ x, y, s, idx, turn = 0, color, glow = 0 }) => {
  const c = color ?? PAY.keys[idx], hi = mixHex(c, '#ffffff', 0.5);
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${turn.toFixed(2)}) scale(${s.toFixed(4)})`}>
      {glow > 0.01 && !color && <ellipse rx={290} ry={175} fill={`url(#payKeyGlow${idx})`} opacity={glow} />}
      <g fill={c}>
        {idx === 0 ? <path fillRule="evenodd" d="M-88 -64 A64 64 0 1 0 -88 64 A64 64 0 1 0 -88 -64 Z M-100 -24 A24 24 0 1 1 -100 24 A24 24 0 1 1 -100 -24 Z" />
          : <path fillRule="evenodd" d="M-138 -60 H-42 A12 12 0 0 1 -30 -48 V48 A12 12 0 0 1 -42 60 H-138 A12 12 0 0 1 -150 48 V-48 A12 12 0 0 1 -138 -60 Z M-122 -24 V24 H-76 V-24 Z" />}
        <rect x={-34} y={-15} width={184} height={30} rx={10} />
        {idx === 0 ? <><rect x={72} y={0} width={28} height={52} rx={7} /><rect x={118} y={0} width={28} height={64} rx={7} /></> : <><rect x={60} y={0} width={24} height={64} rx={7} /><rect x={92} y={0} width={24} height={42} rx={7} /><rect x={124} y={0} width={24} height={64} rx={7} /></>}
      </g>
      <path d={idx === 0 ? 'M-138 -18 A52 52 0 0 1 -88 -52 M-26 -7 H140' : 'M-138 -48 H-44 M-26 -7 H140'} fill="none" stroke={hi} strokeWidth={8} opacity={0.8} {...ROUND} />
    </g>
  );
};
/** the key on its tag, with its name: the same thing beside the phone, on a request and in the notebook. Middle at (x, y) */
export const KeyTag: React.FC<{ x: number; y: number; name: string; idx: number; opacity?: number; s?: number; lit?: number }> = ({ x, y, name, idx, opacity = 1, s = 1, lit = 0 }) => {
  const w = tagWidth(name), c = PAY.keys[idx], x0 = -w / 2, r = { x: x0, y: -TAG.h / 2, w, h: TAG.h };
  return opacity <= 0.01 ? null : (
    <g opacity={opacity} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(3)})`}>
      <Glow r={r} rx={22} color={c} k={lit} />
      <rect {...{ x: r.x, y: r.y, width: r.w, height: r.h }} rx={22} fill={mixHex(PAY.surface, c, 0.2 + 0.14 * lit)} stroke={c} strokeWidth={4 + 2 * lit} />
      <Key x={x0 + TAG.pad + TAG.icon / 2} y={-3} s={0.2} idx={idx} />
      <T x={x0 + TAG.pad + TAG.icon + TAG.gap} y={0} size={TAG.size} anchor="start" mono fill={PAY.ink}>{name}</T>
    </g>
  );
};

/** the payment on its way: a glowing ball with $20 */
export const Ball: React.FC<{ x: number; y: number; s?: number; opacity?: number; color?: string; f: number }> = ({ x, y, s = 1, opacity = 1, color = PAY.phone, f }) => opacity <= 0.01 ? null : (
  <g opacity={opacity} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(s * (1 + 0.02 * Math.sin(f / 5))).toFixed(3)})`}>
    <circle r={BALL * 2.1} fill="url(#payBallGlow)" opacity={0.85 + 0.15 * Math.sin(f / 7)} />
    <circle r={BALL} fill={color} stroke="#fff" strokeWidth={5} /><path d="M-30 -22 A38 38 0 0 1 6 -38" stroke="#fff" strokeWidth={6} opacity={0.6} fill="none" {...ROUND} />
    <T x={0} y={0} size={42} weight={800} fill="#fff">$20</T>
  </g>
);
export const ANSWER_W = 296;
/** the answer. `breaking` 0 → 1: it comes apart into pieces that drift on and fade (grey: a lost message, not a second charge) */
export const Answer: React.FC<{ x: number; y: number; breaking?: number; opacity?: number; s?: number }> = ({ x, y, breaking = 0, opacity = 1, s = 1 }) => {
  const c = mixHex(PAY.ok, PAY.ink3, Math.min(1, breaking * 1.6)), body = (
    <g><rect x={-ANSWER_W / 2} y={-40} width={ANSWER_W} height={80} rx={40} fill={mixHex(PAY.surface, c, 0.3)} stroke={c} strokeWidth={5} /><Check x={-104} y={0} s={1.05} color={c} /><T x={26} y={0} size={44}>{RESULT.text}</T></g>
  );
  if (opacity <= 0.01 || breaking >= 1) return null;
  if (breaking <= 0.001) return <g opacity={opacity} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s})`}><rect x={-ANSWER_W / 2 - 50} y={-90} width={ANSWER_W + 100} height={180} rx={90} fill="url(#payOkGlow)" />{body}</g>;
  const n = 6, w = ANSWER_W / n + 2, u = EASE.out(breaking);
  return (
    <g opacity={opacity * (1 - EASE.smooth(breaking))} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s})`}>
      {Array.from({ length: n * 2 }, (_, i) => {
        const col = i % n, row = Math.floor(i / n), dx = (col - (n - 1) / 2) * 26 * u, dy = (row ? 1 : -1) * (14 + 16 * ((i * 7) % 5) / 4) * u, x0 = -ANSWER_W / 2 + col * (ANSWER_W / n) - 1;
        return <g key={i} transform={`translate(${dx.toFixed(1)} ${dy.toFixed(1)}) rotate(${(((i * 37) % 34) - 17) * u} ${x0 + w / 2} ${row ? 20 : -20})`}><clipPath id={`payBit${i}`}><rect x={x0} y={row ? 0 : -46} width={w} height={46} /></clipPath><g clipPath={`url(#payBit${i})`}>{body}</g></g>;
      })}
    </g>
  );
};

/** one pizza from above, radius r */
export const PizzaPie: React.FC<{ x: number; y: number; r: number; turn?: number; opacity?: number; steam?: number; /** how much of the steam shows, 0 to 1 */ steamO?: number }> = ({ x, y, r, turn = 0, opacity = 1, steam, steamO = 1 }) => opacity <= 0.01 ? null : (
  <g opacity={opacity} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(r / 100).toFixed(4)})`}>
    <ellipse cy={20} rx={112} ry={106} fill="#000" opacity={0.32} />
    <g transform={`rotate(${turn.toFixed(2)})`}>
      <circle r={100} fill="#c98a45" /><circle r={99} fill="none" stroke="#e4ad69" strokeWidth={4} /><circle r={85} fill="#b9452f" /><circle r={80} fill="#f5d27c" />
      {[[-38, -36, 15], [26, -46, 14], [52, 6, 15], [16, 46, 14], [-34, 36, 15], [2, -4, 15], [-60, 2, 11]].map(([a, b, q], i) => <g key={i}><circle cx={a} cy={b} r={q} fill="#c43f2e" /><circle cx={a - 4} cy={b - 4} r={q * 0.35} fill="#e56a50" /></g>)}
      {[[-14, -58, 20], [40, -20, 70], [-10, 26, -30], [44, 40, 10], [-52, -14, 50]].map(([a, b, t], i) => <ellipse key={i} cx={a} cy={b} rx={9} ry={4.5} fill="#4f9d4a" transform={`rotate(${t} ${a} ${b})`} />)}
      {[0, 45, 90, 135].map((a) => <path key={a} d="M-97 0 H97" stroke="#9c6a2e" strokeWidth={2.6} opacity={0.75} transform={`rotate(${a + 12})`} />)}
    </g>
    <ellipse cx={-28} cy={-38} rx={46} ry={26} fill="#fff" opacity={0.13} />
    {steam !== undefined && steamO > 0.01 && [-34, 4, 42].map((q, i) => { const u = (((steam / 70 + i * 0.37) % 1) + 1) % 1; return <path key={i} d={`M${q} ${-70 - 70 * u} q-14 -14 0 -28 q14 -14 0 -28`} stroke="#fff" strokeWidth={6} opacity={0.34 * steamO * Math.sin(Math.PI * u)} fill="none" {...ROUND} />; })}
  </g>
);

/** the waiting clock: a ring that runs out; `out` 0 → 1 = the time is up */
export const Timer: React.FC<{ x: number; y: number; left: number; out: number; opacity: number; f: number }> = ({ x, y, left, out, opacity, f }) => {
  const R = 118, L = 2 * Math.PI * R, shake = out > 0 && out < 1 ? 9 * Math.sin(f * 2.2) * (1 - out) : 0, a = (1 - left) * Math.PI * 2 - Math.PI / 2;
  return opacity <= 0.01 ? null : (
    <g opacity={opacity} transform={`translate(${(x + shake).toFixed(1)} ${y}) scale(${(1 + 0.08 * bump(out, 0, 1)).toFixed(3)})`}>
      <circle r={210} fill="url(#payWaitGlow)" opacity={0.4 + 0.6 * out} />
      <circle r={R} fill={mixHex(PAY.surface, PAY.wait, 0.22 * out)} stroke={PAY.ink3} strokeOpacity={0.5} strokeWidth={20} />
      <circle r={R} fill="none" stroke={PAY.wait} strokeWidth={20} strokeDasharray={L} strokeDashoffset={L * (1 - Math.max(left, out))} transform="rotate(-90)" {...ROUND} />
      <path d={`M0 0 L${(Math.cos(a) * 74).toFixed(1)} ${(Math.sin(a) * 74).toFixed(1)} M0 0 V-44`} stroke={PAY.wait} strokeWidth={13} fill="none" {...ROUND} /><circle r={12} fill={PAY.wait} />
    </g>
  );
};

export const PayDefs: React.FC = () => (
  <defs>
    {([['payKeyGlow0', PAY.keys[0], 0.5], ['payKeyGlow1', PAY.keys[1], 0.5], ['payBallGlow', PAY.phone, 0.75], ['payOkGlow', PAY.ok, 0.35], ['payWaitGlow', PAY.wait, 0.3]] as const).map(([id, c, o]) => (
      <radialGradient key={id} id={id}><stop offset="0" stopColor={c} stopOpacity={o} /><stop offset="0.45" stopColor={c} stopOpacity={o * 0.42} /><stop offset="1" stopColor={c} stopOpacity={0} /></radialGradient>
    ))}
  </defs>
);
export const tint = alpha;

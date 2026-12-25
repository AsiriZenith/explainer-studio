// Things of lesson 3.2, flat lines: a message on a light card with its shouted words, a loudness meter, a tray with a pile, a clinic, an apple, a pear, a thought cloud, a magnet, a steering wheel. For use in other components.
// The red of the apples is not the failure colour: it is also the colour of a shouted word, because both are the thing that all examples share. A failure is still rose, with ✗ and a dashed edge.
import React from 'react';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette, type Palette } from '../theme/palette';
import { interWidth, wrapInter } from '../theme/textWidth';
import { creamOf } from './cakeThings';
import { mixHex } from './color';
import { ROUND, lerp } from './flowShared';
import type { ExamplePicName } from './codeModel';
import { CARD_PAD, SORT, cardWords, loudWord, type Pile } from './exampleModel';
import { SvgText } from './zonesShared';

type At = { x: number; y: number; s?: number; opacity?: number };
export const place = (x: number, y: number, s = 1, r = 0) => `translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${s.toFixed(4)})${r ? ` rotate(${r.toFixed(2)})` : ''}`;
export const APPLE_RED = '#d8323c';
export const PEAR_GREEN = '#a8c85c';
export const labelTone = (c: Palette, l: Pile) => (l === 'urgent' ? c.code.keyword : c.structure);

/** a label like a stamp, centred on (x, y) */
export const Label: React.FC<At & { text: string; tone: string; size?: number; k?: number }> = ({ x, y, s = 1, opacity = 1, text, tone, size = 40, k = 1 }) => {
  const c = usePalette(), w = interWidth(text, size, 700) + size * 1.2, h = size * 1.55; return k * opacity <= 0.01 ? null : <g opacity={opacity * Math.min(1, k)} transform={place(x, y, s * (0.75 + 0.25 * k))}><rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill={mixHex(tone, c.bg[2], 0.72)} stroke={tone} strokeWidth={5} /><SvgText x={0} y={2} size={size} weight={700} fill={c.ink} halo={false}>{text}</SvgText></g>;
};
/** a message on light paper, its top left corner at (x, y). `typed` = how many letters are there; `red` = the shouted words light up; `lit` = one part gets a teal band */
export const MsgCard: React.FC<At & { w: number; h: number; text: string; size: number; line: number; typed?: number; red?: number; lit?: Array<{ part: string; k: number; /** a quiet blue band, not the key part */ soft?: boolean }>; label?: { text: Pile; k: number }; edge?: string; dash?: boolean; hot?: number; dim?: number; flip?: number }> = ({ x, y, s = 1, opacity = 1, w, h, text, size, line, typed = Infinity, red = 0, lit = [], label, edge, dash, hot = 0, dim = 0, flip = 1 }) => {
  const c = usePalette(), paper = mixHex(creamOf(c), c.bg[2], 0.55 * dim), ink = c.bg[2], ws = cardWords(text, size, w - 2 * CARD_PAD), n = ws[ws.length - 1].line + 1, y0 = (h - (n - 1) * line) / 2 - (label ? 10 : 0);
  return opacity <= 0.01 ? null : (
    <g opacity={opacity} transform={`${place(x + (w * s) / 2, y + (h * s) / 2, s)} scale(${Math.max(0.01, flip).toFixed(4)} 1) translate(${-w / 2} ${-h / 2})`}>
      <rect width={w} height={h} rx={24} fill={paper} stroke={edge ?? mixHex(c.structure, c.activeHi, hot)} strokeWidth={6 + 3 * hot} strokeDasharray={dash ? '22 15' : undefined} />
      {lit.map((q, j) => { const a = text.indexOf(q.part), b = a + q.part.length, hit = ws.filter((v) => v.from >= a && v.from < b), rows = [...new Set(hit.map((v) => v.line))]; return a < 0 || q.k <= 0.01 ? null : <g key={j}>{rows.map((l) => { const r = hit.filter((v) => v.line === l), x0 = r[0].x, x1 = r[r.length - 1].x + r[r.length - 1].w; return <rect key={l} x={CARD_PAD + x0 - 10} y={y0 + l * line - size * 0.66} width={(x1 - x0 + 20) * Math.min(1, q.k)} height={size * 1.32} rx={12} fill={q.soft ? c.structure : c.active} opacity={q.soft ? 0.35 : 0.75} />; })}</g>; })}
      {ws.map((v, i) => { const show = Math.max(0, Math.min(v.word.length, Math.round(typed - v.from))), loud = loudWord(v.word) ? red : 0, yy = y0 + v.line * line; return show <= 0 ? null : <g key={i}>{loud > 0.01 && <rect x={CARD_PAD + v.x - 8} y={yy - size * 0.62} width={v.w + 16} height={size * 1.24} rx={10} fill={APPLE_RED} opacity={Math.min(1, loud)} />}<SvgText x={CARD_PAD + v.x} y={yy + 2} size={size} weight={700} anchor="start" fill={mixHex(ink, '#ffffff', loud)} halo={false}>{v.word.slice(0, show)}</SvgText></g>; })}
      {label && <Label x={w - 104} y={h - 2} text={label.text} tone={labelTone(c, label.text)} size={38} k={label.k} />}
    </g>);
};
/** a small closed message, centred on (x, y), 96 wide: two strips of text */
export const MiniMsg: React.FC<At & { turn?: number; loud?: boolean }> = ({ x, y, s = 1, opacity = 1, turn = 0, loud = false }) => { const c = usePalette(); return opacity <= 0.01 ? null : <g opacity={opacity} transform={place(x, y, s, turn)}><rect x={-48} y={-32} width={96} height={64} rx={11} fill={creamOf(c)} stroke={c.structure} strokeWidth={5} /><path d="M -30 -10 h 58 M -30 12 h 36" stroke={loud ? APPLE_RED : c.bg[2]} strokeWidth={9} strokeLinecap="round" opacity={loud ? 1 : 0.5} /></g>; };
/** a letter tray with its name in front, (x, base) = the middle of its foot; `n` cards lie in it */
export const Tray: React.FC<{ x: number; base: number; w: number; h: number; name: string; tone: string; n: number; size: number; hot?: number; k?: number }> = ({ x, base, w, h, name, tone, n, size, hot = 0, k = 1 }) => {
  const c = usePalette(), top = base - h; return k <= 0.01 ? null : (
    <g opacity={Math.min(1, k)} transform={`translate(0 ${(40 * (1 - k)).toFixed(2)})`} {...ROUND}>
      <path d={`M ${x - w / 2 + 14} ${top + 8} V ${top - 46} M ${x + w / 2 - 14} ${top + 8} V ${top - 46}`} stroke={tone} strokeWidth={9} />
      {Array.from({ length: n }, (_, i) => { const dx = [0, 9, -7, 4, -11, 6, -3][i % 7]; return <rect key={i} x={x - w / 2 + 32 + dx} y={top - 8 - i * SORT.tray.step} width={w - 64} height={SORT.tray.step + 5} rx={5} fill={mixHex(creamOf(c), c.structure, i % 2 ? 0.18 : 0)} stroke={c.bg[2]} strokeWidth={3.5} />; })}
      <rect x={x - w / 2} y={top} width={w} height={h} rx={18} fill={mixHex(tone, c.bg[2], 0.74 - 0.2 * hot)} stroke={tone} strokeWidth={6 + 3 * hot} /><SvgText x={x} y={top + h / 2 + 3} size={size} weight={700} fill={c.ink} halo={false}>{name}</SvgText>
    </g>);
};
/** the y of the top of a pile with n cards */
export const pileTop = (n: number) => SORT.tray.base - SORT.tray.h - 8 - Math.max(0, n - 1) * SORT.tray.step;
/** a small clinic with a sign, the middle of its foot at (x, base), 700 wide and 560 high */
export const Clinic: React.FC<{ x: number; base: number; name: string; opacity?: number; s?: number; hot?: number }> = ({ x, base, name, opacity = 1, s = 1, hot = 0 }) => {
  const c = usePalette(), wall = mixHex(c.structure, c.bg[2], 0.68), glass = mixHex(c.activeSoft, c.activeHi, 0.25 + 0.4 * hot); return opacity <= 0.01 ? null : (
    <g opacity={opacity} transform={place(x, base, s)} stroke={c.ink} strokeWidth={7} {...ROUND}><rect x={-350} y={-400} width={700} height={400} rx={10} fill={wall} /><path d="M -374 -400 H 374" strokeWidth={18} />
      <rect x={-220} y={-560} width={440} height={142} rx={20} fill={mixHex(c.structure, c.bg[2], 0.35)} /><g transform="translate(-148 -489)"><circle r={42} fill={c.ink} strokeWidth={0} /><path d="M 0 -22 V 22 M -22 0 H 22" stroke={c.active} strokeWidth={15} /></g><g stroke="none"><SvgText x={46} y={-486} size={60} weight={700} fill={c.ink} halo={false}>{name}</SvgText></g>
      {[-290, 170].map((q) => <g key={q}><rect x={q} y={-318} width={120} height={120} rx={10} fill={glass} /><path d={`M ${q + 60} -318 v 120 M ${q} -258 h 120`} strokeWidth={5} /></g>)}
      <rect x={-104} y={-296} width={208} height={296} rx={10} fill={c.bg[2]} /><path d="M 0 -296 V 0" strokeWidth={6} /><path d="M -18 -146 v 40 M 18 -146 v 40" strokeWidth={8} /><rect x={-88} y={-280} width={74} height={108} rx={8} fill={glass} strokeWidth={5} /><rect x={14} y={-280} width={74} height={108} rx={8} fill={glass} strokeWidth={5} /></g>);
};
/** an apple with its middle at (x, y), 220 wide; `ring` = a ring around it */
export const Apple: React.FC<At & { ring?: number; turn?: number }> = ({ x, y, s = 1, opacity = 1, ring = 0, turn = 0 }) => {
  const c = usePalette(); return opacity <= 0.01 ? null : <g opacity={opacity} transform={place(x, y, s, turn)} {...ROUND}>
    {ring > 0.01 && <circle r={120} cy={2} fill="none" stroke={APPLE_RED} strokeWidth={10} strokeDasharray="754" strokeDashoffset={754 * (1 - ring)} transform="rotate(-90)" />}
    <path d="M 0 -62 C -36 -96 -110 -78 -110 0 C -110 66 -62 110 -24 104 Q 0 97 24 104 C 62 110 110 66 110 0 C 110 -78 36 -96 0 -62 Z" fill={APPLE_RED} stroke={c.bg[2]} strokeWidth={6} /><path d="M -34 -64 Q 0 -40 34 -64" fill="none" stroke={c.bg[2]} strokeWidth={6} /><path d="M 0 -56 Q -2 -92 14 -112" fill="none" stroke={c.ink} strokeWidth={10} /><path d="M 14 -92 Q 44 -128 84 -108 Q 58 -76 14 -92 Z" fill={PEAR_GREEN} stroke={c.bg[2]} strokeWidth={5} /><path d="M -80 -8 Q -80 -46 -54 -56" fill="none" stroke="#ffffff" strokeWidth={11} opacity={0.6} /></g>;
};
/** a pear with its middle at (x, y), 210 wide and 290 high */
export const Pear: React.FC<At & { turn?: number }> = ({ x, y, s = 1, opacity = 1, turn = 0 }) => {
  const c = usePalette(); return opacity <= 0.01 ? null : <g opacity={opacity} transform={place(x, y, s, turn)} {...ROUND}><path d="M 0 -122 C -44 -122 -56 -86 -58 -52 C -62 -8 -106 14 -106 70 C -106 124 -58 146 0 142 C 58 146 106 124 106 70 C 106 14 62 -8 58 -52 C 56 -86 44 -122 0 -122 Z" fill={PEAR_GREEN} stroke={c.bg[2]} strokeWidth={6} /><path d="M 0 -118 Q -4 -148 10 -164" fill="none" stroke={c.ink} strokeWidth={10} /><path d="M 8 -146 Q 40 -176 74 -156 Q 48 -128 8 -146 Z" fill={mixHex(PEAR_GREEN, c.bg[2], 0.25)} stroke={c.bg[2]} strokeWidth={5} /><path d="M -74 66 Q -72 28 -50 10" fill="none" stroke="#ffffff" strokeWidth={11} opacity={0.6} /><path d="M 30 60 v 3 M 52 92 v 3 M 8 100 v 3 M 48 30 v 3" stroke={mixHex(PEAR_GREEN, c.bg[2], 0.5)} strokeWidth={8} /></g>;
};
/** a thought cloud, centred on (x, y), with two small circles that lead to `tail`; `red` 0..1 fills it from below */
export const Cloud: React.FC<{ x: number; y: number; w: number; h: number; k: number; tail: { x: number; y: number }; id: string; red?: number; edge?: string; children?: React.ReactNode }> = ({ x, y, w, h, k, tail, id, red = 0, edge, children }) => {
  const c = usePalette(), e = edge ?? c.ink2, by = y + h / 2; return k <= 0.01 ? null : <g opacity={Math.min(1, k)}>{[0.32, 0.74].map((t, i) => <circle key={t} cx={lerp(x + 60, tail.x, t)} cy={lerp(by, tail.y, t)} r={19 - 7 * i} fill={c.surface} stroke={e} strokeWidth={6} />)}
    <g transform={place(x, y, 0.9 + 0.1 * k)}><clipPath id={id}><rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2.1} /></clipPath><rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2.1} fill={c.surface} />{red > 0.01 && <rect clipPath={`url(#${id})`} x={-w / 2} y={h / 2 - h * red} width={w} height={h * red} fill={mixHex(APPLE_RED, c.bg[2], 0.35)} />}<rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2.1} fill="none" stroke={e} strokeWidth={7} />{children}</g></g>;
};
/** a speaker with waves and seven bars, its left edge at (x, y = the middle); `level` 0..1 */
export const Meter: React.FC<{ x: number; y: number; level: number; f: number; k?: number; s?: number }> = ({ x, y, level, f, k = 1, s = 1 }) => {
  const c = usePalette(), tone = mixHex(c.structure, APPLE_RED, Math.min(1, level * 1.4)); return k <= 0.01 ? null : <g opacity={Math.min(1, k)} transform={place(x, y, s)} {...ROUND}><path d="M 0 -22 H 26 L 62 -52 V 52 L 26 22 H 0 Z" fill={mixHex(c.structure, c.bg[2], 0.3)} stroke={c.ink} strokeWidth={6} />
    {Array.from({ length: 7 }, (_, i) => { const on = level * 7 > i + 0.2, h = 34 + 15 * i, live = on ? 1 + 0.1 * Math.sin(f / 4 + i * 1.3) * Math.min(1, level * 1.5) : 1; return <rect key={i} x={96 + i * 46} y={(-h * live) / 2} width={30} height={h * live} rx={9} fill={on ? tone : 'none'} stroke={on ? tone : c.structure} strokeWidth={4} opacity={on ? 1 : 0.45} />; })}</g>;
};
/** a horseshoe magnet that opens to the right, its middle at (x, y), 460 wide; `pull` 0..1 = lines in front of it */
export const Magnet: React.FC<At & { pull?: number; f?: number }> = ({ x, y, s = 1, opacity = 1, pull = 0, f = 0 }) => {
  const c = usePalette(); return opacity <= 0.01 ? null : <g opacity={opacity} transform={place(x, y, s)} {...ROUND}><path d="M 230 -230 H 0 A 230 230 0 0 0 0 230 H 230 V 100 H 0 A 100 100 0 0 1 0 -100 H 230 Z" fill={mixHex(c.structure, c.bg[2], 0.3)} stroke={c.ink} strokeWidth={8} /><path d="M 146 -230 H 230 V -100 H 146 Z M 146 100 H 230 V 230 H 146 Z" fill={c.ink} stroke={c.ink} strokeWidth={8} />
    {pull > 0.01 && [0, 1, 2].map((i) => { const t = ((f / 34 + i / 3) % 1), xx = 470 - 190 * t; return <path key={i} d={`M ${xx} -150 q 34 150 0 300`} fill="none" stroke={c.active} strokeWidth={9} opacity={pull * Math.sin(Math.PI * t)} />; })}</g>;
};
/** a steering wheel, centred on (x, y) */
export const Wheel: React.FC<At & { r: number; turn: number }> = ({ x, y, r, turn, opacity = 1 }) => { const c = usePalette(); return opacity <= 0.01 ? null : <g opacity={opacity} transform={place(x, y, 1, turn)} fill="none" {...ROUND}><circle r={r} stroke={c.ink} strokeWidth={34} /><circle r={r} stroke={mixHex(c.structure, c.bg[2], 0.35)} strokeWidth={20} /><path d={`M ${-r + 14} 0 H ${r - 14} M 0 0 V ${r - 14}`} stroke={c.ink} strokeWidth={26} /><circle r={36} fill={mixHex(c.structure, c.bg[2], 0.35)} stroke={c.ink} strokeWidth={8} /></g>; };
/** soft fog in flat ovals over a field, centred on (x, y) */
export const Fog: React.FC<{ x: number; y: number; w: number; h: number; k: number; f: number }> = ({ x, y, w, h, k, f }) => { const c = usePalette(), tone = mixHex(c.structure, c.ink, 0.45); return k <= 0.01 ? null : <g>{Array.from({ length: 9 }, (_, i) => { const row = i % 3, dx = 34 * Math.sin(f / 46 + i * 1.1); return <ellipse key={i} cx={x + w * [-0.3, 0.02, 0.32][Math.floor(i / 3)] + dx + [0, 40, -30][row]} cy={y + h * [-0.28, 0.02, 0.3][row]} rx={w * 0.27} ry={h * 0.17} fill={tone} opacity={k * [0.42, 0.5, 0.36][(i + row) % 3]} />; })}</g>; };

/** small pictures beside code (CodePanel `pics`) for lesson 3.2; `t` = frames since the picture came */
export const ExamplePic: React.FC<{ x: number; y: number; w: number; h: number; what: ExamplePicName; t: number }> = ({ x, y, w, h, what, t }) => {
  const c = usePalette(), cx = x + w / 2, cy = y + h / 2, k = ramp(t, 4, 18, EASE.overshoot), pair = (loud: boolean, label: Pile) => <g><g opacity={ramp(t, 0, 14, EASE.out)}><Meter x={cx - 142} y={y + 124} level={loud ? 1 : 0.2} f={t} s={0.69} /></g><path d={`M ${cx} ${y + 196} V ${lerp(y + 196, y + 262, ramp(t, 8, 14, EASE.out))} m -20 -20 l 20 20 l 20 -20`} fill="none" stroke={c.ink2} strokeWidth={9} {...ROUND} opacity={ramp(t, 8, 10, EASE.out)} /><Label x={cx} y={y + 322} text={label} tone={labelTone(c, label)} size={52} k={ramp(t, 14, 16, EASE.overshoot)} /></g>;
  if (what === 'quieturgent') return pair(false, 'urgent');
  if (what === 'loudnormal') return pair(true, 'normal');
  if (what === 'pair') return <g>{[0, 1, 2].map((i) => { const q = ramp(t, 4 + 10 * i, 18, EASE.out), yy = y + 82 + 126 * i, l = (['urgent', 'normal', 'urgent'] as const)[i]; return <g key={i} opacity={q} transform={`translate(0 ${(24 * (1 - q)).toFixed(2)})`}><MiniMsg x={cx - 112} y={yy} s={1.08} /><path d={`M ${cx - 46} ${yy} h 26 m -13 -13 l 13 13 l -13 13`} fill="none" stroke={c.ink2} strokeWidth={7} {...ROUND} /><Label x={cx + 78} y={yy} text={l} tone={labelTone(c, l)} size={34} /></g>; })}</g>;
  if (what === 'health') { const b = 1 + 0.06 * Math.max(0, Math.sin(t / 5)); return <g transform={place(cx, cy + 6, 1.5 * (0.7 + 0.3 * k) * b)} opacity={Math.min(1, k)} {...ROUND}><path d="M 0 74 C -120 -10 -84 -88 -34 -78 Q -10 -74 0 -48 Q 10 -74 34 -78 C 84 -88 120 -10 0 74 Z" fill={mixHex(c.code.keyword, c.bg[2], 0.45)} stroke={c.code.keyword} strokeWidth={7} /><path d="M -62 -6 H -26 L -12 -34 L 8 24 L 22 -6 H 62" fill="none" stroke={c.ink} strokeWidth={8} strokeDasharray="230" strokeDashoffset={(230 * (1 - ramp(t, 10, 30, EASE.linear))).toFixed(1)} /></g>; }
  // ownbox: the real message drops into its own box
  const d = ramp(t, 6, 24, EASE.out); return <g {...ROUND}><path d={`M ${cx - 128} ${cy - 10} V ${cy + 142} H ${cx + 128} V ${cy - 10}`} fill={mixHex(c.active, c.bg[2], 0.78)} stroke={c.active} strokeWidth={9} /><MiniMsg x={cx} y={lerp(cy - 150, cy + 62, d)} s={1.9} opacity={Math.min(1, 3 * d)} /><path d={`M ${cx - 128} ${cy + 142} H ${cx + 128}`} stroke={c.active} strokeWidth={12} /></g>;
};
/** the text of a bubble, broken into lines */
export const linesOf = (t: string, size: number, max: number) => wrapInter(t, size, max, 700);

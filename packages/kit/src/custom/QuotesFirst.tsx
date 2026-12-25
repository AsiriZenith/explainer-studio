// QuotesFirst: a long document runs past. First the sentences that match come out as quotes, then the answer grows from them. A quote is always one of the document's own sentences.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { creamOf } from './cakeThings';
import { mixHex } from './color';
import { ROUND, bump, lerp } from './flowShared';
import { QUOTES, quoteWindows, rowOf, type QuotesFirstProps } from './groundModel';
import { NoDot, QuoteSlip } from './groundThings';
import { Badge, Clerk } from './hotelThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => quoteWindows(props as unknown as QuotesFirstProps);
const soft = (f: number, at: number, len: number) => ramp(f, at, len, EASE.smooth);

export const QuotesFirst: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as QuotesFirstProps, f = useCurrentFrame(), c = usePalette(), Q = QUOTES, D = Q.doc, cream = creamOf(c), dark = c.bg[2], top = D.y + D.head, rows = Math.max(D.long, rowOf(p.doc.lines.length)), dk = ramp(f, p.doc.at, 18, EASE.out);
  // the document runs down once and comes back to the place of the first quote
  const first = rowOf(p.quotes.items[0].no - 1), last = rowOf(p.quotes.items[1].no - 1), home = Math.max(0, ((first + last) / 2 - (D.h - D.head) / D.row / 2 + 0.5) * D.row), far = rows * D.row - (D.h - D.head) + 40, run = soft(f, p.doc.at + 8, Math.max(20, p.doc.until - p.doc.at - 34)), back = soft(f, p.doc.until - 24, 26), scroll = lerp(far * run, home, back), rowY = (r: number) => top + 46 + r * D.row - scroll;
  const box = (b: { x: number; y: number; w: number; h: number }, no: number, name: string, k: number, hot: number, claude: boolean) => k <= 0.01 ? null : <g opacity={k} transform={`translate(${(40 * (1 - k)).toFixed(2)} 0)`} {...ROUND}><rect {...{ x: b.x, y: b.y, width: b.w, height: b.h }} rx={24} fill={claude ? c.claudeSoft : c.surface} stroke={claude ? c.claude : mixHex(c.structure, c.activeHi, hot)} strokeWidth={7 + 4 * hot} /><NoDot x={b.x + 56} y={b.y + 50} no={no} r={32} hot={1} /><SvgText x={b.x + 108} y={b.y + 53} size={54} weight={700} anchor="start" fill={c.ink} halo={false}>{name}</SvgText></g>;
  // while the document stands alone it is in the middle
  const mid = lerp(720 - D.x - D.w / 2, 0, soft(f, p.quotes.at - 24, 26)), ak = ramp(f, p.ask.at, 16, EASE.overshoot), lines = p.ask.text.split('\n');
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <g opacity={dk} transform={`translate(${mid.toFixed(2)} 0)`} {...ROUND}><rect x={D.x} y={D.y} width={D.w} height={D.h} rx={24} fill={cream} stroke={c.structure} strokeWidth={7} /><clipPath id="long-doc"><rect x={D.x + 4} y={top + 2} width={D.w - 8} height={D.h - D.head - 8} rx={18} /></clipPath>
          <g clipPath="url(#long-doc)">{Array.from({ length: rows }, (_, r) => { const i = (r - 3) / 4, s = Number.isInteger(i) ? p.doc.lines[i] : undefined, y = rowY(r), hit = s === undefined ? undefined : p.quotes.items.find((x) => x.no === i + 1), h = hit ? ramp(f, hit.at - 8, 14, EASE.out) : 0; return y < top - 60 || y > D.y + D.h + 60 ? null : s === undefined ? <path key={r} d={`M ${D.x + 40} ${y} h ${(D.w - 80) * [0.94, 0.72, 1, 0.58, 0.86, 0.66, 0.9][r % 7]}`} stroke={dark} strokeWidth={13} opacity={0.22} /> : <g key={r}>{h > 0.01 && <rect x={D.x + 18} y={y - 33} width={(D.w - 36) * h} height={66} rx={12} fill={c.active} opacity={0.5} />}<SvgText x={D.x + 36} y={y + 2} size={D.size} weight={700} anchor="start" fill={dark} halo={false}>{s}</SvgText></g>; })}</g>
          <path d={`M ${D.x + 4} ${top} V ${D.y + 24} Q ${D.x + 4} ${D.y + 4} ${D.x + 24} ${D.y + 4} H ${D.x + D.w - 24} Q ${D.x + D.w - 4} ${D.y + 4} ${D.x + D.w - 4} ${D.y + 24} V ${top} Z`} fill={mixHex(c.structure, dark, 0.35)} /><SvgText x={D.x + D.w / 2} y={D.y + D.head / 2 + 4} size={50} weight={700} fill={c.ink} halo={false}>{p.doc.name}</SvgText></g>
        {box(Q.quotes, 1, p.quotes.name, ramp(f, p.quotes.at, 18, EASE.out), bump(f, p.quotes.pulseAt, 50), false)}{box(Q.answer, 2, p.answer.name, ramp(f, p.answer.at, 18, EASE.out), bump(f, p.answer.pulseAt, 50), true)}
        {/* a quote flies from its place in the document to its card */}
        {p.quotes.items.map((x, i) => { const t = soft(f, x.at, 28), ty = Q.quotes.y + Q.head + 18 + i * 126, fy = rowY(rowOf(x.no - 1)) - 50; return f < x.at ? null : <QuoteSlip key={x.no} x={lerp(D.x + 10, Q.quotes.x + 30, t)} y={lerp(fy, ty, t) - 34 * Math.sin(Math.PI * t)} w={Q.quotes.w - 60} h={106} text={p.doc.lines[x.no - 1]} size={Q.size} hot={Math.max(1 - t, bump(f, p.quotes.pulseAt, 50))} opacity={Math.min(1, 4 * t)} />; })}
        {p.answer.lines.map((l, i) => <SvgText key={i} x={Q.answer.x + 44} y={Q.answer.y + Q.head + 72 + i * 96} size={54} weight={700} anchor="start" fill={c.ink} halo={false}>{l.text.slice(0, Math.round(l.text.length * ramp(f, l.at, 16, EASE.linear)))}</SvgText>)}
        <Badge x={Q.quotes.x + Q.quotes.w - 8} y={Q.quotes.y + 8} is="ok" k={ramp(f, p.quotes.pulseAt, 14, EASE.overshoot)} r={44} /><Badge x={Q.answer.x + Q.answer.w - 8} y={Q.answer.y + 8} is="ok" k={ramp(f, p.answer.pulseAt, 14, EASE.overshoot)} r={44} />
        <Clerk {...Q.claude} m={1} look={-1} opacity={dk} />
        {ak > 0.01 && <g opacity={Math.min(1, ak)} {...ROUND}><rect x={Q.ask.x - Q.ask.w / 2} y={Q.ask.y - Q.ask.h / 2} width={Q.ask.w} height={Q.ask.h} rx={26} fill={mixHex(c.code.keyword, c.surface, 0.74)} stroke={c.code.keyword} strokeWidth={6} />{lines.map((l, i) => <SvgText key={i} x={Q.ask.x} y={Q.ask.y + (i - (lines.length - 1) / 2) * Q.ask.line + 3} size={Q.ask.size} weight={700} fill={c.ink} halo={false}>{l}</SvgText>)}</g>}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

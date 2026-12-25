// TagWrap: examples and the real message run together on one sheet; then every example gets its own pair of tags and the message its own box. Beside it: how many examples, and a question for Claude.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { creamOf } from './cakeThings';
import { WRAP, type TagWrapProps } from './exampleModel';
import { Label, labelTone, linesOf } from './exampleThings';
import { bump, lerp } from './flowShared';
import { Bubble, Clerk } from './hotelThings';
import { frameWindows } from './keyModel';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => frameWindows(props);
const soft = (f: number, at: number, len: number) => ramp(f, at, len, EASE.smooth);

export const TagWrap: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as TagWrapProps, f = useCurrentFrame(), c = usePalette(), W = WRAP, rows = [...p.examples.map((x) => x.text), p.message], H = W.bottom - W.top, gap = 16, bh = (H - 3 * gap) / 4, cream = creamOf(c), sheet = ramp(f, p.at, 18, EASE.out), S = W.side, N = p.count, ck = ramp(f, N.at, 18, EASE.out), ak = ramp(f, p.ask.at, 18, EASE.out), up = soft(f, p.ask.at - 6, 24);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <g transform={`translate(${(364 * (1 - soft(f, N.at - 14, 26))).toFixed(2)} 0)`} style={{ fontVariantLigatures: 'none' }}>
        <rect x={W.x} y={W.top + 40 * (1 - sheet)} width={W.w} height={H} rx={24} fill={cream} opacity={sheet * (1 - soft(f, p.wrapAt, 30))} stroke={c.structure} strokeWidth={6} />
        {rows.map((t, i) => { const last = i === 3, k = soft(f, last ? p.boxAt : p.wrapAt + 9 * i, 24), y1 = W.top + i * (bh + gap), cy = lerp(W.top + H / 2 + (i - 1.5) * W.row, y1 + bh / 2, last ? soft(f, p.wrapAt, 30) : soft(f, p.wrapAt, 26)), tone = last ? c.active : c.structure, tag = last ? p.messageTag : p.tag, on = Math.max(0, 2 * k - 1), end = last ? 0 : bump(f, p.endAt + 7 * i, 44), line = (yy: number, text: string, hot: number) => <g opacity={on}><rect x={W.x} y={yy} width={W.w} height={W.tagH} rx={12} fill={mixHex(c.surface, tone, 0.3 + 0.35 * hot)} stroke={mixHex(tone, c.activeHi, hot)} strokeWidth={5} /><SvgText x={W.x + 34} y={yy + W.tagH / 2} size={W.tagSize} weight={700} mono anchor="start" fill={c.ink} halo={false}>{text}</SvgText></g>; return <g key={i} opacity={sheet}>
          {<rect x={W.x + 6} y={cy - bh / 2 + 10} width={W.w - 12} height={bh - 20} fill={cream} opacity={Math.max(on, soft(f, p.wrapAt, 30))} />}<SvgText x={W.x + 48} y={cy + 2} size={W.size} weight={700} anchor="start" fill={c.bg[2]} halo={false}>{t}</SvgText>{!last && <Label x={W.x + W.w - 94} y={cy} text={p.examples[i].label} tone={labelTone(c, p.examples[i].label)} size={W.label} />}
          {on > 0.01 && line(lerp(cy - 24, y1, k), `<${tag}>`, last ? bump(f, p.boxAt, 60) : 0)}{on > 0.01 && line(lerp(cy - 24, y1 + bh - W.tagH, k), `</${tag}>`, last ? bump(f, p.boxAt, 60) : end)}</g>; })}
        </g>
        {ck > 0.01 && <g opacity={ck} transform={`translate(0 ${lerp(180, 0, up).toFixed(2)})`}>{Array.from({ length: 6 }, (_, i) => { const n = i + 1, inn = n >= N.from && n <= N.to, q = ramp(f, N.at + 4 * i, 14, EASE.out), hot = inn ? ramp(f, N.at + 22, 16, EASE.out) : 0, d = (S.w - 5 * 16) / 6, x = S.x + i * (d + 16); return <g key={i} opacity={q * (inn ? 1 : 1 - 0.55 * ramp(f, N.at + 22, 16, EASE.out))}><rect x={x} y={176 - 26 * hot} width={d} height={132 + 26 * hot} rx={18} fill={mixHex(c.surface, c.active, 0.5 * hot)} stroke={hot > 0.4 ? c.activeHi : c.structure} strokeWidth={hot > 0.4 ? 8 : 5} /><SvgText x={x + d / 2} y={246 - 12 * hot} size={64} weight={700} fill={c.ink} halo={false}>{String(n)}</SvgText></g>; })}<SvgText x={S.x + S.w / 2} y={362} size={46} weight={700} fill={c.ink} opacity={ramp(f, N.at + 22, 16, EASE.out)} halo={false}>{N.text}</SvgText></g>}
        {ak > 0.01 && <g><Clerk x={S.x + S.w / 2} y={720} s={0.6} m={1} look={-1} opacity={ak} /><Bubble x={S.x + S.w / 2} y={518} w={S.w} h={172} k={ak} lines={linesOf(p.ask.text.slice(0, Math.round(p.ask.text.length * ramp(f, p.ask.at, 44, EASE.linear))) || ' ', 46, 560)} size={46} line={60} by="guest" tone="n" /></g>}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

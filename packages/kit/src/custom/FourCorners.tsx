// FourCorners: a real message against a perfect one; then a field, loud or quiet and urgent or normal. Every example flies into its own corner, and being loud stops being the answer.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { CORNER, cornerAt, cornerOf, type FourCornersProps } from './exampleModel';
import { APPLE_RED, Label, Meter, MsgCard, labelTone } from './exampleThings';
import { bump, lerp } from './flowShared';
import { Badge } from './hotelThings';
import { frameWindows } from './keyModel';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => frameWindows(props);
const soft = (f: number, at: number, len: number) => ramp(f, at, len, EASE.smooth);

export const FourCorners: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as FourCornersProps, f = useCurrentFrame(), c = usePalette(), K = CORNER, P = K.pair, D = K.card, out = soft(f, p.first.until - 8, 20), fk = ramp(f, p.field.at, 24, EASE.out), clue = ramp(f, p.clue.at, 18, EASE.out), no = ramp(f, p.clue.noAt, 14, EASE.overshoot), good = ramp(f, p.first.real.at + 16, 14, EASE.overshoot), bad = ramp(f, p.first.perfect.at + 16, 14, EASE.overshoot), wait = ramp(f, p.first.at, 18, EASE.out);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {out < 0.99 && <g opacity={1 - out}>
          {[0, 1].map((i) => <rect key={i} x={i ? 1920 - 96 - P.w : 96} y={P.y} width={P.w} height={P.h} rx={24} fill="none" stroke={c.structure} strokeWidth={6} strokeDasharray="22 15" opacity={0.6 * wait * (1 - ramp(f, [p.first.real.at, p.first.perfect.at][i], 14, EASE.out))} />)}
          <SvgText x={960} y={P.y + P.h / 2} size={150} weight={700} fill={c.ink2} opacity={wait * (1 - ramp(f, p.first.real.at - 14, 12, EASE.out))} halo={false}>?</SvgText>
          <MsgCard x={96 - 60 * (1 - ramp(f, p.first.real.at, 20, EASE.out))} y={P.y} w={P.w} h={P.h} text={p.first.real.text} size={P.size} line={P.line} opacity={ramp(f, p.first.real.at, 20, EASE.out)} typed={p.first.real.text.length * ramp(f, p.first.real.at, 32, EASE.linear)} edge={good > 0.4 ? c.ok : undefined} hot={0.4 * good} /><Badge x={96 + P.w - 10} y={P.y + 8} is="ok" k={good} r={52} />
          <g opacity={ramp(f, p.first.perfect.at, 20, EASE.out)} transform={`translate(${(60 * (1 - ramp(f, p.first.perfect.at, 20, EASE.out))).toFixed(2)} 0)`}><rect x={1920 - 96 - P.w - 0} y={P.y} width={P.w} height={P.h} rx={24} fill={c.surface} /><MsgCard x={1920 - 96 - P.w} y={P.y} w={P.w} h={P.h} text={p.first.perfect.text} size={P.size} line={P.line} dim={0.85 * bad + 0.1} edge={bad > 0.4 ? c.ink3 : undefined} dash={bad > 0.4} />{[[60, 56], [P.w - 60, 60], [P.w - 64, P.h - 58], [64, P.h - 60]].map(([dx, dy], i) => { const t = 0.55 + 0.45 * Math.sin(f / 9 + i * 1.6), x = 1920 - 96 - P.w + dx, y = P.y + dy; return <path key={i} d={`M ${x} ${y - 26 * t} v ${52 * t} M ${x - 26 * t} ${y} h ${52 * t}`} stroke={c.code.string} strokeWidth={8} strokeLinecap="round" />; })}</g>
          <SvgText x={96 + P.w / 2} y={P.y + P.h + 66} size={58} weight={700} fill={c.activeHi} opacity={good} halo={false}>{p.first.name}</SvgText><SvgText x={1920 - 96 - P.w / 2} y={P.y + P.h + 66} size={58} weight={700} fill={c.ink2} opacity={bad} halo={false}>{p.first.perfectName}</SvgText></g>}
        {fk > 0.01 && <g opacity={fk}>
          {[0, 1].map((i) => <g key={i}><Meter x={K.x + i * (K.w + K.gap) + 118} y={K.y - 46} level={i ? 0.2 : 1} f={f} s={0.5} /><SvgText x={K.x + i * (K.w + K.gap) + 350} y={K.y - 44} size={K.head} weight={700} anchor="start" fill={c.ink} halo={false}>{i ? 'quiet' : 'loud'}</SvgText><Label x={202} y={K.y + i * (K.h + K.gap) + K.h / 2} text={i ? 'normal' : 'urgent'} tone={labelTone(c, i ? 'normal' : 'urgent')} size={K.head} /></g>)}
          {[0, 1, 2, 3].map((i) => { const q = cornerAt({ col: i % 2, row: i > 1 ? 1 : 0 }), k = ramp(f, p.field.at + 5 * i, 18, EASE.out), hot = i % 2 === 0 ? no : 0; return <rect key={i} x={q.x} y={q.y} width={K.w} height={K.h} rx={24} fill={mixHex(c.surface, labelTone(c, i > 1 ? 'normal' : 'urgent'), 0.14)} stroke={mixHex(labelTone(c, i > 1 ? 'normal' : 'urgent'), c.activeHi, hot)} strokeWidth={5 + 4 * hot} opacity={k} />; })}</g>}
        {p.cards.map((x, i) => { const q = cornerAt(cornerOf(x)), t = soft(f, x.at, 26), k = ramp(f, x.at, 10, EASE.out), tx = q.x + (K.w - D.w) / 2, ty = q.y + (K.h - D.h) / 2; return k <= 0.01 ? null : <MsgCard key={i} x={lerp(960 - D.w / 2, tx, t)} y={lerp(900, ty, t)} w={D.w} h={D.h} text={x.text} size={D.size} line={D.line} opacity={k} red={ramp(f, x.at + 18, 14, EASE.out)} hot={Math.max(bump(f, x.at + 14, 40), cornerOf(x).col === 0 ? bump(f, p.clue.at, 60) : 0)} />; })}
        {clue > 0.01 && (() => { const q = cornerAt({ col: 0, row: 0 }), y = K.y + K.h + K.gap / 2, x = q.x + K.w / 2; return <g opacity={clue} transform={`translate(${x} ${y}) scale(${(0.85 + 0.15 * clue).toFixed(3)})`}><rect x={-230} y={-39} width={460} height={78} rx={39} fill={mixHex(APPLE_RED, c.bg[2], 0.35 + 0.4 * no)} stroke={no > 0.4 ? c.fail : c.ink2} strokeWidth={7} strokeDasharray={no > 0.4 ? '22 15' : undefined} /><SvgText x={0} y={3} size={50} weight={700} fill="#ffffff" halo={false}>{p.clue.text}</SvgText><Badge x={232} y={0} is="fail" k={no} r={44} /></g>; })()}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

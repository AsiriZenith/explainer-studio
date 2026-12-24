// ReasonLight: one word, "because". A rule alone lights one small spot; with its reason the light grows and covers things nobody wrote down.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { LIGHT, THING_AT, isLit, lightAt, type LitKind, type ReasonLightProps } from './cakeModel';
import { Speaker } from './cakeThings';
import { mixHex } from './color';
import { ROUND, bump, lerp } from './flowShared';
import { Badge, Clerk } from './hotelThings';
import { interWidth } from '../theme/textWidth';
import { frameWindows } from './keyModel';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => frameWindows(props);
const soft = (f: number, at: number, len: number) => ramp(f, at, len, EASE.smooth);

/** a thing that sounds strange when it is read aloud, its middle at (0, 0) */
const Thing: React.FC<{ kind: LitKind; on: number }> = ({ kind, on }) => {
  const c = usePalette(), k = mixHex(mixHex(c.ink2, c.bg[2], 0.25), c.ink, on), box = { fill: mixHex(c.bg[2], c.surface, on), stroke: k, strokeWidth: 5 };
  if (kind === 'dots') return <g fill={k}>{[-52, 0, 52].map((x) => <circle key={x} cx={x} cy={0} r={19} />)}</g>;
  if (kind === 'link') return <g><rect x={-222} y={-42} width={444} height={84} rx={42} {...box} /><SvgText x={0} y={2} size={38} weight={600} mono fill={k} halo={false}>https://…/p?id=83</SvgText></g>;
  if (kind === 'table') return <g><rect x={-92} y={-66} width={184} height={132} rx={12} {...box} /><path d="M -92 -22 H 92 M -92 22 H 92 M -30 -66 V 66 M 32 -66 V 66" stroke={k} strokeWidth={5} /></g>;
  if (kind === 'emoji') return <g fill="none" stroke={k} strokeWidth={8} {...ROUND}><circle r={64} fill={box.fill} /><path d="M -24 -18 v 10 M 24 -18 v 10 M -30 18 Q 0 46 30 18" /></g>;
  return <g><rect x={-104} y={-44} width={208} height={88} rx={14} {...box} /><SvgText x={0} y={2} size={36} weight={700} mono fill={k} halo={false}>{kind === 'code' ? '{ x: 1 }' : 'approx.'}</SvgText></g>;
};
export const ReasonLight: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as ReasonLightProps, f = useCurrentFrame(), c = usePalette(), G = LIGHT, U = G.rule, R = G.reason;
  const slot = ramp(f, p.word.slotAt, 18, EASE.out) * (1 - soft(f, p.word.until, 20)), wk = ramp(f, p.word.at, 18, EASE.overshoot), ww = interWidth(p.word.text, G.word, 700) + 150, rk = ramp(f, p.rule.at, 20, EASE.out), ck = ramp(f, p.claude.at, 20, EASE.out), lk = ramp(f, p.light.at, 20, EASE.out), t = EASE.smooth(lightAt(p.light, f)), join = ramp(f, p.reason.joinAt, 16, EASE.overshoot), re = ramp(f, p.reason.at, 20, EASE.out), vk = ramp(f, p.voice.at, 20, EASE.out), stuck = ramp(f, p.voice.stuckAt, 14, EASE.out), knows = ramp(f, p.claude.knowsAt, 14, EASE.out), guess = ramp(f, p.claude.guessAt, 14, EASE.overshoot) * (1 - knows);
  const rx = lerp(G.small[0], G.big[0], t) * lk, ry = lerp(G.small[1], G.big[1], t) * lk, pulse = Math.max(0, ...p.pulses.map((a) => bump(f, a, 50))), cx = U.x + U.w / 2;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {slot > 0.01 && p.word.pulses.map((a, i) => { const t = (f - a) / 50; return t <= 0 || t >= 1 ? null : [0, 1].map((j) => <rect key={`${i}-${j}`} x={960 - ww / 2 - (40 + 70 * j) * t} y={360 - (40 + 70 * j) * t} width={ww + 2 * (40 + 70 * j) * t} height={300 + 2 * (40 + 70 * j) * t} rx={46 + 40 * t} fill="none" stroke={c.activeHi} strokeWidth={7} opacity={slot * (1 - t)} />); })}
        {slot > 0.01 && <g opacity={slot} transform={`translate(960 510) scale(${(1 + 0.02 * Math.sin(f / 16)).toFixed(4)})`}><rect x={-ww / 2} y={-150} width={ww} height={300} rx={46} fill={mixHex(c.bg[2], c.activeSoft, wk)} stroke={mixHex(c.ink2, c.activeHi, wk)} strokeWidth={8} strokeDasharray={wk > 0.5 ? undefined : '26 20'} />{wk > 0.01 ? <g opacity={Math.min(1, wk)} transform={`scale(${(0.8 + 0.2 * wk).toFixed(3)})`}><SvgText x={0} y={4} size={G.word} weight={700} fill={c.activeHi} halo={false}>{p.word.text}</SvgText></g> : <SvgText x={0} y={6} size={170} weight={700} fill={c.ink2} halo={false}>?</SvgText>}</g>}
        {rk > 0.01 && <g opacity={rk}><rect x={U.x} y={U.y} width={U.w} height={U.h} rx={24} fill={c.surface} stroke={mixHex(c.structure, c.activeHi, pulse)} strokeWidth={6 + 3 * pulse} /><SvgText x={cx} y={U.y + U.h / 2 + 3} size={U.size} weight={700} fill={c.ink} halo={false}>{p.rule.text}</SvgText></g>}
        {re > 0.01 && <g opacity={re} transform={`translate(0 ${(40 * (1 - re)).toFixed(2)})`}><rect x={U.x} y={R.y} width={U.w} height={R.h} rx={24} fill={c.activeSoft} stroke={c.activeHi} strokeWidth={6 + 3 * pulse} /><SvgText x={cx} y={R.y + R.h / 2 + 3} size={R.size} weight={700} fill={c.ink} halo={false}>{p.reason.text}</SvgText></g>}
        {join > 0.01 && <g opacity={Math.min(1, join)} transform={`translate(${cx} ${G.join.y}) scale(${(0.8 + 0.2 * join).toFixed(3)})`}><rect x={-128} y={-40} width={256} height={80} rx={40} fill={c.bg[2]} stroke={c.activeHi} strokeWidth={6} /><SvgText x={0} y={2} size={G.join.size} weight={700} fill={c.activeHi} halo={false}>{p.word.text}</SvgText></g>}
        {lk > 0.01 && <g opacity={Math.min(1, 2 * lk)}><ellipse cx={G.cx} cy={G.cy} rx={rx * 1.0} ry={ry} fill={mixHex(c.bg[2], c.activeSoft, 0.95)} stroke={c.activeHi} strokeWidth={6} /></g>}
        {rk > 0.01 && p.things.map((q) => { const [x, y] = THING_AT[q.kind], on = isLit(q.kind, t) && lk > 0.5 ? 1 : 0, mark = ramp(f, q.kind === 'dots' ? p.light.at + 14 : q.at, 14, EASE.overshoot), hot = bump(f, q.at, 40); return <g key={q.kind} opacity={rk * (on ? 1 : 0.85)} transform={`translate(${x} ${y}) scale(${(1 + 0.08 * hot).toFixed(3)})`}><Thing kind={q.kind} on={on} />{mark > 0.01 && <path d={`M ${-(q.kind === 'link' ? 236 : q.kind === 'emoji' ? 78 : 116)} 26 L ${lerp(-(q.kind === 'link' ? 236 : 116), q.kind === 'link' ? 236 : q.kind === 'emoji' ? 78 : 116, Math.min(1, mark))} -26`} stroke={c.activeHi} strokeWidth={10} strokeLinecap="round" />}</g>; })}
        {ck > 0.01 && <g opacity={ck}><Clerk x={G.claude.x} y={G.claude.y} s={G.claude.s} m={1} look={0.9} />{guess > 0.01 && <g opacity={Math.min(1, guess)} transform={`translate(${G.claude.x + 128} ${G.claude.y - 72}) rotate(${(6 * Math.sin(f / 10)).toFixed(2)})`}><circle r={46} fill={c.bg[2]} stroke={c.claude} strokeWidth={6} /><SvgText x={0} y={4} size={62} weight={700} fill={c.ink} halo={false}>?</SvgText></g>}</g>}
        {vk > 0.01 && <g opacity={vk}><Speaker x={G.voice.x} y={G.voice.y} s={1.15} f={f} on={1 - bump(f, p.voice.stuckAt, 60)} /><Badge x={G.voice.x + 96} y={G.voice.y - 86} is="fail" k={stuck * (1 - knows)} r={36} /></g>}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

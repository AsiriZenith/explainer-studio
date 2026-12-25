// ReplySplit: one reply of Claude has two parts, a text and a request for a tool. The code takes only the text, shows it to the user and hangs up. The request falls on the floor, and nobody goes to the database.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { wrapInter } from '../theme/textWidth';
import { CodeBot } from './bankThings';
import { mixHex } from './color';
import { Walker } from './doorThings';
import { ROUND, bump, lerp } from './flowShared';
import { Badge, Clerk } from './hotelThings';
import { SPLIT, splitWindows, type ReplySplitProps } from './toolModel';
import { DataTank, Headset } from './toolThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => splitWindows(props as unknown as ReplySplitProps);
const soft = (f: number, at: number, len: number) => ramp(f, at, len, EASE.smooth);

export const ReplySplit: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as ReplySplitProps, f = useCurrentFrame(), c = usePalette(), S = SPLIT, K = S.card, P = S.phone, k = (a: number, n = 20) => ramp(f, a, n, EASE.out), cy = S.floor - 254 * S.claude.s, by = S.floor - 254 * S.code.s;
  const take = soft(f, p.takeAt, S.fly), show = soft(f, p.showAt, S.fly), hang = ramp(f, p.hangAt, 14, EASE.overshoot), fall = ramp(f, p.fallAt, 34, EASE.exit), lie = ramp(f, p.fallAt + 30, 14, EASE.overshoot), none = k(p.nobodyAt, 24), wait = f > p.hangAt ? 0.5 + 0.5 * Math.sin(f / 9) : 0;
  const lines = wrapInter(p.text.text, S.bubble.size, P.w - 84, 700), bh = lines.length * S.bubble.line + 34, bub = { x: P.x + 22, y: P.y + 124, w: P.w - 44, h: bh };
  // the text: beside Claude → over the code → into the phone
  const tx = lerp(lerp(K.x, S.code.x, take), bub.x + bub.w / 2, show), ty = lerp(lerp(K.ys[0], 300, take), bub.y + bub.h / 2, show), tw = lerp(K.w, 440, take) * (1 - 0.35 * show), tk = k(p.text.at, 16), shown = ramp(f, p.showAt + S.fly - 8, 14, EASE.out), gone = ramp(f, p.showAt + S.fly - 20, 12, EASE.out);
  // the request: beside Claude → a step towards the code, nobody takes it → on the floor
  const step = soft(f, p.takeAt + 8, 26), ax = lerp(K.x, S.fallen.x, 0.5 * step + 0.5 * fall), ay = lerp(K.ys[1], S.fallen.y, fall), ar = 9 * fall - 3 * bump(f, p.fallAt + 30, 24), bad = lie > 0.5;
  const cable = `M ${S.claude.x + 92} ${cy + 6} C ${S.claude.x + 210} ${cy + 60} ${S.code.x - 260} ${by + 80} ${S.code.x - 98} ${by + 6}`;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <path d={`M 96 ${S.floor} H 1824`} stroke={c.structure} strokeWidth={9} {...ROUND} />
        {/* the line between Claude and the code, until somebody hangs up */}
        <path d={cable} fill="none" stroke={hang > 0.5 ? c.fail : c.activeHi} strokeWidth={8} strokeDasharray={hang > 0.5 ? '16 16' : undefined} opacity={k(p.code.at) * (1 - 0.35 * hang)} {...ROUND} />
        {/* the database nobody visits */}
        <g opacity={k(p.tool.at) * (0.55 + 0.45 * none)}><DataTank x={S.tool.x - S.tool.w / 2} y={S.floor - 232} w={S.tool.w} base={S.floor} /></g><Badge x={(S.code.x + 130 + S.tool.x - S.tool.w / 2 - 22) / 2} y={S.floor - 34} is="fail" k={ramp(f, p.nobodyAt, 14, EASE.overshoot)} r={36} />
        <SvgText x={S.tool.x} y={S.name} size={46} weight={700} fill={mixHex(c.ink2, c.ink, none)} opacity={k(p.tool.at)} halo={false}>{p.tool.name}</SvgText>
        <Clerk x={S.claude.x} y={cy} s={S.claude.s} m={1} look={0.9} worry={0.9 * none} opacity={k(p.claude.at)} /><Headset x={S.claude.x} y={cy} s={S.claude.s} claude={1} hot={0.8 * wait} opacity={k(p.claude.at)} /><SvgText x={S.claude.x} y={S.name} size={46} weight={700} fill={c.claudeText} opacity={k(p.claude.at)} halo={false}>{p.claude.name}</SvgText>
        <CodeBot x={S.code.x} y={by} s={S.code.s} hot={Math.max(bump(f, p.takeAt + 20, 40), bump(f, p.showAt, 30))} opacity={k(p.code.at)} /><SvgText x={S.code.x} y={S.name} size={46} weight={700} fill={c.activeHi} opacity={k(p.code.at)} halo={false}>{p.code.name}</SvgText>
        <Badge x={S.code.x - 104} y={by + 6} is="fail" k={hang * (1 - Math.min(1, lie))} r={40} />
        {/* the user's phone */}
        <g opacity={k(p.user.at)} {...ROUND}><rect x={P.x} y={P.y} width={P.w} height={P.h} rx={40} fill={c.surface} stroke={c.ink} strokeWidth={9} /><path d={`M ${P.x} ${P.y + 92} H ${P.x + P.w}`} stroke={c.structure} strokeWidth={5} /><SvgText x={P.x + P.w / 2} y={P.y + 50} size={40} weight={700} fill={c.ink} halo={false}>{p.chat}</SvgText>
          {shown > 0.01 && <g opacity={shown}><rect {...{ x: bub.x, y: bub.y, width: bub.w, height: bub.h }} rx={24} fill={c.claudeSoft} />{lines.map((l, i) => <SvgText key={i} x={bub.x + 24} y={bub.y + 17 + S.bubble.line * (i + 0.5) + 1} size={S.bubble.size} weight={700} anchor="start" fill={c.ink} halo={false}>{l}</SvgText>)}</g>}
          {f > p.hangAt && [0, 1, 2].map((i) => <circle key={i} cx={bub.x + 34 + i * 38} cy={bub.y + bub.h + 56} r={11} fill={c.ink2} opacity={0.3 + 0.7 * Math.max(0, Math.sin((f - i * 7) / 9))} />)}</g>
        <Walker x={S.user.x} y={S.floor} s={S.user.s} hair="long" tone="b" side={-1} arm={0.75} happy={0.6 - 0.7 * none} opacity={k(p.user.at)} /><SvgText x={S.user.x} y={S.name} size={46} weight={700} fill={c.ink} opacity={k(p.user.at)} halo={false}>{p.user.name}</SvgText>
        {/* the two parts of the reply */}
        {tk > 0.01 && gone < 0.99 && <g opacity={tk * (1 - gone)} transform={`translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${(tw / K.w).toFixed(4)})`} {...ROUND}><rect x={-K.w / 2} y={-K.h / 2} width={K.w} height={K.h} rx={22} fill={c.claudeSoft} stroke={c.claude} strokeWidth={7} /><SvgText x={-K.w / 2 + 26} y={-30} size={K.head} weight={600} mono anchor="start" fill={c.claudeText} halo={false}>{p.text.head}</SvgText><SvgText x={-K.w / 2 + 26} y={26} size={K.size} weight={700} anchor="start" fill={c.ink} halo={false}>{p.text.text}</SvgText></g>}
        {(() => { const a = k(p.ask.at, 16); return a <= 0.01 ? null : <g opacity={a} transform={`translate(${ax.toFixed(2)} ${ay.toFixed(2)}) rotate(${ar.toFixed(2)}) scale(${(1 - 0.18 * fall).toFixed(3)})`} {...ROUND}><rect x={-K.w / 2 + 60 * fall} y={-K.h / 2} width={K.w - 120 * fall} height={K.h} rx={22} fill={mixHex(c.claudeSoft, c.surface, 0.5 * lie)} stroke={bad ? c.fail : c.claude} strokeWidth={8} strokeDasharray={bad ? '20 14' : undefined} /><SvgText x={-K.w / 2 + 26 + 60 * fall} y={-30} size={K.head} weight={600} mono anchor="start" fill={c.claudeText} halo={false}>{p.ask.head}</SvgText><SvgText x={-K.w / 2 + 26 + 60 * fall} y={26} size={K.size} weight={700} mono anchor="start" fill={c.ink} halo={false}>{p.ask.text}</SvgText><Badge x={K.w / 2 - 60 * fall - 6} y={-K.h / 2 + 4} is="fail" k={lie} r={40} /></g>; })()}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

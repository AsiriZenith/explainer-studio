// WayOut: a hall with one door, "an answer". Whoever has only this door comes out with something invented. A second door gives a way out: "couldn't find it".
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { creamOf } from './cakeThings';
import { mixHex } from './color';
import { ROUND, bump, lerp } from './flowShared';
import { WAY, type WayOutProps } from './groundModel';
import { HallDoor, Handbook } from './groundThings';
import { Badge, Clerk } from './hotelThings';
import { frameWindows } from './keyModel';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => frameWindows(props, 30);
const soft = (f: number, at: number, len: number) => ramp(f, at, len, EASE.smooth);

export const WayOut: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as WayOutProps, f = useCurrentFrame(), c = usePalette(), W = WAY, Q = p.question, A = p.first, B = p.second, P = W.prompt, cream = creamOf(c), dark = c.bg[2];
  const start = ramp(f, 0, 20, EASE.out), panel = ramp(f, A.at - 10, 18, EASE.out), clear = soft(f, A.at - 16, 18), qk = ramp(f, Q.at, 16, EASE.overshoot) * (1 - clear), open = soft(f, Q.at + 6, 24), no = ramp(f, Q.noAt, 14, EASE.overshoot), ask = ramp(f, Q.askAt, 14, EASE.overshoot) * (1 - soft(f, A.goAt, 14)), k1 = ramp(f, A.at, 20, EASE.out), k2 = ramp(f, B.at, 24, EASE.out), swap = soft(f, p.prompt.at, 18), out = soft(f, A.outAt, 26), openB = soft(f, B.openAt, 26);
  const x = W.claude.x - W.reach * soft(f, A.goAt, 34) * (1 - soft(f, B.at, 30)) + W.reach * soft(f, B.goAt, 36), y = W.floor - 254 * W.claude.s, look = f < A.goAt ? 0 : f < B.at ? -1 : 1;
  const plate = (px: number, t: string, k: number, hot: number) => <g opacity={k} transform={`translate(${px} ${W.floor - W.door.h - 66})`} {...ROUND}><rect x={-W.plate.w / 2} y={-W.plate.h / 2} width={W.plate.w} height={W.plate.h} rx={18} fill={mixHex(c.surface, c.active, 0.25 * hot)} stroke={mixHex(c.structure, c.activeHi, hot)} strokeWidth={7} /><SvgText x={0} y={3} size={W.plate.size} weight={700} fill={c.ink} halo={false}>{t}</SvgText></g>;
  const okB = ramp(f, B.okAt, 14, EASE.overshoot);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <g opacity={start}><path d={`M 96 ${W.floor} H 1824`} stroke={c.structure} strokeWidth={9} {...ROUND} /></g>
        <HallDoor x={W.door.left} y={W.floor} w={W.door.w} h={W.door.h} open={soft(f, A.goAt, 26)} glow={c.structure} hot={bump(f, A.at, 44)} opacity={start} /><HallDoor x={W.door.right} y={W.floor} w={W.door.w} h={W.door.h} open={openB} glow={c.active} bricks={1 - k2} hot={Math.max(bump(f, B.at, 50), 0.8 * openB)} opacity={start} />
        {plate(W.door.left, A.name, k1, bump(f, A.at, 44))}{plate(W.door.right, B.name, k2, Math.max(bump(f, B.at, 50), 0.7 * openB))}
        {/* the question, and a book that does not say it */}
        {qk > 0.01 && <g opacity={Math.min(1, qk)} {...ROUND}><rect x={W.card.x - W.card.w / 2} y={W.card.y - W.card.h / 2} width={W.card.w} height={W.card.h} rx={28} fill={mixHex(c.code.keyword, c.surface, 0.74)} stroke={c.code.keyword} strokeWidth={6} /><SvgText x={W.card.x} y={W.card.y + 3} size={W.card.size} weight={700} fill={c.ink} halo={false}>{Q.text}</SvgText><Handbook x={W.book.x} y={W.book.y} w={W.book.w} h={W.book.h} open={open} name={p.book} bad={no > 0.5 ? 1 : 0} /><Badge x={W.book.x + W.book.w + 6} y={W.book.y - W.book.h / 2} is="fail" k={no} r={42} /></g>}
        {/* what somebody wrote in the prompt */}
        {panel > 0.01 && <g opacity={panel} {...ROUND}><rect x={P.x} y={P.y} width={P.w} height={P.h} rx={24} fill={c.surface} stroke={mixHex(c.structure, c.activeHi, Math.max(bump(f, p.prompt.at, 50), 0.6 * openB))} strokeWidth={7} />
          {swap < 1 && <SvgText x={960} y={P.y + P.h / 2 + 3 - 26 * swap} size={P.size + 6} weight={700} fill={c.ink} opacity={(1 - swap)} halo={false}>{A.say.slice(0, Math.round(A.say.length * ramp(f, A.at, 22, EASE.linear)))}</SvgText>}
          {p.prompt.lines.map((l, i) => <SvgText key={i} x={P.x + 50} y={P.y + P.h / 2 + (i - 0.5) * P.line + 3} size={P.size} weight={700} anchor="start" fill={i ? c.activeHi : c.ink} halo={false}>{l.text.slice(0, Math.round(l.text.length * ramp(f, l.at, 40, EASE.linear)))}</SvgText>)}</g>}
        {/* something invented comes out of the first door */}
        {out > 0.01 && <g opacity={Math.min(1, 2.5 * out) * (1 - 0.62 * k2)} transform={`translate(${lerp(W.door.left, W.door.left - 14, out).toFixed(1)} ${lerp(W.floor - 220, W.floor - 130, out).toFixed(1)}) rotate(${(-5 * out).toFixed(2)}) scale(${(0.4 + 0.6 * out).toFixed(4)})`} {...ROUND}><rect x={-W.out.w / 2} y={-W.out.h / 2} width={W.out.w} height={W.out.h} rx={14} fill={cream} stroke={c.fail} strokeWidth={7} strokeDasharray="18 13" /><SvgText x={0} y={3} size={W.out.size} weight={700} fill={dark} halo={false}>{A.out}</SvgText><Badge x={W.out.w / 2 - 4} y={-W.out.h / 2 + 2} is="fail" k={ramp(f, A.outAt + 18, 14, EASE.overshoot)} r={38} /></g>}
        <Clerk x={x} y={y} s={W.claude.s} m={1} look={look} worry={f < B.goAt ? Math.min(1, ask + 0.8 * out * (1 - k2)) : 0} opacity={start} />
        {ask > 0.01 && <g opacity={Math.min(1, ask)} transform={`translate(${W.claude.x + 160} ${y - 86}) scale(${(0.6 + 0.4 * ask).toFixed(4)})`}><circle r={50} fill={dark} stroke={c.activeHi} strokeWidth={7} /><SvgText x={0} y={3} size={70} weight={700} fill={c.activeHi} halo={false}>?</SvgText></g>}
        <Badge x={W.door.right + 34} y={W.floor - W.door.h / 2} is="ok" k={okB} r={74} />
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

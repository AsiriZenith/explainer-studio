// ResultLoop: Claude left, your code right, two lanes between them: the call goes out, the result comes back. Claude only knows what came back.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { interWidth } from '../theme/textWidth';
import { LOOP, loopResultWindows, type ResultLoopProps } from './bankModel';
import { CodeBot } from './bankThings';
import { mixHex } from './color';
import { ROUND, bump, inOut, lerp } from './flowShared';
import { Badge, Bubble, Clerk } from './hotelThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => loopResultWindows(props as unknown as ResultLoopProps);

export const ResultLoop: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as ResultLoopProps, f = useCurrentFrame(), c = usePalette(), A = LOOP.claude, B = LOOP.app, L = LOOP.lane, C = LOOP.card, on = ramp(f, p.at, 22, EASE.out), hot = (w: string) => Math.max(0, ...p.pulses.filter((x) => x.what === w).map((x) => bump(f, x.at, 50))), bk = ramp(f, p.backAt, 20, EASE.out), backHot = Math.max(hot('back'), bump(f, p.backAt, 60)), none = p.none ? inOut(f, p.none.at, p.none.until) : 0;
  const lane = (y: number, dir: 1 | -1, k: number, h: number, bad: number) => <g opacity={k}><rect x={L.x} y={y} width={L.w} height={L.h} rx={L.h / 2} fill={mixHex(c.bg[2], c.structure, 0.16 + 0.16 * h)} stroke={bad > 0.4 ? c.fail : mixHex(c.structure, c.activeHi, h)} strokeWidth={6 + 3 * h} strokeDasharray={bad > 0.4 ? '22 15' : undefined} />{bad < 0.4 && [0, 1, 2, 3, 4, 5, 6].map((i) => { const x = L.x + 96 + i * 110, o = 0.35 + 0.65 * Math.max(0, Math.sin(f / 9 - dir * i * 0.7)); return <path key={i} d={`M ${x - 11 * dir} ${y + L.h / 2 - 20} l ${22 * dir} 20 l ${-22 * dir} 20`} fill="none" stroke={mixHex(c.structure, c.active, 0.6)} strokeWidth={8} opacity={0.75 * o * (1 - none * (dir < 0 ? 1 : 0))} {...ROUND} />; })}</g>;
  const call = ramp(f, p.call.at, LOOP.fly, EASE.smooth), cx = lerp(L.x + C.w / 2 - 90, L.x + L.w - C.w / 2 + 40, call), sunk = ramp(f, p.call.at + LOOP.fly, LOOP.sink, EASE.swift), last = p.results.length - 1;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <g opacity={on}>{lane(L.call, 1, 1, 0, 0)}{lane(L.back, -1, 0.35 + 0.65 * bk, backHot, none)}</g>
        {p.none && none > 0.01 && <SvgText x={L.x + L.w / 2} y={L.back + L.h / 2 + 2} size={L.size} weight={700} fill={c.ink} opacity={none} halo={false}>{p.none.text}</SvgText>}
        {f >= p.call.at - 14 && sunk < 1 && <g opacity={ramp(f, p.call.at - 14, 14, EASE.out) * (1 - sunk)} transform={`translate(${(cx + 60 * sunk).toFixed(2)} ${L.call + L.h / 2})`}><rect x={-C.w / 2} y={-C.h / 2} width={C.w} height={C.h} rx={C.h / 2} fill={mixHex(c.ink, c.structure, 0.08)} stroke={c.claude} strokeWidth={8} /><SvgText x={0} y={2} size={L.size} weight={700} fill={c.bg[2]} halo={false}>{p.call.text}</SvgText></g>}
        {p.results.map((r, i) => { const u = ramp(f, r.at, LOOP.fly, EASE.smooth), next = p.results[i + 1], out = i === last ? 0 : ramp(f, next.at - 4, LOOP.sink, EASE.swift), k = ramp(f, r.at, 10, EASE.out) * (1 - out), x = lerp(L.x + L.w - C.w / 2 + 60, L.x + C.w / 2 + 12, u) - 90 * out, e = r.is === 'ok' ? c.ok : r.is === 'fail' ? c.fail : c.activeHi, tw = interWidth(r.text, C.size, 700); return k <= 0.01 ? null : <g key={i} opacity={k} transform={`translate(${x.toFixed(2)} ${L.back + L.h / 2})`}><rect x={-C.w / 2} y={-C.h / 2} width={C.w} height={C.h} rx={C.h / 2} fill={mixHex(c.surface, e, 0.24)} stroke={e} strokeWidth={7} strokeDasharray={r.is === 'fail' ? '18 13' : undefined} /><SvgText x={-34} y={2} size={C.size} weight={700} fill={c.ink} halo={false}>{r.text}</SvgText>{r.is === 'wait' ? <g transform={`translate(${Math.min(C.w / 2 - 44, tw / 2 + 12)} 0)`} fill="none" stroke={c.activeHi} strokeWidth={7} {...ROUND}><circle r={25} /><path d="M 0 -14 V 1 L 10 8" /></g> : <Badge x={Math.min(C.w / 2 - 44, tw / 2 + 12)} y={0} is={r.is} k={1} r={29} />}</g>; })}
        <Clerk x={A.x} y={A.y + (1 - on) * 30 - 8 * hot('claude')} s={A.s} m={1} look={1} worry={none} opacity={on} /><CodeBot x={B.x} y={B.y} s={B.s} hot={Math.max(hot('app'), bump(f, p.call.at + 34, 40), ...p.results.map((r) => bump(f, r.at - 10, 34)))} opacity={on} />
        <SvgText x={A.x} y={LOOP.name} size={52} weight={700} fill={c.claudeText} opacity={on} halo={false}>{p.claude}</SvgText><SvgText x={B.x} y={LOOP.name} size={52} weight={700} fill={c.activeHi} opacity={on} halo={false}>{p.app}</SvgText>
        {p.says.map((s, i) => { const Q = LOOP.bubble, w = Math.ceil(interWidth(s.text, Q.size, 700)) + 84, k = inOut(f, s.at, s.until), doubt = s.doubtAt === undefined ? 0 : ramp(f, s.doubtAt, 16, EASE.overshoot); return k <= 0.01 ? null : <g key={i}><Bubble x={Q.x + 80 + w / 2} y={Q.y + Q.h / 2} w={w} h={Q.h} k={k} lines={[s.text]} size={Q.size} line={Q.line} by="claude" tail={{ x: A.x + 20, y: A.y - 146 }} ok={s.okAt === undefined ? 0 : ramp(f, s.okAt, 14, EASE.out)} />{doubt > 0.01 && <g opacity={k * Math.min(1, doubt)} transform={`translate(${Q.x + 80 + w + 74} ${Q.y + Q.h / 2}) scale(${(0.6 + 0.4 * doubt).toFixed(3)})`}><circle r={46} fill={c.bg[2]} stroke={c.activeHi} strokeWidth={7} /><SvgText x={0} y={3} size={62} weight={700} fill={c.activeHi} halo={false}>?</SvgText></g>}</g>; })}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

// RoomsFree: a hotel after dark. Its agent says "fully booked", the guest goes away, the plan shows twelve free rooms, the team turns two dials and tries other sentences; the way there lies on the floor, and nobody looks at it.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { interWidth } from '../theme/textWidth';
import { creamOf } from './cakeThings';
import { mixHex } from './color';
import { Walker } from './doorThings';
import { ROUND, bump, inOut, lerp } from './flowShared';
import { Badge, Bubble, Person } from './hotelThings';
import { FREE, HOUSE12, ROOMS, freeCount, freeFrame, freeWindows, type RoomsFreeProps } from './traceModel';
import { BigHotel, DarkStreet, Dial, edgeOf } from './traceThings';
import { Suitcase } from './sessionThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => freeWindows(props as unknown as RoomsFreeProps);

export const RoomsFree: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as RoomsFreeProps, f = useCurrentFrame(), c = usePalette(), on = (at: number, len = 16) => ramp(f, at, len, EASE.out), hot = (at: number, len = 46) => bump(f, at, len), sm = (at: number, len = 26) => ramp(f, at, len, EASE.smooth);
  const cream = creamOf(c), G = HOUSE12.ground, enter = sm(p.agentAt + 6, 50), away = sm(p.leaveAt, 90), gx = lerp(lerp(-160, 290, enter), -260, away), walking = (enter > 0 && enter < 1) || (away > 0 && away < 1);
  const plan = on(p.managerAt) * (1 - on(p.teamAt - 8, 12)), n = freeCount(p.free.at, f), S = FREE.plan, X = FREE.panel, team = on(p.teamAt), aw = interWidth(p.answer.text, FREE.ask, 700) + 76, qw = interWidth(p.ask.text, FREE.ask, 700) + 76, way = sm(p.wayAt, 40), same = inOut(f, p.sameAt, p.wayAt - 4);
  const tries = p.tries, cur = tries.reduce((q, t, i) => (f >= t.at ? i : q), -1), dial = (i: number) => { const base = 0.3 + 0.2 * i, k = sm(p.knobs[i].at, 26), more = tries.reduce((q, t, j) => q + (j % 2 === i % 2 ? 0.16 : -0.1) * sm(t.at, 22), 0); return base + 0.32 * k + more; };
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <g opacity={on(p.at, 20)}><DarkStreet f={f} /><BigHotel f={f} sign={p.sign} agent={on(p.agentAt)} hot={Math.max(hot(p.agentAt, 60), hot(p.answer.at, 50), hot(p.sameAt, 50))} free={{ at: p.free.at, text: p.free.text }} worry={on(p.sameAt) * 0.6} /></g>
        {/* the guest asks and goes away */}
        {away < 1 && <g><Walker x={gx} y={G + 40} s={0.98} hair="long" tone="a" side={away > 0.01 ? -1 : 1} happy={lerp(0.6, -0.8, on(p.answer.at + 20))} step={walking ? f / 4 : 0} /><Suitcase x={gx + (away > 0.01 ? 150 : -150)} y={G + 44} s={1.05} /></g>}
        <Bubble x={150 + qw / 2} y={300} w={qw} h={104} k={inOut(f, p.ask.at, p.leaveAt + 20)} lines={[p.ask.text]} size={FREE.ask} line={60} by="guest" tone="a" tail={{ x: 290, y: 404 }} />
        <Bubble x={980 - aw / 2} y={510} w={aw} h={104} k={inOut(f, p.answer.at, p.managerAt - 4)} lines={[p.answer.text]} size={FREE.ask} line={60} by="claude" tail={{ x: 1040, y: 700 }} />
        <Badge x={gx + 96} y={G - 400} is="fail" k={on(p.leaveAt + 8) * (1 - on(p.managerAt - 10))} r={44} />
        {/* the manager and the plan */}
        {plan > 0.01 && <g opacity={plan}><Walker x={330} y={G + 40} s={0.98} hair="dev" tone="n" side={1} arm={lerp(0.2, 0.9, sm(p.managerAt + 10, 24))} happy={lerp(0.3, -0.5, on(p.free.at + 40))} />
          <g transform={`translate(0 ${(24 * (1 - plan)).toFixed(1)})`} {...ROUND}><rect x={S.x} y={S.y} width={S.w} height={S.h} rx={20} fill={cream} stroke={mixHex(c.structure, c.activeHi, hot(p.free.at, 90))} strokeWidth={8} /><SvgText x={S.x + S.w / 2} y={S.y + 58} size={52} weight={750} fill={c.bg[2]} halo={false}>{p.plan}</SvgText><path d={`M ${S.x + 30} ${S.y + 104} h ${S.w - 60}`} stroke={c.structure} strokeWidth={6} />
            {Array.from({ length: ROOMS }, (_, i) => { const k = ramp(f, freeFrame(p.free.at, i), 10, EASE.out), x = S.x + 40 + (i % 4) * 78, y = S.y + 134 + Math.floor(i / 4) * 78; return <rect key={i} x={x} y={y} width={62} height={62} rx={10} fill={mixHex(mixHex(cream, c.structure, 0.25), c.active, 0.75 * k)} stroke={mixHex(c.structure, c.bg[2], 0.4)} strokeWidth={5} />; })}
            <SvgText x={S.x + S.w / 2} y={S.y + 442} size={118} weight={800} fill={n ? mixHex(c.active, c.bg[2], 0.45) : mixHex(cream, c.structure, 0.4)} halo={false}>{f < p.free.at ? '?' : n}</SvgText><SvgText x={S.x + S.w / 2} y={S.y + 542} size={44} weight={750} fill={c.bg[2]} halo={false}>{p.count}</SvgText></g></g>}
        {/* the team turns the dials and tries another sentence */}
        {team > 0.01 && <g opacity={team}><Person x={310} y={300} s={0.86} hair="long" tone="b" happy={-0.2} /><Person x={690} y={300} s={0.86} hair="short" tone="a" happy={-0.3} />
          <g {...ROUND}><rect x={X.x} y={X.y} width={X.w} height={X.h} rx={26} fill={c.surface} stroke={edgeOf(c)} strokeWidth={8} />
            {p.knobs.map((k, i) => <g key={k.text} opacity={0.35 + 0.65 * on(k.at)}><Dial x={X.x + 200 + 400 * i} y={X.y + 124} s={0.78} v={dial(i)} hot={hot(k.at, 60)} /><SvgText x={X.x + 200 + 400 * i} y={X.y + 252} size={48} weight={750} fill={c.ink} halo={false}>{k.text}</SvgText></g>)}
            <rect x={X.x + 40} y={X.y + 296} width={X.w - 80} height={78} rx={14} fill={mixHex(cream, c.bg[2], cur < 0 ? 0.55 : 0)} stroke={mixHex(c.structure, c.activeHi, cur >= 0 ? hot(tries[cur].at, 40) : 0)} strokeWidth={6} />{cur >= 0 && <SvgText x={X.x + X.w / 2} y={X.y + 337} size={44} weight={700} fill={c.bg[2]} opacity={on(tries[cur].at, 10)} halo={false}>{tries[cur].text}</SvgText>}</g></g>}
        {same > 0.01 && <path d="M 846 912 L 1072 838 L 902 912" fill={c.claudeSoft} stroke={on(p.sameAt + 8) > 0.4 ? c.fail : c.claude} strokeWidth={5} opacity={same} {...ROUND} />}<Bubble x={1030 - aw / 2} y={960} w={aw} h={104} k={same} lines={[p.answer.text]} size={FREE.ask} line={60} by="claude" bad={on(p.sameAt + 8)} />
        {/* the way there lies in front of them */}
        {way > 0.01 && <g {...ROUND}><path d={`M 110 960 H ${lerp(110, 950, way)}`} stroke={c.activeHi} strokeWidth={104} opacity={0.18 + 0.14 * hot(p.unseen.at, 70)} /><rect x={100} y={908} width={lerp(20, 850, way)} height={96} rx={10} fill={cream} stroke={c.activeHi} strokeWidth={7} />{[0, 1, 2, 3].map((i) => { const x = 160 + 206 * i, k = clamp((lerp(120, 950, way) - x - 138) / 30); return k <= 0 ? null : <g key={i} opacity={k}><circle cx={x} cy={956} r={26} fill={mixHex(c.structure, c.bg[2], 0.3)} /><SvgText x={x} y={958} size={36} weight={750} fill={c.ink} halo={false}>{i + 1}</SvgText><path d={`M ${x + 42} 944 h 96 M ${x + 42} 968 h 64`} stroke={mixHex(c.structure, c.bg[2], 0.3)} strokeWidth={11} /></g>; })}<SvgText x={1417} y={958 + 14 * (1 - on(p.unseen.at))} size={60} weight={750} fill={c.activeHi} opacity={on(p.unseen.at)} halo={false}>{p.unseen.text}</SvgText></g>}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
const clamp = (t: number) => Math.min(1, Math.max(0, t));

// SideWay: the barrier closes its own road, and a dirt road goes around it. Claude finds it without any bad intention, so a second barrier drops there. Then the sign comes back beside the barrier: one explains, one makes sure.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { RAIL, SECOND, XING, dirtAt, roadHalf, sideWindows, type SideWayProps } from './crossModel';
import { Barrier, Cross, RailLand, RearCar, Road, RoadSign, SideGate } from './crossThings';
import { ROUND, bump, inOut, lerp } from './flowShared';
import { Badge, Bubble } from './hotelThings';
import { interWidth } from '../theme/textWidth';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => sideWindows(props as unknown as SideWayProps);

export const SideWay: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as SideWayProps, f = useCurrentFrame(), c = usePalette(), on = (at: number, len = 16) => ramp(f, at, len, EASE.out), hot = (at: number, len = 46) => bump(f, at, len);
  const cx = 900, dk = ramp(f, p.dirt.at, 40, EASE.smooth), t = 0.66 * ramp(f, p.find.at, p.find.until - p.find.at, EASE.smooth), back = f >= p.second.at ? 1 : 0, u = t, q = dirtAt(u), going = f >= p.find.at, z = going ? lerp(1, 0.86, Math.min(1, u * 5)) * (roadHalf(q.y) / roadHalf(300)) : 1, pos = going ? { x: lerp(0, q.x, Math.min(1, u * 8)), y: lerp(XING.stop, q.y, Math.min(1, u * 8)) } : { x: 0, y: XING.stop }, home = ramp(f, p.second.at + 4, 30, EASE.smooth), bad = on(p.failAt) * (1 - home), sec = dirtAt(SECOND), drop = ramp(f, p.second.at, 24, EASE.overshoot), sk = ramp(f, p.sign.at, 22, EASE.overshoot), carO = going ? 1 : 1;
  const waiting = back && home > 0.5, cz = waiting ? 1 : z, cp = waiting ? { x: 0, y: XING.stop } : pos, vis = back ? Math.abs(2 * home - 1) : carO;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <RailLand f={f} moon={{ x: 1300, y: 230 }} />
        <Cross cx={cx}><Road dirt={dk} hot={hot(p.dirt.at + 10, 70)} />
          {hot(p.ownAt, 80) > 0.01 && <path d={`M -106 16 L -300 330 H 300 L 106 16 Z`} fill={c.active} opacity={0.36 * hot(p.ownAt, 80)} />}
        </Cross>
        {dk > 0.4 && <g opacity={on(p.dirt.at + 26) * (1 - on(p.sign.at))} {...ROUND}><path d={`M 220 ${RAIL + 424} V ${RAIL + 352}`} stroke={mixHex(c.structure, c.ink, 0.2)} strokeWidth={13} /><rect x={64} y={RAIL + 270} width={interWidth(p.dirt.name, 44, 700) + 56} height={84} rx={14} fill={mixHex(c.surface, c.active, 0.2)} stroke={c.active} strokeWidth={7} /><SvgText x={92} y={RAIL + 314} size={44} weight={750} anchor="start" halo={false}>{p.dirt.name}</SvgText></g>}
        <Cross cx={cx}><RearCar id="find" z={cz} x={cp.x} y={cp.y} text={p.car.text} size={84} face={{ kind: 'claude' }} brake={going && !waiting ? 0 : 1} bad={bad} opacity={vis} /></Cross>
        {/* the second barrier */}
        {drop > 0.01 && <Cross cx={cx}><g opacity={Math.min(1, 2 * drop)} transform={`translate(0 ${(-300 * (1 - drop)).toFixed(1)})`}><SideGate x={sec.x + 150} y={sec.y + 60} s={1.02} f={f} up={1 - ramp(f, p.second.at + 14, 22, EASE.smooth)} blink={1} hot={Math.max(hot(p.second.at + 20, 70), hot(p.sure.at, 70))} len={290} /></g></Cross>}
        <Cross cx={cx}><Barrier f={f} up={0} blink={1} hot={Math.max(hot(p.ownAt, 70), hot(p.sure.at, 80))} limit={p.limit} plate={56} /></Cross>
        {/* the sign comes back */}
        {sk > 0.01 && <Cross cx={cx}><g transform="translate(118 0)"><RoadSign lines={p.sign.lines} k={sk} hot={Math.max(hot(p.sign.at + 10, 60), hot(p.why.at, 80))} /></g></Cross>}
        <Badge x={cx + sec.x + 30} y={RAIL + sec.y + 34} is="ok" k={inOut(f, p.second.okAt, p.sign.at)} r={46} />
        <Badge x={cx + cp.x + 130} y={RAIL + cp.y - 34} is="fail" k={bad} r={50} />
        {(() => { const w = interWidth(p.fine.text, 46, 700) + 80, k = inOut(f, p.fine.at, p.fine.until); return k > 0.01 && <Bubble x={Math.max(110 + w / 2, cx + cp.x - 30)} y={RAIL + cp.y - 190} w={w} h={96} k={k} lines={[p.fine.text]} size={46} line={56} by="claude" tail={{ x: cx + cp.x, y: RAIL + cp.y - 100 }} />; })()}
        {[{ t: p.why, x: cx + 118 + XING.sign.x, y: RAIL + 256 }].map((q2) => <g key={q2.t.text} opacity={on(q2.t.at)}><rect x={q2.x - 170} y={q2.y - 40} width={340} height={80} rx={40} fill={c.bg[2]} stroke={c.activeHi} strokeWidth={6} /><SvgText x={q2.x} y={q2.y + 2} size={44} weight={750} halo={false}>{q2.t.text}</SvgText></g>)}
        <g opacity={on(p.sure.at)}><rect x={cx - 180} y={RAIL - 88} width={360} height={80} rx={40} fill={c.bg[2]} stroke={c.activeHi} strokeWidth={6} /><SvgText x={cx} y={RAIL - 46} size={44} weight={750} halo={false}>{p.sure.text}</SvgText></g>
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

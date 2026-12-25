// SaltTrip: the kitchen again. First what every helper costs, as three cards in the sky. Then the neighbor puts on a coat and walks to the store for salt, while the shaker stands on the shelf. The cook takes it: one small job, one desk.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { Cook } from './cookThings';
import { Walker } from './doorThings';
import { Coat, KitchenStreet, SaltShaker } from './errandThings';
import { GROUND, PLACES, SALT, flyAt, saltWindows, type SaltTripProps } from './errandModel';
import { creamOf } from './cakeThings';
import { ROUND, bump, inOut, lerp } from './flowShared';
import { Badge } from './hotelThings';
import { Penny } from './switchThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => saltWindows(props as unknown as SaltTripProps);

export const SaltTrip: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as SaltTripProps, f = useCurrentFrame(), c = usePalette(), on = (at: number | undefined, len = 16) => (at === undefined ? 0 : ramp(f, at, len, EASE.out)), hot = (at: number | undefined, len = 46) => (at === undefined ? 0 : bump(f, at, len));
  const P = PLACES, G = SALT, go = ramp(f, p.coat.goAt, Math.max(20, p.salt.failAt - p.coat.goAt), EASE.smooth), nx = lerp(P.door + 20, 1290, go), moving = go > 0 && go < 1, t = p.you.then ? on(p.you.then.at, 20) : 0, take = ramp(f, p.takeAt, 26, EASE.smooth), q = flyAt(P.salt, { x: P.oven + 74, y: 500 }, 70, take), out = 1 - on(p.costsOutAt, 14), bad = on(p.salt.failAt), free = on(p.smallAt);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <KitchenStreet f={f} name={p.store} lit={1} salt={take > 0 ? 0 : 1} saltHot={Math.max(hot(p.salt.at, 70), 0.7 * hot(p.smallAt, 60), f >= p.salt.at ? 0.25 : 0)}>
          <Cook x={P.cook} y={GROUND} s={P.people} side={take > 0.55 ? -1 : 1} arm={Math.max(inOut(f, p.takeAt - 10, p.takeAt + 20), 0.8 * on(p.takeAt + 20))} happy={0.8} />
        </KitchenStreet>
        <SaltShaker x={q.x} y={q.y} s={0.95} turn={-125 * ramp(f, p.takeAt + 18, 12, EASE.out)} opacity={take > 0 ? 1 : 0} hot={hot(p.takeAt, 50)} />{take >= 1 && [0, 1, 2, 3].map((i) => { const u = ((f - p.takeAt + i * 6) % 24) / 24; return <circle key={i} cx={P.oven + 6 + 9 * (i - 1.5)} cy={524 + 40 * u} r={5} fill={c.ink} opacity={(1 - u) * inOut(f, p.takeAt + 26, p.okAt + 34)} />; })}
        <Badge x={P.oven + 118} y={444} is="ok" k={on(p.okAt)} r={46} />
        {/* somebody goes out for something that is already there */}
        <g opacity={(on(p.neighbor.at, 10)) * (1 - 0.6 * free)}><Walker x={nx} y={GROUND + 6} s={P.people} hair="dev" tone="a" side={go > 0 ? 1 : -1} step={moving ? f / 3 : 0} arm={0.15} happy={bad > 0.5 ? -0.4 : 0.7} /><Coat x={nx} y={GROUND + 6} s={P.people} opacity={on(p.coat.at)} />{go > 0 && <path d={`M ${P.door + 120} ${GROUND - 34} H ${nx - 130}`} stroke={bad > 0.4 ? c.fail : c.active} strokeWidth={9} strokeDasharray="3 22" {...ROUND} opacity={nx > P.door + 270 ? 1 : 0} />}<Badge x={nx + 98} y={474} is="fail" k={bad} r={46} /><SvgText x={nx} y={906} size={50} weight={700}>{p.neighbor.name}</SvgText></g>
        {/* the look from the walker back to the shelf */}
        <path d={`M ${P.salt.x + 54} ${P.salt.y - 60} Q 1000 210 ${nx - 60} 440`} fill="none" stroke={c.activeHi} strokeWidth={8} strokeDasharray="3 20" opacity={inOut(f, p.salt.at + 6, p.smallAt)} {...ROUND} />
        <SvgText x={P.cook} y={906 - 12 * t} size={50} weight={700} opacity={1 - t}>{p.you.name}</SvgText>{p.you.then && <SvgText x={P.cook} y={906 + 12 * (1 - t)} size={50} weight={750} fill={c.activeHi} opacity={t}>{p.you.then.name}</SvgText>}
        {/* what every helper costs */}
        {p.costs.map((k, i) => { const a = on(k.at) * out, x = G.xs[i], h = hot(k.at, 60), mx = x + G.w / 2, my = G.y + 70; return <g key={i} opacity={a} transform={`translate(0 ${(-24 * (1 - on(k.at))).toFixed(1)})`} {...ROUND}><rect x={x} y={G.y} width={G.w} height={G.h} rx={22} fill={c.surface} stroke={mixHex(c.structure, c.activeHi, h)} strokeWidth={6 + 3 * h} />{k.icon === 'read' ? <><rect x={mx - 42} y={my - 52} width={84} height={104} rx={8} fill={creamOf(c)} /><path d={`M ${mx - 26} ${my - 28} h 40 M ${mx - 26} ${my - 6} h 52 M ${mx - 26} ${my + 16} h 44`} stroke={c.bg[2]} strokeWidth={8} opacity={0.5} /></> : k.icon === 'zero' ? <SvgText x={mx} y={my + 4} size={110} weight={750} mono halo={false}>0</SvgText> : [0, 1, 2].map((j) => <Penny key={j} x={mx - 58 + 58 * j} y={my + 4 - 40 * bump(f, k.at + 6 * j, 26)} s={1.15} opacity={on(k.at + 6 * j)} />)}<SvgText x={mx} y={G.y + G.h - 29} size={G.size} weight={700} halo={false}>{k.text}</SvgText></g>; })}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

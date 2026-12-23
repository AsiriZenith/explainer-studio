// RoutePlan: a flower shop's town map. Routes grow from the shop, vans drive on them; a van that must be at two 10:00 stops splits in two, dashed and with ✗.
// One or two maps side by side; or one map with the effort dial beside it: the dial turns, and the routes change.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { interWidth } from '../theme/textWidth';
import { mixHex } from './color';
import { DialFace } from './EffortDial';
import { LEVELS } from './effortModel';
import { Check, Cross, ROUND, bump, lerp } from './flowShared';
import { BIG, DRAW_F, DRIVE_F, HALF, LOW, MAP, PLANS, SHOP, SIDE, SPLIT_F, STOPS, TEN, clashVan, onRoute, routePath, routeWindows, type PlanKind, type RoutePanel, type RoutePlanProps } from './routeModel';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => routeWindows(props as unknown as RoutePlanProps);

const Van: React.FC<{ x: number; y: number; no: number; color: string; o?: number; fail?: boolean }> = ({ x, y, no, color, o = 1, fail }) => {
  const c = usePalette(), edge = fail ? c.fail : c.bg[2];
  return o <= 0.01 ? null : (
    <g opacity={o} transform={`translate(${x.toFixed(1)} ${(y - 20).toFixed(1)})`} stroke={edge} strokeWidth={5} {...ROUND}>
      <path d="M -46 -30 H 18 V 20 H -46 Z M 18 -14 H 36 L 48 4 V 20 H 18 Z" fill={fail ? c.surface : color} strokeDasharray={fail ? '11 9' : undefined} />
      <circle cx={-26} cy={22} r={10} fill={c.ink} /><circle cx={28} cy={22} r={10} fill={c.ink} />
      <g stroke="none"><SvgText x={-14} y={-4} size={36} weight={700} fill={fail ? c.ink : c.bg[2]} halo={false}>{no}</SvgText></g>
    </g>
  );
};
const Shop: React.FC<{ k: number; name: string }> = ({ k, name }) => {
  const c = usePalette();
  return k <= 0.01 ? null : (
    <g opacity={k} transform={`translate(${SHOP.x} ${SHOP.y}) scale(${0.7 + 0.3 * k})`} stroke={c.ink} strokeWidth={5} {...ROUND}>
      <rect x={-52} y={-26} width={104} height={70} rx={6} fill={c.soft} />
      <path d="M -62 -26 L -48 -60 H 48 L 62 -26 Z" fill={c.structure} />
      {[0, 60, 120, 180, 240, 300].map((a) => <circle key={a} cx={11 * Math.cos((a * Math.PI) / 180)} cy={9 + 11 * Math.sin((a * Math.PI) / 180)} r={8} fill={c.ink} stroke="none" />)}<circle cx={0} cy={9} r={6} fill={c.structure} stroke="none" />
      <g stroke="none"><SvgText x={0} y={72} size={34} weight={700} fill={c.ink}>{name}</SvgText></g>
    </g>
  );
};

export const RoutePlan: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as RoutePlanProps, f = useCurrentFrame(), c = usePalette(), enter = ramp(f, 0, 18, EASE.out), tone = [c.structure, c.activeHi, c.ink];
  const second = p.panels[1], split = second ? ramp(f, second.askAt - 6, SPLIT_F, EASE.smooth) : 0, R = p.redo;
  const low = split * LOW * (p.settings ? 1 - ramp(f, p.settings.at - 8, 26, EASE.smooth) : 1); // two maps stand in the middle until the dials come
  const map = (x: RoutePanel, i: number) => {
    const place = R ? SIDE : i ? HALF[1] : { x: lerp(BIG.x, HALF[0].x, split), y: lerp(BIG.y, HALF[0].y, split), s: lerp(BIG.s, HALF[0].s, split) }, show = i ? split : 1;
    if (show <= 0.01) return null;
    const redone = R !== undefined && f >= R.at, plan: PlanKind = redone ? 'good' : x.plan, at = redone ? R!.at : x.at, routes = PLANS[plan], bad = clashVan(routes), markAt = redone ? R!.markAt : x.markAt, mark = ramp(f, markAt, 16, EASE.out), out = R && !redone ? 1 - ramp(f, R.at - 10, 10, EASE.swift) : 1;
    const drawn = ramp(f, at, DRAW_F, EASE.smooth), drive = ramp(f, at + DRAW_F - 8, DRIVE_F, EASE.swift), secs = Math.round(x.seconds * ramp(f, x.askAt, Math.max(1, x.at - x.askAt), EASE.linear)), clock = `${secs} second${secs === 1 ? '' : 's'}`, cx = MAP.w - 34 - interWidth(`${x.seconds} seconds`, 44, 700) - 44, early = i ? 0 : 1, showName = ramp(f, x.askAt, 14, EASE.out);
    return (
      <g key={i} opacity={show} transform={`translate(${place.x} ${place.y + (R ? 0 : low)}) scale(${place.s})`}>
        <rect x={0} y={0} width={MAP.w} height={MAP.head + MAP.h} rx={28} fill={c.surface} stroke={bad >= 0 && mark > 0.3 ? c.fail : mark > 0.3 ? c.ok : c.structure} strokeWidth={6} strokeDasharray={bad >= 0 && mark > 0.3 ? '20 14' : undefined} />
        <g transform={`translate(0 ${MAP.head})`}>
          {/* streets and a park, only as a ground */}
          <g stroke={c.soft} strokeWidth={15} fill="none" {...ROUND}><path d="M 30 150 H 970 M 30 340 H 970 M 180 0 V 490 M 480 0 V 490 M 700 0 V 490 M 30 480 L 330 200 M 820 20 V 490" /></g>
          <rect x={725} y={210} width={76} height={104} rx={20} fill={mixHex(c.surface, c.active, 0.16)} />
          {routes.map((r, v) => <path key={v} d={routePath(r)} pathLength={1} fill="none" stroke={v === bad && mark > 0.3 ? c.fail : tone[v]} strokeWidth={9} strokeDasharray={1} strokeDashoffset={1 - drawn} opacity={0.85 * out * (drawn > 0 ? 1 : 0)} {...ROUND} />)}
          {STOPS.map((s, n) => { const k = early ? ramp(f, p.stopsAt + n * 4, 14, EASE.overshoot) : 1; return k <= 0.01 ? null : <circle key={n} cx={s.x} cy={s.y} r={MAP.r * k} fill={c.bg[2]} stroke={c.ink} strokeWidth={6} />; })}
          <Shop k={early ? enter : 1} name={p.shop} />
          {routes.map((r, v) => {
            const k = early ? ramp(f, p.vansAt + v * 7, 16, EASE.out) : 1, home = { x: SHOP.x - 120 + v * 120, y: SHOP.y + 142 }, isBad = v === bad, stop10 = r.findIndex((n) => TEN.includes(n)) + 1;
            // at 10:00 each van stands at its 10:00 stop; the one that has two of them stands between and splits
            const goal = isBad ? 2.35 : stop10 > 0 ? stop10 : r.length, q = drive > 0 ? onRoute(r, goal * drive) : home, go = ramp(f, at + DRAW_F - 18, 14, EASE.smooth), pos = drive > 0 ? q : { x: lerp(home.x, SHOP.x, go), y: lerp(home.y, SHOP.y + 40, go) };
            const s = isBad ? ramp(f, markAt - 6, 22, EASE.smooth) : 0;
            return s > 0.01 ? <g key={v} opacity={out}>{TEN.map((t) => <Van key={t} x={lerp(pos.x, STOPS[t].x, s)} y={lerp(pos.y, STOPS[t].y, s)} no={v + 1} color={tone[v]} fail />)}</g> : <Van key={v} x={pos.x} y={pos.y} no={v + 1} color={tone[v]} o={k * out} />;
          })}
          {TEN.map((n) => { const k = early ? ramp(f, p.morningAt + (n ? 8 : 0), 16, EASE.overshoot) : 1, s = STOPS[n], hot = Math.max(bump(f, p.morningAt, 50) * early, bad >= 0 ? bump(f, markAt - 20, 60) : 0), y = s.y + 58; return k <= 0.01 ? null : <g key={n} opacity={k}><rect x={s.x - 66} y={y - 25} width={132} height={50} rx={12} fill={mixHex(c.ink, c.activeHi, hot)} /><SvgText x={s.x} y={y + 2} size={38} weight={700} fill={c.bg[2]} halo={false}>10:00</SvgText>{mark > 0.01 && <g opacity={bad >= 0 ? mark : Math.min(mark, Math.max(0, (drive - 0.97) / 0.03))}>{bad >= 0 ? <Cross x={s.x + (n ? -98 : 98)} y={y} s={1.2} w={10} /> : <Check x={s.x + (n ? -100 : 100)} y={y} s={1.1} w={10} />}</g>}</g>; })}
        </g>
        <path d={`M 0 ${MAP.head} H ${MAP.w}`} stroke={c.structure} strokeWidth={4} />
        <SvgText x={34} y={MAP.head / 2 + 2} size={46} weight={700} anchor="start" fill={c.ink} opacity={i || R ? 1 : showName} halo={false}>{x.name}</SvgText>
        {!i && !R && showName < 1 && ([[p.vansAt, 34, 'start', `${routes.length} vans`], [p.stopsAt, MAP.w - 34, 'end', `${STOPS.length} stops`]] as const).map(([a, tx, anchor, t]) => <SvgText key={t} x={tx} y={MAP.head / 2 + 2} size={46} weight={700} anchor={anchor} fill={mixHex(c.ink, c.activeHi, bump(f, a, 50))} opacity={ramp(f, a, 14, EASE.out) * (1 - showName)} halo={false}>{t}</SvgText>)}
        {!R && f >= x.askAt && <g opacity={showName}><circle cx={cx} cy={MAP.head / 2} r={21} fill="none" stroke={c.ink2} strokeWidth={5} /><path d={`M ${cx} ${MAP.head / 2} l ${13 * Math.sin((f - x.askAt) * 0.2 * (f < x.at ? 1 : 0))} ${-13 * Math.cos((f - x.askAt) * 0.2 * (f < x.at ? 1 : 0))}`} stroke={c.ink2} strokeWidth={5} {...ROUND} /><SvgText x={MAP.w - 34} y={MAP.head / 2 + 2} size={44} weight={700} anchor="end" fill={f < x.at ? c.activeHi : c.ink} halo={false}>{clock}</SvgText></g>}
        {R && mark > 0.01 && <g opacity={mark}>{bad >= 0 ? <Cross x={MAP.w - 60} y={MAP.head / 2} s={1.4} w={11} /> : <Check x={MAP.w - 64} y={MAP.head / 2} s={1.4} w={11} />}</g>}
      </g>
    );
  };
  const S = p.settings, sk = S ? ramp(f, S.at, 22, EASE.out) : 0;
  const v = R ? lerp(R.from, R.to, ramp(f, R.turnAt, 26, EASE.smooth)) : 0;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, opacity: enter }}>
        {p.panels.map(map)}
        {S && sk > 0.01 && S.values.map((val, i) => { const x = HALF[i].x + (MAP.w * HALF[i].s) / 2; return <g key={i} opacity={sk} transform={`translate(0 ${(1 - sk) * 40})`}><DialFace x={x} y={920} r={180} value={val * ramp(f, S.at + 6, 30, EASE.smooth)} /><SvgText x={x + 268} y={862} size={110} weight={700} fill={c.activeHi} halo={false}>?</SvgText></g>; })}
        {R && <><DialFace x={1578} y={570} r={186} value={v} /><SvgText x={1578} y={686} size={66} weight={700} mono fill={c.activeHi} halo={false}>{LEVELS[Math.round(v)]}</SvgText><SvgText x={1578} y={302} size={48} weight={700} fill={c.ink} halo={false}>effort</SvgText></>}
        {p.label && <SvgText x={1824} y={1010} size={32} weight={600} anchor="end" fill={c.ink2} halo={false}>{p.label}</SvgText>}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

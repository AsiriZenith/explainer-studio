// PressRoom: the end of the evening. Twelve o'clock, the press runs, two front pages come out right, and the chief sleeps under a lamp.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { bump, lerp } from './flowShared';
import { Badge } from './hotelThings';
import { DESK, FLOOR, PRESS, deskTop, minutesOf, pressWindows, type PressRoomProps } from './newsModel';
import { NewsDesk, NewsPage, NewsRoom, PressMachine, Sleeper, WallClock } from './newsThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => pressWindows(props as unknown as PressRoomProps);

export const PressRoom: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as PressRoomProps, f = useCurrentFrame(), c = usePalette(), on = (at: number | undefined, len = 16) => (at === undefined ? 0 : ramp(f, at, len, EASE.out)), hot = (at: number | undefined, len = 46) => (at === undefined ? 0 : bump(f, at, len));
  const G = PRESS, M = G.machine, H = G.chief, sleep = ramp(f, p.chief.asleepAt - 8, 26, EASE.smooth), top = deskTop(H.s), dim = 0.55 * sleep;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <NewsRoom f={f} id="press" windows={[{ x: 96, w: 330 }]} h={250} lamps={[]} />
        <PressMachine x={M.x} w={M.w} top={M.top} x1={G.belt.x1} belt={G.belt.y} run={on(p.press.at)} f={f} from={p.press.at} every={G.every} />
        <WallClock x={G.clock.x} y={G.clock.y} r={G.clock.r} min={minutesOf(p.clock.time)} hot={hot(p.clock.at, 60)} text="right" opacity={1 - 0.3 * dim} />
        {/* two front pages, both right */}
        {p.pages.map((g, i) => { const k = ramp(f, g.at - 16, 24, EASE.smooth), b = G.pages[i], a = { x: 900, y: 690 }, es = i === 1; return k <= 0.01 ? null : <g key={g.name} opacity={Math.min(1, 2 * k)} transform={`translate(${lerp(a.x, b.x, k).toFixed(1)} ${lerp(a.y, b.y, k).toFixed(1)}) scale(${lerp(0.4, 1, k).toFixed(3)})`}><NewsPage x={0} y={0} w={G.page.w} h={G.page.h} title={g.title} size={44} foreign={es ? 0.5 : 0} ok={on(g.at + 6)} picture /><Badge x={G.page.w / 2 + 6} y={-G.page.h / 2 - 8} is="ok" k={on(g.at + 8)} r={40} /></g>; })}
        <NewsDesk x={H.x} s={H.s} w={H.w} who={2} nobody lamp={0.8 + 0.4 * sleep} hot={hot(p.chief.at, 40)} name={<SvgText x={H.x} y={top + 98 * H.s} size={DESK.size * H.s} weight={700} fill={c.ink} halo={false}>chief</SvgText>}><g opacity={1}><Sleeper x={H.x + 20} y={top - 108} s={0.98} f={f} k={sleep} /></g></NewsDesk>
        <path d={`M 0 ${FLOOR} H 1920`} stroke={c.structure} strokeWidth={9} />
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

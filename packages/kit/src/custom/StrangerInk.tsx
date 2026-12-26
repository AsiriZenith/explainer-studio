// StrangerInk: a stranger visits the lighthouse and writes a line into the logbook. The next keeper reads it, trusts the book, and the lamp goes out.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { creamOf } from './cakeThings';
import { mixHex } from './color';
import { ROUND, bump, inOut, lerp } from './flowShared';
import { Badge, Bubble } from './hotelThings';
import { interWidth } from '../theme/textWidth';
import { INK, inkRuns, inkWindows, lampAngle, lampLight, type StrangerInkProps } from './lightModel';
import { FlatBook, HatStranger, InkPen, Keep, LampLever, LampRoom, ROOM, RoomTable } from './lightThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => inkWindows(props as unknown as StrangerInkProps);

export const StrangerInk: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as StrangerInkProps, f = useCurrentFrame(), c = usePalette(), on = (at: number, len = 16) => ramp(f, at, len, EASE.out), hot = (at: number, len = 46) => bump(f, at, len), sm = (at: number, len = 26) => ramp(f, at, len, EASE.smooth);
  const G = INK.page, cream = creamOf(c), runs = inkRuns(p), light = lampLight(runs, f), angle = lampAngle(runs, f), all = p.bad.join(' '), n = Math.floor(all.length * Math.min(1, Math.max(0, (f - p.stranger.writeAt) / Math.max(1, p.stranger.until - p.stranger.writeAt)))), tw = (i: number) => { const before = p.bad.slice(0, i).reduce((q, l) => q + l.length + 1, 0); return p.bad[i].slice(0, Math.max(0, n - before)); }, y0 = G.y + 62, yBad = (i: number) => y0 + (p.good.length + i) * G.line + 26;
  const inS = sm(p.stranger.at, 40), outS = sm(p.stranger.goAt, 44), sx = lerp(lerp(2160, 1120, inS), 2200, outS), inK = sm(p.keeper.at, 44), walk = sm(p.offAt - 66, 62), kx = lerp(lerp(2160, 1130, inK), 160, walk), bi = p.bad.findIndex((_, i) => tw(i).length < p.bad[i].length), li = bi < 0 ? p.bad.length - 1 : bi, writing = f >= p.stranger.writeAt && f < p.stranger.until, dark = 1 - light, read = hot(p.keeper.readAt, 80);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <g opacity={on(p.at, 20)}><LampRoom id="si" f={f} on={light} angle={angle} lampX={INK.lamp} fog={0.85}>
          <LampLever x={INK.lamp - 184} y={706} s={1} f={f} down={1 - ramp(f, p.offAt - 4, 18, EASE.smooth)} hot={hot(p.offAt - 4, 50)} />
          <RoomTable x={INK.table} w={560} /><FlatBook x={INK.table - 20} y={ROOM.floor - ROOM.table.h - 18} s={0.9} hot={Math.max(0.35 * on(p.at), read)} />
          {inS > 0 && outS < 1 && <HatStranger x={sx} y={ROOM.floor + 30} s={0.9} side={1} arm={writing ? 0.45 + 0.1 * Math.sin(f / 4) : 0.2} step={(inS < 1 && inS > 0) || (outS > 0 && outS < 1) ? f / 3.4 : 0} />}
          {inK > 0 && <Keep x={kx} y={ROOM.floor + 30} s={0.9} hair="long" tone="a" side={walk > 0 && walk < 0.99 ? -1 : 1} arm={walk > 0.9 ? lerp(0.35, 0.95, ramp(f, p.offAt - 4, 18, EASE.smooth)) : 0.25} step={(inK < 1 && inK > 0) || (walk > 0 && walk < 1) ? f / 3.4 : 0} happy={lerp(0.6, -0.7, dark)} />}
        </LampRoom><rect width={1920} height={1080} fill={c.bg[2]} opacity={0.34 * dark} /></g>
        {/* the open page, large */}
        <g opacity={on(p.stranger.writeAt - 28)} {...ROUND}><path d={`M ${INK.table - 60} ${ROOM.floor - ROOM.table.h - 74} L ${G.x + 130} ${G.y + G.h - 4} H ${G.x + G.w - 130} L ${INK.table + 60} ${ROOM.floor - ROOM.table.h - 74} Z`} fill={cream} opacity={0.16} /><rect x={G.x} y={G.y} width={G.w} height={G.h} rx={20} fill={cream} stroke={mixHex(c.structure, c.activeHi, read)} strokeWidth={8} />{p.good.map((l, i) => <SvgText key={i} x={G.x + 44} y={y0 + i * G.line} size={G.size} weight={700} anchor="start" fill={c.bg[2]} halo={false}>{l}</SvgText>)}
          {n > 0 && <g><rect x={G.x + 22} y={yBad(0) - 42} width={G.w - 44} height={p.bad.length * G.line + 18} rx={14} fill={mixHex(cream, c.fail, 0.2)} stroke={c.fail} strokeWidth={6} strokeDasharray="18 12" />{p.bad.map((_, i) => <SvgText key={i} x={G.x + 44} y={yBad(i)} size={G.size} weight={750} anchor="start" fill={mixHex(c.bg[2], c.fail, 0.5)} halo={false}>{tw(i)}</SvgText>)}</g>}
          {writing && <InkPen x={G.x + 50 + interWidth(tw(li), G.size, 700)} y={yBad(li) + 16} s={1} />}<Badge x={G.x + G.w - 10} y={yBad(0) - 34} is="fail" k={on(p.stranger.until)} r={38} /></g>
        <Bubble x={950} y={300} w={interWidth(p.trust.text, 46, 700) + 80} h={100} k={inOut(f, p.trust.at, p.offAt - 62)} lines={[p.trust.text]} size={46} line={56} by="guest" tone="a" tail={{ x: 1090, y: 432 }} />
        <Badge x={INK.lamp} y={ROOM.lens} is="fail" k={on(p.offAt + 40)} r={62} />
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

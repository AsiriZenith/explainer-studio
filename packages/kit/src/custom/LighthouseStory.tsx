// LighthouseStory: a lighthouse at sea. Three keepers who never meet, a boat in the morning, fog, the lamp stands still; inside, a lever that gets stuck; the light is back; a week later another keeper stands in the dark, and the camera looks for a book on the table.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { ROUND, bump, inOut, lerp } from './flowShared';
import type { Hair, Tone } from './hotelModel';
import { Badge } from './hotelThings';
import { insideK, lampAngle, lampLight, storyCuts, storyRuns, storyWindows, type LighthouseStoryProps } from './lightModel';
import { Beams, FlatBook, Keep, LampLever, LampRoom, LightTower, LitShip, OUTSIDE, ROOM, RoomTable, SeaFog, SeaSky, SmallBoat } from './lightThings';
import { WallClock } from './newsThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => storyWindows(props as unknown as LighthouseStoryProps);
const CREW: Array<{ hair: Hair; tone: Tone }> = [{ hair: 'short', tone: 'n' }, { hair: 'long', tone: 'a' }, { hair: 'dev', tone: 'b' }];

export const LighthouseStory: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as LighthouseStoryProps, f = useCurrentFrame(), c = usePalette(), on = (at: number, len = 16) => ramp(f, at, len, EASE.out), hot = (at: number, len = 46) => bump(f, at, len);
  const runs = storyRuns(p), angle = lampAngle(runs, f), light = lampLight(runs, f), k = insideK(storyCuts(p), f), L = OUTSIDE.lamp, second = f >= p.boatAt, slow = (a: number, len: number) => ramp(f, a, len, EASE.smooth);
  const dawn = second ? slow(p.boatAt, 30) * (1 - slow(p.week.at - 14, 40)) : slow(p.leaveAt - 24, 50) * (1 - slow(p.darkAt - 24, 40)), fog = Math.max(slow(p.fogAt - 10, 60) * (1 - slow(p.onAt + 10, 90)), slow(p.fogTwoAt - 24, 60)), zoom = 1 + 2.4 * k, faces = 1 - on(p.darkAt - 20);
  const away = clamp((f - p.leaveAt) / 130), come = clamp((f - p.nextAt - 14) / 130), home = clamp((f - p.homeAt + 26) / 150), ship = (f - p.safeAt + 20) / 260;
  const sk = clamp((f - p.search.at) / Math.max(1, p.search.until - p.search.at)), first = f < p.boatAt + 40, there = slow(p.search.until, 50), walk = first ? lerp(1080 - 170 * bump(f, p.search.at, Math.max(40, p.search.until - p.search.at)), 176, there) : lerp(1080, 930, slow(p.otherAt, 60)), moving = first ? f > p.search.at && f < p.search.until + 50 : f < p.otherAt + 60;
  const down = slow(p.pushAt, 16), cam = slow(p.tableAt, 56), Z = 1 + 0.6 * cam, tx = 1440, ty = ROOM.floor + 10 - ROOM.table.h - 40, lampX = 620, lx = 432;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {k < 0.99 && <g opacity={on(p.at, 24)}><g transform={`translate(${L.x} ${L.y}) scale(${zoom.toFixed(4)}) translate(${-L.x} ${-L.y})`}>
          <SeaSky id="ls" f={f} y={OUTSIDE.horizon} dawn={dawn} clear={1 - 0.85 * fog} /><Beams id="ls-b" x={L.x} y={L.y} angle={angle} on={light * (1 - 0.75 * dawn)} fog={fog} />
          <LitShip x={lerp(-300, 860, clamp((f + 120) / 700))} y={OUTSIDE.horizon + 26} s={0.42} f={f} opacity={(1 - slow(p.leaveAt, 40)) * 0.9} />
          <LightTower f={f} on={light} /><Beams id="ls-f" x={L.x} y={L.y} angle={angle} on={light * (1 - 0.75 * dawn)} fog={fog} front />
          {away > 0 && away < 1 && <SmallBoat x={lerp(980, -320, away * away * 0.4 + away * 0.6)} y={852} s={1.02} f={f} dir={-1} {...CREW[0]} opacity={on(p.leaveAt, 12)} />}{come > 0 && f < p.insideAt + 30 && <SmallBoat x={lerp(2200, 1700, 1 - (1 - come) ** 2)} y={858} s={1.02} f={f} dir={-1} {...CREW[1]} opacity={1 - on(p.darkAt + 10, 24)} />}
          {second && home < 1 && <SmallBoat x={lerp(1000, -340, home)} y={852} s={1.02} f={f} dir={-1} {...CREW[1]} happy={1} opacity={1 - on(p.week.at + 10, 20)} />}
          <SeaFog f={f} k={fog} /></g>
          {/* three keepers, one after the other */}
          {faces > 0.01 && p.keepers.map((q, i) => { const a = on(q.at) * faces, h = Math.max(hot(q.at, 40), i === 0 ? hot(p.leaveAt, 70) : i === 1 ? hot(p.nextAt, 70) : 0), x = 214 + 236 * i; return a <= 0.01 ? null : <g key={i} opacity={a} transform={`translate(${x} ${440 - 14 * h}) scale(${(0.8 + 0.2 * a).toFixed(3)})`}><clipPath id={`ls-face${i}`}><circle r={98} /></clipPath><circle r={98} fill={mixHex(c.bg[2], c.structure, 0.34)} /><g clipPath={`url(#ls-face${i})`}><Keep head x={0} y={12} s={0.72} {...CREW[i]} happy={0.6} /></g><circle r={98} fill="none" stroke={mixHex(mixHex(c.structure, c.ink, 0.3), c.activeHi, h)} strokeWidth={9} /></g>; })}
          {second && <g opacity={inOut(f, p.week.at, p.week.until)}><SvgText x={480} y={440} size={64} weight={750}>{p.week.text}</SvgText></g>}
        </g>}
        {k > 0.01 && <g opacity={k} transform={`translate(${lerp(tx, 1200, cam).toFixed(1)} ${lerp(ty, ty - 104, cam).toFixed(1)}) scale(${(Z * (0.9 + 0.1 * k)).toFixed(4)}) translate(${-tx} ${-ty})`}>
          <LampRoom id="lr" f={f} on={light} angle={angle} lampX={lampX} fog={fog} ship={{ x: lerp(560, 1990, ship), k: first ? on(p.safeAt - 10, 20) : 0 }}>
            <LampLever x={lx} y={700} s={1.12} f={f} down={first ? down : 0} hot={first ? Math.max(on(p.lever.at) * (1 - on(p.onAt + 20)), hot(p.pushAt, 40)) : 0} damp={first ? inOut(f, p.dampAt - 6, p.pushAt) : 0} />{first && <SvgText x={lx} y={928} size={48} weight={750} fill={c.activeHi} opacity={inOut(f, p.lever.at, p.pushAt + 6)}>{p.lever.text}</SvgText>}
            <WallClock x={1240} y={300} r={92} min={first ? 120 + 60 * sk : 120} opacity={first ? inOut(f, p.search.at - 4, p.onAt) : 0} hot={sk > 0 && sk < 1 ? 0.7 : 0} />
            <RoomTable x={tx} />{!first && <FlatBook x={tx} y={ROOM.floor - 10 - ROOM.table.h - 8} s={0.95} hot={on(p.askAt)} />}{first && <g opacity={0.9} {...ROUND}><path d={`M ${tx - 40} ${ROOM.floor - 186} v -44 h 64 v 44 Z M ${tx + 24} ${ROOM.floor - 220} q 30 4 0 26`} fill={mixHex(c.structure, c.bg[2], 0.3)} stroke={mixHex(c.structure, c.ink, 0.3)} strokeWidth={7} /></g>}
            {f >= p.insideAt && first && <Keep x={walk} y={ROOM.floor + 26} s={0.92} {...CREW[1]} side={there > 0.98 ? 1 : -1} lantern={(1 - light) * (1 - there)} arm={there > 0.9 ? lerp(0.95, 0.35, down) : 0.55} step={moving ? f / 4 : 0} happy={lerp(-0.3, 1, on(p.onAt))} />}
            {!first && <Keep x={walk} y={ROOM.floor + 26} s={0.92} {...CREW[2]} side={-1} lantern={1} arm={0.55} step={moving ? f / 4 : 0} happy={-0.5} />}
            <Badge x={clamp(ship) * 1300 + 560} y={ROOM.win.y0 + 130} is="ok" k={first ? on(p.safeAt + 6) : 0} r={48} />
          </LampRoom>
          {!first && <g opacity={on(p.askAt)}><circle cx={tx} cy={ty - 176} r={40} fill={c.bg[2]} stroke={c.activeHi} strokeWidth={7} /><SvgText x={tx} y={ty - 174} size={54} weight={800} fill={c.activeHi} halo={false}>?</SvgText></g>}
        </g>}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
const clamp = (t: number) => Math.min(1, Math.max(0, t));

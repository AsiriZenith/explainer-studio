// VanSummer: one street, two vans. On the left somebody buys an empty van and builds a bed, a tank, a stove, a lamp and a lock into it, until the trees have lost their leaves. On the right somebody rents a finished camper, puts food in and drives to the ocean in the morning.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { creamOf } from './cakeThings';
import { mixHex } from './color';
import { Walker } from './doorThings';
import { flyAt } from './errandModel';
import { bump, inOut, lerp } from './flowShared';
import { Badge } from './hotelThings';
import { ROAD, STREET, VAN, glide, partX, summerWindows, vanWidth, type VanSummerProps } from './vanModel';
import { CamperVan, FoodBag, Hammer, SeaThought, VanPart, partSpot } from './vanThings';
import { VanStreet } from './VanStreet';
import { Band } from './whiteShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => summerWindows(props as unknown as VanSummerProps);

export const VanSummer: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as VanSummerProps, f = useCurrentFrame(), c = usePalette(), on = (at: number, len = 16) => ramp(f, at, len, EASE.out), hot = (at: number, len = 46) => bump(f, at, len);
  const S = STREET, s = S.s, W = vanWidth(VAN.L, s), vin = ramp(f, p.van.at, 56, EASE.out), vx = lerp(-W - 80, S.van, vin), test = 26 * Math.sin(Math.PI * ramp(f, p.van.okAt - 26, 40, EASE.smooth)), cin = ramp(f, p.next.inAt, 44, EASE.out), go = ramp(f, p.goAt, 84, EASE.smooth), cx = lerp(1990, S.camper, cin) + 1100 * go, autumn = glide(0, 1, (f - p.autumn.at) / Math.max(1, p.autumn.until - p.autumn.at)), day = ramp(f, p.morningAt - 20, 70, EASE.smooth);
  const kinds = [...p.parts], cur = kinds.reduce((b, k, i) => (f >= k.at - 20 ? i : b), -1), spots = kinds.map((k) => partX(k.kind)), inVan = ramp(f, p.sleepAt - 24, 24, EASE.smooth), wx = cur < 0 ? 250 : kinds[cur].kind === 'lock' ? spots[cur] - 96 : spots[cur] + (spots[cur] < 280 ? 124 : -108), px = cur <= 0 ? wx : lerp(cur > 0 ? (kinds[cur - 1].kind === 'lock' ? spots[cur - 1] - 96 : spots[cur - 1] + (spots[cur - 1] < 280 ? 124 : -108)) : wx, wx, ramp(f, kinds[cur].at - 20, 18, EASE.smooth)), side: 1 | -1 = cur >= 0 && spots[cur] < px ? -1 : 1, beat = cur >= 0 && f > kinds[cur].at + 4 && f < kinds[cur].at + 44 ? Math.abs(Math.sin((f - kinds[cur].at) / 4.2)) : 0, arm = 0.35 + 0.65 * beat, moving = cur >= 0 && f < kinds[cur].at && f > kinds[cur].at - 20;
  const lost = on(p.lostAt), out = 1 - inVan, food = ramp(f, p.foodAt, 34, EASE.smooth), q = flyAt({ x: 1010, y: 720 }, { x: S.camper + partX('tank') * s, y: ROAD + (VAN.floor + 6) * s }, 120, food), nx = lerp(1000, 940, on(p.foodAt - 30, 20)), rideK = on(p.road.at + 8, 20), mine = partSpot('lamp', S.van, ROAD, s);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <VanStreet f={f} autumn={autumn} day={day} sign={p.road.sign} signHot={hot(p.road.at, 70)} signK={on(p.road.at - 6, 14)} next={on(p.next.at - 14)} />
        <SeaThought id="wish" x={S.thought.x} y={S.thought.y} s={1.12} f={f} lost={lost} hot={Math.max(hot(p.you.wishAt, 60), hot(p.lostAt, 50))} opacity={on(p.you.wishAt) * (1 - on(p.next.inAt + 10))} tail={out > 0.5 ? { x: S.you, y: 480 } : { x: lerp(S.van + W, mine.x, 0.24), y: 440 }} />
        {/* the empty van */}
        <CamperVan id="mine" x={vx + test} y={ROAD} s={s} f={f} lit={Math.max(0.25, 0.25 + 0.75 * on(p.parts.find((k) => k.kind === 'lamp')!.at + 10))} turn={(vx + test) * 1.1} hot={Math.max(hot(p.van.okAt, 50), 0.7 * hot(p.funAt, 60))} opacity={f >= p.van.at ? 1 : 0} dim={0.45 * on(p.next.inAt)}>
          {p.parts.map((k) => <VanPart key={k.kind} kind={k.kind} f={f} k={ramp(f, k.at, 16, EASE.out)} ghost={k.kind === 'bed' ? inOut(f, p.sleepAt, k.at) : 0} hot={Math.max(hot(k.at, 44), 0.6 * hot(p.funAt, 70))} />)}
          <Walker x={px} y={VAN.floor} s={0.66} hair="short" tone="a" side={side} arm={arm} step={moving ? f / 2.6 : 0} happy={lost > 0.5 ? -0.5 : 0.85} opacity={inVan} />
          {inVan > 0.5 && <Hammer x={px + side * lerp(150, 196, arm) * 0.66} y={VAN.floor + (lerp(256, 118, arm) - 404) * 0.66} s={0.78} turn={side * lerp(14, 78, beat)} opacity={cur >= 0 && f < p.lostAt ? 1 : 0} />}
        </CamperVan>
        <Badge x={S.van + W - 60} y={ROAD - 480 * s - 10} is="ok" k={inOut(f, p.van.okAt, p.sleepAt)} r={46} />
        <Walker x={lerp(S.you, S.van + W - 40, inVan)} y={ROAD + 8} s={0.78} hair="short" tone="a" side={-1} arm={0.25 + 0.6 * hot(p.you.wishAt, 60)} step={inVan > 0 && inVan < 1 ? f / 3 : 0} happy={0.9} opacity={on(p.you.at, 10) * out} />
        {/* next door */}
        <CamperVan id="rent" camper x={cx} y={ROAD} s={s} f={f} lit={1} turn={(cx - S.camper) * 1.1} hot={Math.max(0.6 * hot(p.next.inAt, 60), 0.7 * hot(p.goAt, 50))} driver={{ hair: 'long', tone: 'b', k: rideK }} opacity={f >= p.next.inAt ? 1 : 0}>
          {(['bed', 'lamp', 'tank', 'stove', 'lock'] as const).map((k) => <VanPart key={k} kind={k} f={f} hot={Math.max(hot(p.next.checks[['bed', 'stove', 'lock'].indexOf(k)] ?? -99, 50))} />)}
          {(['bed', 'stove', 'lock'] as const).map((k, i) => <Badge key={k} x={partX(k)} y={k === 'lock' ? -336 : -262} is="ok" k={on(p.next.checks[i] + 6) * (1 - on(p.foodAt))} r={40} />)}
          {food >= 1 && <FoodBag x={partX('tank')} y={VAN.floor + 6} s={0.86} />}
        </CamperVan>
        <Walker x={nx} y={ROAD + 8} s={0.78} hair="long" tone="b" side={1} arm={0.3 + 0.7 * Math.sin(Math.PI * Math.min(1, food * 1.2))} happy={1} opacity={inOut(f, p.next.inAt + 24, p.road.at)} />
        {f >= p.foodAt - 30 && food < 1 && <FoodBag x={food > 0 ? q.x : 1010} y={food > 0 ? q.y : 742} s={lerp(1.05, 0.8, food)} opacity={on(p.foodAt - 30)} />}
        {/* what is left on the street in the morning */}
        {go > 0 && <g stroke={mixHex(creamOf(c), c.bg[2], 0.3)} strokeWidth={9} strokeLinecap="round" opacity={0.7 * (1 - Math.abs(2 * go - 1))}>{[0, 1, 2].map((i) => <path key={i} d={`M ${cx - 70 - 60 * i} ${ROAD - 60 - 70 * i} h -110`} />)}</g>}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

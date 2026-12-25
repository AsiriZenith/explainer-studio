// ShoppingNote: a kitchen, a street and a store at dark. There is no milk; a note with one word goes to the neighbor, who walks to the store and back. The milk is good and still wrong: what mattered was only in the cook's head.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { Cook } from './cookThings';
import { Walker } from './doorThings';
import { BigNote, KitchenStreet, MilkBox } from './errandThings';
import { GROUND, PLACES, SHEET, flyAt, noteWindows, walkAt, type ShoppingNoteProps } from './errandModel';
import { bump, inOut, lerp } from './flowShared';
import { Badge, Bubble, Person } from './hotelThings';
import { minutesOf } from './newsModel';
import { WallClock } from './newsThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => noteWindows(props as unknown as ShoppingNoteProps);

export const ShoppingNote: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as ShoppingNoteProps, f = useCurrentFrame(), c = usePalette(), on = (at: number | undefined, len = 16) => (at === undefined ? 0 : ramp(f, at, len, EASE.out)), hot = (at: number | undefined, len = 46) => (at === undefined ? 0 : bump(f, at, len));
  const P = PLACES, W = walkAt(p.walk, f), nx = lerp(P.door, P.shop, W.v), N = p.note, hand = { x: nx - 140, y: 640 }, away = ramp(f, p.walk.goAt - 6, 18, EASE.smooth), back = ramp(f, p.missing.at, 20, EASE.smooth), big = on(N.at, 18) * (1 - away) + back, home = ramp(f, p.walk.homeAt - 4, 16, EASE.smooth), only = on(p.onlyAt, 30), think = Math.max(hot(p.thought.at, 50), ...p.thought.pulses.map((a) => hot(a, 50))), handing = inOut(f, N.at - 8, p.walk.goAt), dim = 1 - 0.62 * only, M = flyAt({ x: P.door - 110, y: 660 }, { x: P.milk, y: P.table.y - 10 }, 70, home), min = lerp(minutesOf(p.clock.start), minutesOf(p.clock.to), ramp(f, p.clock.at, p.clock.until - p.clock.at, EASE.smooth)), q = back > 0 ? { x: SHEET.x, y: SHEET.y, s: 0.8 + 0.2 * back } : { x: lerp(SHEET.x, hand.x, away), y: lerp(SHEET.y, hand.y, away), s: lerp(1, 0.2, away) };
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <g opacity={dim}><KitchenStreet f={f} name={p.store.name} lit={on(p.store.at, 20)} storeHot={hot(p.store.at, 50)}>
          {/* a friend at the table, and what is on it */}
          <Person x={P.friend} y={P.table.y - 130 + 60 * (1 - on(p.friend.at))} s={0.62} hair="long" tone="b" happy={lerp(0.7, -0.7, on(p.friend.failAt))} opacity={on(p.friend.at)} />
          <Cook x={P.cook} y={GROUND} s={P.people} side={handing > 0.3 || home > 0 ? 1 : -1} arm={0.75 * Math.max(handing, 1 - on(p.walk.homeAt))} happy={lerp(0.7, -0.5, Math.max(on(p.friend.failAt), inOut(f, p.empty.at, p.neighbor.at)))} opacity={on(p.you.at)} />
          <MilkBox x={P.milk} y={P.table.y - 10} s={0.86} ghost opacity={on(p.empty.at) * (1 - home) * (0.75 + 0.25 * Math.sin(f / 7))} />
        </KitchenStreet>
        <MilkBox x={M.x} y={M.y} s={0.86} opacity={f >= p.walk.homeAt - 4 ? 1 : 0} hot={hot(p.goodAt, 46)} bad={on(p.friend.failAt)} /><Badge x={P.milk + 40} y={P.table.y - 158} is="ok" k={inOut(f, p.goodAt, p.friend.failAt - 6)} r={32} /><Badge x={P.milk + 40} y={P.table.y - 158} is="fail" k={on(p.friend.failAt)} r={34} /></g>
        {/* the neighbor goes to the store and comes back */}
        <g opacity={W.inside ? 0 : 1}><Walker x={nx + 160 * (1 - on(p.neighbor.at, 24))} y={GROUND + 6} s={P.people} hair="dev" tone="a" side={W.side} step={W.moving || f < p.neighbor.at + 24 ? f / 3 : 0} arm={Math.max(handing * (1 - away), W.has ? 0.6 * (1 - home) : 0)} happy={f >= p.wonderAt && f < p.fineAt ? 0 : 0.8} opacity={on(p.neighbor.at, 10)} />{W.has && home < 0.02 && <MilkBox x={nx + W.side * 140} y={722} s={0.8} />}</g>
        <SvgText x={P.cook} y={906} size={50} weight={700} fill={mixHex(c.ink, c.activeHi, hot(p.you.at, 40))} opacity={on(p.you.at) * dim}>{p.you.name}</SvgText><SvgText x={nx} y={906} size={50} weight={700} fill={mixHex(c.ink, c.activeHi, Math.max(hot(p.neighbor.at, 40), hot(p.fineAt, 50)))} opacity={W.inside ? 0 : on(p.neighbor.at)}>{p.neighbor.name}</SvgText>
        {f >= p.wonderAt && <g opacity={inOut(f, p.wonderAt, p.fineAt)}><circle cx={P.door + 96} cy={478} r={44} fill={c.surface} stroke={c.ink2} strokeWidth={6} strokeDasharray="13 10" /><SvgText x={P.door + 96} y={481} size={58} weight={750} halo={false}>?</SvgText></g>}<Badge x={P.door + 92} y={482} is="ok" k={on(p.fineAt)} r={44} />
        {/* half an hour */}
        <WallClock x={SHEET.x} y={SHEET.y - 20} r={98} min={min} hot={hot(p.clock.at, 60)} opacity={inOut(f, p.clock.at - 8, p.clock.goneAt)} />
        {/* the note: large while it is written, small in the hand, large again */}
        {big > 0.01 || (away < 1 && f >= N.at) ? <BigNote x={q.x} y={q.y} s={q.s} opacity={back > 0 ? back : on(N.at) * (away > 0.92 ? 0 : 1)} w={SHEET.w} h={SHEET.h} word={N.word} size={SHEET.size} typed={ramp(f, N.wordAt, 14, (t) => t)} hot={Math.max(hot(N.at, 40), hot(p.readAt, 70), 0.6 * only)} ok={on(p.readAt)} gap={{ text: p.thought.text, k: back }} /> : null}
        <SvgText x={SHEET.x} y={SHEET.y + 164} size={SHEET.name} weight={700} opacity={Math.max(on(N.at) * (1 - on(p.walk.goAt - 6, 8)), back)}>{N.name}</SvgText>
        {/* it was in the head all the time */}
        <Bubble x={320} y={226} w={430} h={108} k={on(p.thought.at) * dim} lines={[p.thought.text]} size={48 + 3 * think} line={50} by="thought" tail={{ x: P.cook - 40, y: 340 }} />
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

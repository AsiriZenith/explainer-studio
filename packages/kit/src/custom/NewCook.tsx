// NewCook: a restaurant kitchen. A new cook, an oven, a knife, a mixer, a back door where the fish comes in, and an empty place on the shelf: the soup is good, but not the soup of the house. Later the same places get their real names, and at the end fish and recipe give the right soup.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { BackDoor, Cook, Counter, Crate, FishArt, Jar, KitchenWall, KnifeBoard, Mixer, Oven, RecipeBook, ReportSheet, SoupBowl, StepsPage, StockPot } from './cookThings';
import { COOKING, cookWindows, type NewCookProps } from './cookModel';
import { Walker } from './doorThings';
import { ROUND, bump, lerp } from './flowShared';
import { Badge, Bubble, SwapName } from './hotelThings';
import { Magnify, Wrench } from './plugThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => cookWindows(props as unknown as NewCookProps);
const soft = (f: number, at: number, len: number) => ramp(f, at, len, EASE.smooth);

export const NewCook: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as NewCookProps, f = useCurrentFrame(), c = usePalette(), G = COOKING, on = (at: number | undefined, len = 16) => (at === undefined ? 0 : ramp(f, at, len, EASE.out)), hot = (at: number | undefined, len = 46) => (at === undefined ? 0 : bump(f, at, len)), T = p.tools, D = p.door, S = p.soup, V = p.guest, B = p.book;
  const all = Math.max(0, ...p.pulses.map((a) => hot(a, 50))), pulse = (place: string) => Math.max(all, ...p.names.filter((n) => n.place === place).flatMap((n) => [hot(n.at), hot(n.then?.at), hot(n.gives?.at)])), claude = p.cook.claudeAt === undefined ? 0 : soft(f, p.cook.claudeAt, 22);
  // the cook: comes in, uses the tools, stirs, serves
  const ck = on(p.cook.at, 14), walk = p.cook.walkAt === undefined ? 1 : soft(f, p.cook.walkAt, 46), using = T.useAt === undefined ? 0 : on(T.useAt, 12) * (1 - on(T.useAt + 78, 16)), stir = S ? on(S.at, 10) * (1 - on(S.serveAt - 4, 8)) : 0, give = S ? on(S.serveAt, 8) * (1 - on(S.serveAt + 30, 14)) : 0, cx = lerp(-60, G.cook.x, walk) - 34 * Math.max(using, stir), side = give > 0.05 || claude > 0.5 ? 1 : -1;
  const lit = (at: number) => Math.min(1, on(at) * 0.75 + hot(at)), crate = soft(f, D.crateAt, 34), fishGone = S?.fishAt === undefined ? 0 : on(S.fishAt, 4), fishFly = S?.fishAt === undefined ? 0 : soft(f, S.fishAt, 34), pot = { x: G.oven.x, y: G.floor - 318 * G.oven.s }, crateAt = { x: G.door.x + 6, y: lerp(G.floor - 60, G.floor - 2, crate) };
  const plate = S ? soft(f, S.serveAt, G.serve) : 0, bowl = { x: lerp(cx + 172, G.table.x, plate), y: lerp(620, G.table.y - 4, plate) - 40 * Math.sin(Math.PI * plate) }, open = B?.openAt === undefined ? 0 : soft(f, B.openAt, 26), gap = on(p.gapAt), bk = B ? on(B.at, 22) : 0, bookHot = Math.max(hot(B?.at, 60), hot(B?.hotAt, 70), pulse('book')), R = p.report, rk = R ? on(R.at, 18) * (1 - on(R.until, 14)) : 0;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <KitchenWall x={G.room.x} y={G.room.y} w={G.room.w} h={G.floor - G.room.y} opacity={ramp(f, -8, 20, EASE.out)} />
        {/* the back door, and what comes in every morning */}
        <BackDoor x={G.door.x} y={G.floor - 4} open={soft(f, D.openAt, 26)} hot={pulse('door')} id="cook-door" />
        {/* the shelf with its empty place */}
        <g {...ROUND}><path d={`M ${G.shelf.x + 60} ${G.shelf.y + 22} v 34 M ${G.shelf.x + G.shelf.w - 60} ${G.shelf.y + 22} v 34`} stroke={c.ink} strokeWidth={9} /><rect x={G.shelf.x} y={G.shelf.y} width={G.shelf.w} height={24} rx={8} fill={mixHex(c.structure, c.bg[2], 0.35)} stroke={c.ink} strokeWidth={6} /><Jar x={G.shelf.x + 56} y={G.shelf.y - 4} s={1.04} tone={0} /><Jar x={G.shelf.x + 138} y={G.shelf.y - 4} s={0.8} tone={2} /><Jar x={G.shelf.x + G.shelf.w - 52} y={G.shelf.y - 4} s={1.04} tone={1} />
          {bk < 0.99 && <g opacity={(0.35 + 0.65 * gap) * (1 - bk)}><rect x={G.gap.x - G.gap.w / 2} y={G.shelf.y - G.gap.h - 6} width={G.gap.w} height={G.gap.h} rx={12} fill={c.bg[2]} fillOpacity={0.5} stroke={gap > 0.4 ? c.fail : c.ink2} strokeWidth={6 + 3 * hot(p.gapAt)} strokeDasharray="18 13" /><SvgText x={G.gap.x} y={G.shelf.y - G.gap.h / 2 - 2} size={88} weight={700} fill={c.ink} opacity={gap} halo={false}>?</SvgText></g>}
          {bk > 0.01 && <RecipeBook x={G.gap.x} y={G.shelf.y - 94 - 90 * (1 - bk)} s={1.02 * (1 + 0.08 * bookHot)} hot={Math.max(0.25, bookHot)} opacity={bk} />}</g>
        {/* the open recipe, step by step */}
        {open > 0.01 && B?.openAt !== undefined && <g><path d={`M ${G.gap.x} ${G.shelf.y + 26} V ${G.page.y - G.page.h / 2}`} stroke={c.activeHi} strokeWidth={8} strokeDasharray="4 18" opacity={open} {...ROUND} /><StepsPage x={G.page.x} y={G.page.y + 30 * (1 - open)} w={G.page.w} h={G.page.h} n={4} k={(i) => ramp(f, B.openAt! + 14 + 15 * i, 16, EASE.out)} opacity={open} hot={bookHot} /></g>}
        {/* oven, knife and mixer */}
        <Counter x={G.counter.x} y={G.floor - 2} w={G.counter.w} h={G.counter.h} /><Oven x={G.oven.x} y={G.floor - 2} s={G.oven.s} on={Math.max(lit(T.ovenAt), using, stir)} hot={Math.max(hot(T.ovenAt), using, pulse('oven'), pulse('tools'))} />
        <KnifeBoard x={G.counter.x + 72} y={G.floor - G.counter.h - 8} s={0.78} cut={using > 0.1 && T.useAt !== undefined ? f - T.useAt : 0} hot={Math.max(hot(T.knifeAt), using, all)} opacity={0.3 + 0.7 * on(T.knifeAt)} /><Mixer x={G.counter.x + 196} y={G.floor - G.counter.h - 6} s={0.9} run={Math.max(using, hot(T.mixerAt, 40))} f={f} hot={Math.max(hot(T.mixerAt), using, all)} opacity={0.3 + 0.7 * on(T.mixerAt)} />
        {S && <StockPot x={pot.x} y={pot.y} s={0.86} cook={Math.max(stir, on(S.at + 8) * 0.5)} f={f} hot={stir * 0.6} opacity={on(S.at - 12, 14)} />}
        {p.cards.map((k, i) => { const o = on(k.at, 18), y = 236 + i * 104; return o <= 0.01 ? null : <g key={k.text} opacity={o} transform={`translate(0 ${(26 * (1 - o)).toFixed(1)})`} {...ROUND}><rect x={132} y={y - 42} width={400} height={84} rx={20} fill={c.activeSoft} stroke={mixHex(c.active, c.activeHi, hot(k.at))} strokeWidth={6} /><SvgText x={332} y={y + 2} size={40} weight={700} mono halo={false}>{k.text}</SvgText></g>; })}
        {/* the guest */}
        {V && <g opacity={on(V.at, 18)}><g stroke={c.ink} strokeWidth={8} {...ROUND}><path d={`M ${G.table.x} ${G.table.y + 10} V ${G.floor - 8} M ${G.table.x - 54} ${G.floor - 8} h 108`} strokeWidth={14} /><rect x={G.table.x - 116} y={G.table.y} width={232} height={20} rx={8} fill={mixHex(c.structure, c.bg[2], 0.3)} strokeWidth={6} /></g><Walker x={G.guest.x + 60 * (1 - on(V.at, 26))} y={G.floor - 4} s={G.guest.s} hair="long" tone="b" side={-1} arm={0.1} happy={f < V.verdict.at ? 0.6 : V.verdict.is === 'ok' ? 1 : 0.6 - 0.6 * on(V.verdict.at)} /></g>}
        {/* the cook */}
        <Cook x={cx} y={G.floor - 2} s={G.cook.s} claude={claude} side={side} arm={Math.max(stir * (0.72 + 0.2 * Math.sin(f / 4)), using * (0.55 + 0.3 * Math.sin(f / 5)), give * 0.45)} step={walk > 0.02 && walk < 0.97 ? f / 4 : 0} happy={V?.verdict.is === 'fail' ? 0.9 - 0.9 * on(V.verdict.at + 14) : 0.9} look={V && S && f > S.serveAt ? 1 : bk > 0.5 ? 0.9 : -0.4} opacity={ck} />
        {/* the crate: from outside to the front of the door */}
        {crate > 0.01 && <Crate x={crateAt.x} y={crateAt.y} s={lerp(0.5, 0.94, crate)} what={D.what} hot={Math.max(hot(D.crateAt, 60), pulse('door') * 0.7)} fish={1 - fishGone} opacity={Math.min(1, 3 * crate) * (D.foodAt === undefined ? 1 : 1 - on(D.foodAt, 14))} />}
        {D.foodAt !== undefined && <Crate x={crateAt.x} y={crateAt.y} s={0.94} what="food" fish={1 - fishGone} hot={hot(D.foodAt)} opacity={on(D.foodAt, 14)} />}
        {D.bringsAt !== undefined && [0, 1].map((i) => { const k = ramp(f, D.bringsAt! + 12 * i, 26, EASE.smooth); return k <= 0.01 ? null : <g key={i} opacity={Math.min(1, 3 * k)} transform={`translate(${(crateAt.x + (i ? 1 : -1) * 62 * k).toFixed(1)} ${(crateAt.y - 130 - 160 * k - 40 * Math.sin(Math.PI * k)).toFixed(1)})`}><circle r={54} fill={c.activeSoft} stroke={c.activeHi} strokeWidth={7} />{i ? <Magnify x={-7} y={-7} s={0.74} /> : <Wrench x={0} y={0} s={0.66} turn={28} />}</g>; })}
        {fishFly > 0.01 && fishFly < 0.99 && <FishArt x={lerp(crateAt.x + 16, pot.x, fishFly)} y={lerp(crateAt.y - 126, pot.y - 120, fishFly) - 210 * Math.sin(Math.PI * fishFly)} s={0.94} turn={-62 - 260 * fishFly} />}
        {rk > 0.01 && R && <g opacity={rk}><path d={`M ${G.gap.x} ${G.shelf.y + 34} Q ${G.gap.x} ${G.table.y - 60} ${G.table.x + 70} ${G.table.y - 60}`} fill="none" stroke={c.activeHi} strokeWidth={8} strokeDasharray="4 20" strokeDashoffset={-f * 1.6} {...ROUND} /><ReportSheet x={G.table.x - 40} y={G.table.y - 44} w={214} h={276} money="$" returns chart={ramp(f, R.at + 8, 22, EASE.out)} money2={on(R.at + 22)} row={on(R.at + 32)} ok={on(R.at + 40)} /><Badge x={G.table.x + 66} y={G.table.y - 180} is="ok" k={ramp(f, R.at + 42, 14, EASE.overshoot)} r={34} /></g>}
        {S && plate > 0 && <SoupBowl x={bowl.x} y={bowl.y} s={0.94} f={f} steam={1} hot={V?.verdict.is === 'ok' ? on(V.verdict.at) : 0} />}
        {V?.order && S && <Bubble {...G.bubble} line={44} k={ramp(f, V.order.at, 14, EASE.overshoot) * (1 - on(S.at - 8, 10))} lines={[V.order.text]} by="guest" tone="b" tail={{ x: G.guest.x - 78, y: 580 }} />}
        {V && <Bubble {...G.bubble} line={44} k={ramp(f, V.verdict.at, 14, EASE.overshoot)} lines={[V.verdict.text]} by="guest" tone="b" tail={{ x: G.guest.x - 78, y: 580 }} bad={V.verdict.is === 'fail' ? on(V.verdict.at + 10) : 0} ok={V.verdict.is === 'ok' ? on(V.verdict.at + 10) : 0} />}
        <path d={`M ${G.room.x} ${G.floor} H ${G.room.x + G.room.w}`} stroke={c.structure} strokeWidth={10} {...ROUND} />
        {/* the names of the places, first those of the kitchen, then the real ones */}
        {p.names.map((n) => { const x = G.xs[n.place], g = n.gives, gone = g ? on(g.at, 14) : 0; return <g key={n.place}><SwapName x={x} y={n.upAt === undefined ? G.name : lerp(G.name, G.up, soft(f, n.upAt, 24))} f={f} n={n} size={n.then && f >= n.then.at + 10 ? 58 : 48} ramp={(a, b, d) => ramp(a, b, d, EASE.out)} />{n.gist && <SvgText x={x} y={G.gist} size={42} weight={650} fill={c.ink2} opacity={on(n.gist.at) * (1 - gone)} halo={false}>{n.gist.text}</SvgText>}{g && <SvgText x={x} y={G.gist} size={46} weight={700} fill={mixHex(c.ink, c.activeHi, hot(g.at, 60))} opacity={gone} halo={false}>{g.text}</SvgText>}</g>; })}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

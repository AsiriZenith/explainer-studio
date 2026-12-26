// PileToCamper: the pile of code from the hook beside the camper. A bed, a tank, a lock: each block was a part that the camper already has. Then the pile leaves block by block, the counter runs down, and one block stays: the part nobody else can write.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { flyAt } from './errandModel';
import { ROUND, bump, inOut, lerp } from './flowShared';
import { Badge } from './hotelThings';
import { FarMountains } from './mountainThings';
import { ROAD, SOLVE, VAN, blockH, leftAt, pileLinesAt, pileY, solveWindows, vanWidth, withComma, type PartKind, type PileToCamperProps } from './vanModel';
import { BlockSign, CamperVan, CodeBlock, SmallBug, VanPart, partSpot } from './vanThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => solveWindows(props as unknown as PileToCamperProps);

export const PileToCamper: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as PileToCamperProps, f = useCurrentFrame(), c = usePalette(), on = (at: number | undefined, len = 16) => (at === undefined ? 0 : ramp(f, at, len, EASE.out)), hot = (at: number | undefined, len = 50) => (at === undefined ? 0 : bump(f, at, len));
  const G = SOLVE, V = G.camper, P = G.pile, mid = P.x + P.w / 2, lit = on(p.camper.at, 26), cx = V.x + vanWidth(VAN.L, V.s) / 2, grow = ramp(f, p.stay.growAt, 30, EASE.smooth), same = inOut(f, p.same.at, p.camper.at), count = lerp(G.count, 520, grow), own = p.blocks.findIndex((b) => b.icon === 'own'), of = (k: PartKind) => p.blocks.find((b) => b.part === k);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <FarMountains y={ROAD} f={f} opacity={0.7} /><path d={`M 0 ${ROAD} H 1920`} stroke={c.structure} strokeWidth={9} />
        <CamperVan id="solved" camper x={V.x} y={ROAD} s={V.s} f={f} lit={0.15 + 0.85 * lit} dim={0.45 * (1 - lit)} engine={lit} hot={hot(p.camper.at, 60)} opacity={on(p.at)}>
          {(['bed', 'lamp', 'tank', 'stove', 'lock'] as const).map((k) => { const b = of(k), seen = Math.max(on(b?.seeAt), lit); return <VanPart key={k} kind={k} f={f} k={seen} ghost={1 - seen} hot={Math.max(hot(b?.seeAt), hot(b?.linkAt, 60))} />; })}
        </CamperVan>
        {/* a thread from the block to what it really was */}
        {p.blocks.map((b, i) => { if (!b.part || b.linkAt === undefined) return null; const q = partSpot(b.part, V.x, ROAD, V.s), y = pileY(p.blocks, i), t = ramp(f, b.linkAt, 20, EASE.out), o = 1 - on(p.go.at - 6, 12), x1 = lerp(P.x + P.w + 8, q.x - 40, t); return t * o <= 0.01 ? null : <g key={b.name} opacity={o}><path d={`M ${P.x + P.w + 8} ${y} Q ${lerp(P.x + P.w, x1, 0.5)} ${y - 40 * t} ${x1} ${lerp(y, q.y, t)}`} fill="none" stroke={mixHex(c.active, c.activeHi, hot(b.linkAt, 60))} strokeWidth={9} strokeDasharray="3 19" {...ROUND} /><Badge x={q.x} y={q.y - 6} is="ok" k={on(p.usefulAt + 5 * i)} r={38} /></g>; })}
        {/* the pile, and how it leaves */}
        {p.blocks.map((b, i) => { if (b.icon === 'own') return null; const u = 1 - leftAt(p, i, f), t = u * u * (3 - 2 * u), q = b.part ? partSpot(b.part, V.x, ROAD, V.s) : { x: V.x + (VAN.L + 216) * V.s, y: ROAD - 176 * V.s }, z = flyAt({ x: mid, y: pileY(p.blocks, i) }, q, 120, t); return u >= 1 ? null : <CodeBlock key={b.name} b={b} x={z.x} y={z.y} s={lerp(1, 0.16, t)} w={P.w} f={f} opacity={on(p.at) * (1 - 0.85 * t * t)} hot={Math.max(hot(b.linkAt, 60), 0.35 * on(b.linkAt))} />; })}
        {/* what stays */}
        {own >= 0 && (() => { const b = p.blocks[own], B = G.big, y0 = pileY(p.blocks, own, (j) => leftAt(p, j, f)), h = lerp(blockH(b), B.h, grow), w = lerp(P.w, B.w, grow), x = lerp(mid, B.x + B.w / 2, grow), y = lerp(y0, ROAD - 6 - B.h / 2, grow), z = Math.max(hot(p.stay.at, 70), hot(p.stay.growAt + 20, 80), 0.3 * grow); return <g opacity={on(p.at)}>{grow < 0.5 && <CodeBlock b={b} x={x} y={y} w={w} f={f} hot={z} opacity={1 - 2 * grow} />}{grow > 0.01 && <g opacity={Math.min(1, 2 * grow)} {...ROUND}><rect x={x - w / 2 - 14} y={y - h / 2 - 14} width={w + 28} height={h + 20} rx={34} fill={c.active} opacity={0.2 + 0.12 * Math.sin(f / 14)} /><rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={24} fill={c.activeSoft} stroke={mixHex(c.active, c.activeHi, z)} strokeWidth={9} /><BlockSign x={x + w / 2 - 62} y={y - h / 2 + 58} s={1.1} icon="own" color={c.activeHi} />{p.stay.lines.map((l, i) => <SvgText key={l} x={x - w / 2 + 38} y={y + (i - (p.stay.lines.length - 1) / 2) * 76 + 3} size={B.size} weight={750} anchor="start" opacity={on(p.stay.growAt + 14 + 10 * i)} halo={false}>{l}</SvgText>)}</g>}</g>; })()}
        <g opacity={on(p.at)}><SvgText x={P.x + 226} y={count} size={88} weight={750} anchor="end" fill={mixHex(c.ink, c.activeHi, f >= p.go.at ? 0.4 + 0.6 * hot(p.go.until - 10, 60) : 0)}>{withComma(pileLinesAt(p, f))}</SvgText><SvgText x={P.x + 252} y={count + 8} size={54} weight={700} anchor="start">{p.unit}</SvgText></g>
        {/* all this work, and the bugs? */}
        <g opacity={same}><SmallBug x={150} y={904} s={0.72} f={f} ok={1} /><SvgText x={216} y={908} size={48} weight={700} anchor="start">{p.same.text}</SvgText></g>
        <SvgText x={cx} y={910 + 12 * (1 - lit)} size={56} weight={750} fill={mixHex(c.ink, c.activeHi, 0.4 + 0.6 * hot(p.camper.at, 70))} opacity={lit}>{p.camper.name}</SvgText>
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

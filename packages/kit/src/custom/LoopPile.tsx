// LoopPile: a room at dark. A small agent repairs a small bug, and its loop is one thin block of code. Pages of a calendar fly away, block after block lands on it, the lines are counted. At the end the agent repairs the same small bug.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { creamOf } from './cakeThings';
import { mixHex } from './color';
import { Walker } from './doorThings';
import { RunBot } from './errandThings';
import { ROUND, bump, inOut, lerp } from './flowShared';
import { Badge, Bubble } from './hotelThings';
import { NewsRoom } from './newsThings';
import { Wrench } from './plugThings';
import { HOOK, ROAD, linesAt, loopPileWindows, pileY, withComma, type LoopPileProps } from './vanModel';
import { CodeBlock, SmallBug } from './vanThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => loopPileWindows(props as unknown as LoopPileProps);

export const LoopPile: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as LoopPileProps, f = useCurrentFrame(), c = usePalette(), on = (at: number, len = 16) => ramp(f, at, len, EASE.out), hot = (at: number, len = 46) => bump(f, at, len);
  const G = HOOK, C = G.cal, cream = creamOf(c), mid = G.pile.x + G.pile.w / 2, boss = inOut(f, p.boss.at, p.boss.until), page = p.days.reduce((b, d, i) => (f >= d.at ? i : b), -1), later = f >= p.again.at - 30, bugAt = later ? p.again.at : p.bug.at, okAt = later ? p.again.okAt : p.bug.okAt, bugIn = ramp(f, bugAt, 26, EASE.smooth), ok = on(okAt), hit = Math.max(0, Math.sin((f - bugAt - 20) / 3.2)) * (f > bugAt + 20 && f < okAt ? 1 : 0), bugK = later ? 1 : 1 - on(p.boss.until, 20), landed = p.blocks.slice(1).filter((b) => f >= b.at).length, tired = landed / Math.max(1, p.blocks.length - 1), asks = on(p.wonderAt), lift = Math.max(0, ...p.blocks.map((b) => hot(b.at - 8, 30))), last = p.blocks[p.blocks.length - 1].at + 24;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <NewsRoom f={f} windows={[{ x: 96, w: 640 }]} id="pile" />
        {/* the calendar */}
        {page >= 0 && <g opacity={on(p.days[0].at)}>{[page, page - 1].filter((i) => i >= 0).map((i) => { const now = i === page, t = now ? 0 : ramp(f, p.days[page].at, 26, EASE.out); return t >= 1 ? null : <g key={i} opacity={1 - t} transform={`translate(${(C.x - 190 * t).toFixed(1)} ${(C.y - 150 * t).toFixed(1)}) rotate(${(-38 * t).toFixed(1)})`} {...ROUND}><rect x={-C.w / 2} y={-C.h / 2} width={C.w} height={C.h} rx={16} fill={cream} stroke={mixHex(c.structure, c.activeHi, now ? hot(p.days[i].at) : 0)} strokeWidth={7} /><path d={`M ${-C.w / 2 + 4} ${-C.h / 2 + 62} V ${-C.h / 2 + 18} Q ${-C.w / 2 + 4} ${-C.h / 2 + 4} ${-C.w / 2 + 18} ${-C.h / 2 + 4} H ${C.w / 2 - 18} Q ${C.w / 2 - 4} ${-C.h / 2 + 4} ${C.w / 2 - 4} ${-C.h / 2 + 18} V ${-C.h / 2 + 62} Z`} fill={mixHex(c.structure, c.bg[2], 0.25)} /><path d="M -62 -132 V -94 M 62 -132 V -94" stroke={c.ink} strokeWidth={13} /><SvgText x={0} y={34} size={58} weight={750} fill={c.bg[2]} halo={false}>{p.days[i].text}</SvgText></g>; }).reverse()}</g>}
        {/* two people */}
        <Walker x={G.dev} y={ROAD + 6} s={0.78} hair="dev" tone="a" side={1} arm={Math.max(0.1, lift)} happy={0.9 - 0.9 * tired - 0.3 * asks} opacity={on(p.dev.at)} />
        <Walker x={lerp(640, G.boss, on(p.boss.at, 24))} y={ROAD + 6} s={0.78} hair="long" tone="n" side={-1} arm={0.3} step={boss < 1 && boss > 0 ? f / 3 : 0} happy={1} opacity={boss} />
        <Bubble x={506} y={316} w={420} h={116} k={inOut(f, p.boss.textAt, p.boss.until)} lines={[p.boss.text]} size={50} line={56} by="guest" tone="n" tail={{ x: 530, y: 440 }} />
        {/* the agent and the small bug */}
        <RunBot x={G.agent} y={ROAD - 4} s={0.72} look={0.8} opacity={on(p.agent.at)} /><g opacity={on(p.agent.at)}><Wrench x={G.agent + 118} y={ROAD - 122 - 26 * hit} s={0.86} turn={-38 + 34 * hit} /></g>
        <SmallBug x={G.bug} y={ROAD - 46 - 5 * hit} s={lerp(0.3, 1.05, bugIn)} f={f} ok={ok} opacity={Math.min(1, 2 * bugIn) * bugK} /><Badge x={G.bug + 4} y={ROAD - 150} is="ok" k={ok * bugK} r={44} />
        {/* the pile */}
        {p.blocks.map((b, i) => { const t = ramp(f, b.at - 4, 26, EASE.out), y = pileY(p.blocks, i), x0 = i ? G.dev + 160 : G.agent; return f < b.at - 4 ? null : <CodeBlock key={b.name} b={b} x={lerp(x0, mid, t)} y={lerp(i ? 560 : 640, y, t) - 150 * Math.sin(Math.PI * t) * (i ? 1 : 0.4)} s={lerp(0.35, 1, t)} w={G.pile.w} turn={i ? (1 - t) * -14 : 0} f={f} hot={Math.max(hot(b.at + 14, 40), 0.55 * hot(p.wonderAt + 6 * i, 60))} />; })}
        <g opacity={on(p.blocks[0].at + 8)}><SvgText x={mid - 34} y={G.count} size={88} weight={750} anchor="end" fill={mixHex(c.ink, c.activeHi, hot(last - 10, 60))}>{withComma(linesAt(p.blocks, f))}</SvgText><SvgText x={mid - 8} y={G.count + 8} size={54} weight={700} anchor="start">{p.unit}</SvgText></g>
        {asks > 0.01 && <g opacity={asks}><circle cx={G.dev + 104} cy={ROAD - 408} r={48} fill={c.surface} stroke={c.active} strokeWidth={6} /><SvgText x={G.dev + 104} y={ROAD - 405} size={64} weight={750} halo={false}>?</SvgText></g>}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

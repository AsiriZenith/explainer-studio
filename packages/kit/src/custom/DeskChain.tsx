// DeskChain: the first pattern. One desk writes, the next one translates, and a small gate between them asks one question. A page that is not complete goes back. Then Claude sits at both desks.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { ROUND, bump, inOut, lerp } from './flowShared';
import { Badge } from './hotelThings';
import { CHAIN, chainWindows, secondPage, type DeskChainProps } from './newsModel';
import { NewsDesk, NewsPage, NewsRoom, PlateSwap } from './newsThings';
import { FLOOR } from './newsModel';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => chainWindows(props as unknown as DeskChainProps);

export const DeskChain: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as DeskChainProps, f = useCurrentFrame(), c = usePalette(), on = (at: number | undefined, len = 16) => (at === undefined ? 0 : ramp(f, at, len, EASE.out)), hot = (at: number | undefined, len = 46) => (at === undefined ? 0 : bump(f, at, len));
  const G = CHAIN, A = p.page, Z = p.second, cl = p.claudeAt === undefined ? 0 : ramp(f, p.claudeAt, 22, EASE.smooth), go = ramp(f, A.goAt, G.slide, EASE.smooth), tr = ramp(f, A.translateAt, 16, EASE.smooth), away = ramp(f, Z.at - 26, 20, EASE.smooth), q = secondPage(Z, f), py = G.belt - 16 - G.page.h / 2, gate = ramp(f, p.gate.at, 18, EASE.out), failed = inOut(f, Z.failAt, Z.fixAt + 6), passed = on(Z.passAt + 12), ask = Math.max(hot(p.gate.askAt, 50), hot(p.gate.at, 40)), ge = failed > 0.4 ? c.fail : passed > 0.4 ? c.ok : mixHex(c.ink2, c.activeHi, ask), gx = G.spots.gate;
  const flip = Math.abs(Math.cos(Math.PI * tr)), flip2 = Math.abs(Math.cos(Math.PI * q.done));
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <NewsRoom f={f} id="chain" lamps={[1570]} windows={[{ x: 96, w: 560 }, { x: 1264, w: 560 }]} h={210} dim={0.3} />
        {/* the gate stands behind the pages, its sign over them */}
        {gate > 0.01 && <g opacity={gate} {...ROUND}><path d={`M ${gx - 176} ${FLOOR} V 322 M ${gx + 176} ${FLOOR} V 322`} stroke={ge} strokeWidth={20} /><rect x={gx - 200} y={188} width={400} height={134} rx={22} fill={c.surface} stroke={ge} strokeWidth={8} /><SvgText x={gx} y={256} size={48} weight={700} fill={c.ink} halo={false}>{p.gate.text}</SvgText></g>}
        {G.xs.map((x, i) => { const d = p.desks[i], t = d.then ? on(d.then.at, 20) : 0, h = Math.max(hot(d.at, 50), d.then ? hot(d.then.at, 50) : 0, i ? hot(A.translateAt, 40) : hot(A.at, 50), i ? hot(Z.passAt + 40, 50) : hot(Z.fixAt, 40)); return <NewsDesk key={x} x={x} s={G.s} w={G.w} who={i ? 2 : 0} claude={cl} look={i ? -0.8 : 0.8} hot={h} opacity={0.35 + 0.65 * on(d.at)} name={<PlateSwap x={x} s={G.s} name={d.name} k={on(d.at)} then={d.then?.name} t={t} />} />; })}
        {/* the table between them */}
        <path d={`M ${G.xs[0] + 274} ${G.belt + 8} H ${G.xs[1] - 274}`} stroke={mixHex(c.structure, c.bg[2], 0.1)} strokeWidth={30} strokeLinecap="round" /><path d={`M ${G.xs[0] + 274} ${G.belt - 8} H ${G.xs[1] - 274}`} stroke={mixHex(c.structure, c.ink, 0.35)} strokeWidth={6} strokeLinecap="round" />{[720, 1200].map((x) => <path key={x} d={`M ${x} ${G.belt + 24} V ${FLOOR}`} stroke={mixHex(c.structure, c.bg[2], 0.2)} strokeWidth={16} />)}
        {/* the first page: written, handed over, translated */}
        {f >= A.at - 6 && away < 0.99 && <g opacity={on(A.at - 6) * (1 - away)} transform={`translate(${(lerp(G.spots.a, G.spots.b, go) + 60 * away).toFixed(1)} ${py}) scale(${Math.max(0.03, flip).toFixed(3)} 1)`}><NewsPage x={0} y={0} w={G.page.w} h={G.page.h} title={tr > 0.5 ? A.then : A.title} size={34} written={ramp(f, A.at, 30, (t) => t)} foreign={tr > 0.5 ? 0.5 : 0} hot={Math.max(hot(A.at, 40), hot(A.goAt, G.slide), hot(A.translateAt, 40))} /></g>}
        {/* the second page: half of it is missing */}
        {f >= Z.at - 4 && <g><g opacity={on(Z.at - 4)} transform={`translate(${q.x.toFixed(1)} ${py}) scale(${Math.max(0.03, flip2).toFixed(3)} 1)`}><NewsPage x={0} y={0} w={G.page.w} h={G.page.h} title={q.done > 0.5 ? A.then : A.title} size={34} written={q.written} foreign={q.done > 0.5 ? 0.5 : 0} bad={failed} hot={Math.max(hot(Z.fixAt, 40), hot(Z.passAt, 60))} /></g>{failed > 0.01 && <g opacity={failed} transform={`translate(${q.x.toFixed(1)} ${py + 74})`}><rect x={-84} y={-34} width={168} height={76} rx={12} fill="none" stroke={c.fail} strokeWidth={6} strokeDasharray="12 10" /><SvgText x={0} y={5} size={58} weight={750} fill={c.fail} halo={false}>?</SvgText></g>}</g>}
        <Badge x={gx + 200} y={188} is="fail" k={failed} r={46} /><Badge x={gx + 200} y={188} is="ok" k={passed} r={46} />
        {/* the way back */}
        {inOut(f, Z.backAt, Z.passAt - 4) > 0.01 && <g opacity={inOut(f, Z.backAt, Z.passAt - 4)} fill="none" stroke={c.fail} strokeWidth={9} {...ROUND}><path d={`M ${gx - 40} ${G.belt + 66} Q ${(gx + G.spots.a) / 2} ${G.belt + 146} ${G.spots.a + 50} ${G.belt + 72}`} strokeDasharray="4 20" /><path d={`M ${G.spots.a + 92} ${G.belt + 66} L ${G.spots.a + 46} ${G.belt + 68} L ${G.spots.a + 66} ${G.belt + 108}`} /></g>}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

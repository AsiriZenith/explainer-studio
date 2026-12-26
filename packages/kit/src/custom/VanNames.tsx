// VanNames: the same street. The empty van gets its real name, the Claude API with your own loop, and its screws; the camper gets its name, its engine glows, and the engine becomes a library for two languages.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { creamOf } from './cakeThings';
import { mixHex } from './color';
import { ROUND, bump, lerp } from './flowShared';
import { Walker } from './doorThings';
import { Wrench } from './plugThings';
import { ROAD, STREET, VAN, namesWindows, vanWidth, type VanNamesProps } from './vanModel';
import { CamperVan, LoopSign, VanPart } from './vanThings';
import { VanStreet } from './VanStreet';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => namesWindows(props as unknown as VanNamesProps);

export const VanNames: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as VanNamesProps, f = useCurrentFrame(), c = usePalette(), on = (at: number | undefined, len = 16) => (at === undefined ? 0 : ramp(f, at, len, EASE.out)), hot = (at: number | undefined, len = 46) => (at === undefined ? 0 : bump(f, at, len));
  const S = STREET, s = S.s, W = vanWidth(VAN.L, s), cream = creamOf(c), screws = on(p.screwsAt), cam = on(p.camper.then?.at), eng = on(p.engine.at, 24), lib = on(p.library.at), lift = p.chips.length ? 38 * ramp(f, p.chips[0].at - 24, 34, EASE.smooth) : 0, hood = { x: S.camper + (VAN.L + 216) * s, y: ROAD - 176 * s };
  const Name: React.FC<{ n: VanNamesProps['van']; x: number }> = ({ n, x }) => { const t = on(n.then?.at, 20); return <><SvgText x={x} y={900 - 14 * t} size={50} weight={700} opacity={on(n.at) * (1 - t)}>{n.name}</SvgText>{n.then && <SvgText x={x} y={900 + 14 * (1 - t)} size={50} weight={750} fill={mixHex(c.ink, c.activeHi, 0.4 + 0.6 * hot(n.then.at, 70))} opacity={t}>{n.then.name}</SvgText>}</>; };
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <g transform={`translate(0 ${(-lift).toFixed(1)})`}>
        <VanStreet f={f} autumn={0.12} sign="OCEAN" moon={1 - eng} />
        <CamperVan id="own" x={S.van} y={ROAD} s={s} f={f} lit={0.45} dim={0.5 * cam} hot={Math.max(hot(p.van.at + 4, 50), hot(p.van.then?.at, 60))}>
          {/* a loop of your own, put together by hand */}
          <LoopSign x={390} y={-272} s={1.9} turn={f * 2.4} color={mixHex(c.active, c.activeHi, hot(p.van.then?.at, 80))} opacity={on(p.van.then ? p.van.then.at + 18 : 0)} w={10} />
          <Walker x={186} y={VAN.floor} s={0.66} hair="short" tone="a" side={1} arm={0.4 + 0.4 * screws * Math.abs(Math.sin(f / 7))} happy={0.9} /><g opacity={on(p.van.at)}><Wrench x={302} y={VAN.floor - 160 - 22 * screws * Math.abs(Math.sin(f / 7))} s={0.6} turn={-40 + 26 * screws * Math.sin(f / 7)} /></g>
        </CamperVan>
        {/* every screw */}
        {[[40, -458], [200, -470], [380, -470], [560, -466], [24, -260], [20, -110], [250, -82], [440, -82], [700, -270], [836, -210], [640, -90]].map(([x, y], i) => { const k = ramp(f, p.screwsAt + 3 * i, 14, EASE.out); return k <= 0.01 ? null : <g key={i} opacity={k * (1 - 0.6 * cam)} transform={`translate(${S.van + x * s} ${ROAD + y * s}) rotate(${(f * 3 * (1 - on(p.screwsAt + 60 + 3 * i, 30)) + 40 * i).toFixed(1)}) scale(${(0.6 + 0.4 * k).toFixed(3)})`} {...ROUND}><circle r={21} fill={cream} stroke={c.bg[2]} strokeWidth={5} /><path d="M -11 0 H 11 M 0 -11 V 11" stroke={c.bg[2]} strokeWidth={6} /></g>; })}
        <CamperVan id="sdk" camper x={S.camper} y={ROAD} s={s} f={f} lit={0.4 + 0.6 * cam} dim={0.35 * (1 - cam)} hot={hot(p.camper.then?.at, 60)} engine={eng}>
          {(['bed', 'lamp', 'tank', 'stove', 'lock'] as const).map((k) => <VanPart key={k} kind={k} f={f} />)}
        </CamperVan>
        {/* the engine, then the same engine as a library */}
        <g opacity={eng} {...ROUND}><path d={`M ${hood.x} ${hood.y - 78} V ${lerp(hood.y - 78, 266, eng)}`} stroke={c.claude} strokeWidth={7} strokeDasharray="3 17" /><rect x={1116} y={162} width={740} height={92} rx={24} fill={c.claudeSoft} stroke={c.claude} strokeWidth={6} /><SvgText x={1486} y={210} size={46} weight={750} halo={false}>{p.engine.text}</SvgText></g>
        {p.library.langs.map((l, i) => { const k = on(l.at), x = 1286 + i * 300; return <g key={l.text} opacity={Math.max(0.3 * lib, k)} transform={`translate(0 ${(20 * (1 - lib)).toFixed(1)})`} {...ROUND}><path d={`M ${x - 128} 268 H ${x + 118} Q ${x + 134} 268 ${x + 134} 284 V 340 H ${x - 128} Q ${x - 146} 340 ${x - 146} 322 V 286 Q ${x - 146} 268 ${x - 128} 268 Z`} fill={mixHex(c.structure, c.bg[2], 0.35)} stroke={mixHex(c.ink, c.activeHi, hot(l.at, 60))} strokeWidth={6} /><path d={`M ${x - 112} 272 V 336`} stroke={c.ink} strokeWidth={5} opacity={0.6} /><SvgText x={x + 11} y={306} size={40} weight={750} opacity={Math.max(0.25, k)} halo={false}>{l.text}</SvgText></g>; })}
        <Name n={p.van} x={S.van + W / 2} /><Name n={p.camper} x={S.camper + W / 2} />
        </g>
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

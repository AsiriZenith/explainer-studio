// ThreeErrands: three helpers run from the main desk to three doors at the same time; behind each door is another job. Then each one shows its own instructions, and a belt with only the tools it needs.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { BeltTool, ErrandSign, LoosePage, RunBot } from './errandThings';
import { ERRANDS, GROUND, errandsWindows, type ThreeErrandsProps } from './errandModel';
import { creamOf } from './cakeThings';
import { bump, lerp } from './flowShared';
import { HallDoor } from './groundThings';
import { NewsDesk, NewsRoom, Plate } from './newsThings';
import { interWidth } from '../theme/textWidth';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => errandsWindows(props as unknown as ThreeErrandsProps);

export const ThreeErrands: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as ThreeErrandsProps, f = useCurrentFrame(), c = usePalette(), on = (at: number | undefined, len = 16) => (at === undefined ? 0 : ramp(f, at, len, EASE.out)), hot = (at: number | undefined, len = 46) => (at === undefined ? 0 : bump(f, at, len));
  const G = ERRANDS, D = G.door, run = ramp(f, p.goAt, p.thereAt - p.goAt, EASE.smooth), moving = run > 0 && run < 1;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <NewsRoom f={f} id="doors" windows={[{ x: 96, w: 400 }]} y={170} h={220} />
        <NewsDesk x={G.main} s={G.s} w={G.w} who={2} claude={1} look={0.9} hot={hot(p.main.at, 50)} name={<Plate x={G.main} s={G.s} text={p.main.name} />} />
        {p.doors.map((d, i) => { const x = G.doors[i], o = ramp(f, d.at, 22, EASE.smooth), h = hot(d.at, 60); return <g key={d.kind}><HallDoor x={x} y={GROUND} w={D.w} h={D.h} open={o} glow={creamOf(c)} hot={h} /><ErrandSign x={x + 22} y={GROUND - D.h / 2 - 10} s={1.5} kind={d.kind} opacity={on(d.at + 8)} color={c.ink} /><circle cx={x} cy={GROUND - D.h - 100} r={60} fill={mixHex(c.surface, c.active, 0.4 * o)} stroke={mixHex(c.structure, c.activeHi, Math.max(h, 0.5 * o))} strokeWidth={7} /><ErrandSign x={x} y={GROUND - D.h - 102} s={0.86} kind={d.kind} /><SvgText x={x} y={GROUND - D.h - 200} size={48} weight={700} fill={mixHex(c.ink, c.activeHi, h)} opacity={0.45 + 0.55 * o}>{d.name}</SvgText></g>; })}
        {/* three at once */}
        {p.doors.map((d, i) => { const x = lerp(G.main + 230 + 16 * i, G.doors[i] + G.helper, run), own = on(p.ownAt + 5 * i); return <g key={d.kind}><RunBot x={x} y={GROUND + 4} s={G.hs} step={moving ? f / 2.4 + i : 0} lean={moving ? 8 : 0} look={run < 1 ? 1 : f >= d.at && f < p.ownAt ? -1 : 0} opacity={on(p.goAt - 14 + 3 * i, 8)} /><LoosePage x={x + 4} y={GROUND - 344 + 30 * (1 - own)} s={1.08} opacity={own} hot={hot(p.ownAt + 5 * i, 50)} /></g>; })}
        {p.doors.map((d, i) => { const a = on(p.toolsAt[i]), ws = d.tools.map((t) => 74 + interWidth(t.name, G.size, 700) + 22), all = ws.reduce((q, w) => q + w, 0) - 22, x0 = G.doors[i] + G.helper - all / 2; return <g key={d.kind} opacity={a} transform={`translate(0 ${(24 * (1 - a)).toFixed(1)})`}><path d={`M ${G.doors[i] + G.helper} ${GROUND + 8} V ${G.belt - 34}`} stroke={c.active} strokeWidth={6} strokeDasharray="3 13" strokeLinecap="round" />{d.tools.map((t, j) => { const x = x0 + ws.slice(0, j).reduce((q, w) => q + w, 0); return <g key={t.name}><BeltTool x={x + 32} y={G.belt} s={0.64} tool={t.tool} hot={hot(p.toolsAt[i], 50)} /><SvgText x={x + 74} y={G.belt + 2} size={G.size} weight={700} anchor="start">{t.name}</SvgText></g>; })}</g>; })}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

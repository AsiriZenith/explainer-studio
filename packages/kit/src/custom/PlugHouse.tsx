// PlugHouse: a wall before the shared plug. Lamp, kettle and radio each have another end, an electrician ties them to the wall one by one, and again in the new house. Then one shape: the ends change, sockets come, everything works, and the wall may hide its wires.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { Walker } from './doorThings';
import { ROUND, bump, lerp } from './flowShared';
import { SkyWindow } from './keyThings';
import { PLUGS, plugHouseWindows, stops, type PlugHouseProps } from './plugModel';
import { Device, OddEnd, PlugHead, SocketFace, WallHole } from './plugThings';
import { Badge } from './hotelThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => plugHouseWindows(props as unknown as PlugHouseProps);

export const PlugHouse: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as PlugHouseProps, f = useCurrentFrame(), c = usePalette(), G = PLUGS, on = (at: number | undefined, len = 16) => (at === undefined ? 0 : ramp(f, at, len, EASE.out)), M = p.move, E = p.electrician;
  const first = stops(E.at, E.doneAt), second = M ? stops(M.againAt, p.shapeAt - 8) : [], moved = M ? ramp(f, M.at, 34, EASE.smooth) : 0, newHome = M !== undefined && f >= M.at + 17, slide = M ? (newHome ? lerp(1920, 0, Math.min(1, Math.max(0, (moved - 0.5) * 2))) : -1920 * Math.min(1, moved * 2)) : 0;
  const shape = on(p.shapeAt, 18), plugs = (i: number) => ramp(f, p.plugAt + 7 * i, 18, EASE.out), socks = (i: number) => ramp(f, p.socketAt + 7 * i, 18, EASE.out), fit = (i: number) => ramp(f, p.fitAt + 9 * i, 18, EASE.smooth), see = on(p.behindAt, 24) * (1 - ramp(f, p.behindAt + 62, 26, EASE.smooth));
  const tied = (i: number) => (newHome ? ramp(f, second[i] ?? 1e6, 8, EASE.out) : ramp(f, first[i], 10, EASE.out)) * (1 - shape), works = (i: number) => Math.max(tied(i), ramp(f, p.fitAt + 9 * i + 14, 14, EASE.out));
  // the electrician goes from hole to hole, first calmly, then in a hurry
  const plan = newHome ? second : first, start = newHome ? M!.againAt : E.at, seg = Math.max(0, plan.findIndex((a) => f < a)), done = f >= (plan[2] ?? 1e6), from = seg === 0 ? start : plan[seg - 1], len = (plan[seg] ?? 1) - from, go = done ? 1 : EASE.smooth(Math.min(1, Math.max(0, (f - from) / Math.max(1, len * 0.55)))), sx = (i: number) => G.xs[i] + G.man.dx, prev = seg === 0 ? (newHome ? 1900 : -40) : sx(seg - 1), leave = on(p.plugAt + 20, 40);
  const mx = done ? sx(2) : lerp(prev, sx(seg), go), walking = (!done && go < 0.98 && f >= start) || (leave > 0.02 && leave < 0.98), manK = (newHome ? on(M!.againAt - 6, 10) : on(E.at - 8, 14)) * (M && f >= M.at && !newHome ? 1 - Math.min(1, moved * 2) : 1) * (1 - leave), hurry = newHome ? 1 : 0;
  const wallA = mixHex(c.bg[1], c.structure, 0.24), wallB = mixHex(c.bg[1], c.code.keyword, 0.24), wall = newHome ? wallB : wallA, k0 = ramp(f, -8, 20, EASE.out), gone = on(p.missingAt, 16) * (1 - on(p.devices[0].at - 8, 14));
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <g transform={`translate(${slide.toFixed(1)} 0)`}>
          <g opacity={k0}><rect x={72} y={150} width={1776} height={G.floor - 150} rx={14} fill={wall} stroke={mixHex(c.structure, c.ink, 0.2)} strokeWidth={8} />{newHome ? <g stroke={c.ink} strokeWidth={5} opacity={0.09}>{Array.from({ length: 21 }, (_, i) => <path key={i} d={`M ${150 + i * 82} 158 V ${G.floor - 6}`} />)}</g> : <g fill={c.ink} opacity={0.1}>{Array.from({ length: 44 }, (_, i) => i % 11 === 10 && Math.floor(i / 11) % 2 ? null : <circle key={i} cx={150 + (i % 11) * 164 + (Math.floor(i / 11) % 2) * 82} cy={214 + Math.floor(i / 11) * 162} r={9} />)}</g>}
            <SkyWindow x={615} y={176} w={150} h={150} day={newHome ? 1 : 0.8} id="plug-win-a" /><SkyWindow x={1150} y={176} w={150} h={150} day={newHome ? 1 : 0.8} id="plug-win-b" /></g>
          {/* what is behind the wall: seen once, then nobody needs it */}
          {see > 0.01 && <g opacity={see}><rect x={150} y={572} width={1620} height={262} rx={18} fill={c.bg[2]} stroke={c.ink2} strokeWidth={6} strokeDasharray="18 14" /><g fill="none" strokeWidth={10} {...ROUND}><path d="M 170 780 C 360 600 420 840 640 700 S 900 840 1130 660 S 1500 840 1750 640" stroke={c.code.keyword} /><path d="M 170 640 C 420 860 560 580 800 760 S 1160 600 1330 780 S 1640 620 1750 780" stroke={c.code.string} /><path d="M 170 710 C 330 660 520 800 700 640 S 1040 800 1250 690 S 1560 800 1750 710" stroke={c.ink2} /></g></g>}
          {/* the shelf */}<g opacity={k0} {...ROUND}><rect x={190} y={G.shelf} width={1540} height={26} rx={8} fill={mixHex(c.structure, c.bg[2], 0.35)} stroke={c.ink} strokeWidth={6} /></g>
          {p.devices.map((d, i) => { const x = G.xs[i], k = ramp(f, d.at, 18, EASE.out), e = ramp(f, d.endAt, 18, EASE.out), w = works(i), pk = plugs(i), sk = socks(i), ft = fit(i), t = tied(i), endY = lerp(lerp(G.end - 40, G.end, e), G.hole - 96, Math.max(t, 0)), y = lerp(endY, G.hole, ft); return <g key={i}>
            <WallHole x={x} y={G.hole} tied={t} opacity={k0 * (1 - sk) * (0.45 + 0.55 * e)} /><SocketFace x={x} y={G.hole} s={0.7 + 0.3 * sk} opacity={sk} hot={Math.max(bump(f, p.socketAt + 7 * i, 40), ft)} full={ramp(f, p.fitAt + 9 * i + 12, 8, EASE.out)} />
            <g transform={`translate(0 ${(-46 * (1 - k)).toFixed(1)})`} opacity={k}>{e > 0.01 && <path d={`M ${x + 40} ${G.shelf + 26} C ${x + 90} ${G.shelf + 90} ${x - 50} ${y - 70} ${x} ${y}`} fill="none" stroke={mixHex(c.ink2, c.activeHi, 0.7 * w)} strokeWidth={11} opacity={e} {...ROUND} />}<Device x={x} y={G.shelf - 2} kind={d.kind} on={w} f={f} s={1.06} /></g>
            <OddEnd x={x} y={y} kind={d.kind} opacity={e * (1 - pk) * (1 - 0.7 * t)} hot={bump(f, d.endAt, 36)} s={1.02} />{pk > 0.01 && ft < 0.75 && <PlugHead x={x} y={y + 92 - 40 * ft} turn={90} s={0.94} hot={Math.max(bump(f, p.plugAt + 7 * i, 40), 0.3)} opacity={pk * (1 - Math.max(0, ft - 0.4) * 2.8)} />}
            <Badge x={x + 118} y={G.hole - 60} is="ok" k={ramp(f, p.fitAt + 9 * i + 18, 14, EASE.overshoot)} r={36} />
            {/* a spark while he ties */}{!shape && bump(f, (newHome ? second[i] : first[i]) - 8, 18) > 0.02 && <g stroke={c.activeHi} strokeWidth={8} opacity={bump(f, (newHome ? second[i] : first[i]) - 8, 18)} {...ROUND}>{[0, 60, 120, 180, 240, 300].map((q) => <path key={q} transform={`translate(${x} ${G.hole - 56}) rotate(${q})`} d="M 0 -44 V -66" />)}</g>}
          </g>; })}
        </g>
        {/* a world without it */}
        {p.missingAt !== undefined && gone > 0.01 && <g opacity={gone} {...ROUND}><circle cx={960} cy={650} r={178} fill={c.bg[2]} stroke={c.fail} strokeWidth={9} strokeDasharray="30 20" /><PlugHead x={990} y={650} s={1.6} opacity={0.45} /><Badge x={1090} y={526} is="fail" k={gone} r={50} /></g>}
        {/* one shape for all */}
        {shape > 0.01 && f < p.fitAt + 20 && (() => { const o = shape * (1 - on(p.plugAt + 16, 16)); return o <= 0.01 ? null : <g opacity={o}><circle cx={960} cy={650} r={178} fill={c.bg[2]} stroke={c.activeHi} strokeWidth={9} /><circle cx={960} cy={650} r={178 + 30 * bump(f, p.shapeAt, 40)} fill="none" stroke={c.activeHi} strokeWidth={5} opacity={0.5} /><PlugHead x={990} y={650} s={1.6} hot={1} /></g>; })()}
        <g opacity={k0}><path d={`M 72 ${G.floor} H 1848`} stroke={c.structure} strokeWidth={10} {...ROUND} /></g>
        <Walker x={lerp(mx, 2050, leave)} y={G.floor} s={G.man.s} hair="short" tone="a" cap="FIX" side={-1} arm={!walking && !done ? 0.75 + 0.25 * Math.sin(f / 3) : 0.3} step={walking ? f / (hurry ? 2 : 3) : 0} happy={hurry ? 0 : 0.5} opacity={manK} />
        {hurry > 0 && [0, 1].map((i) => { const u = (f / 24 + i / 2) % 1; return <path key={i} d={`M ${mx + 40 + 16 * i} ${G.floor - 340 - 26 * u} q -9 14 0 20 q 9 -6 0 -20 Z`} fill={c.code.string} opacity={manK * (1 - u)} />; })}
        {p.devices.map((d, i) => <SvgText key={i} x={G.xs[i]} y={G.name} size={46} weight={700} opacity={ramp(f, d.at, 16, EASE.out)} halo={false}>{d.name}</SvgText>)}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

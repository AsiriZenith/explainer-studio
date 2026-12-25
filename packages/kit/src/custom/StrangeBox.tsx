// StrangeBox: a box on the street with a perfect plug; nobody would take it home. Then the same box between your data and Claude: pages go in and are carried away, a text comes back with a line nobody ordered.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { creamOf } from './cakeThings';
import { mixHex } from './color';
import { Walker } from './doorThings';
import { ROUND, bump, lerp } from './flowShared';
import { Badge, Clerk } from './hotelThings';
import { Snoop } from './keyThings';
import { STRANGE, strangeWindows, type StrangeBoxProps } from './plugModel';
import { MoonSky, OddBox, PlugHead, SmallPage, StreetLamp } from './plugThings';
import { Skyline } from './taxiThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => strangeWindows(props as unknown as StrangeBoxProps);

export const StrangeBox: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as StrangeBoxProps, f = useCurrentFrame(), c = usePalette(), G = STRANGE, B = G.box, L = G.lanes, on = (at: number | undefined, len = 16) => (at === undefined ? 0 : ramp(f, at, len, EASE.out)), cream = creamOf(c);
  const inn = ramp(f, p.app.at, 34, EASE.smooth), bk = on(p.box.at, 20), plug = ramp(f, p.plugAt, 24, EASE.smooth), no = on(p.noAt, 14), warn = on(p.safeAt, 14) * (1 - on(p.box.nameAt, 12)), steal = on(p.stealAt, 18), hid = on(p.hidden.at, 18), dataK = on(p.data.at), textK = on(p.text.at), bx = lerp(B.x, 760, inn), bw = B.w, C = G.claude;
  const left = bx - bw / 2, right = bx + bw / 2, px = lerp(right + 150, C.x - 170, inn), py = lerp(G.floor - 96, 700, inn), walkIn = ramp(f, p.person.at, 40, EASE.smooth), back = ramp(f, p.noAt, 26, EASE.smooth), dataFrom = C.x - 150, dataY = (u: number) => lerp(L.data, G.floor - B.h + 10, Math.max(0, u - 0.7) / 0.3);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <Skyline y={G.floor} opacity={0.8 - 0.45 * inn} /><MoonSky x={1690} y={246} opacity={1 - 0.5 * inn} /><g opacity={1 - inn}><StreetLamp x={G.lamp} y={G.floor} h={560} on={1} /></g><path d={`M 72 ${G.floor} H 1848`} stroke={mixHex(c.structure, c.bg[2], 0.3)} strokeWidth={12} {...ROUND} />
        {/* your data goes to the box, a text comes back */}
        {dataK > 0.01 && <g opacity={dataK} fill="none" {...ROUND}><path d={`M ${dataFrom} ${L.data} H ${bx + 60} Q ${bx} ${L.data} ${bx} ${G.floor - B.h - 20}`} stroke={mixHex(c.structure, c.activeHi, 0.4)} strokeWidth={8} strokeDasharray="4 22" strokeDashoffset={-f * 2.2} /></g>}{textK > 0.01 && <path d={`M ${right + 14} ${L.text + 44} H ${dataFrom - 20}`} opacity={textK * (1 - 0.6 * hid)} fill="none" stroke={mixHex(c.structure, c.activeHi, 0.4)} strokeWidth={8} strokeDasharray="4 22" strokeDashoffset={-f * 2.2} {...ROUND} />}
        {f >= p.data.at && [0, 1, 2].map((i) => { const u = ((f - p.data.at) / 80 + i / 3) % 1, seen = f - p.data.at > 80 * (1 - i / 3) || u >= i / 3 ? 1 : 1, x = lerp(dataFrom, bx, Math.min(1, u / 0.72)); return <SmallPage key={i} x={x} y={u > 0.72 ? dataY(0.7 + (u - 0.72)) : L.data} s={0.86 * (1 - 0.6 * Math.max(0, (u - 0.8) / 0.2))} tone={c.active} turn={-6 + 5 * Math.sin(f / 12 + i)} opacity={dataK * seen * Math.min(1, 8 * u) * (1 - Math.max(0, (u - 0.86) / 0.14))} />; })}
        {/* the thief behind the box */}
        <Snoop x={lerp(-80, G.snoop.x, steal)} y={G.snoop.y} s={G.snoop.s} f={f} tx={bx} ty={G.snoop.y} opacity={steal} />{steal > 0.4 && [0, 1, 2].map((i) => { const u = ((f - p.stealAt) / 60 + i / 3) % 1; return <SmallPage key={i} x={lerp(left - 10, G.snoop.x + 90, u)} y={G.snoop.y + 40 - 90 * Math.sin(Math.PI * u)} s={0.8} tone={c.fail} turn={-20 * u} opacity={Math.sin(Math.PI * u) * steal} />; })}{p.thief && <SvgText x={G.snoop.x} y={G.name} size={46} weight={700} fill={c.ink} opacity={ramp(f, p.stealAt + 10, 14, EASE.out)} halo={false}>{p.thief}</SvgText>}
        {/* the box, its cable and its perfect plug */}
        <OddBox x={bx} y={G.floor - 4} w={bw} h={B.h} opacity={bk} hot={bump(f, p.box.at, 40)} bad={Math.max(steal, hid) > 0.5 ? 1 : 0} eyes={steal} /><g opacity={bk} {...ROUND}><path d={`M ${right} ${G.floor - 60} C ${right + 90} ${G.floor - 20} ${px - 230} ${py + 10} ${px - 112} ${py}`} fill="none" stroke={c.ink2} strokeWidth={15} opacity={plug} /><PlugHead x={px} y={py} s={1.18 - 0.2 * inn} hot={Math.max(0.3, bump(f, p.plugAt, 50))} opacity={plug} />{plug > 0.6 && inn < 0.2 && [0, 1, 2].map((i) => { const q = Math.max(0, Math.sin(f / 10 + i * 2)); return <path key={i} transform={`translate(${px - 70 + 74 * i} ${py - 84 - 18 * (i % 2)}) scale(${(0.6 + 0.5 * q).toFixed(2)})`} d="M 0 -18 V 18 M -18 0 H 18" stroke={cream} strokeWidth={7} opacity={q * (1 - inn * 5) * (1 - warn)} />; })}</g>
        {warn > 0.01 && <g opacity={warn} transform={`translate(${bx} ${G.floor - B.h - 112})`} {...ROUND}><path d="M 0 -76 L 84 66 H -84 Z" fill={c.bg[2]} stroke={c.fail} strokeWidth={10} strokeDasharray="24 14" /><path d="M 0 -26 V 20 M 0 44 V 45" stroke={c.fail} strokeWidth={15} /></g>}
        {/* somebody finds it, and leaves it there */}
        <Walker x={lerp(lerp(1980, G.person.x + 130, walkIn), 1560, back)} y={G.floor} s={G.person.s} hair="long" tone="b" side={-1} arm={0.55 * walkIn * (1 - back)} step={(walkIn > 0.02 && walkIn < 0.97) || (back > 0.02 && back < 0.97) ? f / 4 : 0} happy={0.5 - 0.5 * walkIn} opacity={on(p.person.at, 8) * (1 - Math.min(1, inn * 2))} /><Badge x={px - 30} y={py - 116} is="fail" k={no * (1 - Math.min(1, inn * 2))} r={50} />
        {/* Claude in your app */}
        <Clerk x={C.x} y={G.floor - 254 * C.s} s={C.s} m={1} look={-0.9} worry={hid} opacity={inn} />
        <SvgText x={(dataFrom + bx) / 2 + 60} y={L.data - 84} size={44} weight={700} opacity={dataK} halo={false}>{p.data.text}</SvgText><SvgText x={(right + dataFrom) / 2} y={L.text - 32} size={44} weight={700} opacity={textK * (1 - hid)} halo={false}>{p.text.text}</SvgText>
        {f >= p.text.at && hid < 0.99 && [0, 1].map((i) => { const u = ((f - p.text.at) / 84 + i / 2) % 1; return <SmallPage key={i} x={lerp(right, dataFrom - 30, u)} y={L.text + 44} s={0.92} tone={c.structure} opacity={(1 - hid) * textK * Math.sin(Math.PI * u) ** 0.5} />; })}
        {/* one of the notes, large: a line nobody ordered */}
        {hid > 0.01 && <g opacity={hid} transform={`translate(${((right + dataFrom) / 2).toFixed(1)} ${(L.text - 34 + 20 * (1 - hid)).toFixed(1)}) scale(0.92)`} {...ROUND}><rect x={-226} y={-124} width={452} height={232} rx={18} fill={cream} stroke={c.fail} strokeWidth={8} strokeDasharray="22 14" /><path d="M -190 -78 H 150 M -190 78 H 90" stroke={mixHex(c.structure, c.bg[2], 0.3)} strokeWidth={17} opacity={0.5} /><rect x={-206} y={-44} width={412} height={88} rx={12} fill={mixHex(cream, c.fail, 0.35)} /><SvgText x={0} y={2} size={40} weight={700} fill={c.bg[2]} halo={false}>{p.hidden.text}</SvgText><Badge x={218} y={-122} is="fail" k={ramp(f, p.hidden.at + 12, 14, EASE.overshoot)} r={40} /></g>}
        <SvgText x={bx} y={G.name} size={46} weight={700} opacity={on(p.box.nameAt)} halo={false}>{p.box.name}</SvgText><SvgText x={C.x} y={G.name} size={46} weight={700} fill={c.claudeText} opacity={inn} halo={false}>{p.app.name}</SvgText>
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

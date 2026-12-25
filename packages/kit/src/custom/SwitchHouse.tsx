// SwitchHouse: a vacation house, cut open. A dark hall with four white switches and no label, a cellar under it, a bathroom beside it. A hand presses one switch after the other; in the morning the water is cold, and a line runs back to the switch that did it.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { Walker } from './doorThings';
import { ROUND, bump, lerp } from './flowShared';
import { Badge } from './hotelThings';
import { SkyWindow } from './keyThings';
import { Suitcase } from './sessionThings';
import { HALL, houseSwitchWindows, type SwitchHouseProps } from './switchModel';
import { HallLamp, Hum, PointHand, Pump, Shower, SnowStar, WallSwitch, WaterHeater } from './switchThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => houseSwitchWindows(props as unknown as SwitchHouseProps);
const soft = (f: number, at: number | undefined, len: number) => (at === undefined ? 0 : ramp(f, at, len, EASE.smooth));

export const SwitchHouse: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as SwitchHouseProps, f = useCurrentFrame(), c = usePalette(), G = HALL, H = G.hall, B = G.bath, K = G.cellar, W = G.sw, S = p.shower;
  const lightQ = p.presses.find((q) => q.is === 'light'), humQ = p.presses.find((q) => q.is === 'hum'), day = soft(f, p.dayAt, 40), lamp = lightQ ? soft(f, lightQ.showAt, 10) * (1 - 0.6 * day) : 0, lit = Math.max(lamp, day), hum = humQ ? ramp(f, humQ.showAt, 12, EASE.out) * (1 - 0.75 * soft(f, humQ.showAt + 80, 20)) * (1 - day) : 0;
  const k0 = ramp(f, p.person.at, 22, EASE.out), sk = ramp(f, p.switchesAt, 18, EASE.out), cold = S ? soft(f, S.coldAt, 16) : 0, inBath = S ? soft(f, S.at, 30) : 0, trace = S ? soft(f, S.traceAt, 46) : 0, labels = soft(f, p.labelsAt, 20), empty = p.emptyAt === undefined ? 0 : ramp(f, p.emptyAt, 14, EASE.out) * (1 - ramp(f, (p.presses[0]?.at ?? 1e6) - 34, 14, EASE.out)), lp = Math.max(0, ...p.pulses.map((a) => bump(f, a, 50)));
  const wallDark = mixHex(c.bg[2], c.structure, 0.1), wallLit = mixHex(c.bg[1], c.structure, 0.34), room = (r: { x: number; y: number; w: number; h: number }, l: number) => <rect x={r.x} y={r.y} width={r.w} height={r.h} rx={14} fill={mixHex(wallDark, wallLit, l)} stroke={mixHex(c.structure, c.ink, 0.12)} strokeWidth={8} />;
  // the hand: it waits beside the first switch and goes from one to the next
  const goes = p.presses.map((q) => ({ at: q.at, x: W.xs[q.n - 1] })), next = goes.findIndex((q) => f < q.at), cur = next === -1 ? goes.length - 1 : next, prevX = cur > 0 ? goes[cur - 1].x : (goes[0]?.x ?? 0) - 120, hx = goes.length ? lerp(prevX, goes[cur].x, EASE.smooth(Math.min(1, Math.max(0, (f - goes[cur].at + 18) / 16)))) : 0, push = Math.max(0, ...goes.map((q) => bump(f, q.at - 4, 18)));
  const handK = goes.length ? ramp(f, goes[0].at - 24, 14, EASE.out) * (1 - ramp(f, goes[goes.length - 1].at + 34, 16, EASE.out)) : 0;
  const px = lerp(G.person.x, G.shower.x - 6, inBath), walking = inBath > 0.01 && inBath < 0.99, shiver = cold * (1 - trace) * 3 * Math.sin(f * 1.4), dark = 1 - 0.62 * lit;
  // the wire that nobody could see: from the switch down to the heater, and up to the shower
  const from = S ? W.xs[S.from - 1] : 0, wire = `M ${from} ${W.y + 84} V ${H.y + H.h + 12} V ${K.y + 40} H ${G.heater.x - 60} V ${G.heater.y - 60}`, pipe = `M ${G.heater.x + 120} ${G.heater.y - 58} V ${K.y - 12} H ${B.x + B.w - 34} V ${G.shower.y - 68} H ${G.shower.x + 150}`;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <g opacity={k0}>{room(H, 0.12 + 0.88 * lit)}{room(B, 0.05 + 0.95 * Math.max(inBath, day * 0.8))}{room(K, Math.max(0.1, 0.35 * hum, 0.4 * day))}
          <path d={`M ${B.x + 14} ${B.y + B.h - 6} h ${B.w - 28}`} stroke={mixHex(c.structure, c.ink, 0.3)} strokeWidth={12} {...ROUND} opacity={day} />
          {/* tiles of the bathroom */}<g opacity={0.35 * day} stroke={mixHex(c.structure, c.ink, 0.2)} strokeWidth={4}>{[1, 2, 3, 4].map((i) => <path key={i} d={`M ${B.x + 8} ${B.y + i * 95} H ${B.x + B.w - 8}`} />)}{[1, 2, 3, 4].map((i) => <path key={`v${i}`} d={`M ${B.x + i * 103} ${B.y + 8} V ${B.y + B.h - 8}`} />)}</g>
          <SkyWindow {...G.window} day={day} id="hall-sky" /></g>
        <g opacity={k0}><HallLamp x={G.lamp.x} y={G.lamp.y} on={lamp} floor={H.y + H.h - 8} spread={376} /></g>
        {/* the cellar */}
        <g opacity={k0}><Pump x={G.pump.x} y={G.pump.y} s={0.98} run={hum} f={f} opacity={0.14 + 0.86 * Math.max(hum, 0.35 * day)} /><Hum x={G.pump.x} y={G.pump.y} s={1.1} f={f} opacity={hum} />
          <WaterHeater x={G.heater.x} y={G.heater.y} s={0.98} on={0} bad={trace > 0.55 ? 1 : 0} opacity={Math.max(0.1, 0.2 * day, trace)} /></g>
        {S && trace > 0.01 && <g fill="none" {...ROUND}><path d={wire} stroke={c.bg[2]} strokeWidth={22} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - Math.min(1, trace * 1.7)} /><path d={wire} stroke={c.fail} strokeWidth={11} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - Math.min(1, trace * 1.7)} />{trace > 0.55 && <path d={pipe} stroke={c.fail} strokeWidth={11} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - Math.min(1, (trace - 0.55) / 0.45)} opacity={0.9} />}<Badge x={G.heater.x + 150} y={G.heater.y - 36} is="fail" k={ramp(f, (S.traceAt ?? 0) + 30, 14, EASE.overshoot)} r={36} /></g>}
        {/* the bathroom in the morning */}
        {/* the person, first in the hall, then under the shower */}
        <Suitcase x={G.person.x - 176} y={H.y + H.h - 6} s={0.92} opacity={k0 * dark + k0 * lit * 0.6} />
        <Walker x={px + shiver} y={H.y + H.h - 6} s={lerp(G.person.s, G.shower.person, inBath)} hair="short" tone="a" side={1} arm={handK * 0.5 * (1 - inBath)} step={walking ? f / 3 : 0} happy={cold > 0.4 ? 0 : Math.max(0.35, lamp * (1 - inBath))} opacity={k0} />
        {/* the water falls in front of the person */}{S && <Shower x={G.shower.x} y={G.shower.y} s={G.shower.s} run={ramp(f, S.at + 26, 12, EASE.out)} cold={Math.max(cold, 0.001)} f={f} len={H.y + H.h - G.shower.y - 26} />}
        {S && <><SnowStar x={G.shower.x - 176} y={G.shower.y + 130} s={0.9 + 0.1 * Math.sin(f / 12)} opacity={cold} /><Badge x={G.shower.x - 176} y={G.shower.y + 216} is="fail" k={ramp(f, S.coldAt + 10, 14, EASE.overshoot)} r={36} /></>}
        {/* four white switches */}
        {W.xs.map((x, i) => { const q = p.presses.find((z) => z.n === i + 1), on = q ? soft(f, q.at, 7) : 0, hot = q ? bump(f, q.at, 34) : 0, guilty = S && S.from === i + 1 ? trace : 0, o = sk * ramp(f, p.switchesAt + i * 5, 14, EASE.out), show = q ? ramp(f, q.showAt, 14, EASE.overshoot) * (1 - labels) * (1 - (p.workedAt === undefined ? 0 : ramp(f, p.workedAt, 10, EASE.out))) * (1 - (guilty > 0.05 ? 1 : 0)) : 0, w0 = p.workedAt === undefined || !q ? 0 : ramp(f, p.workedAt + 5 * i, 14, EASE.overshoot); return (
          <g key={i} opacity={o}><WallSwitch x={x} y={W.y} s={W.s} on={on} hot={Math.max(hot, 0.7 * w0 * (1 - labels))} bad={guilty > 0.05 && w0 < 0.1 ? 1 : 0} dim={0.22 * (1 - lit)} />
            {show > 0.01 && (q!.is === 'light' ? <Badge x={x} y={G.slot} is="ok" k={show} r={34} /> : <g opacity={Math.min(1, show)} transform={`translate(${x} ${G.slot}) scale(${(0.7 + 0.3 * show).toFixed(3)})`}><circle r={36} fill={c.bg[2]} stroke={c.ink2} strokeWidth={5} />{q!.is === 'nothing' ? <SvgText x={0} y={2} size={46} weight={700} fill={c.ink} halo={false}>?</SvgText> : <path d="M -20 0 q 5 -15 10 0 t 10 0 t 10 0 t 10 0" fill="none" stroke={c.activeHi} strokeWidth={6} {...ROUND} />}</g>)}
            <Badge x={x + 56} y={W.y - 80} is="ok" k={w0} r={30} />
            {empty > 0.01 && <rect x={x - 68} y={G.slot - 32} width={136} height={64} rx={12} fill="none" stroke={c.ink2} strokeWidth={6} strokeDasharray="15 12" opacity={empty} />}
            {labels > 0.01 && <g opacity={labels}><rect x={x - 68} y={G.slot - 32} width={136} height={64} rx={12} fill={mixHex(c.bg[2], c.activeSoft, lp)} stroke={mixHex(c.ink2, c.activeHi, lp)} strokeWidth={6} strokeDasharray="15 12" /><SvgText x={x} y={G.slot + 2} size={44} weight={700} fill={mixHex(c.ink2, c.ink, lp)} halo={false}>?</SvgText></g>}
          </g>); })}
        <PointHand x={hx + 4} y={W.y + 22 - 14 * push} s={0.94} opacity={handK} />
        <SvgText x={K.x + 118} y={K.y + 46} size={38} weight={650} fill={c.ink2} opacity={k0 * 0.9} halo={false}>cellar</SvgText>{S && <SvgText x={G.heater.x - 290} y={G.heater.y + 34} size={44} weight={700} opacity={ramp(f, S.traceAt + 26, 14, EASE.out)} halo={false}>hot water</SvgText>}<SvgText x={H.x + 82} y={H.y + H.h - 36} size={38} weight={650} fill={c.ink2} opacity={0} halo={false}>hall</SvgText>
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

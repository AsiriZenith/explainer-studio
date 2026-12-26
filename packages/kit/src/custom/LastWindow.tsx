// LastWindow: the same hotel, the next guest. The right date goes to the tool, a window lights up, the garden is in bloom, eleven rooms are left, and the parcel van drives past.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { interWidth, monoWidth } from '../theme/textWidth';
import { creamOf } from './cakeThings';
import { mixHex } from './color';
import { Walker } from './doorThings';
import { ROUND, bump, inOut, lerp } from './flowShared';
import { Badge, Bubble } from './hotelThings';
import { FREE, HOUSE12, lastWindowWindows, roomsLeft, type LastWindowProps } from './traceModel';
import { BigHotel, DarkStreet, FlowerBed, ParcelVan, StepSign } from './traceThings';
import { LeafTree } from './vanThings';
import { Suitcase } from './sessionThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => lastWindowWindows(props as unknown as LastWindowProps);

export const LastWindow: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as LastWindowProps, f = useCurrentFrame(), c = usePalette(), on = (at: number, len = 16) => ramp(f, at, len, EASE.out), hot = (at: number, len = 46) => bump(f, at, len), sm = (at: number, len = 26) => ramp(f, at, len, EASE.smooth);
  const G = HOUSE12.ground, cream = creamOf(c), enter = sm(p.at + 4, 40), go = sm(p.answer.at + 40, Math.max(30, p.inAt - p.answer.at - 44)), gx = lerp(lerp(-160, 250, enter), HOUSE12.door.x + 88, go), inside = on(p.inAt - 6, 12), lit = on(p.inAt + 6, 20), qw = interWidth(p.ask.text, FREE.ask, 700) + 76, aw = interWidth(p.answer.text, FREE.ask, 700) + 76, cw = monoWidth(p.call.text, 42) + 140, ok = on(p.okAt), drive = (f - p.truckAt) / 170, left = on(p.left.at - 8), n = roomsLeft(p, f);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <g opacity={on(p.at, 16)}><DarkStreet f={f} moon={{ x: 820, y: 210 }} /><BigHotel f={f} sign={p.sign} hot={Math.max(hot(p.call.at, 60), hot(p.answer.at, 50))} lit={{ i: 5, k: lit, hair: 'dev', tone: 'b' }} door={go > 0.6 ? 1 - inside * 0.7 : 0} /></g>
        <g opacity={on(p.at + 6)}><LeafTree x={140} y={G + 6} s={1.05} autumn={0} f={f} /><LeafTree x={868} y={G + 6} s={0.6} autumn={0} f={f} seed={2} /></g><FlowerBed x={250} y={G + 4} n={11} f={f} s={1.02} grow={0.55 + 0.45 * sm(p.viewAt, 30)} />
        {inside < 1 && <g opacity={1 - inside}><Suitcase x={gx - 150} y={G + 44} s={1.05} /><Walker x={gx} y={G + 40} s={0.94} hair="dev" tone="b" side={1} happy={lerp(0.4, 1, on(p.answer.at + 10))} step={(enter > 0 && enter < 1) || (go > 0 && go < 1) ? f / 3.4 : 0} /></g>}
        <Suitcase x={HOUSE12.door.x + 226} y={G + 6} s={0.9} opacity={inside} />
        <Bubble x={180 + qw / 2} y={250} w={qw} h={104} k={inOut(f, p.ask.at, p.answer.at - 4)} lines={[p.ask.text]} size={FREE.ask} line={60} by="guest" tone="b" tail={{ x: 250, y: 432 }} />
        {(() => { const k = inOut(f, p.call.at, p.answer.at + 40), x = 980 - cw; return k <= 0.01 ? null : <g opacity={k} transform={`translate(0 ${(16 * (1 - k)).toFixed(1)})`} {...ROUND}><rect x={x} y={606} width={cw} height={92} rx={20} fill={mixHex(c.surface, c.activeSoft, ok)} stroke={mixHex(c.claude, c.activeHi, ok)} strokeWidth={7} /><StepSign x={x + 60} y={652} kind="call" color={mixHex(c.claude, c.activeHi, ok)} /><SvgText x={x + 112} y={654} size={42} weight={700} mono anchor="start" halo={false}>{p.call.text}</SvgText><Badge x={x + 6} y={610} is="ok" k={ok} r={36} /></g>; })()}
        <Bubble x={980 - aw / 2} y={400} w={aw} h={104} k={inOut(f, p.answer.at, p.answer.at + 40 + 0.4 * Math.max(30, p.inAt - p.answer.at - 44))} lines={[p.answer.text]} size={FREE.ask} line={60} by="claude" tail={{ x: 1046, y: 690 }} />
        {/* one room less to sell */}
        {left > 0.01 && <g opacity={left} transform={`translate(${520} ${340 + 24 * (1 - left)})`} {...ROUND}><rect x={-230} y={-150} width={460} height={300} rx={30} fill={cream} stroke={c.activeHi} strokeWidth={9} /><SvgText x={0} y={-34} size={170} weight={800} fill={mixHex(c.active, c.bg[2], 0.45)} halo={false}>{n}</SvgText><SvgText x={0} y={92} size={50} weight={750} fill={c.bg[2]} halo={false}>{p.left.text}</SvgText></g>}
        {drive > 0 && drive < 1.2 && <ParcelVan x={lerp(-260, 2160, drive)} y={1010} s={0.94} turn={f * 11} />}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

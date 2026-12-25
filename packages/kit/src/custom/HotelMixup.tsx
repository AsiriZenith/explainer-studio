// HotelMixup: a small hotel, cut open: a guest's room above, the restaurant below. Four tools hang beside it, Claude presses one. In the evening the guest comes back, and exactly the thing that this tool cancels is gone.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { interWidth } from '../theme/textWidth';
import { creamOf } from './cakeThings';
import { mixHex } from './color';
import { Walker } from './doorThings';
import { ROUND, bump, inOut, lerp } from './flowShared';
import { Badge, Bubble, Clerk } from './hotelThings';
import { MIXUP, canceledBy, cardAt, mixupWindows, type HotelMixupProps } from './switchModel';
import { DinnerTable, HotelBed, MoonDisc, RoomKey, WallSwitch } from './switchThings';
import { Skyline } from './taxiThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => mixupWindows(props as unknown as HotelMixupProps);

export const HotelMixup: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as HotelMixupProps, f = useCurrentFrame(), c = usePalette(), G = MIXUP, H = G.house, R = G.room, T = G.rest, C = G.card, B = G.bubble, cream = creamOf(c), lost = canceledBy(p), tone = p.guest.look === 'short' ? 'n' as const : 'b' as const;
  const hk = ramp(f, p.hotel.at, 24, EASE.out), ck = ramp(f, p.claude.at, 18, EASE.out), gk = ramp(f, p.guest.at, 18, EASE.out), ev = p.evening ? ramp(f, p.evening.at, 36, EASE.smooth) : 1, press = ramp(f, p.press.at, 8, EASE.out), run = ramp(f, p.press.at + 4, 26, EASE.smooth);
  // the result shows when somebody looks at it: the table, then the room
  const tk = ramp(f, p.tableAt, 18, EASE.out), rk = ramp(f, p.roomAt, 18, EASE.out), roomGone = lost === 'room' ? rk : 0, free = lost === 'table' ? tk : 0, built = p.builtAt === undefined ? 0 : bump(f, p.builtAt, 90), tHot = bump(f, p.tableAt, 60), rHot = lost === 'room' ? 0 : rk;
  const leave = p.evening ? ramp(f, p.evening.at - 4, 26, EASE.smooth) : 0, back = p.evening ? ramp(f, p.evening.backAt, 44, EASE.smooth) : 0, gx = p.evening ? (f < p.evening.backAt ? lerp(G.guest.x, G.guest.x + 170, leave) : lerp(G.guest.away, G.guest.x, back)) : G.guest.x, go = gk * (p.evening ? (f < p.evening.backAt ? 1 - leave : Math.min(1, back * 4)) : 1), walking = (leave > 0.01 && leave < 0.99) || (back > 0.01 && back < 0.99);
  const wall = mixHex(c.structure, c.bg[2], 0.66), lamp = lerp(0.34, 0.62, ev), glass = (dark: number) => mixHex(mixHex(c.bg[1], cream, lamp * 0.62), c.bg[2], 0.72 * dark), sad = roomGone > 0.5 ? 1 : 0, glad = lost === 'table' && rk > 0.5 ? 1 : 0;
  const from = cardAt(p.press.tool - 1), target = lost === 'room' ? { x: R.x + R.w, y: R.y + 150 } : { x: T.x + T.w, y: T.y + 90 }, wire = `M ${from.x} ${from.y + C.h / 2} H ${H.x + H.w + 34} V ${target.y} H ${target.x + 12}`;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <Skyline y={G.floor} opacity={0.25 + 0.65 * ev} /><MoonDisc x={G.moon.x} y={lerp(G.moon.y + 90, G.moon.y, ev)} s={1.1} opacity={(p.evening ? ev : 0) * 0.9} />
        <path d={`M 60 ${G.floor} H 1860`} stroke={c.structure} strokeWidth={9} {...ROUND} opacity={hk} />
        {/* the hotel */}
        <g opacity={hk} {...ROUND}><rect x={H.x} y={H.y + 88} width={H.w} height={G.floor - H.y - 88} fill={wall} stroke={c.ink} strokeWidth={8} /><path d={`M ${H.x - 22} ${H.y + 90} H ${H.x + H.w + 22}`} stroke={c.ink} strokeWidth={14} /><rect x={H.x + 190} y={H.y - 6} width={H.w - 380} height={84} rx={14} fill={c.bg[2]} stroke={c.ink} strokeWidth={7} /><SvgText x={H.x + H.w / 2} y={H.y + 38} size={56} weight={700} fill={c.ink} halo={false}>{p.hotel.sign}</SvgText>
          <rect x={R.x} y={R.y} width={R.w} height={R.h} rx={14} fill={glass(roomGone)} stroke={roomGone > 0.5 ? c.fail : mixHex(c.ink, c.activeHi, rHot)} strokeWidth={8} strokeDasharray={roomGone > 0.5 ? '22 15' : undefined} /><rect x={T.x} y={T.y} width={T.w} height={T.h} rx={14} fill={glass(0)} stroke={mixHex(c.ink, c.activeHi, Math.max(tHot, free))} strokeWidth={8} />
          <SvgText x={R.x + 28} y={R.y + 40} size={42} weight={700} anchor="start" fill={mixHex(c.ink, c.ink2, roomGone)} halo={false}>{p.hotel.room}</SvgText><SvgText x={T.x + 28} y={T.y + 40} size={42} weight={700} anchor="start" halo={false}>{p.hotel.restaurant}</SvgText>
          <HotelBed x={R.x + 224} y={R.y + R.h - 12} s={0.98} gone={roomGone} /><RoomKey x={R.x + 520} y={R.y + 96} s={1.02} no={p.hotel.room.replace(/\D/g, '')} gone={roomGone} hot={Math.max(rHot, 0)} />
          <DinnerTable x={T.x + T.w / 2 + 20} y={G.floor - 12} s={1.08} set={1 - free} candle={ev * (1 - free)} f={f} hot={Math.max(tHot, free)} card={{ text: free > 0.5 ? 'free' : 'reserved', k: tk, is: free > 0.5 ? 'ok' : undefined }} /></g>
        {/* the pressed tool reaches into the house */}
        <path d={wire} fill="none" stroke={roomGone > 0.5 ? c.fail : c.activeHi} strokeWidth={11 + 5 * built} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - run} opacity={press * Math.max(0.55, built, bump(f, p.press.at, 60), bump(f, p.roomAt, 60))} {...ROUND} />
        <Badge x={R.x + R.w - 14} y={R.y + 8} is="fail" k={ramp(f, p.roomAt + 10, 14, EASE.overshoot) * (lost === 'room' ? 1 : 0)} r={42} /><Badge x={R.x + R.w - 14} y={R.y + 8} is="ok" k={ramp(f, p.roomAt + 6, 14, EASE.overshoot) * (lost === 'table' ? 1 : 0)} r={42} /><Badge x={T.x + T.w - 14} y={T.y + 8} is="ok" k={ramp(f, p.tableAt + 12, 14, EASE.overshoot) * (lost === 'table' ? 1 : 0)} r={42} />
        {/* the four tools */}
        {p.tools.cards.map((t, i) => { const q = cardAt(i), k = ramp(f, p.tools.at + i * p.tools.every, 16, EASE.overshoot), me = i === p.press.tool - 1, on = me ? press : 0, hot = me ? Math.max(bump(f, p.press.at, 60), built, 0.4 * press) : 0, test = p.tools.testedAt === undefined ? 0 : ramp(f, p.tools.testedAt + i * 9, 14, EASE.overshoot), tested = p.tools.testedAt === undefined ? 0 : 0.8 * bump(f, p.tools.testedAt + i * 9, 30); return (
          <g key={i} opacity={Math.min(1, k)} transform={`translate(0 ${((1 - Math.min(1, k)) * 24).toFixed(2)})`}><rect x={q.x} y={q.y} width={C.w} height={C.h} rx={22} fill={mixHex(c.surface, c.activeSoft, Math.max(hot, tested))} stroke={mixHex(c.structure, c.activeHi, Math.max(hot, tested))} strokeWidth={6 + 5 * hot} /><WallSwitch x={q.x + 58} y={q.y + C.h / 2} s={0.6} on={on} hot={hot} />
            {t.more ? <><SvgText x={q.x + 108} y={q.y + 40} size={C.two} weight={700} mono anchor="start" fill={c.activeHi} halo={false}>{t.name}</SvgText><SvgText x={q.x + 108} y={q.y + 88} size={C.two} weight={700} mono anchor="start" halo={false}>{t.more}</SvgText></> : <SvgText x={q.x + 112} y={q.y + C.h / 2 + 2} size={C.size} weight={700} mono anchor="start" halo={false}>{t.name}</SvgText>}
            <Badge x={q.x + C.w - 10} y={q.y + 8} is="ok" k={test * (1 + 0.12 * built)} r={30} /></g>); })}
        {/* who speaks */}
        <Walker x={gx} y={G.floor} s={G.guest.s} hair={p.guest.look ?? 'long'} tone={tone} side={-1} arm={sad || glad ? 0.5 : 0} step={walking ? f / 3 : 0} happy={sad ? 0 : glad ? 1 : 0.7} opacity={go} /><Clerk x={G.claude.x} y={G.floor - 254 * G.claude.s} s={G.claude.s} m={1} look={-0.8} worry={0} opacity={ck} />
        {p.says.map((s, i) => { const o = inOut(f, s.at, s.until), g = s.from === 'guest', q = g ? B.guest : B.claude, w = Math.max(...s.lines.map((l) => interWidth(l, B.size, 700))) + 76; return <Bubble key={i} x={g ? q.x : q.x} y={q.y} w={w} h={s.lines.length * B.line + 40} k={o} lines={s.lines} size={B.size} line={B.line} by={g ? 'guest' : 'claude'} tone={tone} tail={g ? { x: G.guest.x + 74, y: q.y + 100 } : { x: q.x + w / 2 - 8, y: q.y + s.lines.length * B.line / 2 + 54 }} />; })}
        {p.note && <SvgText x={1300} y={810} size={38} weight={650} fill={c.ink2} opacity={ramp(f, p.note.at, 16, EASE.out)} halo={false}>{p.note.text}</SvgText>}
        <SvgText x={G.claude.x} y={G.name} size={48} weight={700} fill={c.claudeText} opacity={ck} halo={false}>{p.claude.name}</SvgText><SvgText x={G.guest.x} y={G.name} size={48} weight={700} opacity={go * (walking ? 0 : 1)} halo={false}>{p.guest.name}</SvgText>
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

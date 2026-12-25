// HelpLine: an expert on the phone (left) and somebody in a cold cellar with a heater (right). The expert knows, the other one has the hands: cards travel along the phone line, somebody walks to the heater and back, the valve turns, the gauge moves.
// The same places with the real names: Claude, your code, your database.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { CodeBot } from './bankThings';
import { mixHex } from './color';
import { Walker } from './doorThings';
import { ROUND, bump, lerp } from './flowShared';
import { Badge, Clerk, Person, SwapName, toneOf } from './hotelThings';
import { HELP, cardW, helpWindows, pressureAt, walkAt, type HelpCard, type HelpLineProps } from './toolModel';
import { Boiler, Bulb, CantArt, DataTank, Gauge, Headset, SnowWindow, Valve, WallPhone } from './toolThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => helpWindows(props as unknown as HelpLineProps);
const soft = (f: number, at: number, len: number) => ramp(f, at, len, EASE.smooth);

export const HelpLine: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as HelpLineProps, f = useCurrentFrame(), c = usePalette(), H = HELP, L = H.left, R = H.right, E = H.expert, C = H.card;
  const m = p.turn.expertAt === undefined ? 0 : soft(f, p.turn.expertAt, 26), d = p.turn.placeAt === undefined ? 0 : soft(f, p.turn.placeAt, 30), hot = (w: string) => Math.max(0, ...p.pulses.filter((x) => x.what === w).map((x) => bump(f, x.at, 56)));
  const ek = ramp(f, p.expert.at, 24, EASE.out), rk = ramp(f, p.place.at, 24, EASE.out), hk = ramp(f, p.hands.at, 22, EASE.out), lineK = soft(f, Math.max(p.expert.at, p.hands.at) + 6, 30), wa = walkAt(p, f), w = EASE.smooth(wa), moving = wa > 0.01 && wa < 0.99, back = p.walks.some((q) => q.backAt !== undefined && f >= q.backAt && f < q.backAt + H.walk + 4 && wa < 0.99);
  const x = lerp(H.spot.phone, H.spot.heater, w), side: 1 | -1 = wa < 0.5 || back ? -1 : 1, level = pressureAt(p, f), warm = p.warmAt === undefined ? 0 : soft(f, p.warmAt, 26), stuckAt = p.valve.find((v) => v.to === 'stuck')?.at, stuck = stuckAt === undefined ? 0 : ramp(f, stuckAt + 14, 14, EASE.overshoot), idea = p.ideaAt === undefined ? 0 : ramp(f, p.ideaAt, 16, EASE.overshoot);
  const turn = p.valve.reduce((a, v) => a + (v.to === 'open' ? 200 : v.to === 'shut' ? -200 : 0) * soft(f, v.at, v.to === 'stuck' ? 1 : 40), 0) + (stuckAt === undefined ? 0 : 16 * bump(f, stuckAt, 24)), working = p.valve.some((v) => f >= v.at - 4 && f < v.at + 44);
  const knows = p.knowsAt === undefined ? 0 : bump(f, p.knowsAt, 80), stop = p.stop ? ramp(f, p.stop.at, 16, EASE.out) : 0, stopHot = p.stop ? Math.max(bump(f, p.stop.at, 50), ...p.stop.pulses.map((a) => bump(f, a, 50))) : 0, talkE = Math.max(hot('phone'), ...p.cards.map((k) => (k.from === 'expert' ? bump(f, k.at - 6, 44) : 0))), talkH = Math.max(hot('phone'), ...p.cards.map((k) => (k.from === 'hands' ? bump(f, k.at - 6, 44) : 0)));
  const gHot = Math.max(0, ...p.gauge.pulses.map((a) => bump(f, a, 50))), found = p.found ? ramp(f, p.found.at, 14, EASE.out) : 0, asked = p.found ? wa : 0;
  // the phone line: from the headset over the gap to the phone on the wall
  const wire = `M ${E.x + 108} ${E.y} C ${E.x + 220} ${E.y} ${E.x + 190} 326 ${E.x + 320} 326 H ${H.phone.x - 90} Q ${H.phone.x} 326 ${H.phone.x} ${H.phone.y - 74}`, run = hot('line');
  const wall = (b: { x: number; y: number; w: number }, k: number, tint: string) => <rect x={b.x} y={b.y} width={b.w} height={H.floor - b.y} rx={22} fill={mixHex(c.bg[2], tint, 0.13)} stroke={mixHex(c.structure, c.bg[2], 0.35)} strokeWidth={7} opacity={k} />;
  const shelf = (sx: number, sd: number) => <g key={sx} opacity={ek * (1 - 0.35 * m)}>{[0, 1, 2].map((r) => <g key={r}><path d={`M ${sx} ${404 + r * 116} h 118`} stroke={mixHex(c.structure, c.bg[2], 0.35)} strokeWidth={9} {...ROUND} />{[0, 1, 2, 3].map((i) => { const hh = 58 + ((i * 17 + r * 23 + sd * 11) % 26), glow = knows * (0.45 + 0.55 * Math.sin(f / 7 + i + r * 2 + sd)); return <rect key={i} x={sx + 8 + i * 27} y={400 + r * 116 - hh} width={22} height={hh} rx={3} fill={mixHex([mixHex(c.structure, c.bg[2], 0.2), mixHex(c.code.keyword, c.bg[2], 0.35), mixHex(c.structure, c.ink, 0.3)][(i + r + sd) % 3], c.activeHi, Math.max(0, glow))} />; })}</g>)}</g>;
  const card = (k: HelpCard, i: number) => {
    const next = p.cards[i + 1], u = soft(f, k.at + 6, C.fly), o = ramp(f, k.at, 10, EASE.out) * (next ? 1 - ramp(f, next.at - 6, 12, EASE.swift) : 1); if (o <= 0.01) return null;
    const cw = cardW(k), h = k.head ? C.headH : C.h, right = Math.min(C.right, R.x + R.w), cx = k.from === 'expert' ? lerp(C.left, right, u) : lerp(right, C.left, u), claude = k.from === 'expert' && m > 0.5, edge = k.is === 'fail' ? c.fail : k.is === 'ok' ? c.ok : claude ? c.claude : k.from === 'expert' ? toneOf(c, 'b') : c.active, y = C.y - 16 * Math.sin(Math.PI * u);
    return <g key={i} opacity={o} transform={`translate(${cx.toFixed(2)} ${y.toFixed(2)})`} {...ROUND}><rect x={-cw / 2} y={-h / 2} width={cw} height={h} rx={22} fill={claude ? c.claudeSoft : mixHex(c.surface, edge, 0.26)} stroke={edge} strokeWidth={7} strokeDasharray={k.is === 'fail' ? '18 13' : undefined} />{k.head && <SvgText x={0} y={-h / 2 + 36} size={C.head} weight={600} mono fill={claude ? c.claudeText : c.activeHi} halo={false}>{k.head}</SvgText>}<SvgText x={0} y={k.head ? h / 2 - 42 : 2} size={k.code ? C.codeSize : C.size} weight={700} mono={k.code} fill={c.ink} halo={false}>{k.text}</SvgText></g>;
  };
  const S = H.screen, B = H.boiler, V = H.valve;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {wall(L, ek, c.code.keyword)}{wall(R, rk, c.structure)}
        <path d={`M 96 ${H.floor} H 1824`} stroke={c.structure} strokeWidth={9} {...ROUND} opacity={Math.max(ek, rk)} />
        {/* the expert's room */}
        {[118, 562].map((sx, i) => shelf(sx, i))}
        <g opacity={ek}>{m < 0.99 && <Person x={E.x} y={E.y} s={E.s} hair="long" tone="b" happy={0.6 + 0.4 * hot('expert')} opacity={1 - m} />}<Clerk x={E.x} y={E.y} s={E.s} m={m} look={0.8} worry={0} opacity={m > 0.01 ? 1 : 0} /><Headset x={E.x} y={E.y} s={E.s} hot={Math.max(talkE, hot('expert') * 0.6)} claude={m} />
          <rect x={H.desk.x} y={H.desk.y} width={H.desk.w} height={H.floor - H.desk.y} rx={14} fill={mixHex(c.structure, c.bg[2], 0.55)} stroke={mixHex(c.structure, c.ink, 0.3)} strokeWidth={7} /></g>
        {p.stop && stop > 0.01 && <g opacity={stop}><rect x={H.desk.x + 6} y={H.desk.y + 28} width={H.desk.w - 12} height={80} rx={16} fill={mixHex(c.bg[2], c.activeSoft, 0.4 + 0.6 * stopHot)} stroke={mixHex(c.active, c.activeHi, stopHot)} strokeWidth={6 + 4 * stopHot} /><SvgText x={H.desk.x + H.desk.w / 2} y={H.desk.y + 69} size={36} weight={700} mono fill={c.ink} halo={false}>{p.stop.text}</SvgText></g>}
        <Bulb x={E.x + 168} y={E.y - 98} s={0.86 + 0.14 * idea} opacity={Math.min(1, idea)} on={idea} />
        {/* the cellar, then the database */}
        <g opacity={rk}><g opacity={0.28 * (1 - d)} stroke={c.structure} strokeWidth={5} {...ROUND}>{[[930, 420], [1020, 460], [930, 760], [1440, 300], [1400, 220], [1770, 540], [1220, 520], [1060, 800]].map(([bx, by], i) => <path key={i} d={`M ${bx} ${by} h 62 v 28 h -62 Z`} fill="none" />)}</g>
          <SnowWindow x={1206} y={332} w={176} h={104} f={f} id="help-snow" opacity={1 - d} />
          <g opacity={1 - d} fill="none" {...ROUND}><path d={`M ${H.gauge.x} ${H.gauge.y + H.gauge.r} V ${B.y} M ${B.x} ${V.y} H ${V.x} V ${H.floor - 4}`} stroke={c.ink} strokeWidth={30} strokeLinecap="butt" /><path d={`M ${H.gauge.x} ${H.gauge.y + H.gauge.r} V ${B.y} M ${B.x} ${V.y} H ${V.x} V ${H.floor - 4}`} stroke={mixHex(c.structure, c.bg[2], 0.35)} strokeWidth={18} strokeLinecap="butt" /></g>
          <Boiler x={B.x} y={B.y} w={B.w} base={H.floor} on={warm} f={f} opacity={1 - d} /><Gauge {...H.gauge} value={level} hot={gHot} opacity={1 - d} />
          {d < 0.5 && <><Valve {...V} turn={turn} hot={working ? 1 : 0} bad={stuck > 0.5 ? 1 : 0} /><Badge x={V.x + 52} y={V.y - 58} is="fail" k={stuck} r={32} /><Badge x={B.x + B.w - 4} y={B.y + 4} is="ok" k={p.warmAt === undefined ? 0 : ramp(f, p.warmAt + 16, 14, EASE.overshoot)} r={42} /></>}
          <DataTank x={B.x} y={B.y - 40} w={B.w} base={H.floor} hot={asked} opacity={d} />
          {p.found && d > 0.01 && <g opacity={d}><rect x={S.x} y={S.y} width={S.w} height={S.h} rx={20} fill={c.surface} stroke={mixHex(c.structure, c.activeHi, found)} strokeWidth={7} /><path d={`M ${S.x + S.w / 2 - 20} ${S.y + S.h} V ${B.y - 34} h 40 V ${S.y + S.h}`} fill={mixHex(c.structure, c.bg[2], 0.3)} stroke="none" /><SvgText x={S.x + S.w / 2} y={S.y + 60} size={42} weight={700} fill={mixHex(c.ink3, c.ink, asked)} halo={false}>{p.found.ask}</SvgText>{found > 0.01 ? <SvgText x={S.x + S.w / 2} y={S.y + 134} size={42} weight={700} fill={c.activeHi} opacity={found} halo={false}>{p.found.text}</SvgText> : [0, 1, 2].map((i) => <circle key={i} cx={S.x + S.w / 2 - 34 + i * 34} cy={S.y + 134} r={9} fill={c.ink2} opacity={0.3 + 0.7 * asked * Math.max(0, Math.sin((f - i * 7) / 8))} />)}</g>}</g>
        {/* the line */}
        <path d={wire} fill="none" stroke={mixHex(c.structure, c.activeHi, Math.max(run, 0.5 * Math.max(talkE, talkH)))} strokeWidth={8 + 5 * run} strokeDasharray="1400" strokeDashoffset={1400 * (1 - lineK)} {...ROUND} />
        {run > 0.01 && <path d={wire} fill="none" stroke={c.ink} strokeWidth={9} strokeDasharray="2 58" strokeDashoffset={f * 5} opacity={Math.min(1, 2 * run)} {...ROUND} />}
        <WallPhone x={H.phone.x} y={H.phone.y} s={0.92} hot={talkH} opacity={rk} />
        {/* the one with the hands */}
        {d < 0.99 && <Walker x={x} y={H.floor} s={H.s} hair="short" tone="a" side={side} arm={wa > 0.95 && !back ? (working ? 0.85 + 0.15 * Math.sin(f / 5) : 0.7) : moving ? 0.1 : 0.9} step={moving ? f / 3 : 0} happy={warm > 0.5 ? 1 : 0.35 + 0.5 * hot('hands') - 0.5 * (stuck > 0.5 ? 1 : 0)} opacity={hk * (1 - d)} />}
        <CodeBot x={x + 10} y={H.floor - 254 * 0.82 + (moving ? 5 * Math.sin(f / 3) : 0)} s={0.82} hot={Math.max(hot('hands'), working || asked > 0.9 ? 0.8 : 0, talkH)} opacity={hk * d} />
        {/* what the expert cannot do from there */}
        {p.cant?.signs.map((s, i) => { const k = ramp(f, s.at, 16, EASE.overshoot) * (1 - ramp(f, p.cant!.until, 14, EASE.swift)), y = H.cant.ys[i]; return k <= 0.01 ? null : <g key={i} opacity={Math.min(1, k)}><path d={`M 706 ${y} h ${26 * k}`} stroke={c.fail} strokeWidth={8} strokeDasharray="12 10" {...ROUND} /><CantArt x={H.cant.x} y={y} sign={s.sign} s={0.8 + 0.2 * k} /><Badge x={H.cant.x + 58} y={y - 56} is="fail" k={ramp(f, s.at + 10, 14, EASE.overshoot)} r={34} /></g>; })}
        {p.cards.map(card)}
        <SwapName x={E.x} y={H.name} f={f} n={p.expert} size={H.nameSize} base={m > 0.5 && !p.expert.then ? c.claudeText : undefined} to={m > 0.5 ? c.claudeText : c.activeHi} ramp={(a, b, n) => ramp(a, b, n, EASE.out)} /><SwapName x={x} y={H.name} f={f} n={p.hands} size={H.nameSize} base={m > 0.5 && !p.hands.then ? c.activeHi : undefined} ramp={(a, b, n) => ramp(a, b, n, EASE.out)} /><SwapName x={H.gauge.x} y={H.name} f={f} n={p.place} size={H.nameSize} base={m > 0.5 && !p.place.then ? c.activeHi : undefined} ramp={(a, b, n) => ramp(a, b, n, EASE.out)} />
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

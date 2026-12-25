// LetterSort: the second pattern. A front desk that never answers: it looks at a letter and sends it through the door of its kind. Then Claude sits at the desk and behind the doors, and the easy letters go to a smaller model.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { ROUND, bump, inOut } from './flowShared';
import { Clerk, Person } from './hotelThings';
import { FLOOR, SORT, deskTop, doorOf, sortWindows, sortedAt, type LetterSortProps } from './newsModel';
import { CREW, LetterSign, NewsDesk, NewsRoom, PlateSwap, RoomDoor, SignLetter, arcAt } from './newsThings';
import { Penny } from './switchThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => sortWindows(props as unknown as LetterSortProps);

export const LetterSort: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as LetterSortProps, f = useCurrentFrame(), c = usePalette(), on = (at: number | undefined, len = 16) => (at === undefined ? 0 : ramp(f, at, len, EASE.out)), hot = (at: number | undefined, len = 46) => (at === undefined ? 0 : bump(f, at, len));
  const G = SORT, D = p.desk, cl = p.claudeAt === undefined ? 0 : ramp(f, p.claudeAt, 22, EASE.smooth), count = sortedAt(p, f), now = p.letters.findIndex((l) => f >= l.at && f < l.goAt), nowL = p.letters[now], sm = p.small, less = on(sm?.at, 22), known = Math.max(...p.doors.map((d) => d.at));
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <NewsRoom f={f} id="sort" windows={[{ x: 96, w: 620 }]} h={190} />
        {G.doors.map((x, i) => { const d = p.doors[i], y = FLOOR - G.door.h, inn = p.letters.filter((l) => l.kind === d.kind), open = Math.max(0, ...inn.map((l) => inOut(f, l.goAt + 4, l.goAt + G.fly + 34)), sm && p.claudeAt !== undefined ? on(sm.at - 12, 20) : 0), h = Math.max(hot(d.at, 40), ...inn.map((l) => hot(l.goAt + G.fly - 6, 40))), size = d.small ? 1 - 0.42 * less : 1, foot = y + 230, q = CREW[(i + 1) % CREW.length];
          return <RoomDoor key={d.kind} id={`sort-door-${i}`} x={x} w={G.door.w} h={G.door.h} open={open} hot={h} sign={<g><rect x={x - 140} y={y - 206} width={280} height={164} rx={24} fill={mixHex(c.surface, c.activeSoft, h)} stroke={mixHex(c.structure, c.activeHi, h)} strokeWidth={7} opacity={0.4 + 0.6 * on(d.at)} /><LetterSign x={x} y={y - 156} s={1.24} kind={d.kind} opacity={on(d.at)} /><SvgText x={x} y={y - 80} size={G.sign} weight={700} opacity={on(d.at)} halo={false}>{d.name}</SvgText></g>}>
            <g transform={`translate(${x - 18} ${foot + 150 * (1 - size)}) scale(${size.toFixed(3)})`}>{cl < 0.99 && <Person x={0} y={0} s={0.86} hair={q.hair} tone={q.tone} opacity={1 - cl} />}{cl > 0.01 && <Clerk x={0} y={0} s={0.86} m={1} opacity={cl} look={-0.7} />}</g></RoomDoor>; })}
        {/* what a letter costs behind each door */}
        {sm && G.doors.map((x, i) => { const n = p.doors[i].small ? 1 : 3; return <g key={x} opacity={on(sm.coinsAt + 4 * i)}>{Array.from({ length: n }, (_, j) => <Penny key={j} x={x + (j - (n - 1) / 2) * 62} y={FLOOR - 42} s={0.98} />)}</g>; })}
        {sm && G.doors.map((x, i) => (p.doors[i].small ? <SvgText key={x} x={x} y={FLOOR + 46} size={42} weight={700} fill={mixHex(c.ink, c.activeHi, hot(sm.at, 60))} opacity={on(sm.at)}>{sm.text}</SvgText> : null))}
        {G.doors.map((x, i) => (count[i] > 0 ? <g key={x}><circle cx={x + 134} cy={FLOOR - G.door.h - 204} r={36} fill={c.bg[2]} stroke={c.activeHi} strokeWidth={6} /><SvgText x={x + 134} y={FLOOR - G.door.h - 202} size={42} weight={700} halo={false}>{count[i]}</SvgText></g> : null))}
        <NewsDesk x={G.desk} s={G.s} w={G.w} who={0} claude={cl} look={nowL ? 0.9 : 0.5} hot={Math.max(hot(D.at, 50), D.then ? hot(D.then.at, 50) : 0)} name={<PlateSwap x={G.desk} s={G.s} name={D.name} k={on(D.at)} then={D.then?.name} t={D.then ? on(D.then.at, 20) : 0} />} />
        {/* the desk does not answer */}
        {inOut(f, p.silent.at, p.silent.until) > 0.01 && (() => { const k = inOut(f, p.silent.at, p.silent.until), x = 566, y = 400; return <g opacity={k} {...ROUND}><path d={`M ${x - 86} ${y + 50} L ${x - 124} ${y + 92} L ${x - 40} ${y + 54} Z`} fill={c.surface} stroke={c.ink2} strokeWidth={6} /><rect x={x - 116} y={y - 56} width={232} height={112} rx={28} fill={c.surface} stroke={c.ink2} strokeWidth={6} /><path d={`M ${x - 62} ${y - 14} h 124 M ${x - 62} ${y + 18} h 80`} stroke={c.ink2} strokeWidth={12} /><path d={`M ${x - 96} ${y + 44} L ${x - 96 + 192 * on(p.silent.at + 10)} ${y + 44 - 88 * on(p.silent.at + 10)}`} stroke={c.ink} strokeWidth={13} /></g>; })()}
        {/* the letters */}
        {p.letters.map((l, i) => { if (f < l.at || f > l.goAt + G.fly + 12) return null; const t = ramp(f, l.goAt, G.fly, EASE.smooth), a = on(l.at, 14), door = G.doors[doorOf(p, l.kind)], q = arcAt({ x: G.pile.x - 60 * (1 - a), y: G.pile.y - 40 * (1 - a) }, { x: door - 20, y: FLOOR - 210 }, 150, t); return <SignLetter key={i} x={q.x} y={q.y} s={1.12 - 0.3 * t} kind={l.kind} k={i === 0 ? on(known + 14, 12) : 1} turn={-8 * Math.sin(Math.PI * t)} hot={Math.max(hot(l.at, 40), t > 0 ? 0.8 : 0)} opacity={a * (1 - ramp(f, l.goAt + G.fly, 10, EASE.out))} />; })}
        <path d={`M 566 ${G.pile.y + 74} H 740 M 640 ${G.pile.y + 74} V ${FLOOR}`} stroke={mixHex(c.structure, c.ink, 0.2)} strokeWidth={16} strokeLinecap="round" />
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

// DogOffice: somebody wants to take a dog to the office. The assistant answers at once and names a page. On that page the book is about something else. Without a book: the calm answer, a yes, and the dog walks in.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { interWidth } from '../theme/textWidth';
import { usePalette } from '../theme/palette';
import { creamOf } from './cakeThings';
import { mixHex } from './color';
import { Walker } from './doorThings';
import { Cloud } from './exampleThings';
import { ROUND, bump, lerp } from './flowShared';
import { DOGS, type DogOfficeProps } from './groundModel';
import { Dog, DogSign, Handbook, ParkingArt } from './groundThings';
import { Badge, Bubble, Clerk } from './hotelThings';
import { frameWindows } from './keyModel';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

const WALK = 54;
export const timeline: CustomTimeline = (props) => { const p = props as unknown as DogOfficeProps; return [...frameWindows(p), { from: p.dog.at, to: p.dog.at + WALK }, ...(p.book ? [{ from: p.book.flipAt, to: p.book.flipAt + 60 }] : [])]; };
const soft = (f: number, at: number, len: number) => ramp(f, at, len, EASE.smooth);

export const DogOffice: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as DogOfficeProps, f = useCurrentFrame(), c = usePalette(), D = DOGS, A = p.answer, B = p.book, alone = !B, up = A.upAt === undefined ? 1 : soft(f, A.upAt, 34), dark = c.bg[2];
  const ok = ramp(f, p.at, 18, EASE.out), wish = p.wish ? ramp(f, p.wish.at, 18, EASE.overshoot) * (1 - soft(f, p.wish.until, 16)) : 0, cal = ramp(f, p.calendar.at, 18, EASE.overshoot), walk = ramp(f, p.dog.at, WALK, EASE.out), d = alone ? D.dogAlone : D.dog, bk = soft(f, p.boss.at, 30), ak = ramp(f, A.at, 16, EASE.overshoot);
  const cl = { x: lerp(D.claude.low.x, D.claude.high.x, up), y: lerp(D.claude.low.y, D.claude.high.y, up), s: lerp(D.claude.low.s, D.claude.high.s, up) }, card = { x: lerp(D.card.low.x, D.card.high.x, up), y: lerp(D.card.low.y, D.card.high.y, up), w: D.card.w, h: D.card.h }, ty = card.y + card.h * 0.5;
  const found = B ? ramp(f, B.head.at, 16, EASE.out) : 0, none = B ? ramp(f, B.none.at, 16, EASE.out) : 0, ask = p.askAt === undefined ? 0 : ramp(f, p.askAt, 18, EASE.out), sure = A.sureAt === undefined ? 0 : ramp(f, A.sureAt, 14, EASE.overshoot) * (1 - found), calm = A.okAt === undefined ? 0 : ramp(f, A.okAt, 14, EASE.overshoot);
  const li = A.page ? A.lines.findIndex((l) => l.text.includes(A.page!)) : -1, before = li < 0 ? '' : A.lines[li].text.slice(0, A.lines[li].text.indexOf(A.page!)), px = card.x + 44 + interWidth(before, D.card.size, 700), pw = li < 0 ? 0 : interWidth(A.page!, D.card.size, 700), py = card.y + card.h / 2 + (li - (A.lines.length - 1) / 2) * D.card.line, pk = A.pageAt === undefined ? 0 : ramp(f, A.pageAt, 16, EASE.out);
  const turn = B ? Math.max(0, ...[0, 1, 2].map((i) => { const t = soft(f, B.flipAt + 18 * i, 22); return t < 1 ? t : 0; })) : 0, wag = f / 4.2, W = B ? D.book.w : 0;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <path d={`M 96 ${D.floor} H 1824`} stroke={c.structure} strokeWidth={9} {...ROUND} />
        {/* the day */}
        {cal > 0.01 && (() => { const C = D.calendar, on = p.calendar.okAt === undefined ? 0 : ramp(f, p.calendar.okAt, 14, EASE.overshoot); return <g opacity={Math.min(1, cal)} transform={`translate(0 ${(-20 * (1 - cal)).toFixed(2)})`} {...ROUND}><rect x={C.x} y={C.y} width={C.w} height={C.h} rx={18} fill={creamOf(c)} stroke={mixHex(c.ink, c.activeHi, on)} strokeWidth={7} /><path d={`M ${C.x} ${C.y + 62} V ${C.y + 18} Q ${C.x} ${C.y} ${C.x + 18} ${C.y} H ${C.x + C.w - 18} Q ${C.x + C.w} ${C.y} ${C.x + C.w} ${C.y + 18} V ${C.y + 62} Z`} fill={mixHex(c.structure, dark, 0.3)} stroke={mixHex(c.ink, c.activeHi, on)} strokeWidth={7} /><path d={`M ${C.x + 66} ${C.y - 15} v 32 M ${C.x + C.w - 66} ${C.y - 15} v 32`} stroke={c.ink} strokeWidth={11} /><SvgText x={C.x + C.w / 2} y={C.y + 152} size={C.size} weight={700} fill={dark} halo={false}>{p.calendar.day}</SvgText><Badge x={C.x + C.w - 6} y={C.y + C.h - 8} is="ok" k={on} r={42} /></g>; })()}
        {wish > 0.01 && <Cloud {...D.cloud} k={wish} tail={{ x: D.omar.x + 104, y: 556 }} id="dog-wish"><DogSign x={-34} y={12} s={1.5} /></Cloud>}
        {/* the assistant and its answer */}
        <Clerk x={cl.x} y={cl.y} s={cl.s} m={1} opacity={ok} look={-0.6} worry={0.9 * found} />
        {ak > 0.01 && <g opacity={Math.min(1, ak)} transform={`translate(0 ${(16 * (1 - Math.min(1, ak))).toFixed(2)})`} {...ROUND}>
          <path d={`M ${card.x + card.w - 6} ${ty - 28} L ${cl.x - 150 * cl.s} ${ty - 4} L ${card.x + card.w - 6} ${ty + 24}`} fill={c.claudeSoft} stroke={c.claude} strokeWidth={6} /><rect {...{ x: card.x, y: card.y, width: card.w, height: card.h }} rx={28} fill={c.claudeSoft} stroke={c.claude} strokeWidth={6 + 3 * bump(f, p.calmAt ?? -99, 50)} /><rect x={card.x + card.w - 9} y={ty - 24} width={12} height={44} fill={c.claudeSoft} />
          {li >= 0 && pk > 0.01 && <rect x={px - 5} y={py - 38} width={pw + 20} height={76} rx={14} fill={mixHex(c.claudeSoft, found > 0.5 ? c.fail : c.active, 0.32 * pk)} stroke={found > 0.5 ? c.fail : c.activeHi} strokeWidth={5 + 3 * bump(f, p.askAt ?? -99, 60)} strokeDasharray={found > 0.5 ? '16 12' : undefined} opacity={pk} />}
          {A.lines.map((l, i) => <SvgText key={i} x={card.x + 44} y={card.y + card.h / 2 + (i - (A.lines.length - 1) / 2) * D.card.line + 2} size={D.card.size} weight={700} anchor="start" fill={c.ink} halo={false}>{l.text.slice(0, Math.round(l.text.length * ramp(f, l.at, 20, EASE.linear)))}</SvgText>)}
          <Badge x={card.x + card.w - 6} y={card.y + 6} is="ok" k={Math.max(sure, calm)} r={46} /></g>}
        {/* the boss with the handbook, or the office team with a yes */}
        <Walker x={D.boss.x + 230 * (1 - bk)} y={D.floor} s={D.boss.s} hair={alone ? 'long' : 'short'} tone={alone ? 'a' : 'n'} happy={alone ? 0.8 : 0.4 - 0.8 * found} arm={B ? soft(f, B.at, 24) : 0} opacity={bk} step={bk < 1 ? f / 3.2 : 0} />
        {p.boss.name && <SvgText x={D.boss.x} y={D.floor + 44} size={42} weight={700} fill={c.ink} opacity={bk} halo={false}>{p.boss.name}</SvgText>}
        {p.boss.says && <Bubble x={D.bubble.x} y={D.bubble.y} w={D.bubble.w} h={D.bubble.h} k={ramp(f, p.boss.says.at, 16, EASE.overshoot)} lines={[p.boss.says.text]} size={D.bubble.size} line={70} by="guest" tone="a" tail={{ x: 1540, y: 640 }} ok={ramp(f, p.boss.says.at + 12, 14, EASE.overshoot)} />}
        {/* the person and the dog */}
        <Walker x={D.omar.x} y={D.floor} s={D.omar.s} hair="dev" tone="b" side={1} arm={0.35 * walk} happy={0.7 - 1.1 * found} opacity={ok} />
        {f >= p.dog.at && (() => { const x = lerp(-300, d.x, walk), hx = D.omar.x + 158 * D.omar.s, hy = D.floor - 210 * D.omar.s, nx = x + 132 * d.s, ny = D.floor - 262 * d.s; return <g><Dog x={x} y={D.floor} s={d.s} wag={wag} step={walk < 0.99 ? f / 3.4 : 0} happy={1 - 0.8 * found} />{walk > 0.5 && <path d={`M ${hx} ${hy} Q ${(hx + nx) / 2} ${Math.max(hy, ny) + 74} ${nx} ${ny}`} fill="none" stroke={c.active} strokeWidth={9} opacity={ramp(walk, 0.5, 0.3)} {...ROUND} />}</g>; })()}
        {B && (() => { const K = D.book, bo = ramp(f, B.at, 20, EASE.out), open = soft(f, B.openAt, 26); return <Handbook x={K.x} y={K.y + 40 * (1 - bo)} w={W} h={K.h} open={open} turn={turn} name={B.name} opacity={bo} hot={bump(f, B.at, 40)}
          left={<><SvgText x={-W / 2 - 4} y={-46} size={44} weight={700} fill={dark} opacity={none} halo={false}>{B.none.text}</SvgText>{none < 0.99 && <path d={[0, 1, 2, 3, 4].map((i) => `M ${-W + 40} ${-118 + 58 * i} h ${[200, 164, 210, 140, 186][i]}`).join(' ')} stroke={dark} strokeWidth={9} opacity={0.26 * (1 - none)} />}<Badge x={-W / 2 - 4} y={56} is="fail" k={ramp(f, B.none.at + 10, 14, EASE.overshoot)} r={48} /></>}
          right={<><SvgText x={W / 2} y={-118} size={K.head} weight={700} fill={dark} opacity={found} halo={false}>{B.head.text}</SvgText><ParkingArt x={W / 2 - 4} y={-6} s={1.02} opacity={found} /><g transform={`translate(${W / 2} ${K.h / 2 - 46})`}><rect x={-46} y={-30} width={92} height={60} rx={12} fill={mixHex(creamOf(c), c.active, 0.55 * bump(f, B.openAt + 20, 60))} /><SvgText x={0} y={3} size={K.no} weight={700} fill={dark} halo={false}>{B.page}</SvgText></g></>} />; })()}
        {/* where does the number come from? */}
        {ask > 0.01 && li >= 0 && (() => { const x = px + pw + 74, y = py; return <g opacity={ask} transform={`translate(${x} ${y}) scale(${(0.7 + 0.3 * ask + 0.06 * Math.sin(f / 9)).toFixed(4)})`}><circle r={42} fill={dark} stroke={c.activeHi} strokeWidth={7} /><SvgText x={0} y={3} size={60} weight={700} fill={c.activeHi} halo={false}>?</SvgText></g>; })()}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

// LateShift: an office at dark. An agent builds a report; one store writes its dates the other way around, and every night it finds that out again. A card for each night counts the minutes. With `note`, somebody wrote it down: the card stops early.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { creamOf } from './cakeThings';
import { mixHex } from './color';
import { ROUND, bump, inOut, lerp } from './flowShared';
import { Badge, Bubble, Clerk } from './hotelThings';
import { interWidth } from '../theme/textWidth';
import { SHIFT, minutesAt, oddStore, shiftWindows, turned, type LateShiftProps } from './lightModel';
import { SeaSky } from './lightThings';
import { WallClock } from './newsThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => shiftWindows(props as unknown as LateShiftProps);

export const LateShift: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as LateShiftProps, f = useCurrentFrame(), c = usePalette(), on = (at: number, len = 16) => ramp(f, at, len, EASE.out), hot = (at: number, len = 46) => bump(f, at, len);
  const S = SHIFT, W = S.win, M = S.screen, C = S.card, cream = creamOf(c), odd = oddStore(p.rows), i = Math.max(0, p.runs.reduce((q, r, j) => (f >= r.at ? j : q), 0)), r = p.runs[i], next = p.runs[i + 1], reset = i > 0 ? 1 - on(r.at, 14) : 0, total = p.old.length + p.runs.length;
  const searching = f >= (r.failAt ?? r.at) && f < r.foundAt, step = Math.floor((f - (r.failAt ?? r.at)) / 13), cur = !searching ? -1 : p.note ? (f >= p.note.at + 10 ? odd : -1) : (step * 3 + 1) % p.rows.length, found = on(r.foundAt), fix = ramp(f, r.fixAt ?? r.foundAt + 10, 22, EASE.smooth), done = on(r.doneAt), bad = r.failAt !== undefined ? on(r.failAt) * (1 - found) : 0;
  const sky = clamp((f - r.at) / Math.max(60, (next?.at ?? r.doneAt + 90) - r.at)), mx = lerp(W.x + 70, W.x + W.w - (p.sea ? 190 : 70), sky), dip = next ? 0.75 * ramp(f, next.at - 10, 10, EASE.smooth) : 0, dark = Math.max(dip, 0.75 * reset), rowY = (j: number) => M.y0 + j * M.step;
  const ch = (C.h - (total - 1) * C.gap) / total, cardY = (j: number) => C.y + j * (ch + C.gap), sweep = p.sea ? (f - p.sea.at) / 80 : -1, noteFly = p.note ? ramp(f, p.note.at, 26, EASE.smooth) : 0, noteLand = p.note ? ramp(f, p.note.landAt, 24, EASE.smooth) : 0, nw = p.note ? interWidth(p.note.text, 48, 700) + 64 : 0;
  const Card = (q: { j: number; name: string; min: number; k: number; old?: boolean; hotK: number; doneK: number; good?: boolean }) => { const y = cardY(q.j) + ch / 2, x = C.x + 24 * (1 - q.k), r0 = Math.min(50, ch * 0.32); return q.k <= 0.01 ? null : <g opacity={q.k * (q.old ? 0.55 : 1)}><rect x={x} y={y - ch / 2} width={C.w} height={ch} rx={24} fill={mixHex(c.surface, c.activeSoft, q.good ? 0.8 * q.doneK : 0)} stroke={mixHex(c.structure, c.activeHi, Math.max(q.hotK, q.good ? q.doneK : 0))} strokeWidth={6} /><WallClock x={x + 76} y={y} r={r0} min={60 + q.min} text="none" /><SvgText x={x + 150} y={y - (ch > 180 ? 42 : 34)} size={C.name} weight={700} anchor="start" fill={c.ink2} halo={false}>{q.name}</SvgText><SvgText x={x + 150} y={y + (ch > 180 ? 34 : 28)} size={C.num + (ch > 180 ? 12 : 0)} weight={750} anchor="start" fill={q.good && q.doneK > 0.5 ? c.activeHi : c.ink} halo={false}>{`${q.min} min`}</SvgText>{q.good && <Badge x={x + C.w - 66} y={y} is="ok" k={q.doneK} r={42} />}</g>; };
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {/* the wall, the window, the moon goes over the sky once a night */}
        <rect x={0} y={S.floor} width={1920} height={1080 - S.floor} fill={mixHex(c.bg[2], c.structure, 0.1)} /><path d={`M 0 ${S.floor} H 1920`} stroke={mixHex(c.structure, c.bg[2], 0.2)} strokeWidth={6} />
        <clipPath id="ns-win"><rect x={W.x} y={W.y} width={W.w} height={W.h} rx={16} /></clipPath>
        <g opacity={on(p.at)}><g clipPath="url(#ns-win)"><rect x={W.x} y={W.y} width={W.w} height={W.h} fill={mixHex(c.bg[1], c.structure, 0.2)} />
          {p.sea ? <SeaSky id="ns-sea" f={f} x={W.x} w={W.w} y={W.y + 150} bottom={W.y + W.h} moon={{ x: -200, y: 0 }} /> : null}
          <path transform={`translate(${mx.toFixed(1)} ${(W.y + 116 - 62 * Math.sin(Math.PI * sky)).toFixed(1)}) scale(0.62)`} d="M 6 -62 a 62 62 0 1 0 54 92 a 50 50 0 0 1 -54 -92 Z" fill={mixHex(c.structure, c.ink, 0.5)} />{[[40, 40], [130, 90], [220, 34], [300, 120], [350, 60], [90, 150]].map(([a, b], j) => <circle key={j} cx={W.x + a} cy={W.y + b} r={j % 2 ? 4 : 6} fill={c.ink} opacity={0.35 + 0.25 * Math.sin(f / 23 + j * 2)} />)}
          {p.sea ? <g fill={cream}><path d={`M ${W.x + 300} ${W.y + 164} L ${W.x + 306} ${W.y + 92} H ${W.x + 326} L ${W.x + 332} ${W.y + 164} Z`} opacity={0.85} /><rect x={W.x + 304} y={W.y + 72} width={24} height={20} /><path d={`M ${W.x + 298} ${W.y + 72} L ${W.x + 316} ${W.y + 54} L ${W.x + 334} ${W.y + 72} Z`} fill={mixHex(c.structure, c.ink, 0.4)} /></g> : <g fill={mixHex(c.bg[2], c.structure, 0.36)}>{[[0, 60, 70], [64, 52, 104], [120, 70, 56], [196, 58, 124], [258, 66, 78], [330, 60, 98]].map(([a, w, h]) => <rect key={a} x={W.x + a} y={W.y + W.h - h} width={w} height={h} />)}</g>}
          <rect x={W.x} y={W.y} width={W.w} height={W.h} fill={c.bg[2]} opacity={dark} /></g><rect x={W.x} y={W.y} width={W.w} height={W.h} rx={16} fill="none" stroke={c.structure} strokeWidth={8} /><path d={`M ${W.x + W.w / 2} ${W.y} V ${W.y + W.h}`} stroke={c.structure} strokeWidth={6} /></g>
        {/* the agent at its desk */}
        <Clerk x={S.bot.x} y={S.bot.y} s={S.bot.s} m={1} opacity={on(p.at + 4)} look={searching ? 0.9 : 0.4} worry={Math.max(bad, p.wonderAt !== undefined ? on(p.wonderAt) : 0)} />
        <g opacity={on(p.at)} {...ROUND}><rect x={86} y={S.desk} width={410} height={26} rx={8} fill={mixHex(c.structure, c.bg[2], 0.4)} stroke={c.structure} strokeWidth={6} /><path d={`M 120 ${S.desk + 28} V ${S.floor} M 462 ${S.desk + 28} V ${S.floor}`} stroke={c.structure} strokeWidth={16} /><path d={`M 214 ${S.desk - 6} L 236 ${S.desk - 82} H 352 L 374 ${S.desk - 6} Z`} fill={mixHex(c.structure, c.bg[2], 0.62)} stroke={c.ink} strokeWidth={6} /></g>
        {/* the screen with the data */}
        <g opacity={on(p.at + 6)} {...ROUND}><rect x={M.x} y={M.y} width={M.w} height={M.h} rx={28} fill={c.surface} stroke={bad > 0.5 ? c.fail : mixHex(c.structure, c.activeHi, hot(r.doneAt, 60))} strokeWidth={8} strokeDasharray={bad > 0.5 ? '26 18' : undefined} /><SvgText x={M.x + 40} y={M.y + 52} size={M.title} weight={700} anchor="start" fill={c.ink2} halo={false}>{p.title}</SvgText><path d={`M ${M.x + 4} ${M.y + 92} H ${M.x + M.w - 4}`} stroke={c.structure} strokeWidth={5} />
          {p.rows.map((q, j) => { const y = rowY(j), o = j === odd, k = o ? fix * (1 - reset) : 0, flip = Math.max(0.05, Math.abs(Math.cos(Math.PI * k))), text = k > 0.5 ? turned(q.date) : q.date, lit = cur === j ? 1 : 0, wrong = o ? found * (1 - fix) : 0, ok = o ? k : 0; return <g key={j}><rect x={M.x + 24} y={y - 42} width={M.w - 48} height={84} rx={18} fill={lit ? c.activeSoft : o && found > 0.5 ? c.activeSoft : 'transparent'} opacity={lit ? 0.8 : 0.85} /><path d={`M ${M.x + 52} ${y + 24} V ${y - 8} L ${M.x + 62} ${y - 28} H ${M.x + 108} L ${M.x + 118} ${y - 8} V ${y + 24} Z M ${M.x + 74} ${y + 24} V ${y + 4} H ${M.x + 96} V ${y + 24}`} fill={mixHex(c.structure, c.bg[2], 0.45)} stroke={lineTone(c)} strokeWidth={5} /><SvgText x={M.x + 146} y={y + 2} size={M.row} weight={700} anchor="start" halo={false}>{q.name}</SvgText>
            <g transform={`translate(${M.x + M.w - 172} ${y}) scale(1 ${flip.toFixed(3)})`}><rect x={-112} y={-34} width={224} height={68} rx={14} fill={ok > 0.5 ? mixHex(cream, c.active, 0.3) : cream} stroke={wrong > 0.3 ? c.activeHi : 'none'} strokeWidth={7} /><SvgText x={0} y={2} size={50} weight={700} mono fill={c.bg[2]} halo={false}>{text}</SvgText></g>{lit > 0 && !p.note && <SvgText x={M.x + M.w - 330} y={y + 2} size={56} weight={800} fill={c.activeHi} halo={false}>?</SvgText>}</g>; })}
          <g opacity={bad}><Badge x={M.x + 84} y={M.y + M.h - 62} is="fail" k={bad} r={34} /><SvgText x={M.x + 140} y={M.y + M.h - 60} size={48} weight={750} anchor="start" halo={false}>{p.bad}</SvgText></g><g opacity={done}><Badge x={M.x + 84} y={M.y + M.h - 62} is="ok" k={done} r={34} /><SvgText x={M.x + 140} y={M.y + M.h - 60} size={48} weight={750} anchor="start" fill={c.activeHi} halo={false}>{p.ready}</SvgText></g></g>
        {p.runs.map((q, j) => q.say && f >= q.foundAt && f < q.say.until + 14 ? <Bubble key={j} x={294} y={428} w={interWidth(q.say.text, 44, 700) + 64} h={84} k={inOut(f, q.foundAt + 4, q.say.until)} lines={[q.say.text]} size={44} line={54} by="claude" tail={{ x: 294, y: 494 }} /> : null)}
        {p.runs.map((q, j) => (f < q.at + 16 ? <rect key={q.name} x={C.x} y={cardY(p.old.length + j)} width={C.w} height={ch} rx={24} fill={c.surface} stroke={c.structure} strokeWidth={5} opacity={0.3 * on(p.at)} /> : null))}
        {p.old.map((q, j) => <Card key={q.name} j={j} name={q.name} min={q.minutes} k={on(p.at)} old hotK={0} doneK={0} />)}
        {p.runs.map((q, j) => <Card key={q.name} j={p.old.length + j} name={q.name} min={f < q.at ? 0 : minutesAt(q, f)} k={on(q.at)} hotK={f >= q.at && f < q.foundAt ? 0.8 : hot(q.foundAt, 50)} doneK={p.old.length ? on(q.doneAt) : 0} good={p.old.length > 0} />)}
        {/* the note that somebody left */}
        {p.note && noteFly > 0.01 && <g opacity={Math.min(1, 2 * noteFly) * (1 - 0.0 * noteLand)} transform={`translate(${lerp(300, M.x + M.w / 2, noteFly).toFixed(1)} ${lerp(720, M.y + M.h + 56, noteFly).toFixed(1)}) scale(${(0.4 + 0.6 * noteFly).toFixed(3)})`} {...ROUND}><rect x={-nw / 2} y={-46} width={nw} height={92} rx={16} fill={mixHex(cream, c.active, 0.2)} stroke={c.activeHi} strokeWidth={7} /><SvgText x={0} y={3} size={48} weight={750} fill={c.bg[2]} halo={false}>{p.note.text}</SvgText></g>}
        {/* the beam of the lighthouse goes through the room once */}
        {sweep > 0 && sweep < 1 && (() => { const a = lerp(0.95, -0.1, sweep), x0 = W.x + 316, y0 = W.y + 82, L = 2200; return <path d={`M ${x0} ${y0} L ${(x0 + L * Math.cos(a - 0.12)).toFixed(1)} ${(y0 + L * Math.sin(a - 0.12)).toFixed(1)} L ${(x0 + L * Math.cos(a + 0.12)).toFixed(1)} ${(y0 + L * Math.sin(a + 0.12)).toFixed(1)} Z`} fill={cream} opacity={0.2 * Math.sin(Math.PI * sweep)} />; })()}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};
const clamp = (t: number) => Math.min(1, Math.max(0, t));
const lineTone = (c: ReturnType<typeof usePalette>) => mixHex(c.structure, c.ink, 0.3);

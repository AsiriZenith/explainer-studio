// FreshStart: a job is done, its long chat closes. Three lines in a file stay. A new, empty chat opens and reads the file first.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { creamOf } from './cakeThings';
import { mixHex } from './color';
import { ROUND, bump, lerp } from './flowShared';
import { Badge, Clerk } from './hotelThings';
import { frameWindows } from './keyModel';
import { FRESH, type FreshStartProps } from './sessionModel';
import { ChatBar } from './sessionThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => frameWindows(props);
const soft = (f: number, at: number, len: number) => ramp(f, at, len, EASE.smooth);

export const FreshStart: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as FreshStartProps, f = useCurrentFrame(), c = usePalette(), F = FRESH, O = F.old, X = F.next, P = F.file, cream = creamOf(c), dark = c.bg[2];
  const ok = ramp(f, p.old.at, 20, EASE.out), done = ramp(f, p.old.doneAt, 14, EASE.overshoot), bye = soft(f, p.old.byeAt, 30), jk = ramp(f, p.next.at, 18, EASE.out), fk = ramp(f, p.file.at, 20, EASE.out), open = soft(f, p.openAt, 26), read = soft(f, p.file.readAt, 44), short = bump(f, p.best.shortAt, 60), good = ramp(f, p.best.shortAt + 10, 14, EASE.overshoot), long = soft(f, p.best.longAt, 24), mid = lerp(960 - O.x - O.w / 2, 0, soft(f, p.next.at - 8, 30));
  const card = (x: number, y: number, s: number, k: number, hot: number, tiny = false) => k <= 0.01 ? null : <g opacity={k} transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${s.toFixed(4)})`} {...ROUND}><path d={`M 16 0 H ${P.w - 60} L ${P.w} 60 V ${P.h - 16} Q ${P.w} ${P.h} ${P.w - 16} ${P.h} H 16 Q 0 ${P.h} 0 ${P.h - 16} V 16 Q 0 0 16 0 Z`} fill={cream} stroke={mixHex(c.structure, c.activeHi, hot)} strokeWidth={8 + 4 * hot} /><path d={`M ${P.w - 60} 0 V 44 Q ${P.w - 60} 60 ${P.w - 44} 60 H ${P.w} Z`} fill={mixHex(cream, c.structure, 0.45)} /><SvgText x={40} y={68} size={tiny ? 74 : 44} weight={700} mono anchor="start" fill={mixHex(c.structure, dark, 0.35)} halo={false}>{p.file.name}</SvgText><path d={`M 36 118 h ${P.w - 72}`} stroke={c.structure} strokeWidth={5} />
    {p.file.lines.map((l, i) => tiny ? <path key={i} d={`M 44 ${190 + i * P.line} h ${[430, 520, 460][i]}`} stroke={dark} strokeWidth={34} opacity={0.5} /> : <SvgText key={i} x={40} y={190 + i * P.line} size={P.size} weight={700} anchor="start" fill={dark} halo={false}>{l.text.slice(0, Math.round(l.text.length * ramp(f, l.at, 18, EASE.linear)))}</SvgText>)}</g>;
  const win = (b: { x: number; y: number; w: number; h: number }, name: string, edge: string, dim: number) => <><rect x={b.x} y={b.y} width={b.w} height={b.h} rx={24} fill={c.surface} stroke={edge} strokeWidth={7} /><path d={`M ${b.x + 4} ${b.y + F.head} h ${b.w - 8}`} stroke={edge} strokeWidth={5} /><SvgText x={b.x + 34} y={b.y + F.head / 2 + 3} size={50} weight={700} anchor="start" fill={mixHex(c.ink, c.ink3, dim)} halo={false}>{name}</SvgText></>;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <g opacity={ok * (1 - 0.45 * bye)} transform={`translate(${mid.toFixed(2)} 0)`} {...ROUND}>{win(O, p.old.name, mixHex(c.structure, c.ink3, bye), bye)}{Array.from({ length: 10 }, (_, i) => <ChatBar key={i} x={O.x + 30} y={O.y + F.head + 22 + i * 57} w={O.w - 60} h={42} i={i} k={ramp(f, p.old.at + 3 * i, 12, EASE.out)} dim={bye} />)}
          {long > 0.01 && <g opacity={long}>{[1, 2, 3].map((i) => <path key={i} d={`M ${O.x + 26 * i} ${O.y + O.h + 6 + 16 * i} h ${O.w - 52 * i}`} stroke={c.ink3} strokeWidth={8} />)}</g>}</g>
        <Badge x={O.x + O.w - 14 + mid} y={O.y + 12} is="ok" k={done * (1 - 0.5 * bye)} r={50} />
        {/* the new job waits, then it opens */}
        {jk > 0.01 && <g opacity={jk} {...ROUND}>{open < 1 && <rect x={X.x} y={X.y} width={X.w} height={X.h} rx={24} fill="none" stroke={c.ink3} strokeWidth={6} strokeDasharray="20 15" opacity={1 - open} />}<g opacity={open}>{win(X, '', mixHex(c.structure, c.active, Math.max(bump(f, p.openAt, 50), good * 0.8)), 0)}</g><SvgText x={lerp(X.x + X.w / 2, X.x + 34 + X.w / 2 - 34, open)} y={lerp(X.y + X.h / 2, X.y + F.head / 2 + 3, open)} size={50} weight={700} fill={c.ink} halo={false}>{p.next.name}</SvgText><Clerk x={X.x + X.w / 2} y={X.y + 440} s={0.98} m={1} opacity={open} look={read > 0 && read < 1 ? -1 : 0} /></g>}
        {/* the file goes over and lies first in the new chat */}
        {card(P.x, P.y + 40 * (1 - fk), 1, fk, Math.max(bump(f, p.file.at, 50), short))}
        {read > 0.01 && card(lerp(P.x, X.x + 54, read), lerp(P.y, X.y + F.head + 18, read) - 50 * Math.sin(Math.PI * read), lerp(1, 0.3, read), Math.min(1, 3 * read), 0.8, true)}
        <Badge x={X.x + X.w - 90} y={X.y + F.head + 92} is="ok" k={ramp(f, p.file.readAt + 40, 14, EASE.overshoot)} r={46} /><Badge x={P.x + P.w - 10} y={P.y + P.h - 10} is="ok" k={good} r={54} />
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

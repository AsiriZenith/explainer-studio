// SharedFolder: one list for everybody. With one guest it works ✓. Then two guests write into the same folder, Claude reads it from the start and gives the wrong name ✗. The folder splits into
// one for each guest, every note flies home, and before a folder opens its name is checked ✓.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { interWidth } from '../theme/textWidth';
import { mixHex } from './color';
import { ROUND, inOut, lerp } from './flowShared';
import { SHARED, bubbleOf, noteH, noteLines, noteTops, sharedWindows, type SharedFolderProps, type Tone } from './hotelModel';
import { Badge, Bubble, Clerk, Person, toneOf } from './hotelThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => sharedWindows(props as unknown as SharedFolderProps);

const Note: React.FC<{ x: number; y: number; text: string; name: string; tone: Tone; o: number; hot?: number }> = ({ x, y, text, name, tone, o, hot = 0 }) => {
  const c = usePalette(), N = SHARED.note, h = noteH(text), t = toneOf(c, tone), lines = noteLines(text);
  return o <= 0.01 ? null : (
    <g opacity={o} transform={`translate(${(x - N.w / 2).toFixed(2)} ${y.toFixed(2)})`}>
      <rect width={N.w} height={h} rx={20} fill={mixHex(c.surface, t, 0.26 + 0.2 * hot)} stroke={mixHex(t, c.ink, hot)} strokeWidth={4 + 4 * hot} /><circle cx={50} cy={h / 2} r={30} fill={t} /><SvgText x={50} y={h / 2 + 1} size={38} weight={700} fill={c.bg[2]} halo={false}>{name[0]}</SvgText>
      {lines.map((l, i) => <SvgText key={i} x={98} y={h / 2 + (i - (lines.length - 1) / 2) * N.line + 1} size={N.size} weight={600} anchor="start" fill={c.ink} halo={false}>{l}</SvgText>)}
    </g>
  );
};
export const SharedFolder: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as SharedFolderProps, f = useCurrentFrame(), c = usePalette(), F = SHARED.folder, P = SHARED.person, B = SHARED.bot;
  const cd = ramp(f, p.code.at, 24, EASE.out), sp = ramp(f, p.splitAt, SHARED.split, EASE.smooth), bad = ramp(f, p.answer.failAt, 14, EASE.out) * (1 - ramp(f, p.answer.until, 14, EASE.swift)), okA = inOut(f, p.alone.okAt, p.alone.until), chk = ramp(f, p.check.at, 18, EASE.out), chOk = ramp(f, p.check.okAt, 16, EASE.out);
  const fa = p.forAll ? ramp(f, p.forAll.at, 16, EASE.out) * (1 - ramp(f, p.notes[0].at - 6, 14, EASE.swift)) : 0, tops = noteTops(p.notes.map((n) => n.text)), rd = f >= p.read.at && f < p.read.at + p.read.over ? (f - p.read.at) / p.read.over : -1, an = inOut(f, p.answer.at, p.answer.until);
  const shape = (x: number, w: number, tabW: number) => `M ${x - w / 2} ${F.y + F.h - 24} V ${F.y + 24} Q ${x - w / 2} ${F.y} ${x - w / 2 + 24} ${F.y} H ${x - w / 2 + tabW} L ${x - w / 2 + tabW + 46} ${F.y + F.tab} H ${x + w / 2 - 24} Q ${x + w / 2} ${F.y + F.tab} ${x + w / 2} ${F.y + F.tab + 24} V ${F.y + F.h - 24} Q ${x + w / 2} ${F.y + F.h} ${x + w / 2 - 24} ${F.y + F.h} H ${x - w / 2 + 24} Q ${x - w / 2} ${F.y + F.h} ${x - w / 2} ${F.y + F.h - 24} Z`;
  const own = (who: 0 | 1) => noteTops(p.notes.filter((n) => n.who === who).map((n) => n.text)), dev = inOut(f, p.alone.at, p.alone.until), aloneTop = noteTops([p.alone.note.text])[0], first = inOut(f, p.first.at, p.first.until);
  const bub = bubbleOf(p.answer.text, 400), fade = 1 - ramp(f, p.answer.until, 14, EASE.swift);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {cd > 0.01 && sp < 1 && <g opacity={cd * (1 - sp)} transform={`translate(0 ${(1 - cd) * 50})`}>
          <path d={shape(960, F.w, 440)} fill={mixHex(c.surface, c.structure, 0.22)} stroke={bad > 0.4 ? c.fail : c.structure} strokeWidth={7} strokeDasharray={bad > 0.4 ? '22 15' : undefined} {...ROUND} />
          <SvgText x={960 - F.w / 2 + 32} y={F.y + 42} size={42} weight={700} mono anchor="start" fill={c.ink} halo={false}>{p.code.text}</SvgText>
          {tops.map((y, i) => { const h = noteH(p.notes[i].text); return y + h > F.y + F.h - 80 ? null : <rect key={i} x={960 - SHARED.note.w / 2} y={y} width={SHARED.note.w} height={h} rx={20} fill="none" stroke={c.ink2} strokeWidth={4} strokeDasharray="14 12" opacity={0.45 * (1 - ramp(f, p.notes[i].at, SHARED.go, EASE.out))} />; })}
          {p.forAll && fa > 0.01 && <SvgText x={960} y={F.y + F.h - 44} size={42} weight={700} fill={c.ink2} opacity={fa} halo={false}>{p.forAll.text}</SvgText>}
        </g>}
        {sp > 0.01 && ([0, 1] as const).map((who) => { const x = lerp(960, SHARED.own.x[who], sp), t = p.people[who], hot = who === 1 ? chk : 0, tone = toneOf(c, t.tone); return (
          <g key={who} opacity={sp * (1 - (who === 0 ? 0.55 * chk : 0))}>
            <path d={shape(x, SHARED.own.w, 250)} fill={mixHex(c.surface, tone, 0.16 + 0.08 * hot)} stroke={chOk > 0.4 && who === 1 ? c.ok : tone} strokeWidth={7 + 3 * hot} {...ROUND} /><SvgText x={x - SHARED.own.w / 2 + 34} y={F.y + 42} size={48} weight={700} anchor="start" fill={c.ink} halo={false}>{t.name}</SvgText>
          </g>
        ); })}
        {p.people.map((t, who) => { const k = ramp(f, t.at, 22, EASE.out), o = Math.max(k, who === 1 ? first : 0), dim = who === 0 ? 1 - 0.6 * chk : 1, side = who === 0 ? -1 : 1; return o <= 0.01 ? null : <g key={who} opacity={o * dim} transform={`translate(${side * (1 - o) * 160} 0)`}><Person x={P.x[who]} y={P.y} s={P.s} hair={t.hair} tone={t.tone} happy={who === 1 ? (bad > 0.3 ? 0 : 0.35 + 0.65 * chOk) : 0.5} /><SvgText x={P.x[who]} y={SHARED.name} size={46} weight={700} fill={c.ink} halo={false}>{t.name}</SvgText></g>; })}
        {p.first.says && (() => { const b = bubbleOf(p.first.says.text, 400); return <Bubble x={1560} y={236} w={b.w} h={b.h} k={inOut(f, p.first.says.at, p.first.until)} lines={b.lines} size={40} line={48} by="guest" tone={p.people[1].tone} tail={{ x: 1690, y: 346 }} />; })()}
        {dev > 0.01 && <g opacity={dev} transform={`translate(${(1 - dev) * -160} 0)`}><Person x={P.x[0]} y={P.y} s={P.s} hair="dev" tone="n" happy={okA} /><SvgText x={P.x[0]} y={SHARED.name} size={42} weight={700} fill={c.ink} halo={false}>{p.alone.name}</SvgText></g>}
        {(() => { const k = ramp(f, p.alone.note.at, SHARED.go, EASE.smooth); return <Note x={lerp(P.x[0] + 60, 960, k)} y={lerp(P.y + 60, aloneTop, k)} text={p.alone.note.text} name={p.alone.name} tone="n" o={Math.min(1, k * 3) * (1 - ramp(f, p.alone.until, 14, EASE.swift))} />; })()}
        <Badge x={960 + F.w / 2 - 8} y={F.y + F.tab + 4} is="ok" k={okA} r={48} />
        {p.notes.map((n, i) => {
          const t = p.people[n.who], k = ramp(f, n.at, SHARED.go, EASE.smooth), idx = p.notes.slice(0, i).filter((q) => q.who === n.who).length, home = own(n.who)[idx], hot = rd >= 0 ? Math.max(0, 1 - Math.abs(rd * p.notes.length - i - 0.5) * 1.4) : 0, side = P.x[n.who] + (n.who ? -60 : 60);
          // on their way home two notes never cross on one line: the first guest's go left, the second's right
          return <Note key={i} x={lerp(lerp(side, 960, k), SHARED.own.x[n.who], sp)} y={lerp(lerp(P.y + 60, tops[i], k), home, sp)} text={n.text} name={t.name} tone={t.tone} o={Math.min(1, k * 3) * (n.who === 0 ? 1 - 0.6 * chk : 1)} hot={hot} />;
        })}
        <Clerk x={lerp(B.x[0], B.x[1], sp)} y={B.y} s={B.s} m={1} look={an > 0.3 ? 1 : 0} opacity={ramp(f, p.read.at - 14, 18, EASE.out)} />
        <Bubble x={1318 + bub.w / 2} y={214} w={bub.w} h={bub.h} k={an} lines={bub.lines} size={40} line={48} by="claude" tail={{ x: 1296, y: 326 }} bad={bad} />
        {p.one && <SvgText x={1090} y={232} size={44} weight={700} anchor="end" fill={c.ink} opacity={ramp(f, p.one.at, 16, EASE.out) * fade} halo={false}>{p.one.text}</SvgText>}
        {p.not && (() => { const k = inOut(f, p.not.at, p.splitAt), s = ramp(f, p.not.strikeAt, 16, EASE.out), tw = interWidth(p.not.text, 48, 700); return k <= 0.01 ? null : <g opacity={k}><SvgText x={1090} y={232} size={48} weight={700} anchor="end" fill={mixHex(c.ink, c.ink2, 0.5 * s)} halo={false}>{p.not.text}</SvgText><path d={`M ${1090 - tw - 10} 234 h ${(tw + 20) * s}`} stroke={c.ink} strokeWidth={5} opacity={s} {...ROUND} /></g>; })()}
        {chk > 0.01 && (() => { const x = SHARED.own.x[1], y = F.y + F.h - 82, tw = interWidth(p.check.text, 42, 700) + 130; return <g opacity={chk} transform={`translate(0 ${(1 - chk) * 24})`}><rect x={x - tw / 2} y={y - 40} width={tw} height={80} rx={40} fill={c.bg[2]} stroke={mixHex(c.active, c.ok, chOk)} strokeWidth={6} /><SvgText x={x - tw / 2 + 36} y={y + 1} size={42} weight={700} anchor="start" fill={c.ink} halo={false}>{p.check.text}</SvgText><Badge x={x + tw / 2 - 44} y={y} is="ok" k={chOk} r={30} /></g>; })()}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

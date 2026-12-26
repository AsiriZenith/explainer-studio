// LogbookPages: an open logbook. The left page tells about the weather and the soup, the right page helps the next keeper: what was hard to find, a decision with its reason, what comes next. A repaired lever: the line is crossed out. A key and a face bounce off the page.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { Key } from './bankThings';
import { creamOf } from './cakeThings';
import { mixHex } from './color';
import { ROUND, bump, inOut, lerp } from './flowShared';
import { Badge, Bubble, Person } from './hotelThings';
import { interWidth } from '../theme/textWidth';
import { PAGES, bounce, entryTops, lineAt, pagesWindows, type LogbookPagesProps } from './lightModel';
import { InkPen, Keep, LampRoom, ROOM } from './lightThings';
import { Wrench } from './plugThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => pagesWindows(props as unknown as LogbookPagesProps);

export const LogbookPages: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as LogbookPagesProps, f = useCurrentFrame(), c = usePalette(), on = (at: number, len = 16) => ramp(f, at, len, EASE.out), hot = (at: number, len = 46) => bump(f, at, len), sm = (at: number, len = 26) => ramp(f, at, len, EASE.smooth);
  const P = PAGES, cream = creamOf(c), ink = c.bg[2], mid = P.x + P.w / 2, tops = entryTops(p.entries), grey = on(p.poorAt), rx = mid + 34, typed = (from: number, text: string) => text.slice(0, Math.max(0, Math.floor((f - from) * 1.5))), strike = sm(p.repair.strikeAt, 22), e0 = p.entries[0], nextK = sm(p.believe.at, 30), wrong = on(p.believe.wrongAt);
  const pen = p.entries.reduce((q, e, i) => (f >= e.at ? i : q), -1), penE = pen >= 0 ? p.entries[pen] : undefined, writing = penE !== undefined && f < lineAt(penE, penE.lines.length - 1) + 30, li = penE ? penE.lines.reduce((q, _, j) => (f >= lineAt(penE, j) ? j : q), 0) : 0, shield = Math.max(hot(p.never.keyAt + 12, 40), hot(p.never.faceAt + 12, 40));
  const key = bounce(f, p.never.keyAt, { x: 900, y: 1140 }, { x: 1090, y: 700 }, { x: 780, y: 930 }), face = bounce(f, p.never.faceAt, { x: 1300, y: 1140 }, { x: 1150, y: 560 }, { x: 1040, y: 930 }), gone = 1 - on(p.never.keyAt - 14);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <g opacity={on(p.at, 20)}><LampRoom id="lp" f={f} on={0.8} angle={0.5 + f / 60} lampX={null} /></g><rect width={1920} height={1080} fill={c.bg[2]} opacity={0.36} />
        {/* the one who writes, then the next one */}
        <Keep x={lerp(1610, 2160, nextK)} y={ROOM.floor + 30} s={0.94} hair="long" tone="a" side={-1} arm={writing ? 0.7 : 0.35} step={nextK > 0 && nextK < 1 ? f / 3 : 0} happy={0.7} opacity={on(p.at)} /><Keep x={lerp(2160, 1610, sm(p.believe.at + 6, 30))} y={ROOM.floor + 30} s={0.94} hair="dev" tone="b" side={-1} arm={0.35} step={nextK > 0 && nextK < 1 ? f / 3 : 0} happy={lerp(0.7, -0.6, wrong)} opacity={nextK > 0 ? gone * 0.0 + 1 : 0} />
        <Bubble x={1610} y={322} w={interWidth(p.believe.text, 44, 700) + 70} h={92} k={inOut(f, p.believe.at + 24, p.never.keyAt - 12)} lines={[p.believe.text]} size={44} line={54} by="guest" tone="n" bad={wrong} tail={{ x: 1610, y: 388 }} />
        {/* the book */}
        <g opacity={on(p.at)} {...ROUND}><rect x={P.x - 18} y={P.y - 16} width={P.w + 36} height={P.h + 34} rx={24} fill={mixHex(c.structure, c.bg[2], 0.4)} stroke={c.structure} strokeWidth={8} /><path d={`M ${mid} ${P.y + 12} Q ${mid - 120} ${P.y - 12} ${P.x} ${P.y} V ${P.y + P.h} Q ${mid - 120} ${P.y + P.h - 12} ${mid} ${P.y + P.h + 10} Z`} fill={mixHex(cream, c.bg[2], 0.34 * grey)} /><path d={`M ${mid} ${P.y + 12} Q ${mid + 120} ${P.y - 12} ${P.x + P.w} ${P.y} V ${P.y + P.h} Q ${mid + 120} ${P.y + P.h - 12} ${mid} ${P.y + P.h + 10} Z`} fill={mixHex(cream, c.active, 0.3 * shield)} stroke={mixHex(cream, c.activeHi, shield)} strokeWidth={8 * shield} /><path d={`M ${mid} ${P.y + 12} V ${P.y + P.h + 10}`} stroke={ink} strokeWidth={6} opacity={0.4} /></g>
        {p.poor.map((q, i) => <g key={i} opacity={on(q.at) * (1 - 0.35 * grey)}><SvgText x={P.x + 64} y={P.y + 110 + i * 170} size={54} weight={700} anchor="start" fill={ink} halo={false}>{q.text}</SvgText><g transform={`translate(${P.x + 480} ${P.y + 106 + i * 170})`} stroke={ink} strokeWidth={8} fill="none" opacity={0.75} {...ROUND}>{i === 0 ? <><rect x={-42} y={-36} width={84} height={76} rx={10} /><path d="M -42 -10 H 42 M -20 -50 v 24 M 20 -50 v 24" /></> : i === 1 ? <path d="M -60 -16 H 26 a 20 20 0 1 0 -20 -20 M -50 8 H 56 M -60 32 H 10 a 16 16 0 1 1 -16 16" /> : <><path d="M -52 -4 H 52 Q 46 44 0 44 Q -46 44 -52 -4 Z" /><path d="M -18 -22 q -10 -14 0 -28 M 14 -22 q -10 -14 0 -28" /></>}</g></g>)}
        <Badge x={P.x + 300} y={P.y + P.h - 78} is="fail" k={grey} r={44} />
        {p.entries.map((e, i) => <g key={i}>{e.lines.map((l, j) => { const t = typed(lineAt(e, j), l), y = tops[i] + j * P.line; return t ? <g key={j}><SvgText x={rx} y={y} size={P.size} weight={700} anchor="start" fill={mixHex(ink, c.structure, i === 0 ? 0.5 * strike : 0)} halo={false}>{t}</SvgText>{i === 0 && strike > 0.01 && <path d={`M ${rx - 6} ${y + 2} h ${(interWidth(l, P.size, 700) + 12) * Math.min(1, Math.max(0, strike * e.lines.length - j))}`} stroke={mixHex(ink, c.active, 0.4)} strokeWidth={8} {...ROUND} />}</g> : null; })}<Badge x={P.x + P.w - 62} y={tops[i] + ((e.lines.length - 1) * P.line) / 2} is="ok" k={on(e.okAt) * (i === 0 ? 1 - strike : 1)} r={34} /></g>)}
        {writing && penE && <InkPen x={rx + Math.min(interWidth(penE.lines[li], P.size, 700), Math.max(0, (f - lineAt(penE, li)) * 1.5 * P.size * 0.55)) + 8} y={tops[pen] + li * P.line + 14} s={1} opacity={1} />}
        {/* the lever is repaired */}
        <g opacity={inOut(f, p.repair.at, p.believe.at + 10)}><circle cx={P.x + P.w - 62} cy={tops[0] + P.line} r={56} fill={c.bg[2]} stroke={c.activeHi} strokeWidth={6} /><g transform={`rotate(${(16 * Math.sin(f / 6)).toFixed(1)} ${P.x + P.w - 62} ${tops[0] + P.line})`}><Wrench x={P.x + P.w - 62} y={tops[0] + P.line} s={0.72} /></g></g>
        {/* never: a key, a face */}
        {f >= p.never.keyAt && <g><g transform={`translate(${key.x.toFixed(1)} ${key.y.toFixed(1)})`}><rect x={-96} y={-60} width={192} height={120} rx={18} fill={c.surface} stroke={c.ink2} strokeWidth={6} /><Key x={-6} y={-2} s={1} color={cream} /></g><Badge x={key.x + 92} y={key.y - 58} is="fail" k={on(p.never.keyAt + 20)} r={34} /></g>}
        {f >= p.never.faceAt && <g><g transform={`translate(${face.x.toFixed(1)} ${face.y.toFixed(1)})`}><rect x={-96} y={-60} width={192} height={120} rx={18} fill={c.surface} stroke={c.ink2} strokeWidth={6} /><Person x={-44} y={-10} s={0.32} hair="short" tone="n" /><path d="M 12 -22 h 58 M 12 4 h 44 M 12 30 h 54" stroke={c.ink2} strokeWidth={9} {...ROUND} /></g><Badge x={face.x + 92} y={face.y - 58} is="fail" k={on(p.never.faceAt + 20)} r={34} /></g>}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

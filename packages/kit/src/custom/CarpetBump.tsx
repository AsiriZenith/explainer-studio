// CarpetBump: the hook. One prompt with five jobs, and beside it what comes out: a headline, the facts, a translation. Every repair breaks the next thing. Then a carpet: somebody steps on a bump, and it comes up in another place.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { Walker } from './doorThings';
import { Pencil } from './formThings';
import { ROUND, bump, lerp } from './flowShared';
import { Badge } from './hotelThings';
import { BUMP, FLOOR, brokenAt, bumpAt, bumpWindows, type CarpetBumpProps } from './newsModel';
import { NewsRoom, PromptSheet, violetOf } from './newsThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => bumpWindows(props as unknown as CarpetBumpProps);

export const CarpetBump: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as CarpetBumpProps, f = useCurrentFrame(), c = usePalette(), on = (at: number | undefined, len = 16) => (at === undefined ? 0 : ramp(f, at, len, EASE.out)), hot = (at: number | undefined, len = 46) => (at === undefined ? 0 : bump(f, at, len));
  const S = BUMP.sheet, C = BUMP.cards, K = BUMP.carpet, bad = brokenAt(p, f), rug = ramp(f, p.carpet.at, 22, EASE.smooth), page = 1 - rug, mid = (960 - S.x - S.w / 2) * (1 - ramp(f, Math.min(...p.cards.map((q) => q.at)) - 18, 24, EASE.smooth)), M = p.carpet.moves, now = bumpAt(p.carpet, f), last = M.filter((m) => f >= m.at).pop();
  const hump = (i: number) => { if (last && last.to === i) return ramp(f, last.at + 5, 12, EASE.overshoot); const left = M.filter((m, j) => f >= m.at && (j ? M[j - 1].to : 0) === i).pop(); return left ? 1 - ramp(f, left.at - 2, 8, EASE.smooth) : i === 0 ? ramp(f, p.carpet.at + 8, 14, EASE.overshoot) : 0; };
  const foot = M.reduce((v, m, j) => lerp(v, K.spots[j ? M[j - 1].to : 0], ramp(f, m.at - 14, 14, EASE.smooth)), 170), jump = M.reduce((v, m) => v + 74 * bump(f, m.at - 14, 15), 0), cloth = mixHex(c.structure, c.bg[2], 0.42), deep = mixHex(c.code.keyword, c.bg[2], 0.45);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {rug > 0.01 && <g opacity={rug}><NewsRoom f={f} id="bump" lamps={[960]} windows={[{ x: 96, w: 560 }, { x: 1264, w: 560 }]} h={220} />
          <path d={`M 250 ${FLOOR - 270} H 1670 L 1840 ${FLOOR + 6} H 80 Z`} fill={cloth} stroke={c.ink2} strokeWidth={7} {...ROUND} /><path d={`M 330 ${FLOOR - 236} H 1590 L 1704 ${FLOOR - 104} H 216 Z`} fill="none" stroke={deep} strokeWidth={14} {...ROUND} />{[0.1, 0.28, 0.5, 0.72, 0.9].map((q) => <path key={q} d={`M ${lerp(330, 1590, q)} ${FLOOR - 236} L ${lerp(216, 1704, q)} ${FLOOR - 104}`} stroke={deep} strokeWidth={7} opacity={0.7} />)}
          {Array.from({ length: 23 }, (_, i) => <path key={i} d={`M ${lerp(84, 1836, i / 22)} ${FLOOR + 6} v 24`} stroke={c.ink2} strokeWidth={6} strokeLinecap="round" />)}
          {K.spots.map((x, i) => { const k = hump(i), here = now === i; return <g key={x}>{k > 0.02 && <g transform={`translate(${x} ${K.y + 26}) scale(1 ${Math.max(0.02, k).toFixed(3)})`}><path d="M -210 0 Q -132 -6 -96 -78 Q -54 -150 0 -150 Q 54 -150 96 -78 Q 132 -6 210 0 Q 0 26 -210 0 Z" fill={mixHex(cloth, c.ink, 0.18)} stroke={c.fail} strokeWidth={8} strokeDasharray="18 13" /><path d="M -62 -34 Q -34 -112 6 -120 M 62 -26 Q 70 -56 56 -84" fill="none" stroke={deep} strokeWidth={10} strokeLinecap="round" /></g>}<SvgText x={x} y={FLOOR - 48} size={K.label} weight={700} fill={here ? c.ink : c.ink2}>{p.cards[i].name}</SvgText><Badge x={x + 168} y={K.y - 118} is="fail" k={here ? k : 0} r={38} /></g>; })}
          <Walker x={foot} y={K.y + 22 - jump} s={0.66} hair="dev" tone="n" side={1} arm={0.3 * Math.min(1, jump / 40)} step={jump > 1 ? 0.9 : 0} happy={0.35} opacity={ramp(f, p.carpet.at + 4, 14, EASE.out)} /></g>}
        {page > 0.01 && <g opacity={page}>
          <g opacity={on(p.prompt.at)} transform={`translate(${mid.toFixed(1)} 0)`}><PromptSheet x={S.x} y={S.y} w={S.w} h={S.h} name={p.prompt.name} head={S.head} row={S.row} size={S.size} second={ramp(f, p.prompt.secondAt, 18, EASE.smooth)} rows={p.jobs.map((j, i) => { const card = p.cards.findIndex((q) => q.job === i), fixed = p.events.filter((e) => e.card === card && e.is === 'good').map((e) => e.at); return { text: j.text, sign: j.sign, k: on(j.at), hot: Math.max(hot(j.at, 36), ...fixed.map((a) => hot(a - 30, 56)), 0) }; })} />
            {p.events.filter((e) => e.is === 'good').map((e) => { const y = S.y + S.head + S.row * (p.cards[e.card].job + 0.5), t = f - (e.at - 30), k = Math.min(ramp(f, e.at - 34, 10, EASE.out), 1 - ramp(f, e.at + 12, 12, EASE.out)); return <Pencil key={e.at} x={S.x + S.w - 110 + 24 * Math.sin(t / 3)} y={y + 24} s={0.8} opacity={k} />; })}</g>
          {p.cards.map((q, i) => { const y = C.y + i * (C.h + C.gap), b = bad.includes(i) ? 1 : 0, turn = p.events.filter((e) => e.card === i && f >= e.at).pop(), t = turn ? ramp(f, turn.at, 12, EASE.out) : 1, seen = p.events.find((e) => e.card === i), ok = seen !== undefined && f >= seen.at && !b, foreign = p.jobs[q.job].sign === 'translate'; return <g key={q.name} opacity={on(q.at)} transform={`translate(${(30 * (1 - on(q.at))).toFixed(1)} 0)`}>
            <rect x={C.x} y={y} width={C.w} height={C.h} rx={22} fill={mixHex(mixHex(c.ink, c.structure, 0.12), foreign ? violetOf(c) : c.ink, foreign ? 0.55 : 0)} stroke={b ? c.fail : ok ? c.ok : c.structure} strokeWidth={b || ok ? 9 : 7} strokeDasharray={b ? '20 14' : undefined} /><SvgText x={C.x + 44} y={y + 48} size={C.name} weight={650} anchor="start" fill={mixHex(c.bg[2], c.structure, 0.25)} halo={false}>{b && q.gloss ? `${q.name}  ${q.gloss}` : q.name}</SvgText><SvgText x={C.x + 44} y={y + 130 + 10 * (1 - t)} size={C.size} weight={750} anchor="start" fill={c.bg[2]} opacity={0.2 + 0.8 * t} halo={false}>{b ? q.bad : q.good}</SvgText>
            <Badge x={C.x + C.w - 70} y={y + C.h / 2} is="fail" k={b * t} r={44} /><Badge x={C.x + C.w - 70} y={y + C.h / 2} is="ok" k={ok ? t : 0} r={44} /></g>; })}</g>}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

// PromptCut: the mystery's solution. One sentence of the large prompt touches all five jobs, so a repair in one row breaks another. Then the sheet is cut into five, and every piece lands on its own desk, with Claude behind it.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { Pencil } from './formThings';
import { ROUND, bump, lerp } from './flowShared';
import { Scissors } from './groundThings';
import { Badge } from './hotelThings';
import { CUT, FIVE, cutWindows, deskTop, type PromptCutProps } from './newsModel';
import { NewsDesk, NewsRoom, Plate, PromptSheet, PromptSlip, PromptStrip, arcAt, type PromptRow } from './newsThings';
import { creamOf } from './cakeThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => cutWindows(props as unknown as PromptCutProps);

export const PromptCut: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as PromptCutProps, f = useCurrentFrame(), c = usePalette(), on = (at: number | undefined, len = 16) => (at === undefined ? 0 : ramp(f, at, len, EASE.out)), hot = (at: number | undefined, len = 46) => (at === undefined ? 0 : bump(f, at, len));
  const S = CUT.sheet, L = CUT.line, cut = ramp(f, p.cutAt, 26, (t) => t), gone = f >= p.cutAt + 26, land = ramp(f, p.landAt - 26, 30, EASE.smooth), rowY = (i: number) => S.y + S.head + S.row * (i + 0.5), broke = on(p.breaks.at), thread = (i: number) => ramp(f, p.threadsAt + 7 * i, 18, EASE.smooth), wave = ramp(f, p.fix.at + 8, Math.max(10, p.breaks.at - p.fix.at - 8), EASE.smooth), web = (1 - ramp(f, p.cutAt - 8, 12, EASE.out)) * on(p.threadsAt), top = deskTop(1);
  const row = (i: number): PromptRow => ({ text: p.jobs[i].text, sign: p.jobs[i].sign, k: 1, hot: Math.max(hot(p.countAt + 9 * i, 30), hot(p.threadsAt + 7 * i, 40), i === p.fix.job ? inFix : 0), bad: i === p.breaks.job ? broke * (1 - on(p.cutAt)) : 0, ok: 0 }), inFix = Math.max(hot(p.fix.at, 60), 0.5 * on(p.fix.at) * (1 - on(p.cutAt)));
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <NewsRoom f={f} id="cut" lamps={[1490]} dim={1 - land} lampK={0.4 + 0.6 * land} h={250} />
        {FIVE.xs.map((x, i) => <g key={x}><NewsDesk x={x} who={i} w={FIVE.w} claude={1} look={0.7 * Math.sin(f / 24 + i)} opacity={land} hot={Math.max(hot(p.landAt + 5 * i, 40), hot(p.promptsAt + 6 * i, 40))} name={<Plate x={x} text={p.jobs[i].short} k={on(p.landAt + 5 * i)} />} /></g>)}
        {!gone && <g opacity={on(p.sheet.at, 20)}>
          <PromptSheet x={S.x} y={S.y} w={S.w} h={S.h} name={p.sheet.name} head={S.head} row={S.row} size={46} rows={p.jobs.map((_, i) => row(i))} second={1} />
          {/* one sentence, five threads */}
          {web > 0.01 && <g opacity={web}><rect x={L.x - 150} y={L.y - 60} width={300} height={120} rx={14} fill={creamOf(c)} stroke={c.activeHi} strokeWidth={8} /><SvgText x={L.x} y={L.y - 18} size={40} weight={750} fill={c.bg[2]} halo={false}>one sentence</SvgText><path d={`M ${L.x - 110} ${L.y + 28} h 220`} stroke={c.bg[2]} strokeWidth={12} opacity={0.4} strokeLinecap="round" />
            {p.jobs.map((_, i) => { const a = { x: L.x + 152, y: L.y }, b = { x: S.x + 26, y: rowY(i) }, z = i === p.breaks.job ? wave : 0; return <path key={i} d={`M ${a.x} ${a.y} C ${a.x + 76} ${a.y} ${b.x - 90} ${b.y} ${b.x} ${b.y}`} fill="none" stroke={i === p.breaks.job && broke > 0.4 ? c.fail : c.active} strokeWidth={8 + 4 * z} strokeDasharray={`${(420 * thread(i)).toFixed(1)} 900`} {...ROUND} />; })}</g>}
          <Pencil x={S.x + S.w - 120 + 22 * Math.sin(f / 3)} y={rowY(p.fix.job) + 24} s={0.84} opacity={Math.min(on(p.fix.at - 4), 1 - ramp(f, p.breaks.at + 24, 14, EASE.out))} />
          {cut > 0.001 && <Scissors x={lerp(S.x - 60, S.x + S.w + 40, (cut * 2) % 1)} y={S.y + S.head + S.row * (cut < 0.5 ? 1 : 3)} s={0.9} cut={f / 2.4} turn={0} />}{cut > 0.001 && [1, 2, 3, 4].map((i) => <path key={i} d={`M ${S.x} ${S.y + S.head + S.row * i} h ${S.w * Math.min(1, Math.max(0, cut * 2 - (i > 2 ? 1 : 0) - 0.12 * ((i - 1) % 2)))}`} stroke={c.bg[2]} strokeWidth={9} strokeDasharray="18 12" />)}
        </g>}
        {/* five pieces, five desks */}
        {gone && p.jobs.map((j, i) => { const t = ramp(f, p.cutAt + 26 + 4 * i, 30, EASE.smooth), a = { x: S.x + S.w / 2, y: rowY(i) }, b = { x: FIVE.xs[i] + 98, y: top - 12 - CUT.small.h * 0.5 }, q = arcAt(a, b, 60, t), s = lerp(1, 0.16, t), sm = ramp(f, p.cutAt + 46 + 4 * i, 14, EASE.out), own = hot(p.promptsAt + 6 * i, 46); return <g key={j.short}><PromptStrip x={q.x} y={q.y} w={S.w - 40} h={S.row - 14} size={46} r={{ ...row(i), k: 1 }} s={s} opacity={1 - sm} paper /><PromptSlip x={q.x} y={q.y - 8 * own} s={1 + 0.1 * own} hot={own} opacity={sm} /><Badge x={b.x + 46} y={b.y - 58} is="ok" k={on(p.promptsAt + 26 + 6 * i)} r={32} /></g>; })}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

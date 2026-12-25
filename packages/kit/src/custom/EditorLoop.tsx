// EditorLoop: the fifth pattern. A page travels between a writer and a strict editor; the notes in its margin get fewer until none is left. Then the list the editor works with: what good means.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { creamOf } from './cakeThings';
import { mixHex } from './color';
import { Check, ROUND, bump, inOut, lerp } from './flowShared';
import { Badge, Bubble } from './hotelThings';
import { EDIT, FLOOR, deskTop, editorPage, editorWindows, notesAt, type EditorLoopProps } from './newsModel';
import { NewsDesk, NewsPage, NewsRoom, PlateSwap } from './newsThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => editorWindows(props as unknown as EditorLoopProps);

export const EditorLoop: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as EditorLoopProps, f = useCurrentFrame(), c = usePalette(), on = (at: number | undefined, len = 16) => (at === undefined ? 0 : ramp(f, at, len, EASE.out)), hot = (at: number | undefined, len = 46) => (at === undefined ? 0 : bump(f, at, len));
  const G = EDIT, cl = p.claudeAt === undefined ? 0 : ramp(f, p.claudeAt, 22, EASE.smooth), q = editorPage(p, f), n = notesAt(p, f), read = p.rounds.filter((r) => f >= r.readAt), last = p.rounds[p.rounds.length - 1], done = on(last.readAt), x = lerp(G.spots[0], G.spots[1], q.v), y = G.table - 14 - G.page.h / 2 + 8 * bump(f, p.rounds[q.round].goAt, G.fly), L = G.good, good = on(p.good.at, 18), first = p.rounds[0].readAt, back = p.rounds.map((r) => r.backAt).filter((a): a is number => a !== undefined), top = deskTop(G.s);
  const arrow = (ahead: boolean, k: number) => { const yy = ahead ? 232 : FLOOR - 74, a = ahead ? 700 : 1220, b = ahead ? 1220 : 700, d = ahead ? 1 : -1, m = ahead ? yy - 54 : yy + 48; return k <= 0.01 ? null : <g opacity={k} fill="none" stroke={ahead ? c.activeHi : c.ink2} strokeWidth={10} {...ROUND}><path d={`M ${a} ${yy} Q 960 ${m} ${b} ${yy}`} strokeDasharray="4 21" /><path d={`M ${b - 40 * d} ${yy - 32} L ${b} ${yy} L ${b - 44 * d} ${yy + 20}`} /></g>; };
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <NewsRoom f={f} id="edit" lamps={[]} windows={[{ x: 96, w: 470 }, { x: 1354, w: 470 }]} h={190} dim={0.3} />
        {([['writer', G.xs[0], 3] as const, ['editor', G.xs[1], 1] as const]).map(([k, dx, who]) => { const d = p[k], busy = k === 'editor' ? Math.max(0, ...p.rounds.map((r) => hot(r.readAt, 40))) : Math.max(hot(p.writeAt, 50), ...back.map((a) => hot(a + 12, 40))); return <NewsDesk key={k} x={dx} s={G.s} w={G.w} who={who} claude={cl} look={k === 'writer' ? 0.8 : -0.8} happy={k === 'editor' ? 0.1 + 0.8 * done : 0.6} hot={Math.max(hot(d.at, 50), d.then ? hot(d.then.at, 60) : 0, busy)} name={<PlateSwap x={dx} s={G.s} name={d.name} k={on(d.at)} then={d.then?.name} t={d.then ? on(d.then.at, 20) : 0} />} />; })}
        <path d={`M 624 ${G.table + 8} H 1296`} stroke={mixHex(c.structure, c.bg[2], 0.1)} strokeWidth={30} strokeLinecap="round" /><path d={`M 624 ${G.table - 8} H 1296`} stroke={mixHex(c.structure, c.ink, 0.35)} strokeWidth={6} strokeLinecap="round" />{[720, 1200].map((v) => <path key={v} d={`M ${v} ${G.table + 24} V ${FLOOR}`} stroke={mixHex(c.structure, c.bg[2], 0.2)} strokeWidth={16} />)}
        {arrow(true, (0.35 + 0.65 * Math.max(0, ...p.rounds.map((r) => hot(r.goAt, 40)))) * on(p.rounds[0].goAt) * (1 - good))}{arrow(false, (0.4 + 0.6 * Math.max(0, ...back.map((a) => hot(a, 40)))) * on(back[0]))}
        {/* the page and the notes in its margin */}
        <NewsPage x={x} y={y} w={G.page.w} h={G.page.h} title={p.title} size={40} written={ramp(f, p.writeAt, 30, (t) => t)} ok={done} hot={Math.max(0, ...p.rounds.map((r) => hot(r.goAt, 30)))} opacity={on(p.writeAt - 6)} />
        {Array.from({ length: p.rounds[0].notes }, (_, i) => { const born = first + 14 * i, k = f < born || i >= n ? 0 : on(born, 6), yy = y - 26 + i * 68; return k <= 0.01 ? null : <g key={i} opacity={k} transform={`translate(${(x + G.page.w / 2 - 8).toFixed(1)} ${yy.toFixed(1)}) rotate(${[3, -3, 2][i % 3]}) scale(${(0.8 + 0.2 * k).toFixed(3)})`} {...ROUND}><rect x={-56} y={-30} width={112} height={60} rx={8} fill={c.active} stroke={c.bg[2]} strokeWidth={5} /><path d="M -34 -8 H 34 M -34 11 H 10" stroke={c.bg[2]} strokeWidth={8} /></g>; })}
        {read.length > 0 && <g opacity={1 - good}><rect x={738} y={340 - 50} width={304} height={100} rx={28} fill={c.surface} stroke={done > 0.4 ? c.ok : c.structure} strokeWidth={7} /><SvgText x={890} y={343} size={56} weight={700} halo={false}>{`${f < first + 28 ? Math.min(n, 1 + Math.floor((f - first) / 14)) : n} ${n === 1 ? 'note' : 'notes'}`}</SvgText></g>}<Badge x={x + G.page.w / 2} y={y - G.page.h / 2} is="ok" k={done} r={48} />
        {p.says.map((s) => <Bubble key={s.text} x={1590} y={236} w={450} h={112} size={48} line={54} k={inOut(f, s.at, s.until)} lines={[s.text]} by="clerk" tail={{ x: 1590, y: top - 282 }} />)}
        {/* what good means */}
        {good > 0.01 && <g opacity={good} transform={`translate(0 ${(-24 * (1 - good)).toFixed(1)})`}><rect x={L.x - L.w / 2} y={L.y - L.h / 2 - 20} width={L.w} height={L.h + 10} rx={18} fill={creamOf(c)} stroke={mixHex(c.structure, c.activeHi, hot(p.good.at, 60))} strokeWidth={8} /><SvgText x={L.x} y={L.y - L.h / 2 + 22} size={46} weight={750} fill={c.bg[2]} halo={false}>{p.good.name}</SvgText>{p.good.lines.map((l, i) => { const k = on(l.at), yy = L.y - 52 + i * 62; return <g key={l.text} opacity={k}><Check x={L.x - L.w / 2 + 58} y={yy} s={1} w={9} color={mixHex(c.bg[2], c.active, 0.6)} /><SvgText x={L.x - L.w / 2 + 100} y={yy + 2} size={L.size} weight={650} anchor="start" fill={c.bg[2]} halo={false}>{l.text}</SvgText></g>; })}</g>}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

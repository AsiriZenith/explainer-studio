// LongWalk: the same small job on two days. On Monday the agent takes three steps from the letter to the tray. On Tuesday it wanders through the archive, the old emails and the calendar: forty-one footprints, nine minutes, fourteen times the cost.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { Calendar } from './doorThings';
import { ROUND, bump, inOut, lerp } from './flowShared';
import { Badge, Clerk } from './hotelThings';
import { CodeFile, PLAIN_ROWS } from './keyThings';
import { LONG_WAY, SHORT_WAY, WALK, onWay, stepsAt, walkAlong, walkU, walkWindows, type LongWalkProps } from './mountainModel';
import { Archive, Envelope, Fir, Foot, Glow, LetterPile } from './mountainThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => walkWindows(props as unknown as LongWalkProps);

export const LongWalk: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as LongWalkProps, f = useCurrentFrame(), c = usePalette(), G = WALK, on = (at: number, len = 16) => ramp(f, at, len, EASE.out), D1 = p.day1, D2 = p.day2, tue = on(D2.at, 18), w = walkAlong(p, f), n2 = stepsAt(p, f), n1 = D1.stepsAt.filter((a) => f >= a).length;
  // Monday: three hops on the straight way. Tuesday: back at the start, then the long way
  const hop = D1.stepsAt.reduce((a, s) => a + ramp(f, s, 18, EASE.smooth) / D1.steps, 0), hopUp = Math.max(0, ...D1.stepsAt.map((s) => bump(f, s, 18))), back = ramp(f, D2.at - 14, 12, EASE.swift), a1 = onWay(SHORT_WAY, hop), a2 = onWay(LONG_WAY, w.v), pos = f < D2.at - 2 ? { x: a1.x, y: a1.y - 34 * hopUp, o: 1 - back } : { x: a2.x, y: a2.y - (w.moving ? 7 * Math.abs(Math.sin(f / 3.2)) : 0), o: on(D2.at) }, here = (q: 'archive' | 'emails' | 'calendar') => { const m = D2.moves.find((z) => z.to === q); return m ? bump(f, m.until - 16, 70) : 0; };
  const past = (q: 'archive' | 'emails' | 'calendar') => 0.35 + 0.65 * Math.max(on(D2.at, 24) * 0.45, w.v >= walkU(q) - 0.06 ? 1 : 0), ok1 = on(D1.okAt), ok2 = on(D2.okAt), tU = ramp(f, D2.time.at, 34, EASE.out), cU = ramp(f, D2.cost.at, 34, EASE.out), field = mixHex(c.bg[1], c.structure, 0.17), hill = mixHex(c.bg[1], c.structure, 0.26), B = G.board, bug = p.bug ? on(p.bug.at, 18) : 0;
  const box = (x: number, cap: string, val: string, k: number, h: number) => (k <= 0.01 ? null : <g opacity={k}><SvgText x={x} y={B.y + B.h / 2 + 2} size={74 + 8 * h} weight={700} anchor="end" fill={mixHex(c.ink, c.activeHi, h)} halo={false}>{val}</SvgText><SvgText x={x + 18} y={B.y + B.h / 2 + 8} size={44} weight={650} anchor="start" fill={c.ink2} halo={false}>{cap}</SvgText></g>);
  const letter = { x: G.start.x, y: G.start.y - 96 };
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <g opacity={ramp(f, -8, 20, EASE.out)}>
          <path d={`M 0 ${G.floor} V 330 L 160 236 L 320 326 L 520 214 L 700 318 L 900 250 L 1130 330 L 1360 206 L 1560 310 L 1740 232 L 1920 316 V ${G.floor} Z`} fill={hill} />
          <path d={`M 0 ${G.floor} V 356 Q 480 296 960 346 T 1920 336 V ${G.floor} Z`} fill={field} /><path d={`M 0 640 Q 500 560 1000 640 T 1920 610 M 0 480 Q 620 420 1100 490 T 1920 460`} fill="none" stroke={hill} strokeWidth={6} opacity={0.7} />
          {[[96, 420, 0.7], [250, 520, 0.9], [330, 396, 0.6], [790, 420, 0.7], [1216, 440, 0.62], [1800, 470, 0.9], [1712, 400, 0.62]].map(([x, y, s]) => <Fir key={`${x}`} x={x} y={y} s={s} />)}
          {/* the places somebody can look into */}
          <Archive {...G.archive} s={0.86} opacity={past('archive')} open={here('archive')} hot={here('archive')} /><LetterPile {...G.emails} s={0.84} opacity={past('emails')} up={here('emails')} hot={here('emails')} /><g opacity={past('calendar')}><Calendar x={G.calendar.x - 84} y={G.calendar.y - 150} w={168} h={150} day={here('calendar') > 0.4 ? 16 : 15} flip={here('calendar')} /></g>
          {(['archive', 'emails', 'calendar'] as const).map((q) => <SvgText key={q} x={G[q].x + (q === 'archive' ? -150 : q === 'emails' ? 148 : 148)} y={G[q].y - 34} size={40} weight={700} anchor={q === 'archive' ? 'end' : 'start'} opacity={tue * (w.v >= walkU(q) - 0.06 ? 1 : 0) * (q === 'emails' ? 1 - bug : 1)}>{q === 'emails' ? 'old emails' : q}</SvgText>)}
        </g>
        {/* where the letter comes in, and the tray for finished ones */}
        <g {...ROUND}><path d={`M ${G.start.x - 104} ${G.start.y - 40} h 208 l -18 72 h -172 Z`} fill={mixHex(c.structure, c.bg[2], 0.4)} stroke={c.ink} strokeWidth={7} opacity={on(p.start.at - 10)} /><path d={`M ${G.tray.x - 116} ${G.tray.y - 40} h 232 l -20 72 h -192 Z`} fill={mixHex(c.structure, c.bg[2], 0.4)} stroke={ok1 > 0.4 ? c.ok : c.ink} strokeWidth={7} opacity={on(p.start.at + 6)} /></g>
        <SvgText x={G.start.x} y={G.name} size={44} weight={700} opacity={on(p.start.at)}>{p.start.name}</SvgText><SvgText x={G.tray.x} y={G.name} size={44} weight={700} opacity={on(p.jobs[p.jobs.length - 1]?.at ?? p.start.at)}>saved</SvgText>
        {(f < D1.at || (f >= D2.at - 4 && w.v <= 0.001)) && <g transform={`translate(0 ${lerp(-120, 0, f < D1.at ? on(p.start.at, 22) : on(D2.at, 22)).toFixed(1)})`}><Envelope {...letter} s={1.4} hot={f < D1.at ? bump(f, p.start.at, 50) : bump(f, D2.at + 14, 60)} opacity={f < D1.at ? on(p.start.at) : tue} /></g>}
        {ok1 > 0.01 && <Envelope x={G.tray.x - 34} y={G.tray.y - 72} s={0.95} turn={-7} opacity={ok1 * (1 - 0.35 * tue)} />}{ok2 > 0.01 && <Envelope x={G.tray.x + 34} y={G.tray.y - 84} s={0.95} turn={6} opacity={ok2} />}
        <Badge x={G.tray.x} y={G.tray.y - 186} is="ok" k={Math.max(ok1 * (1 - tue), ok2)} r={44} />
        {/* the job, before anybody does it */}
        {p.jobs.map((j, i) => { const o = on(j.at) * (1 - on(D1.at - 12, 14)), x = [640, 980, 1320][i] ?? 980; return o <= 0.01 ? null : <g key={j.text} opacity={o} {...ROUND}><rect x={x - 130} y={G.row - 66} width={260} height={92} rx={24} fill={c.surface} stroke={mixHex(c.structure, c.activeHi, bump(f, j.at, 40))} strokeWidth={6} /><SvgText x={x} y={G.row - 18} size={48} weight={700} halo={false}>{j.text}</SvgText></g>; })}
        {/* the two trails */}
        {D1.stepsAt.map((a, i) => { const q = onWay(SHORT_WAY, (i + 0.55) / D1.steps); return <Foot key={i} x={q.x} y={q.y + 26} a={q.a} s={2.1} color={mixHex(c.activeHi, c.ink3, tue)} opacity={on(a + 8) * (1 - 0.3 * tue)} />; })}
        {Array.from({ length: n2 }, (_, i) => { const q = onWay(LONG_WAY, (i + 0.5) / D2.steps), d = i % 2 ? 9 : -9; return <Foot key={i} x={q.x - Math.sin(q.a) * d} y={q.y + Math.cos(q.a) * d + 6} a={q.a} s={1.25} color={c.activeHi} opacity={0.95} />; })}
        <Glow x={pos.x} y={pos.y - 110} r={150} k={0.6 * on(p.agent.at) * pos.o} color={c.claude} />
        <g opacity={on(p.agent.at, 14) * pos.o}><Clerk x={pos.x} y={pos.y - 254 * G.agent} s={G.agent} m={1} look={Math.sin(f / 16) * (w.moving ? 1 : 0.5)} />{((f >= D1.at && f < D1.okAt) || (w.v > 0 && f < D2.okAt)) && <Envelope x={pos.x} y={pos.y - 58} s={0.8} />}</g>
        <SvgText x={pos.x} y={pos.y - 238} size={42} weight={700} opacity={inOut(f, p.agent.at, D1.at + 6)}>{p.agent.name}</SvgText>
        {/* the board: only what the voice has said */}
        <g opacity={on(D1.at)}><rect x={B.x} y={B.y} width={B.w} height={B.h} rx={26} fill={c.surface} stroke={c.structure} strokeWidth={6} /><SvgText x={B.x + 44} y={B.y + B.h / 2 + 2} size={62} weight={700} anchor="start" opacity={1 - on(D2.at - 10, 10)} halo={false}>{D1.name}</SvgText><SvgText x={B.x + 44} y={B.y + B.h / 2 + 2} size={62} weight={700} anchor="start" opacity={tue} halo={false}>{D2.name}</SvgText>
          {f < D2.at ? box(B.x + 500, 'steps', String(n1), on(D1.stepsAt[0] ?? D1.at), Math.max(0, ...D1.stepsAt.map((a) => bump(f, a, 18)))) : box(B.x + 500, 'steps', String(n2), tue, bump(f, D2.moves[D2.moves.length - 1].until - 14, 50))}{box(B.x + 850, 'min', String(Math.round(parseInt(D2.time.text, 10) * tU)), on(D2.time.at), bump(f, D2.time.at, 60))}{box(B.x + 1256, 'the cost', `${Math.max(1, Math.round(D2.cost.times * cU))} ×`, on(D2.cost.at), bump(f, D2.cost.at, 60))}<SvgText x={B.x + B.w - 36} y={B.y + B.h / 2 + 4} size={36} weight={600} anchor="end" fill={c.ink2} opacity={f >= D2.at ? on(D2.time.at) : 0} halo={false}>{p.note}</SvgText></g>
        {p.bug && bug > 0.01 && <g opacity={bug} transform={`translate(0 ${(24 * (1 - bug)).toFixed(1)})`}><CodeFile x={720} y={410} w={480} h={320} name="agent.py" size={40} row={34} rows={PLAIN_ROWS.slice(0, 4)} ok={on(p.bug.at + 20)} /><rect x={760} y={640} width={400} height={70} rx={14} fill={c.surface} /><SvgText x={942} y={676} size={46} weight={700} fill={c.ink} halo={false}>{p.bug.text}</SvgText><Badge x={1196} y={414} is="ok" k={on(p.bug.at + 20)} r={40} /></g>}
        <path d={`M 72 ${G.floor} H 1848`} stroke={c.structure} strokeWidth={9} {...ROUND} opacity={0.8} />
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

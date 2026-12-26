// TraceClimb: somebody with a lamp climbs a ladder beside the trace, from the wrong answer up. At every line the same question; the first "no" is the place, and the wrench goes there, not to the last line.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { interWidth } from '../theme/textWidth';
import { creamOf } from './cakeThings';
import { mixHex } from './color';
import { Walker } from './doorThings';
import { ROUND, bump, inOut, lerp } from './flowShared';
import { Badge } from './hotelThings';
import { Wrench } from './plugThings';
import { CLIMB, climbAt, climbWindows, lineY, type TraceClimbProps } from './traceModel';
import { Ladder, TraceLine } from './traceThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => climbWindows(props as unknown as TraceClimbProps);

export const TraceClimb: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as TraceClimbProps, f = useCurrentFrame(), c = usePalette(), on = (at: number, len = 16) => ramp(f, at, len, EASE.out), hot = (at: number, len = 46) => bump(f, at, len), sm = (at: number, len = 26) => ramp(f, at, len, EASE.smooth);
  const L = CLIMB, cream = creamOf(c), line = climbAt(p, f), feet = L.y + line * L.step + L.h + 28, bad = p.lines.findIndex((l) => l.is === 'fail'), last = p.lines.length - 1, climbing = Math.abs(line - climbAt(p, f - 2)) > 0.002, qk = inOut(f, p.question.at, p.placeAt - 6), qw = interWidth(p.question.text, 44, 700) + 64, fix = sm(p.repairAt, 26), done = on(p.repairAt + 30), not = sm(p.notAt, 24), place = on(p.placeAt), lx = 388, ly = feet - 78;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <g opacity={on(p.at)}><Ladder x={L.ladder.x} half={L.ladder.half} y0={150} y1={904} /></g>
        {/* the light of the lamp falls on one line */}
        <path d={`M ${lx} ${ly} L ${L.x + 20} ${L.y + line * L.step + 4} H ${L.x + L.w} V ${L.y + line * L.step + L.h - 4} H ${L.x + 20} Z`} fill={cream} opacity={0.13 * on(p.at + 10)} />
        {p.lines.map((l, i) => { const v = l.isAt !== undefined ? on(l.isAt) : 0, no = l.is === 'fail', here = l.at !== undefined && f >= l.at && Math.abs(line - i) < 0.4, y = L.y + L.step * i, heal = p.repairAt + 30 + 16 * Math.max(0, i - bad), now = l.then !== undefined && f >= heal + 8; return <g key={i}><TraceLine x={L.x} y={y} w={L.w} h={L.h} no={i + 1} kind={l.kind} opacity={on(p.at + 5 * (last - i))} hot={Math.max(here ? 0.7 : 0, no ? hot(p.placeAt, 60) : 0)} bad={no ? v * (1 - done) : 0} ok={l.then ? on(heal) : 0} dim={i < bad ? place : 0}><SvgText x={L.x + 196} y={y + L.h / 2 + 2} size={L.size} weight={700} mono={l.kind === 'call' || l.kind === 'result'} anchor="start" opacity={l.then ? 1 - 0.8 * bump(f, heal, 16) : 1} halo={false}>{now ? l.then : l.text}</SvgText>
          {l.is && <g opacity={v}><SvgText x={L.x + L.w - 130} y={y + L.h / 2 + 2} size={46} weight={750} anchor="end" fill={no ? c.ink : c.activeHi} opacity={no ? 1 - fix : 1} halo={false}>{no ? p.no : p.yes}</SvgText><Badge x={L.x + L.w - 70} y={y + L.h / 2} is={no && done < 0.5 ? 'fail' : 'ok'} k={v} r={38} /></g>}</TraceLine></g>; })}
        {/* somebody with a lamp */}
        <g opacity={on(p.at + 4)}><Walker x={L.ladder.x} y={feet} s={0.5} hair="dev" tone="a" side={1} arm={0.55} step={climbing ? f / 3 : 0} happy={lerp(0.3, 0.9, place)} /><g transform={`translate(${lx} ${ly})`} {...ROUND}><path d="M 0 -34 V -16" stroke={c.ink} strokeWidth={6} /><rect x={-20} y={-16} width={40} height={50} rx={9} fill={cream} stroke={c.ink} strokeWidth={6} /></g></g>
        {qk > 0.01 && (() => { const below = line > 1.5, y = Math.max(120, L.y + line * L.step + (below ? -14 : L.h + 14)); return <g opacity={qk}><rect x={L.x + 170} y={y - 35} width={qw} height={70} rx={22} fill={mixHex(c.surface, c.active, 0.22)} stroke={c.activeHi} strokeWidth={6} /><SvgText x={L.x + 170 + qw / 2} y={y + 2} size={44} weight={750} halo={false}>{p.question.text}</SvgText></g>; })()}
        {/* the wrench: here, not there */}
        {fix > 0.01 && <Wrench x={lerp(1240, L.x + L.w - 196, fix)} y={lerp(1060, lineY(bad) + 6, fix)} s={1.2} turn={-40 + 26 * Math.sin(f / 6) * (1 - done)} />}
        {not > 0.01 && <g opacity={not}><g opacity={0.5}><Wrench x={L.x + L.w - 380} y={lineY(last) + 6} s={1.2} turn={-40} /></g><path d={`M ${L.x + L.w - 440} ${lineY(last) + 52} l 122 -104`} stroke={c.ink2} strokeWidth={13} {...ROUND} /></g>}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

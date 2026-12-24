// FrontDesk: a clerk who remembers nothing, a shelf with one folder for every guest, and guests who come one after the other. The folder travels to the desk, is read, gets a new line and
// goes back. On their words the names change: clerk, shelf and folder become Claude, your database and messages; a frame shows which part is yours.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { bump, inOut, lerp } from './flowShared';
import { FDESK, bubbleOf, cellAt, folderState, frontDeskWindows, type FrontDeskProps } from './hotelModel';
import { Bubble, Clerk, Folder, Person, SwapName } from './hotelThings';
import { Band } from './whiteShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => frontDeskWindows(props as unknown as FrontDeskProps);
const soft = (f: number, at: number, len: number) => ramp(f, at, len, EASE.smooth);

export const FrontDesk: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as FrontDeskProps, f = useCurrentFrame(), c = usePalette(), S = FDESK.shelf, T = FDESK.counter, K = FDESK.clerk, G = FDESK.guest, O = FDESK.open, B = FDESK.bubble;
  const on = ramp(f, 0, 20, EASE.out), sk = ramp(f, p.shelf.at, 20, EASE.out), ck = ramp(f, p.clerk.at, 20, EASE.out), m = p.clerk.then ? ramp(f, p.clerk.then.at, 22, EASE.smooth) : 0, own = p.own ? ramp(f, p.own.at, 24, EASE.out) : 0, ownHot = p.own ? Math.max(0, ...p.own.pulses.map((a) => bump(f, a, 44))) : 0;
  const wood = mixHex(c.structure, c.surface, 0.72), states = p.folders.map((_, i) => folderState(p, i, f)), line = mixHex(c.structure, c.active, own);
  const one = (i: number) => { const x = p.folders[i], s = states[i], q = cellAt(i), k = ramp(f, x.at, 16, EASE.out), hot = s.active ? 0.6 : 0; return <Folder key={x.name} x={lerp(q.x, O.x, s.out)} y={lerp(q.y + 8, O.y, s.out) - Math.sin(Math.PI * s.out) * 90 - (1 - k) * 40} w={lerp(172, O.w, s.out)} h={lerp(126, O.h, s.out)} name={x.name} tone={x.tone} open={s.open} lines={s.lines} write={s.write} read={s.read} hot={hot} opacity={k} />; };
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {sk > 0.01 && <g opacity={sk} transform={`translate(${(1 - sk) * -60} 0)`}>
          <rect x={S.x} y={S.y} width={S.w} height={S.h} rx={18} fill={mixHex(c.surface, c.activeSoft, 0.5 * Math.max(own, ownHot))} stroke={line} strokeWidth={7 + 4 * ownHot} />
          {[0, 1].map((r) => <path key={r} d={`M ${S.x + 10} ${cellAt(r * 3).y + FDESK.cell.h / 2 - 8} h ${S.w - 20}`} stroke={line} strokeWidth={10} opacity={0.8} />)}
          {p.folders.map((x, i) => { const s = states[i], q = cellAt(i); return s.out > 0.05 ? <rect key={i} x={q.x - 84} y={q.y - 58} width={168} height={128} rx={12} fill="none" stroke={c.ink3} strokeWidth={4} strokeDasharray="12 10" opacity={s.out} /> : null; })}
        </g>}
        {ck > 0.01 && <Clerk x={K.x} y={K.y + (1 - ck) * 40} s={K.s} m={m} look={p.visits.some((v) => f >= v.at && f < v.leaveAt) ? 1 : 0} opacity={ck} />}
        <g opacity={on} transform={`translate(0 ${(1 - on) * 40})`}>
          <rect x={T.x + 24} y={T.y + T.top - 6} width={T.w - 48} height={T.h - T.top + 6} rx={16} fill={wood} stroke={c.structure} strokeWidth={6} />
          <rect x={T.x} y={T.y} width={T.w} height={T.top} rx={14} fill={mixHex(c.structure, c.surface, 0.45)} stroke={c.structure} strokeWidth={6} />
        </g>
        <SwapName x={S.x + S.w / 2} y={FDESK.label + 14} f={f} n={p.shelf} size={FDESK.size} ramp={soft} />
        <SwapName x={K.x} y={FDESK.label + 14} f={f} n={p.clerk} size={FDESK.size} to={c.claudeText} ramp={soft} />
        <g opacity={Math.max(p.paper.then && f >= p.paper.then.at ? 1 : 0, ...states.map((x) => x.out))}><SwapName x={O.x + 6} y={FDESK.label + 14} f={f} n={p.paper} size={FDESK.size} ramp={soft} /></g>
        {p.visits.map((v, i) => { const x = p.folders[v.folder], a = ramp(f, v.at, 26, EASE.out), b = ramp(f, v.leaveAt, 26, EASE.exit); return f < v.at || b >= 1 ? null : <g key={i}><Person x={lerp(lerp(G.from, G.x, a), G.from, b)} y={G.y} s={G.s} hair={x.hair} tone={x.tone} happy={v.answer ? ramp(f, v.answer.at, 20, EASE.out) : 0.6} /></g>; })}
        {p.folders.map((_, i) => (states[i].out > 0.02 ? null : one(i)))}
        {p.folders.map((_, i) => (states[i].out > 0.02 ? one(i) : null))}
        {p.memory.shows.map((s, i) => { const b = bubbleOf(p.memory.text); return <Bubble key={i} x={K.x + 250} y={246} w={b.w + 40} h={b.h + 10} k={inOut(f, s.at, s.until)} lines={b.lines} size={B.size} line={B.line} by="thought" tail={{ x: K.x + 118, y: K.y - 60 }} />; })}
        {p.visits.map((v, i) => { const x = p.folders[v.folder], qa = v.ask && bubbleOf(v.ask.text), qb = v.answer && bubbleOf(v.answer.text), out = 1 - ramp(f, v.leaveAt - 6, 12, EASE.swift), swap = v.answer ? 1 - 0.55 * ramp(f, v.answer.at, 14, EASE.out) : 1; return (
          <g key={i} opacity={out}>
            {v.ask && qa && <g opacity={swap}><Bubble x={1824 - qa.w / 2} y={224} w={qa.w} h={qa.h} k={ramp(f, v.ask.at, 16, EASE.out)} lines={qa.lines} size={B.size} line={B.line} by="guest" tone={x.tone} tail={{ x: G.x, y: G.y - 118 }} /></g>}
            {v.answer && qb && <Bubble x={K.x + 60 + qb.w / 2} y={224} w={qb.w} h={qb.h} k={ramp(f, v.answer.at, 16, EASE.out)} lines={qb.lines} size={B.size} line={B.line} by={m > 0.5 ? 'claude' : 'clerk'} tail={{ x: K.x + 96, y: K.y - 86 }} />}
          </g>
        ); })}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

// WallBoard: the same hotel desk. Notes go from one shift to the next and back, day and night change, and the board on the wall stays where it is.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { bump, lerp, ROUND } from './flowShared';
import { Badge, Person } from './hotelThings';
import { frameWindows } from './keyModel';
import { SkyWindow } from './keyThings';
import { BOARD, type WallBoardProps } from './sessionModel';
import { HotelCounter, Pin, Slip, WallBoardArt } from './sessionThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => frameWindows(props);
const soft = (f: number, at: number, len: number) => ramp(f, at, len, EASE.smooth);

export const WallBoard: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as WallBoardProps, f = useCurrentFrame(), c = usePalette(), B = BOARD, L = B.slip, turns = p.sends.map((a) => soft(f, a, L.len)), day = 0.5 + 0.5 * Math.cos(Math.PI * turns.reduce((s, k) => s + k, 0)), sum = turns.reduce((s, k) => s + k, 0);
  const nk = ramp(f, p.at, 20, EASE.out), small = soft(f, p.board.at - 14, 26), bk = ramp(f, p.board.at, 22, EASE.overshoot), i = p.sends.reduce((b, a, j) => (f >= a ? j : b), -1), t = i < 0 ? 0 : turns[i], right = i % 2 === 0, sx = i < 0 ? L.from : right ? lerp(L.from, L.to, t) : lerp(L.to, L.from, t), sy = L.y - (i < 0 ? 0 : 64 * Math.sin(Math.PI * t));
  const stay = Math.max(bump(f, p.stayAt, 60), f > p.stayAt + 30 ? 0.45 : 0);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <SkyWindow {...B.window} day={day} id="board-sky" />
        <g transform={`translate(${B.clock.x} ${B.clock.y})`} stroke={c.ink} {...ROUND}><circle r={B.clock.r} fill={c.surface} strokeWidth={9} />{Array.from({ length: 12 }, (_, j) => <path key={j} d={`M 0 ${-B.clock.r + 14} v 10`} strokeWidth={6} transform={`rotate(${30 * j})`} opacity={0.7} />)}<path d="M 0 0 V -48" strokeWidth={12} transform={`rotate(${(-60 + 360 * sum).toFixed(2)})`} /><path d="M 0 0 V -72" strokeWidth={8} stroke={c.active} transform={`rotate(${(360 * 3 * sum).toFixed(2)})`} /><circle r={9} fill={c.ink} stroke="none" /></g>
        <WallBoardArt x={B.board.x} y={B.board.y - 40 * (1 - Math.min(1, bk))} w={B.board.w} h={B.board.h} title={p.board.title} titleSize={B.board.title} opacity={Math.min(1, bk)} hot={stay}>{p.board.rules.map((r, j) => { const k = ramp(f, r.at, 16, EASE.out), y = B.board.y + 164 + j * B.board.line; return <g key={r.text} opacity={k}><Pin x={B.board.x + 62} y={y + 24} s={0.95} /><SvgText x={B.board.x + 112} y={y + 2} size={B.board.size} weight={700} anchor="start" fill={c.ink} halo={false}>{r.text}</SvgText></g>; })}</WallBoardArt>
        <Badge x={B.board.x + B.board.w - 8} y={B.board.y + 8} is="ok" k={ramp(f, p.stayAt + 14, 14, EASE.overshoot)} r={48} />
        <Person x={B.day.x} y={B.day.y} s={B.day.s} hair="dev" tone="b" happy={0.7} opacity={0.45 + 0.55 * day} /><Person x={B.late.x} y={B.late.y} s={B.late.s} hair="long" tone="a" happy={0.7} opacity={1 - 0.55 * day} />
        <HotelCounter sign={p.sign} names={[{ x: B.day.x, name: p.day, k: 1, hot: day }, { x: B.late.x, name: p.late, k: 1, hot: 1 - day }]} />
        {/* first the note large, with its empty place; then small, from hand to hand */}
        <Slip x={lerp(B.note.x + B.note.w / 2, sx, small)} y={lerp(B.note.y + B.note.h / 2, sy, small)} w={lerp(B.note.w, L.w, small)} h={lerp(B.note.h, L.h, small)} opacity={nk} empty={ramp(f, p.missAt, 16, EASE.out)} turn={i < 0 ? 0 : (right ? 1 : -1) * 10 * Math.sin(Math.PI * t)} />
        <Badge x={B.note.x + B.note.w - 34} y={B.note.y + 428} is="fail" k={ramp(f, p.missAt + 12, 14, EASE.overshoot) * (1 - soft(f, p.board.at - 20, 12))} r={46} />
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

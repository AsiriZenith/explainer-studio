// ShiftNote: a hotel desk by day and in the evening. One person writes three lines for the next one. In the morning a guest misses a plane: the fourth line was only in a head.
import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { OrderNote } from './cakeThings';
import { mixHex } from './color';
import { Walker } from './doorThings';
import { Cloud } from './exampleThings';
import { Check, ROUND, bump, lerp } from './flowShared';
import { Badge, Person } from './hotelThings';
import { SkyWindow } from './keyThings';
import { frameWindows } from './keyModel';
import { SHIFT, type ShiftNoteProps } from './sessionModel';
import { HotelCounter, Plane, Suitcase } from './sessionThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => frameWindows(props);
const soft = (f: number, at: number, len: number) => ramp(f, at, len, EASE.smooth);

export const ShiftNote: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as ShiftNoteProps, f = useCurrentFrame(), c = usePalette(), S = SHIFT, N = p.note, F = p.forgot, day = 1 - soft(f, p.evening.at, 34) + soft(f, p.morning.at, 40), W = S.window;
  const dk = ramp(f, p.day.at, 18, EASE.out), away = soft(f, p.day.leaveAt, 34), back = soft(f, F.at - 8, 26), here = Math.max(1 - away, back), lk = soft(f, p.late.at, 34), nk = ramp(f, N.at, 20, EASE.out), give = soft(f, p.day.leaveAt - 6, 26), gk = soft(f, p.guest.at, 30), miss = soft(f, p.guest.missAt, 16), fly = interpolate(f, [p.guest.missAt - 10, p.guest.missAt + 64], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const cloud = ramp(f, F.at, 18, EASE.overshoot), lost = soft(f, F.goneAt, 34), empty = ramp(f, F.emptyAt, 16, EASE.out), read = soft(f, N.readAt, 40), pulse = Math.max(...N.pulses.map((a) => bump(f, a, 40)), 0), time = (t: { text: string; at: number }, out: number) => <SvgText x={S.time.x} y={S.time.y} size={S.time.size} weight={700} fill={c.ink} opacity={ramp(f, t.at, 16, EASE.out) * (1 - out)} halo={false}>{t.text}</SvgText>;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <SkyWindow {...W} day={day} id="shift-sky" />
        <clipPath id="shift-plane"><rect x={W.x + 4} y={W.y + 4} width={W.w - 8} height={W.h - 8} rx={14} /></clipPath>{fly > 0 && fly < 1 && <g clipPath="url(#shift-plane)"><Plane x={lerp(W.x - 60, W.x + W.w + 90, fly)} y={lerp(W.y + W.h - 34, W.y + 30, fly)} s={0.98} /></g>}
        {time(p.evening, soft(f, p.morning.at - 6, 12))}{time(p.morning, 0)}
        <Person x={S.day.x - 190 * (1 - here)} y={S.day.y + 26 * (1 - dk)} s={S.day.s} hair="dev" tone="b" happy={0.9 - 1.1 * Math.max(0, back - 0.2)} opacity={dk * here} />
        <Person x={S.late.x + 210 * (1 - lk)} y={S.late.y} s={S.late.s} hair="long" tone="a" happy={0.7 - 0.5 * miss} opacity={lk} />
        {/* the thought that never got onto the note */}
        {cloud * (1 - lost) > 0.01 && <g opacity={1 - lost} transform={`translate(0 ${(-30 * lost).toFixed(2)})`}><Cloud {...S.cloud} k={cloud} tail={{ x: S.day.x + 6, y: 392 }} id="shift-cloud" edge={mixHex(c.ink2, c.activeHi, Math.max(bump(f, F.knewAt, 50), 0.4))}>{F.lines.map((l, i) => <SvgText key={l} x={0} y={(i - (F.lines.length - 1) / 2) * 58 + 2} size={S.cloud.size} weight={700} fill={c.ink} halo={false}>{l}</SvgText>)}</Cloud></g>}
        <HotelCounter sign={p.sign} names={[{ x: S.day.x, name: p.day.name, k: dk * here, hot: bump(f, F.knewAt, 50) }, { x: S.late.x, name: p.late.name, k: lk, hot: bump(f, p.late.at + 10, 50) }]} />
        {/* the note */}
        <OrderNote x={S.note.x + 26 * give} y={S.note.y + 30 * (1 - nk)} w={S.note.w} h={S.note.h} size={S.note.size} line={S.note.line} top={S.note.top} opacity={nk} hot={Math.max(pulse, 0.7 * bump(f, N.readAt, 60))} tilt={-1.2 * (1 - give) * nk} lines={N.lines.map((l) => ({ text: l.text, typed: ramp(f, l.at, 22, EASE.linear), ok: 0 }))}>
          {N.lines.map((_, i) => { const k = ramp(f, N.goodAt + 7 * i, 14, EASE.overshoot); return k > 0.01 && <g key={i} opacity={Math.min(1, k)}><circle cx={S.note.w - 38} cy={S.note.top + i * S.note.line + (i ? 0 : 6)} r={26} fill={c.bg[2]} /><Check x={S.note.w - 39} y={S.note.top + i * S.note.line + 1 + (i ? 0 : 6)} s={0.8} w={7} /></g>; })}
          {read > 0.01 && read < 1 && <rect x={20} y={S.note.top - 44 + S.note.line * 2 * read} width={S.note.w - 40} height={88} rx={14} fill={c.active} opacity={0.32} />}
          {empty > 0.01 && <rect x={32} y={S.note.top + 3 * S.note.line - 40} width={S.note.w - 64} height={80} rx={14} fill="none" stroke={c.fail} strokeWidth={7} strokeDasharray="20 14" opacity={empty} {...ROUND} />}
        </OrderNote>
        <Badge x={S.note.x + 26 + S.note.w - 62} y={S.note.y + S.note.top + 3 * S.note.line} is="fail" k={ramp(f, F.emptyAt + 12, 14, EASE.overshoot)} r={42} />
        {/* the guest of room twelve */}
        <Walker x={S.guest.x + 160 * (1 - gk)} y={S.guest.y} s={S.guest.s} hair="short" tone="n" happy={0.4 - 0.6 * miss} opacity={gk} step={gk < 1 ? f / 3 : 0} /><Suitcase x={S.guest.x + 136 + 160 * (1 - gk)} y={S.guest.y + 4} s={0.94} opacity={gk} />
        <Badge x={W.x + W.w / 2} y={W.y + W.h / 2} is="fail" k={ramp(f, p.guest.missAt + 46, 14, EASE.overshoot)} r={60} />
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

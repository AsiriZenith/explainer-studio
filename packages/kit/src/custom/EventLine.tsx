// EventLine: one line from Claude to a radio, which is your app. Every event is a card that travels along the line and gets its box below, in order. The words come out of the radio piece by piece.
// When an error comes down the same line, the radio goes silent; the second row can tell what your own code did with it.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { interWidth, monoWidth, wrapInter } from '../theme/textWidth';
import { mixHex } from './color';
import { ROUND, bump, inOut, lerp } from './flowShared';
import { Badge, Clerk } from './hotelThings';
import { LINE, eventWindows, heardAt, landsAt, slotAt, type EventLineProps } from './radioModel';
import { Radio, Waves } from './radioThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => eventWindows(props as unknown as EventLineProps);

export const EventLine: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as EventLineProps, f = useCurrentFrame(), c = usePalette(), R = LINE.radio, C = LINE.claude, on = ramp(f, 0, 18, EASE.out), silent = p.silentAt !== undefined ? ramp(f, p.silentAt, 16, EASE.out) : 0;
  const done = p.slots.find((s) => s.is === 'ok' && s.travel), ok = done && !silent ? ramp(f, landsAt(done), 16, EASE.out) : 0, first = p.slots.find((s) => s.travel), live = first && f >= landsAt(first) ? ramp(f, landsAt(first), 14, EASE.out) * (1 - silent) * (1 - ok) : 0, words = wrapInter(heardAt(p, f) || ' ', LINE.display.size, LINE.display.w, 600);
  const cards = p.slots.flatMap((s, i) => (s.travel ? (s.many ? s.many.parts.map((t, j) => ({ t, at: s.at + j * s.many!.every, s, i, mono: false, small: true })) : [{ t: s.name, at: s.at, s, i, mono: s.mono, small: false }]) : []));
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <g opacity={on}>
          <path d={`M ${LINE.from - 30} ${LINE.y} H ${LINE.to + 16}`} stroke={silent > 0.4 ? c.fail : mixHex(c.structure, c.active, live)} strokeWidth={8} strokeDasharray={silent > 0.4 ? '20 18' : undefined} {...ROUND} />
          {[0, 1, 2, 3, 4].map((i) => { const u = ((f + i * 24) % 120) / 120; return <circle key={i} cx={lerp(LINE.from, LINE.to, u)} cy={LINE.y} r={7} fill={c.activeHi} opacity={live * Math.sin(Math.PI * u)} />; })}
          <Clerk x={C.x} y={C.y} s={C.s} m={1} look={1} /><SvgText x={C.x} y={C.y + 172} size={46} weight={700} fill={c.claudeText} halo={false}>{p.claude}</SvgText>
          <Radio x={R.x} y={R.y} w={R.w} h={R.h} on={live} bad={silent} ok={ok} lines={words} size={LINE.display.size} /><SvgText x={R.x - 40} y={R.y - R.h / 2 - 40} size={48} weight={700} fill={c.ink} halo={false}>{p.app}</SvgText>
          <Waves x={R.x - 20} y={R.y + R.h / 2 - 45} k={live} u={(f % 36) / 36} color={c.active} s={0.42} />
          {silent > 0.01 && <Badge x={R.x + R.w / 2 - 8} y={R.y - R.h / 2 + 8} is="fail" k={silent} r={42} />}{ok > 0.01 && <Badge x={R.x + R.w / 2 - 8} y={R.y - R.h / 2 + 8} is="ok" k={ok} r={42} />}
        </g>
        {cards.map((x, j) => {
          if (f < x.at || f >= x.at + LINE.go + 6) return null;
          const u = ramp(f, x.at, LINE.go, EASE.smooth), size = LINE.card.size, tw = (x.mono ? monoWidth(x.t, size) : interWidth(x.t.trim(), size, 700)) + (x.small ? 48 : 60), a = LINE.from + tw / 2, b = LINE.to - tw / 2 + 40, o = Math.min(1, u * 8) * (1 - ramp(f, x.at + LINE.go - 4, 10, EASE.swift)), bad = x.s.is === 'fail', cl = x.small;
          return <g key={j} opacity={o} transform={`translate(${lerp(a, b, u).toFixed(1)} ${LINE.y})`}><rect x={-tw / 2} y={-LINE.card.h / 2} width={tw} height={LINE.card.h} rx={22} fill={cl ? c.claudeSoft : c.bg[2]} stroke={bad ? c.fail : cl ? c.claude : c.active} strokeWidth={6} strokeDasharray={bad ? '16 12' : undefined} /><SvgText x={0} y={1} size={size} weight={700} mono={x.mono} fill={c.ink} halo={false}>{x.small ? x.t.trim() : x.t}</SvgText></g>;
        })}
        {p.slots.map((s, i) => {
          const q = slotAt(i), L = LINE.slot, gone = p.missing && i >= p.missing.from && i < p.missing.slot ? ramp(f, p.missing.at, 16, EASE.swift) : 0, k = ramp(f, s.many ? s.at + LINE.go : landsAt(s), 16, EASE.out) * (1 - gone), own = !s.travel, g = ramp(f, Math.max(s.gistAt, s.many ? s.at + LINE.go : landsAt(s)), 14, EASE.out), v = ramp(f, Math.max(s.isAt, landsAt(s)), 14, EASE.out), miss = p.missing?.slot === i ? inOut(f, p.missing.at, undefined) : 0;
          const lp = p.again ? p.again.slots.indexOf(i) : -1, ag = lp >= 0 ? bump(f, p.again!.at + lp * 16, 40) : 0, hot = Math.max(ag, k < 1 ? k : 0, s.many ? bump(f, s.at + LINE.go, s.many.parts.length * s.many.every) : 0, ...s.pulses.map((a) => bump(f, a, 44))), bad = Math.max(s.is === 'fail' ? v : 0, miss), good = s.is === 'ok' ? v * (1 - miss) : 0, edge = bad > 0.4 ? c.fail : good > 0.4 ? c.ok : mixHex(own ? c.ink2 : c.structure, c.activeHi, hot);
          return (
            <g key={i}>
              <rect x={q.x} y={q.y} width={L.w} height={L.h} rx={22} fill="none" stroke={c.ink3} strokeWidth={4} strokeDasharray="12 12" opacity={0.55 * on * (1 - k)} />
              {p.tourAt !== undefined && k < 1 && gone === 0 && (() => { const t = ramp(f, p.tourAt + i * 9, 12, EASE.out), b = bump(f, p.tourAt + i * 9, 34); return <g opacity={t * (1 - k)}><rect x={q.x} y={q.y} width={L.w} height={L.h} rx={22} fill="none" stroke={c.activeHi} strokeWidth={6} opacity={b} /><SvgText x={q.x + L.w / 2} y={q.y + L.h / 2 + 2} size={64} weight={700} fill={mixHex(c.ink3, c.activeHi, b)} halo={false}>{i + 1}</SvgText></g>; })()}
              {k > 0.01 && <g opacity={k} transform={`translate(0 ${(1 - k) * -18})`}>
                <rect x={q.x} y={q.y} width={L.w} height={L.h} rx={own ? 4 : 22} fill={mixHex(own ? mixHex(c.surface, c.ink2, 0.2) : c.surface, c.active, 0.3 * hot * (1 - bad))} stroke={edge} strokeWidth={5 + 3 * hot} strokeDasharray={bad > 0.4 ? '18 13' : undefined} />
                <SvgText x={q.x + 28} y={q.y + 42} size={L.name} weight={700} mono={s.mono} anchor="start" fill={mixHex(c.ink, c.ink2, miss)} halo={false}>{s.name}</SvgText>
                <SvgText x={q.x + 28} y={q.y + 94} size={L.gist} weight={600} anchor="start" fill={miss > 0.5 ? c.ink : c.ink2} opacity={miss > 0.5 ? miss : g} halo={false}>{miss > 0.5 ? p.missing!.text : s.gist}</SvgText>
                <Badge x={q.x + L.w - 52} y={q.y + L.h / 2} is={bad > good ? 'fail' : 'ok'} k={Math.max(bad, good)} r={34} />
              </g>}
            </g>
          );
        })}
        {p.again && (() => { const k = inOut(f, p.again.at, p.again.at + 84), u = ramp(f, p.again.at + 6, 24, EASE.smooth), q = slotAt(p.again.slots[0]), z = slotAt(p.again.slots[p.again.slots.length - 1]), tw = interWidth(p.again.text, 38, 700) + 48, x0 = z.x + LINE.slot.w + 40, y0 = z.y - (LINE.slot.dy - LINE.slot.h) / 2, x1 = q.x + LINE.slot.w - 62, y1 = q.y + LINE.slot.h - 44, len = Math.abs(x1 - x0) + Math.abs(y0 - y1); return k <= 0.01 ? null : <g opacity={k}><path d={`M ${x0} ${y0} H ${x1} V ${y1}`} fill="none" stroke={c.activeHi} strokeWidth={8} {...ROUND} strokeDasharray={len} strokeDashoffset={len * (1 - u)} />{u > 0.98 && <path d={`M ${x1 - 18} ${y1 + 18} L ${x1} ${y1} L ${x1 + 18} ${y1 + 18}`} fill="none" stroke={c.activeHi} strokeWidth={8} {...ROUND} />}<rect x={x0 - tw} y={y0 - 31} width={tw} height={62} rx={31} fill={c.bg[2]} stroke={c.activeHi} strokeWidth={5} /><SvgText x={x0 - tw / 2} y={y0 + 1} size={38} weight={700} fill={c.activeHi} halo={false}>{p.again.text}</SvgText></g>; })()}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

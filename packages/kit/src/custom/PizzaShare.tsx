// PizzaShare (TASK-040): a tall picture (1080 × 1920) for the short "The pizza problem". One fixed picture: big words, the pizza, three friends.
// Friends turn into servers in place; at the end the pizza turns into the EP02 12-hour clock. pizza/model.ts decides who gets which slice.
// All scenes are one take (spec/oneTake.ts): this draws frame `take.start + frame` of the whole story. Coral only for the overloaded server.
import React, { useMemo } from 'react';
import { useCurrentFrame } from 'remotion';
import { BrandMark } from '../brand/BrandMark';
import { alpha } from '../fixtures/Look';
import { EASE, FONT, ramp } from '../fixtures/Polish';
import { FINE, SERVERS, fineSpots, ownersOf, sharesOf } from '../pizza/model';
import { ShortsBackdrop } from '../shorts/Backdrop';
import { KineticWords } from '../shorts/KineticWords';
import { LoopBlend } from '../shorts/Loop';
import { cameraAt } from '../shorts/camera';
import { TALL } from '../theme/tall';
import { COLORS } from '../theme/tokens';
import { CLOCK, HourTicks, Pin } from './HashClock';
import { lerp } from './flowShared';
import { MORPH, WORD_BOX, atOf, eventOf, overloadedAt, ownersAt, paintsOf, pizzaWindows, type Paint, type PizzaShareProps } from './pizzaModel';
import { Burst, CALM, Defs, Member, Pizza, TINT, angle } from './pizzaThings';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props, _fps, frames = Infinity) => pizzaWindows(props as unknown as PizzaShareProps, frames);

const CX = TALL.w / 2;
export const PIZZA = { cy: 915, r: 312, tilt: 0.92, side: 20 } as const;
export const FRIENDS = [{ x: CX - 278, y: 1372 }, { x: CX, y: 1398 }, { x: CX + 278, y: 1372 }] as const;
/** the clock at the end: the EP02 clock, scaled and moved here */
export const DIAL = { cy: 900, s: 1.1 } as const;
export const PILL = { cy: 1428 } as const;
const CHIP_DY = 132;
/** the pins of the closing clock: two per server (virtual nodes), each at an hour whose rim is in that server's colour */
export const clockPins = (): Array<{ server: number; hour: number }> => {
  const owners = ownersOf(fineSpots(), FINE), used = new Set<number>(), out: Array<{ server: number; hour: number }> = [];
  [2, 4, 6, 8, 10, 12].forEach((want, i) => {
    const server = i % 3, hour = [0, -1, 1, -2, 2, 3, -3, 4, 5, 6, -4, -5].map((d) => ((want + d + 11) % 12) + 1).find((h) => !used.has(h) && owners[h * 3 - 1] === server) ?? want;
    used.add(hour); out.push({ server, hour });
  });
  return out;
};

/** the spots (the cuts that decide) as lettered discs round the rim */
const spotsAt = (p: PizzaShareProps, f: number) => {
  const fair = eventOf(p, 'fair')!, luck = eventOf(p, 'luck')!, k = ramp(f, luck.at, 26, EASE.smooth), show = ramp(f, fair.at, 14, EASE.overshoot) * (1 - ramp(f, atOf(p, 'recut'), 8, EASE.out));
  return { show, spots: fair.spots.map((h, i) => ({ i, hour: lerp(h, luck.spots[i] < h ? luck.spots[i] + 12 : luck.spots[i], k) })) };
};

/** how many slices' worth a member shows under it: only once its colour has finished sweeping */
const countsAt = (p: PizzaShareProps, paints: Paint[][], f: number): number[] => {
  const s = sharesOf(ownersAt(paints, f)), even = atOf(p, 'even'), recut = atOf(p, 'recut');
  // a number only for a colour that is not still sweeping (a half-painted slice is not a share)
  const sweeping = (o: number) => paints.some((x) => x.some((q) => q.owner === o && q.at <= f + 8 && f < q.at + q.dur));
  return f >= recut && f < even ? [0, 0, 0] : s.map((v, i) => (sweeping(i) ? 0 : Math.round(v)));
};

const Picture: React.FC<{ p: PizzaShareProps; paints: Paint[][]; f: number }> = ({ p, paints, f }) => {
  const cam = cameraAt(p.beats, p.take.total, f);
  const clockAt = atOf(p, 'clock'), k = ramp(f, clockAt, MORPH, EASE.smooth), evenAt = atOf(p, 'even'), overAt = atOf(p, 'overload');
  const calm = ramp(f, evenAt, 18, EASE.out) * (1 - ramp(f, clockAt, 12, EASE.out));
  // at the re-cut the red and the numbers fade away over a few frames, they never just vanish
  const recutAt = atOf(p, 'recut'), gone = ramp(f, recutAt, 12, EASE.swift), leaving = f >= recutAt && gone < 1, held = leaving ? recutAt - 1 : f;
  const over = overloadedAt(p, paints, held), hotK = over === null ? 0 : ramp(f, overAt, 8, EASE.out) * (leaving ? 1 - gone : 1);
  const counts = countsAt(p, paints, held), chipK = leaving ? 1 - gone : 1, { show, spots } = spotsAt(p, f);
  const serversAt = atOf(p, 'servers'), pizzaY = lerp(PIZZA.cy, DIAL.cy, k) + 7 * Math.sin(f / 19) * (1 - k), tilt = lerp(PIZZA.tilt + 0.008 * Math.sin(f / 29), 1, k);
  const R = lerp(PIZZA.r, CLOCK.r * DIAL.s + (CLOCK.band / 2) * DIAL.s, k), r0 = k * (CLOCK.r - CLOCK.band / 2) * DIAL.s;
  const pins = clockPins(), pill = eventOf(p, 'pill')!, pk = ramp(f, pill.at, 16, EASE.overshoot);
  const dialT = `translate(${CX - CLOCK.cx * DIAL.s} ${DIAL.cy - CLOCK.cy * DIAL.s}) scale(${DIAL.s})`;
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <ShortsBackdrop f={f} cameraX={cam.x} cameraScale={cam.scale} gold={TINT[2]} />
      <svg width={TALL.w} height={TALL.h} style={{ position: 'absolute', inset: 0, filter: cam.blur > 0.2 ? `blur(${cam.blur.toFixed(1)}px)` : undefined }}>
        <Defs />
        <g transform={`translate(${(CX + cam.x).toFixed(2)} ${PIZZA.cy}) scale(${cam.scale.toFixed(4)}) translate(${-CX} ${-PIZZA.cy})`}>
          <ellipse cx={CX} cy={pizzaY + 46} rx={R * 1.16} ry={R * 1.12 * tilt} fill="url(#pizzaShadow)" opacity={1 - k} />
          {k > 0.01 && <g transform={dialT} opacity={k}><circle cx={CLOCK.cx} cy={CLOCK.cy} r={CLOCK.r + CLOCK.band / 2 + 4} fill={alpha(COLORS.surface, 0.7)} /></g>}
          <g transform={`translate(${CX} ${pizzaY.toFixed(2)}) scale(1 ${tilt.toFixed(4)}) rotate(${(1.1 * Math.sin(f / 41) * (1 - k)).toFixed(2)})`}>
            <Pizza p={p} paints={paints} f={f} R={R} r0={r0} food={1 - k} side={PIZZA.side * (1 - k)} />
          </g>
          {/* who gets what: from the spot before, clockwise round to your own, an arrow; it stretches as the cuts slide */}
          {show > 0.01 && spots.map((s, i) => {
            const prev = spots[(i + 2) % 3].hour, span = (((s.hour - prev) % 12) + 12) % 12 || 12, r = PIZZA.r + 42;
            const pt = (h: number, rr = r) => { const a = angle(h / 12); return `${(CX + Math.cos(a) * rr).toFixed(1)} ${(pizzaY + Math.sin(a) * rr * tilt).toFixed(1)}`; };
            const from = prev + 0.22, tip = prev + span - 0.24, base = Math.max(from, tip - 0.22);
            return (
              <g key={`arc${s.i}`} opacity={Math.min(1, show)}>
                <path d={Array.from({ length: 41 }, (_, n) => `${n ? 'L' : 'M'}${pt(from + ((base - from) * n) / 40)}`).join(' ')} fill="none" stroke={TINT[s.i]} strokeWidth={15} strokeLinecap="round" />
                <path d={`M${pt(tip)} L${pt(base, r + 22)} L${pt(base, r - 22)} Z`} fill={TINT[s.i]} stroke={TINT[s.i]} strokeWidth={5} strokeLinejoin="round" />
              </g>
            );
          })}
          {/* the spots: where each friend's share ends */}
          {show > 0.01 && spots.map((s) => {
            const a = angle(s.hour / 12), r = PIZZA.r + 42, x = CX + Math.cos(a) * r, y = pizzaY + Math.sin(a) * r * tilt;
            return (
              <g key={s.i} opacity={Math.min(1, show)} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(show * (1 + 0.05 * Math.sin(f / 6 + s.i))).toFixed(3)})`}>
                <line x1={0} y1={0} x2={-Math.cos(a) * 58} y2={-Math.sin(a) * 58 * tilt} stroke={COLORS.ink} strokeWidth={9} strokeLinecap="round" />
                <circle r={34} fill={TINT[s.i]} stroke={COLORS.ink} strokeWidth={5} />
                <text y={2} fontSize={44} fontWeight={800} fill="#03100f" textAnchor="middle" dominantBaseline="central" fontFamily={FONT.sans}>{SERVERS[s.i]}</text>
              </g>
            );
          })}
          {/* the clock: hour ticks, numbers, and the servers' pins */}
          {k > 0.01 && (
            <g transform={dialT}>
              <g opacity={k}><HourTicks /></g>
              {/* a light walks clockwise round the rim, the way a user's data looks for its server: the clock never rests */}
              {[0, 1, 2, 3, 4, 5].map((t) => { const b = angle((f - clockAt - t * 2) / 90); return <circle key={t} cx={CLOCK.cx + Math.cos(b) * CLOCK.r} cy={CLOCK.cy + Math.sin(b) * CLOCK.r} r={15 - t * 1.8} fill={COLORS.ink} opacity={(0.95 - t * 0.15) * ramp(f, clockAt + MORPH, 14, EASE.out)} />; })}
              {pins.map((v, i) => <Pin key={i} v={{ key: `${i}`, server: SERVERS[v.server], label: SERVERS[v.server], pos: v.hour % 12, k: ramp(f, clockAt + 16 + i * 3, 14, EASE.overshoot), down: 0, color: TINT[v.server] }} />)}
            </g>
          )}
          {/* three friends, later three servers */}
          {FRIENDS.map((q, i) => {
            const flip = ramp(f, serversAt + i * 4, 16, EASE.smooth), box = flip >= 0.5, hot = over === i ? hotK : 0, bored = over !== null && over !== i ? ramp(f, overAt + 6, 14, EASE.out) * (leaving ? 1 - gone : 1) : 0;
            const n = counts[i], shake = hot * 9 * Math.sin(f * 2.1), bob = Math.sin(f / (bored ? 22 : 12) + i * 2) * (bored ? 5 : 8);
            const away = ramp(f, clockAt + i * 3, 20, EASE.swift), pin = pins[i], a = angle(pin.hour / 12), tx = CX + Math.cos(a) * (CLOCK.r + CLOCK.pinR) * DIAL.s, ty = DIAL.cy + Math.sin(a) * (CLOCK.r + CLOCK.pinR) * DIAL.s;
            if (away >= 1) return null;
            const mood = n >= 8 ? 'happy' : n > 0 && n <= 2 ? 'sad' : 'calm';
            return (
              <g key={i} opacity={(1 - away) * (1 - 0.5 * bored)} transform={`translate(${(lerp(q.x, tx, away) + shake).toFixed(1)} ${(lerp(q.y, ty, away) + bob * (1 - hot)).toFixed(1)}) scale(${((1 - 0.6 * away) * (1 + 0.08 * hot)).toFixed(3)})`}>
                <g transform={`scale(${Math.max(0.05, Math.abs(Math.cos(Math.PI * flip))).toFixed(3)} 1)`}>
                  <Member i={i} box={box} mood={mood} hot={hot} calm={calm} load={box ? Math.min(1, n / 9) : 0} f={f} />
                </g>
                {over === i && <><Burst u={f - overAt} /><Burst u={f - overAt - 36} /></>}
                {n > 0 && (
                  <g transform={`translate(0 ${CHIP_DY})`} opacity={chipK}>
                    <rect x={-70} y={-37} width={140} height={74} rx={37} fill={COLORS.surface} stroke={hot ? COLORS.coral : calm > 0.5 ? CALM : TINT[i]} strokeWidth={5} />
                    <path d="M-48 -16 L-4 -16 L-26 22 Z" fill="#f1dfb0" stroke="#c98a45" strokeWidth={7} strokeLinejoin="round" />
                    <text x={28} y={3} fontSize={52} fontWeight={800} fill={COLORS.ink} textAnchor="middle" dominantBaseline="central" fontFamily={FONT.mono}>{n}</text>
                  </g>
                )}
              </g>
            );
          })}
        </g>
      </svg>
      <KineticWords blocks={p.words} f={f} box={WORD_BOX} tones={{ a: TINT[0], b: TINT[1], c: TINT[2] }} />
      {f >= pill.at && (
        <div style={{ position: 'absolute', left: 0, width: TALL.w, top: PILL.cy - 110, height: 220, display: 'flex', justifyContent: 'center', alignItems: 'center', opacity: Math.min(1, pk), transform: `translateY(${(50 * (1 - pk)).toFixed(1)}px) scale(${(0.8 + 0.2 * pk).toFixed(3)})` }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 30, padding: '24px 60px 24px 34px', borderRadius: 120, background: alpha(COLORS.surface, 0.94), border: `4px solid ${alpha(COLORS.teal, 0.8)}`, boxShadow: `0 0 ${(40 + 14 * Math.sin(f / 9)).toFixed(0)}px ${alpha(COLORS.teal, 0.45)}` }}>
            <div style={{ position: 'relative', width: 140, height: 140 }}><BrandMark size={140} /></div>
            <div style={{ fontFamily: FONT.sans, color: COLORS.ink, lineHeight: 1.12, whiteSpace: 'nowrap' }}>
              <div style={{ fontSize: 66, fontWeight: 700 }}>{pill.lines[0]}</div>
              <div style={{ fontSize: 88, fontWeight: 800 }}>{pill.lines[1]}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const PizzaShare: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as PizzaShareProps, f = p.take.start + useCurrentFrame();
  const paints = useMemo(() => paintsOf(p), [p]);
  return <LoopBlend f={f} total={p.take.total} render={(at) => <Picture p={p} paints={paints} f={at} />} />;
};

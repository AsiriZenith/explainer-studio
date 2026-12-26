// HostStory (TASK-038): a tall picture (1080 × 1920) for the short "One waiter, 100 guests". One fixed picture from top to bottom: guests, host, waiters.
// Guests turn into requests, waiters into servers, the host into a load balancer, always in the same places. host/simulate.ts decides who goes where.
// All scenes are one take (spec/oneTake.ts): this draws frame `take.start + frame` of the whole story. Coral only while the one server is overloaded and for the sick host.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { BrandMark } from '../brand/BrandMark';
import { EASE, ramp } from '../fixtures/Polish';
import { FIRST, TIMES, countAt, type HostSim } from '../host';
import { usePalette } from '../theme/palette';
import { TALL } from '../theme/tall';
import { interWidth } from '../theme/textWidth';
import { mixHex } from './color';
import { lerp } from './flowShared';
import { CX, HEAD, LOOP, WAITERS, appness, chance, hostWindows, lineAt, lookAt, simOf, spotOf, walkTime, wordSize, type HostStoryProps, type HostWords } from './hostModel';
import { GuestShape, HostBox, Slip, WaiterServer } from './hostThings';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props, _fps, frames = Infinity) => hostWindows(props as unknown as HostStoryProps, frames);

/** big words at the top; words of the first frame are simply there, without an entrance */
const Words: React.FC<{ w: HostWords; f: number }> = ({ w, f }) => {
  const c = usePalette(), k = w.at <= 0 ? 1 : ramp(f, w.at, 12, EASE.out), o = k * (1 - ramp(f, w.until - 8, 8, EASE.swift)), size = wordSize(w.lines), step = size * HEAD.step;
  if (o <= 0.01 || f >= w.until) return null;
  const top = (HEAD.top + HEAD.bottom) / 2 - (step * (w.lines.length - 1)) / 2;
  return <g opacity={o} transform={`translate(0 ${(26 * (1 - k)).toFixed(1)})`}>{w.lines.map((l, i) => <SvgText key={i} x={CX} y={top + i * step} size={size} weight={800} fill={i === w.lines.length - 1 && i > 0 ? c.activeHi : c.ink}>{l}</SvgText>)}</g>;
};

const Closing: React.FC<{ at: number; lines: [string, string]; f: number }> = ({ at, lines, f }) => {
  const c = usePalette(), k = ramp(f, at, 14, EASE.out), sizes = [68, 100], mark = 190, gap = 34, w = mark + gap + Math.max(...lines.map((l, i) => interWidth(l, sizes[i], 700))), x = CX - w / 2, y = (HEAD.top + HEAD.bottom) / 2;
  if (k <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: k, transform: `translateY(${(26 * (1 - k)).toFixed(1)}px)` }}>
      <BrandMark size={mark} style={{ position: 'absolute', left: x, top: y - mark / 2 }} />
      <svg width={TALL.w} height={TALL.h} style={{ position: 'absolute', inset: 0 }}><SvgText x={x + mark + gap} y={y - 50} size={sizes[0]} weight={700} anchor="start" fill={c.ink}>{lines[0]}</SvgText><SvgText x={x + mark + gap} y={y + 42} size={sizes[1]} weight={800} anchor="start" fill={c.ink}>{lines[1]}</SvgText></svg>
    </div>
  );
};

/** the whole picture at frame f of the video */
const Picture: React.FC<{ p: HostStoryProps; s: HostSim; f: number }> = ({ p, s, f }) => {
  const c = usePalette(), app = appness(p, f), hotE = lookAt(p, 'hot'), hot = hotE ? ramp(f, hotE.at, 16, EASE.out) * (1 - ramp(f, hotE.until, 16, EASE.out)) : 0, lostE = lookAt(p, 'lost'), nameE = lookAt(p, 'name'), endE = lookAt(p, 'end');
  const on = 1 - ramp(f, s.darkAt, 7, EASE.out), withHost = ramp(f, s.hostAt + 12, 26, EASE.out), ok = withHost * app * on, t = walkTime(s, f), n = countAt(s, t), calm = ramp(f, s.hostAt + TIMES.settle + TIMES.toHost, 40, EASE.smooth);
  const held = s.guests.filter((g) => g.via === 'waiter' && g.outcome === 'served' && g.arrive! <= f), load = Math.max(0, Math.min(TIMES.capacity, held.length - Math.floor(Math.max(0, f - (held[0]?.arrive ?? f)) / TIMES.service)));
  const spots = s.guests.map((g) => ({ g, q: spotOf(p, s, g, f) })).filter((x) => x.q).sort((a, b) => a.q!.y - b.q!.y);
  const drawGuest = ({ g, q }: (typeof spots)[number]) => {
    const lag = 12 * chance(g.id, 7), walks = q!.step > 0 && f <= s.darkAt, lost = (g.outcome === 'lost' && f >= g.arrive!) || (f > s.darkAt + 6 && g.calledAt !== undefined);
    return <GuestShape key={g.id} x={q!.x} y={q!.y} tone={g.id * 7 + (g.id >> 2)} app={appness(p, f, lag)} bob={walks ? 6 * Math.abs(Math.sin(q!.step / 3.2 + g.id)) * (1 - app) * (q!.where === 'line' ? 0.5 : 1) : 0} lost={lost} hot={hot} scale={q!.scale} opacity={q!.opacity} />;
  };
  const behind = spots.filter((x) => x.q!.where !== 'line' && x.q!.where !== 'out'), front = spots.filter((x) => x.q!.where === 'line' || x.q!.where === 'out'), marks = lostE ? ramp(f, lostE.at, 10, EASE.out) * (1 - ramp(f, s.hostAt - 6, 10, EASE.out)) : 0;
  return (
    <>
      <svg width={TALL.w} height={TALL.h} style={{ position: 'absolute', inset: 0 }}>
        <defs><radialGradient id="hostHeat"><stop offset="0" stopColor={c.fail} stopOpacity={0.5} /><stop offset="1" stopColor={c.fail} stopOpacity={0} /></radialGradient></defs>
        {hot > 0.01 && <ellipse cx={WAITERS.x[FIRST]} cy={WAITERS.feet - 90} rx={520} ry={400} fill="url(#hostHeat)" opacity={hot * (0.85 + 0.15 * Math.sin(f / 4))} />}
        {behind.map(drawGuest)}
        {/* three quiet paths from the host to the waiters */}
        {calm > 0.01 && WAITERS.x.map((_, w) => <path key={w} d={Array.from({ length: 21 }, (_v, i) => { const q = lineAt(w, i / 20); return `${i ? 'L' : 'M'} ${q.x.toFixed(1)} ${(q.y - 26).toFixed(1)}`; }).join(' ')} fill="none" stroke={mixHex(c.ink3, mixHex(c.structure, c.active, app), on)} strokeWidth={lerp(58, 64, app)} strokeLinecap="round" opacity={0.17 * calm} />)}
        {front.filter((x) => x.q!.where === 'line').map(drawGuest)}
        {[0, 1, 2].map((i) => <WaiterServer key={i} i={i} k={i === FIRST ? 1 : ramp(f, s.growAt + (i ? 7 : 0), 16, EASE.overshoot)} app={app} hot={i === FIRST ? hot : 0} ok={ok} load={i === FIRST && f < s.growAt + 60 ? load : 0} busy={i === FIRST ? Math.max(hot, 0.2, 0.55 * ok) : 0.55 * ok} f={f} names={['Waiter', 'Server']} dots={n.since[i]} />)}
        {front.filter((x) => x.q!.where === 'out').map(drawGuest)}
        {/* the orders nobody could take: they slip off the tray and fall */}
        {s.guests.map((g) => { const u = f - (g.arrive ?? Infinity), a = 1 - app; return g.outcome === 'lost' && appness(p, g.arrive!) < 0.3 && u >= 0 && u < 44 && a > 0.02 ? <Slip key={g.id} x={CX + 86 + g.side * (4.5 + 4.5 * chance(g.id, 8)) * u} y={WAITERS.top + 20 - 9 * u + 0.62 * u * u} rot={g.side * (8 + 5 * u)} opacity={Math.min(1, u / 3) * a} scale={1.12} /> : null; })}
        {Number.isFinite(s.hostAt) && <HostBox f={f} at={s.hostAt + 12} app={app} on={on} ok={ok} name={nameE ? ramp(f, nameE.at, 12, EASE.out) : 0} names={['Host', nameE?.text ?? '']} />}
        {marks > 0.01 && ([[232, 1096], [404, 1172], [676, 1172], [846, 1096]] as const).map(([x, y], i) => { const k = ramp(f, lostE!.at + 3 + i * 4, 12, EASE.overshoot); return <g key={i} transform={`translate(${x} ${(y - 10 * Math.sin((f - lostE!.at) / 9 + i)).toFixed(1)}) scale(${(0.5 + 0.5 * k).toFixed(3)}) rotate(${[-10, 7, -6, 10][i]})`}><SvgText x={0} y={0} size={112} weight={800} fill={c.activeHi} opacity={marks * Math.min(1, k)}>?</SvgText></g>; })}
        {p.words.map((w, i) => <Words key={i} w={w} f={f} />)}
      </svg>
      {endE && f >= endE.at && <Closing at={endE.at} lines={endE.lines} f={f} />}
    </>
  );
};

export const HostStory: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as HostStoryProps, f = p.take.start + useCurrentFrame(), total = p.take.total, s = React.useMemo(() => simOf(p, total), [p, total]);
  // the loop: the last frames fade into the frames just before the first one, so the video can start again without a jump
  const back = p.events.some((e) => e.kind === 'end') ? ramp(f, total - LOOP, LOOP - 1, EASE.linear) : 0;
  return (
    <>
      {back < 1 && <div style={{ position: 'absolute', inset: 0, opacity: 1 - back }}><Picture p={p} s={s} f={f} /></div>}
      {back > 0 && <div style={{ position: 'absolute', inset: 0, opacity: back }}><Picture p={p} s={s} f={f - total} /></div>}
    </>
  );
};

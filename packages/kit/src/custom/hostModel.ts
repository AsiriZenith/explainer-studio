// HostStory (TASK-038): the pure part. Resolved props, the layout of the tall picture, where every guest is, order checks, activity windows. No React.
// All scenes of the short are ONE take: every scene brings its events, spec/oneTake.ts puts them on one timeline, and each scene draws its part of it.
import { COLS, TIMES, checkHost, simulateHost, type Guest, type HostEvent, type HostExpect, type HostSim } from '../host';
import { EASE, ramp } from '../fixtures/Polish';
import { SAFE, SAFE_W, TALL, TALL_TEXT } from '../theme/tall';
import { interWidth } from '../theme/textWidth';
import type { OneTake } from '../spec/oneTake';
import type { ActivityWindow } from './timeline';

/** what only the picture knows: names change (app / restaurant), the server is red, nobody knows where to go, the closing words */
export type HostLook =
  | { kind: 'app' | 'restaurant'; at: number }
  | { kind: 'hot'; at: number; until: number }
  | { kind: 'lost'; at: number }
  | { kind: 'name'; at: number; text: string }
  | { kind: 'end'; at: number; lines: [string, string] };
export type HostWords = { lines: string[]; at: number; until: number };
export type HostStoryProps = { take: { start: number; total: number }; events: Array<HostEvent | HostLook>; words: HostWords[]; expect?: HostExpect };

// ── the one fixed picture, from top to bottom: big words, guests, host, waiters ───────────────────────────
export const CX = TALL.w / 2;
export const HEAD = { top: SAFE.y0 + 20, bottom: 404, max: 128, step: 1.06 } as const;
/** the crowd: feet of the front row, distance of rows and columns; first a dense crowd, with the host tidy columns further up */
export const CROWD = { front: 1018, tidy: 742, row: 56, col: 86, guest: 72 } as const;
export const HOST = { x: CX, top: 836, bottom: 984, bar: { w: 800, h: 136 } } as const;
export const WAITERS = { x: [CX - 300, CX, CX + 300], top: 1286, feet: 1458, name: 1500, dots: 1548 } as const;
/** where a guest meets a waiter (feet) */
export const MEET = 1268;
/** the last frames turn into the first ones again: shorts run in a loop */
export const LOOP = 12;

/** 0 … 1, the same number for the same guest every time */
export const chance = (i: number, k = 0): number => { const v = Math.sin(i * 127.1 + k * 311.7 + 74.7) * 43758.5453; return v - Math.floor(v); };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const isSim = (e: HostEvent | HostLook): e is HostEvent => ['open', 'rush', 'wave', 'grow', 'host', 'dark'].includes(e.kind);
export const simOf = (p: Pick<HostStoryProps, 'events'>, total: number): HostSim => simulateHost(p.events.filter(isSim), total);
export const lookAt = <K extends HostLook['kind']>(p: Pick<HostStoryProps, 'events'>, kind: K) => p.events.find((e): e is Extract<HostLook, { kind: K }> => e.kind === kind);

/** 0 = restaurant, 1 = app; `lag` lets the guests change one after the other */
export const appness = (p: Pick<HostStoryProps, 'events'>, f: number, lag = 0): number => {
  let v = 0;
  for (const e of p.events) if (e.kind === 'app' || e.kind === 'restaurant') { const k = ramp(f, e.at + lag, 16, EASE.smooth); v = mix(v, e.kind === 'app' ? 1 : 0, k); }
  return v;
};
/** when the host is gone, time stands still for everybody who walks */
export const walkTime = (s: HostSim, f: number): number => Math.min(f, s.darkAt);

export type Spot = { x: number; y: number; /** still or gone = 0 */ step: number; scale: number; opacity: number; where: 'in' | 'crowd' | 'run' | 'out' | 'tohost' | 'line' };
/** the way from the host to waiter w, u = 0 … 1 */
export const lineAt = (w: number, u: number): { x: number; y: number } => {
  const a = { x: HOST.x, y: HOST.bottom - 50 }, b = { x: WAITERS.x[w], y: MEET }, c1 = { x: a.x, y: a.y + 150 }, c2 = { x: b.x, y: b.y - 170 }, v = 1 - u;
  const q = (k: 'x' | 'y') => v * v * v * a[k] + 3 * v * v * u * c1[k] + 3 * v * u * u * c2[k] + u * u * u * b[k];
  return { x: q('x'), y: q('y') };
};
const crowdSpot = (p: Pick<HostStoryProps, 'events'>, s: HostSim, g: Guest, f: number): { x: number; y: number; row: number } => {
  const row = g.ahead.reduce((n, t) => n + 1 - ramp(f, t, 16, EASE.smooth), 0), tidy = ramp(f, s.hostAt, 26, EASE.smooth), loose = 1 - tidy, L = lookAt(p, 'lost');
  const n = g.ahead.length, sway = 3 * Math.sin(f / 11 + 6.3 * chance(g.id, 5)) * loose;
  let x = CX + (g.col - (COLS - 1) / 2) * CROWD.col + loose * ((n % 2 ? 0.26 : -0.26) * CROWD.col + 22 * (chance(g.id, 1) - 0.5)) + sway, y = mix(CROWD.front, CROWD.tidy, tidy) - row * CROWD.row + loose * 16 * (chance(g.id, 2) - 0.5);
  // nobody is called (new waiters, no host yet) or the host is gone: the people who wait get restless
  y -= 7 * (ramp(f, s.growAt, 14, EASE.smooth) * loose + ramp(f, s.darkAt + 16, 20, EASE.smooth)) * Math.abs(Math.sin(f / 7 + 6.3 * chance(g.id, 9)));
  if (L) { // nobody knows where to go: everybody turns left and right, some of the front row try a few steps
    const k = ramp(f, L.at, 14, EASE.out) * loose, t = f - L.at, ph = 6.3 * chance(g.id, 6), front = Math.max(0, 1 - row);
    x += k * ((14 + 74 * front) * Math.sin(t / 10 + ph)); y += k * front * (g.col % 3 === 1 ? 96 : 40) * (0.5 - 0.5 * Math.cos(t / 13 + ph));
  }
  return { x, y, row };
};
/** where a guest meets the host: just above the head of the host, a request goes behind the box */
const deskAt = (p: Pick<HostStoryProps, 'events'>, f: number) => ({ x: HOST.x, y: mix(HOST.top - 20, HOST.top + 74, appness(p, f)) });
/** where guest g stands or walks at frame f (its feet); null = not in the picture */
export const spotOf = (p: Pick<HostStoryProps, 'events'>, s: HostSim, g: Guest, f0: number): Spot | null => {
  const f = g.calledAt === undefined ? f0 : walkTime(s, f0);          // who still waits is free to come; who is on the way stops with the host
  if (f < g.born) return null;
  const home = crowdSpot(p, s, g, g.calledAt === undefined ? f0 : Math.min(f0, g.calledAt));
  if (g.calledAt === undefined || f < g.calledAt) {
    const u = 1 - (1 - Math.min(1, (f - g.born) / TIMES.enter)) ** 1.7, left = g.col < COLS / 2;
    if (u >= 1) return { x: home.x, y: home.y, step: 0, scale: 1, opacity: 1, where: 'crowd' };
    return { x: mix(left ? -90 - 120 * chance(g.id, 3) : TALL.w + 90 + 120 * chance(g.id, 3), home.x, u), y: home.y - 24 * (1 - u) * chance(g.id, 4), step: f - g.born, scale: 1, opacity: 1, where: 'in' };
  }
  if (g.via === 'waiter') {
    const u = Math.min(1, (f - g.calledAt) / TIMES.run), side = g.side * (g.outcome === 'lost' ? 1 : 0), to = { x: CX + 44 * side, y: MEET };
    if (u < 1) return { x: mix(home.x, to.x, u), y: mix(home.y, to.y, u), step: f - g.calledAt, scale: 1, opacity: 1, where: 'run' };
    const t = f - g.arrive!;
    if (g.outcome === 'served') return t > 9 ? null : { x: to.x, y: to.y + 5 * t, step: 0, scale: 1 - t / 12, opacity: 1 - t / 9, where: 'run' };
    if (t > TIMES.leave) return null;
    // a guest walks out to the side; a request bounces off the server and falls
    const app = appness(p, f), k = t / TIMES.leave, walk = { x: to.x + side * 660 * k * (0.6 + 0.4 * k), y: to.y - 34 * Math.sin(Math.PI * Math.min(1, k * 1.4)) }, drop = { x: to.x + side * 9.5 * t, y: to.y - 8 * t + 0.52 * t * t };
    return { x: mix(walk.x, drop.x, app), y: mix(walk.y, drop.y, app), step: t, scale: 1, opacity: 1 - ramp(f, s.growAt - 8, 12, EASE.out), where: 'out' };
  }
  if (f < g.atHost!) { const u = (f - g.calledAt) / TIMES.toHost, a = home, b = deskAt(p, f); return { x: mix(a.x, b.x, EASE.smooth(u)), y: mix(a.y, b.y, u), step: f - g.calledAt, scale: 1, opacity: 1, where: 'tohost' }; }
  const wait = (f - g.atHost!) / TIMES.atHost;
  if (wait < 1) return { ...deskAt(p, f), step: f - g.atHost!, scale: 1, opacity: 1 - wait, where: 'tohost' };
  const u = Math.max(0, (f - g.atHost! - TIMES.atHost) / TIMES.toWaiter), q = lineAt(g.waiter ?? FALLBACK, Math.min(1, u)), t = f - (g.arrive ?? Infinity);
  if (t > 9) return null;
  return { x: q.x, y: q.y + (t > 0 ? 5 * t : 0), step: f - g.atHost!, scale: t > 0 ? 1 - t / 12 : 1, opacity: t > 0 ? 1 - t / 9 : 1, where: 'line' };
};
const FALLBACK = 1;

/** the biggest size at which every line fits into the safe width */
export const wordSize = (lines: string[], width = SAFE_W, max: number = HEAD.max): number => Math.floor(Math.min(max, (HEAD.bottom - HEAD.top) / (lines.length * HEAD.step), ...lines.map((l) => width / interWidth(l, 1, 700))));

export const hostProblems = (p: HostStoryProps, total: number): string[] => {
  const s = simOf(p, total), out = s.problems.map((m) => `HostStory: ${m}`), say = (m: string) => out.push(`HostStory: ${m}`);
  if (s.problems.length) return out;
  const texts = [...p.words, ...p.events.flatMap((e) => (e.kind === 'end' ? [{ lines: [...e.lines], at: e.at, until: total }] : []))].sort((a, b) => a.at - b.at);
  for (const w of p.words) { const z = wordSize(w.lines); if (z < TALL_TEXT.key) say(`"${w.lines.join(' / ')}" fits only at ${z} px, big words need ${TALL_TEXT.key} px: shorten it or use two lines`); if (w.until <= w.at) say(`"${w.lines[0]}" goes (f${w.until}) before it comes (f${w.at})`); }
  texts.slice(1).forEach((w, i) => { if (w.at < texts[i].until) say(`"${w.lines[0]}" (f${w.at}) appears before "${texts[i].lines[0]}" has gone (f${texts[i].until})`); });
  // big words and the crowd never share a place
  for (const w of texts) for (const f of [w.at, Math.min(w.until, total) - 1]) {
    const top = Math.min(...s.guests.map((g) => spotOf(p, s, g, f)).filter((q): q is Spot => !!q && q.where === 'crowd').map((q) => q.y - CROWD.guest));
    if (top < HEAD.bottom) say(`the crowd reaches up to y ${Math.round(top)} at f${f}, into "${w.lines[0]}" (the big words end at y ${HEAD.bottom})`);
  }
  for (const e of p.events) if (e.kind === 'hot' && !s.full.some((x) => x.from <= e.at + TIMES.service && x.to >= e.at)) say(`the server turns red at f${e.at}, but no order is lost around that time`);
  return out;
};

export const hostWindows = (p: HostStoryProps, frames: number): ActivityWindow[] => {
  const s = simOf(p, p.take.total), w: ActivityWindow[] = [], add = (at: number, d: number) => { if (Number.isFinite(at)) w.push({ from: at, to: at + d }); };
  for (const g of s.guests) { add(g.born, TIMES.enter); if (g.calledAt !== undefined) w.push({ from: g.calledAt, to: Math.min(s.darkAt, (g.arrive ?? g.atHost!) + (g.outcome === 'lost' ? TIMES.leave : 9)) }); }
  for (const e of p.events) add(e.at, e.kind === 'lost' ? 60 : 30);
  for (const x of p.words) { add(x.at, 12); add(x.until, 10); }
  return w.map((x) => ({ from: x.from - p.take.start, to: x.to - p.take.start })).filter((x) => x.to > 0 && x.from < frames).sort((a, b) => a.from - b.from);
};

/** all scenes on one timeline; every scene gets the whole story and knows where it begins */
export const hostTake: OneTake = (parts, total) => {
  const shift = <T extends { at: number; until?: number }>(x: T, by: number): T => ({ ...x, at: x.at + by, ...(x.until !== undefined ? { until: x.until + by } : {}) }), all = parts.map((x) => ({ ...x, p: x.props as unknown as HostStoryProps }));
  const story: HostStoryProps = { take: { start: 0, total }, events: all.flatMap((x) => x.p.events.map((e) => shift(e, x.start))), words: all.flatMap((x) => x.p.words.map((v) => shift(v, x.start))) };
  const problems = hostProblems(story, total), s = simOf(story, total);
  if (!problems.length) for (const x of all) if (x.p.expect) for (const m of checkHost(s, Object.fromEntries(Object.entries(x.p.expect).map(([k, v]) => [k, v.map((c) => shift(c, x.start))])) as HostExpect, total)) problems.push(`${x.id}: ${m}`);
  return { problems, props: (part) => ({ ...story, take: { start: part.start, total } }) as unknown as Record<string, unknown> };
};

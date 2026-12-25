// Lesson 5.1: workflow or agent? A mountain with a railway and a mountain guide, one invoice that takes three or forty-one steps, rails laid under a wandering trail, two pieces of code over the ground they stand for, a path with four signs.
// No React. Where the train and the guide are, what time it is, how many steps were taken: all computed here.
import { bandProblems, lerp, type MemoryTag, type NameChip } from './flowShared';
import { clamp01, fits, frameWindows, mono, order, type TextAtK } from './keyModel';
import type { ActivityWindow } from './timeline';

type Band = { tags: MemoryTag[]; chips: NameChip[] };
type NameAt = { name: string; at: number };
export type Pt = { x: number; y: number };
export type Move<T> = { at: number; until: number; to: T };
const smooth = (t: number) => { const k = clamp01(t); return k * k * (3 - 2 * k); };

// ── lines somebody walks on ──────────────────────────────────────────────────────────────────────────────
export type Way = { pts: Pt[]; len: number[]; total: number; /** how far along (0..1) each given point lies */ at: number[] };
/** a round line through the points, measured, so that a walk has the same speed everywhere */
export const wayOf = (P: readonly Pt[], n = 18): Way => {
  const pts: Pt[] = [{ ...P[0] }], idx = [0], q = (i: number) => P[Math.max(0, Math.min(P.length - 1, i))];
  for (let i = 0; i < P.length - 1; i++) { const [a, b, c, d] = [q(i - 1), q(i), q(i + 1), q(i + 2)], cr = (k: 'x' | 'y', t: number) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t); for (let j = 1; j <= n; j++) pts.push({ x: cr('x', j / n), y: cr('y', j / n) }); idx.push(pts.length - 1); }
  const len = [0]; pts.slice(1).forEach((b, i) => len.push(len[i] + Math.hypot(b.x - pts[i].x, b.y - pts[i].y))); const total = len[len.length - 1]; return { pts, len, total, at: idx.map((i) => len[i] / total) };
};
export const onWay = (w: Way, u: number): Pt & { a: number } => { const d = clamp01(u) * w.total, i = Math.max(1, w.len.findIndex((l) => l >= d - 1e-6)), a = w.pts[i - 1], b = w.pts[i], t = (d - w.len[i - 1]) / Math.max(1e-6, w.len[i] - w.len[i - 1]); return { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), a: Math.atan2(b.y - a.y, b.x - a.x) }; };
/** the piece of the line between two places, as an svg path */
export const wayPath = (w: Way, u0: number, u1: number): string => { if (u1 <= u0) return ''; const a = onWay(w, u0), b = onWay(w, u1), mid = w.pts.filter((_, i) => w.len[i] / w.total > u0 && w.len[i] / w.total < u1); return `M ${[a, ...mid, b].map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' L ')}`; };
/** where something is on frame f: it rests between its moves */
export const movedTo = (moves: ReadonlyArray<Move<number>>, start: number, f: number): { v: number; moving: boolean } => { let v = start, moving = false; for (const m of moves) { if (f < m.at) break; v = lerp(v, m.to, smooth((f - m.at) / Math.max(1, m.until - m.at))); moving = f < m.until; } return { v, moving }; };
const moveProblems = (who: string, moves: ReadonlyArray<{ at: number; until: number }>): string[] => moves.flatMap((m, i) => [...(m.until <= m.at ? [`${who}: move ${i + 1} ends before it starts`] : []), ...(i && m.at < moves[i - 1].until ? [`${who}: move ${i + 1} starts (f${m.at}) before move ${i} has ended (f${moves[i - 1].until})`] : [])]);

// ── MountainWays ─────────────────────────────────────────────────────────────────────────────────────────
/** the railway: three stations and the last stop, one flat place each, the same climb between them */
export const RAIL = { y0: 806, rise: 72, stations: [260, 500, 740], end: 980, before: 205, after: 35, stops: [130, 306, 546, 786, 1000], minutes: 80, leaves: 8 * 60 } as const;
export const railY = (x: number): number => RAIL.y0 - [...RAIL.stations, RAIL.end].reduce((a, s) => a + RAIL.rise * smooth((x - (s - RAIL.before)) / (RAIL.before - RAIL.after)), 0);
export const railTurn = (x: number): number => (Math.atan2(railY(x + 6) - railY(x - 6), 12) * 180) / Math.PI;
/** stop 0 = the valley, 1 to 3 = the stations, 4 = the last stop */
export const railX = (v: number): number => { const i = Math.min(RAIL.stops.length - 2, Math.max(0, Math.floor(v))); return lerp(RAIL.stops[i], RAIL.stops[i + 1], v - i); };
export const clockText = (min: number): string => `${Math.floor(min / 60)}:${String(Math.floor(min % 60)).padStart(2, '0')}`;
export const trainTime = (v: number): string => clockText(RAIL.leaves + (RAIL.minutes * v) / 4 + 1e-6);
/** the guide's path: around the snow, up to the second bridge, over the ridge to the top */
export const PLACES = ['valley', 'snow', 'around', 'turn', 'gap', 'second', 'over', 'ridge', 'top'] as const;
export type PathPlace = (typeof PLACES)[number];
const PATH: Array<Pt & { is?: PathPlace }> = [{ x: 1786, y: 800, is: 'valley' }, { x: 1690, y: 782 }, { x: 1590, y: 752, is: 'snow' }, { x: 1520, y: 668 }, { x: 1420, y: 642 }, { x: 1320, y: 672 }, { x: 1220, y: 694, is: 'around' }, { x: 1080, y: 664, is: 'turn' }, { x: 1150, y: 606 }, { x: 1236, y: 580, is: 'gap' }, { x: 1232, y: 500 }, { x: 1262, y: 450, is: 'second' }, { x: 1384, y: 440, is: 'over' }, { x: 1530, y: 424 }, { x: 1510, y: 366, is: 'ridge' }, { x: 1430, y: 332 }, { x: 1322, y: 278, is: 'top' }];
export const PATH_WAY = wayOf(PATH);
export const placeU = (p: PathPlace): number => PATH_WAY.at[PATH.findIndex((q) => q.is === p)];
export const WAYS = { floor: 846, name: { rails: 500, path: 1440, y: 902, size: 62 }, gist: { y: 968, size: 44 }, boardL: { x: 286, y: 374, w: 380, h: 164 }, boardR: { x: 1700, y: 290, w: 330, h: 164 }, snow: { x: 1408, y: 742 }, gorge: { x: 1312, y0: 404, y1: 628 }, note: { snow: { x: 1408, y: 800 }, bridge: { x: 1580, y: 566 }, size: 40 }, find: { x: 1680, y: 200, w: 430, h: 250 }, guide: 0.4, zoom: 1.3 } as const;
export type WaysFocus = 'all' | 'rails' | 'path';
export type MountainWaysProps = Band & {
  focus: Array<{ at: number; on: WaysFocus }>;
  train: { at: number; cars: 'coach' | 'mail'; moves: Array<Move<number>>; clock?: { at: number; caption: string; doneAt?: number }; okAt?: number };
  stations: { at: number; names: NameAt[]; claudeAt?: number; claudeIn: number[] };
  guide: { at: number; claudeAt?: number; start: PathPlace; moves: Array<Move<PathPlace>>; clock?: { at: number; caption: string }; toolsAt?: number; thinks: Array<{ at: number; until: number }> };
  snowAt: number; bridge: { at: number; breakAt: number; secondAt: number }; goalAt?: number;
  names: { rails: NameAt & { then?: NameAt; gist?: TextAtK; gistThen?: TextAtK }; path: NameAt & { then?: NameAt; gist?: TextAtK; gistThen?: TextAtK } };
  notes: Array<TextAtK & { until?: number; place: 'snow' | 'bridge' }>; find?: TextAtK; pulses: number[];
};
export const trainStop = (p: Pick<MountainWaysProps, 'train'>, f: number) => movedTo(p.train.moves, 0, f);
export const guideAlong = (p: Pick<MountainWaysProps, 'guide'>, f: number) => movedTo(p.guide.moves.map((m) => ({ ...m, to: placeU(m.to) })), placeU(p.guide.start), f);
/** the camera: the whole mountain, or one half of it */
export const waysCamera = (focus: MountainWaysProps['focus'], f: number, ramp: (f: number, at: number, len: number) => number) => { const Z = WAYS.zoom, w = 960 / Z, spot = (on: WaysFocus) => (on === 'all' ? { x: 960, y: 540, z: 1 } : { x: on === 'rails' ? w : 1920 - w, y: 584, z: Z }); return focus.reduce((v, k, i) => { const b = spot(k.on), t = i ? ramp(f, k.at, 40) : 1; return { x: lerp(v.x, b.x, t), y: lerp(v.y, b.y, t), z: lerp(v.z, b.z, t) }; }, spot('all')); };
export const mountainProblems = (p: MountainWaysProps, expect?: { arrives?: string; stops?: number }): string[] => {
  const out: string[] = [...moveProblems('the train', p.train.moves), ...moveProblems('the guide', p.guide.moves)], G = WAYS;
  for (const n of [p.names.rails, p.names.path]) { fits(out, n.name, G.name.size, 700, 'under the mountain'); if (n.then) fits(out, n.then.name, G.name.size, 700, 'under the mountain'); for (const g of [n.gist, n.gistThen]) if (g) fits(out, g.text, G.gist.size, 820, 'under its name'); order(out, 'MountainWays', [[n.name, n.at], [n.then?.name ?? '', n.then?.at], [n.gistThen?.text ?? '', n.gistThen?.at]]); }
  if ((p.names.rails.gist || p.names.path.gist) && (p.tags.length || p.chips.length)) out.push('the second line under the names and a tag need the same place');
  for (const n of p.stations.names) fits(out, n.name, 44, 190, 'under its station'); if (p.stations.names.length && p.stations.names.length !== RAIL.stations.length) out.push('three stations need three names'); for (const n of p.notes) fits(out, n.text, G.note.size, 400, 'beside the path'); if (p.find) fits(out, p.find.text, 48, G.find.w - 40, 'under the two invoices');
  p.train.moves.forEach((m, i) => { if (m.to <= (i ? p.train.moves[i - 1].to : 0)) out.push(`the train only drives forward (move ${i + 1})`); if (!Number.isInteger(m.to)) out.push('the train stops at its stations, nowhere else'); });
  p.guide.moves.forEach((m, i) => { const from = placeU(i ? p.guide.moves[i - 1].to : p.guide.start); if (placeU(m.to) <= from) out.push(`the guide only walks forward (move ${i + 1})`); if (placeU(m.to) > placeU('second') && m.at < p.bridge.secondAt) out.push('the guide crosses before the second bridge is there'); });
  order(out, 'MountainWays', [['the bridge', p.bridge.at], ['the broken bridge', p.bridge.breakAt], ['the second bridge', p.bridge.secondAt]]);
  const last = p.train.moves[p.train.moves.length - 1]; if (expect?.arrives !== undefined && trainTime(last?.to ?? 0) !== expect.arrives) out.push(`expect arrives: ${expect.arrives}, it is ${trainTime(last?.to ?? 0)}`);
  if (p.train.clock?.doneAt !== undefined && (!last || last.to !== 4 || p.train.clock.doneAt < last.until)) out.push('the arrival is ticked before the train is there'); if (expect?.stops !== undefined && expect.stops !== RAIL.stations.length) out.push(`expect stops: ${expect.stops}, there are ${RAIL.stations.length}`); if (p.find && (p.guide.moves[p.guide.moves.length - 1]?.to !== 'top' || p.guide.moves[p.guide.moves.length - 1].until > p.find.at + 20)) out.push('the guide finds something before reaching the top');
  return [...out, ...bandProblems('MountainWays', p.tags, p.chips)];
};
export const waysWindows = (p: MountainWaysProps): ActivityWindow[] => [...frameWindows(p), ...[...p.train.moves, ...p.guide.moves, ...p.guide.thinks].map((m) => ({ from: m.at, to: m.until })), ...p.focus.map((k) => ({ from: k.at, to: k.at + 40 }))];

// ── LongWalk ─────────────────────────────────────────────────────────────────────────────────────────────
export type WalkPlace = 'archive' | 'emails' | 'calendar' | 'back';
export type LongWalkProps = Band & {
  start: { name: string; at: number }; agent: NameAt; jobs: TextAtK[]; day1: { name: string; at: number; steps: number; stepsAt: number[]; okAt: number };
  day2: { name: string; at: number; steps: number; moves: Array<Move<WalkPlace>>; okAt: number; time: { text: string; at: number }; cost: { times: number; at: number } }; bug?: TextAtK; note: string;
};
export const WALK = { floor: 846, horizon: 300, start: { x: 190, y: 810 }, tray: { x: 1716, y: 810 }, archive: { x: 566, y: 470 }, emails: { x: 1010, y: 500 }, calendar: { x: 1416, y: 440 }, agent: 0.54, board: { x: 96, y: 56, w: 1728, h: 132 }, name: 896, row: 800 } as const;
const LONG: Array<Pt & { is?: WalkPlace }> = [{ x: 372, y: 790 }, { x: 520, y: 742 }, { x: 420, y: 650 }, { x: 440, y: 548 }, { x: 640, y: 520, is: 'archive' }, { x: 800, y: 590 }, { x: 700, y: 690 }, { x: 860, y: 730 }, { x: 980, y: 640 }, { x: 1080, y: 548, is: 'emails' }, { x: 1230, y: 600 }, { x: 1140, y: 716 }, { x: 1330, y: 720 }, { x: 1300, y: 560 }, { x: 1470, y: 500, is: 'calendar' }, { x: 1640, y: 540 }, { x: 1560, y: 650 }, { x: 1400, y: 630 }, { x: 1420, y: 750 }, { x: 1530, y: 790, is: 'back' }];
export const LONG_WAY = wayOf(LONG), SHORT_WAY = wayOf([{ x: 372, y: 800 }, { x: 980, y: 806 }, { x: 1530, y: 800 }]);
export const walkU = (p: WalkPlace): number => LONG_WAY.at[LONG.findIndex((q) => q.is === p)];
export const walkAlong = (p: Pick<LongWalkProps, 'day2'>, f: number) => movedTo(p.day2.moves.map((m) => ({ ...m, to: walkU(m.to) })), 0, f);
/** steps taken on Tuesday on frame f: one step = one footprint on the trail */
export const stepsAt = (p: Pick<LongWalkProps, 'day2'>, f: number): number => Math.min(p.day2.steps, Math.floor(walkAlong(p, f).v * p.day2.steps + 1e-6));
export const walkProblems = (p: LongWalkProps, expect?: { steps?: [number, number]; times?: number }): string[] => {
  const out: string[] = moveProblems('Tuesday', p.day2.moves), last = p.day2.moves[p.day2.moves.length - 1]; if (p.day1.stepsAt.length !== p.day1.steps) out.push(`${p.day1.steps} steps on ${p.day1.name}, but ${p.day1.stepsAt.length} times`); if (last?.to !== 'back') out.push('the agent does not come back'); if (p.day2.okAt < (last?.until ?? 0)) out.push('the result is there before the agent is back');
  p.day2.moves.forEach((m, i) => { if (i && walkU(m.to) <= walkU(p.day2.moves[i - 1].to)) out.push('the agent only walks forward'); }); for (const j of p.jobs) fits(out, j.text, 40, 200, 'over the first trail'); if (p.bug) fits(out, p.bug.text, 44, 330, 'under the code'); fits(out, p.note, 36, 240, 'on the board');
  order(out, 'LongWalk', [['the invoice', p.start.at], ...p.jobs.map((j): [string, number] => [`"${j.text}"`, j.at]), ['the agent', p.agent.at], [p.day1.name, p.day1.at], ...p.day1.stepsAt.map((a, i): [string, number] => [`step ${i + 1}`, a]), [`${p.day1.name} ✓`, p.day1.okAt], [p.day2.name, p.day2.at], ['the walk', p.day2.moves[0]?.at], [`${p.day2.name} ✓`, p.day2.okAt], ['the time', p.day2.time.at], ['the cost', p.day2.cost.at], ['the code', p.bug?.at]]);
  if (expect?.steps && (expect.steps[0] !== p.day1.steps || expect.steps[1] !== stepsAt(p, last?.until ?? 0))) out.push(`expect steps: ${expect.steps.join(', ')}, it is ${p.day1.steps}, ${stepsAt(p, last?.until ?? 0)}`); if (expect?.times !== undefined && expect.times !== p.day2.cost.times) out.push(`expect times: ${expect.times}, it is ${p.day2.cost.times}`);
  return [...out, ...bandProblems('LongWalk', p.tags, p.chips)];
};
export const walkWindows = (p: LongWalkProps): ActivityWindow[] => [...frameWindows(p), ...p.day1.stepsAt.map((a) => ({ from: a, to: a + 20 })), ...p.day2.moves.map((m) => ({ from: m.at, to: m.until }))];

// ── RailsLaid ────────────────────────────────────────────────────────────────────────────────────────────
export type RailsLaidProps = Band & {
  invoice: { at: number; company: string; oddAt: number; until: number }; steps: NameAt[]; ghostAt: number; guide: { at: number; name: string; walkAt: number; walkUntilAt: number; lookAt: number; awayAt: number }; thought: TextAtK & { until: number }; greyAt: number;
  lay: { at: number; stationsAt: number[] }; ride: { at: number; until: number; count: number }; odd: { at: number; failAt: number; person: NameAt; agent: NameAt };
};
export const LAID = { rail: 570, floor: 850, stations: [420, 860, 1300], side: { from: 960, to: 1250 }, helpX: [1550, 1776], station: 1.12, name: 626, guide: 0.42, invoice: { x: 262, y: 330, w: 300, h: 330 }, thought: { x: 1636, y: 236, w: 524, h: 112, size: 44 }, saved: { x: 1700, y: 330 } } as const;
export const DETOUR = wayOf([{ x: 520, y: 460 }, { x: 640, y: 396 }, { x: 780, y: 440 }, { x: 770, y: 372 }, { x: 900, y: 346 }, { x: 1000, y: 400 }, { x: 960, y: 470 }, { x: 1120, y: 470 }, { x: 1230, y: 420 }]);
/** where the cart that failed the check stands: rail first, then the side track */
export const SIDE_WAY = wayOf([{ x: LAID.side.from, y: LAID.rail }, { x: 1040, y: LAID.rail + 34 }, { x: 1130, y: LAID.rail + 150 }, { x: LAID.side.to - 20, y: LAID.floor - 46 }, { x: 1330, y: LAID.floor }, { x: 1386, y: LAID.floor }]);
/** carts of the train that have passed the last station on frame f */
export const RIDE = { from: -160, gap: 128, to: 2700 } as const;
export const headAt = (p: Pick<RailsLaidProps, 'ride'>, f: number) => lerp(RIDE.from, RIDE.to, clamp01((f - p.ride.at) / Math.max(1, p.ride.until - p.ride.at)));
export const savedAt = (p: Pick<RailsLaidProps, 'ride'>, f: number): number => Array.from({ length: p.ride.count }, (_, i) => headAt(p, f) - RIDE.gap * (i + 1)).filter((x) => x >= LAID.stations[2] + 60).length;
export const laidProblems = (p: RailsLaidProps, expect?: { saved?: number }): string[] => {
  const out: string[] = []; if (p.steps.length !== 3 || p.lay.stationsAt.length !== 3) out.push('three steps, three stations'); for (const s of p.steps) fits(out, s.name, 52, 380, 'under its station'); fits(out, p.thought.text, LAID.thought.size, LAID.thought.w - 60, 'in the thought'); fits(out, p.invoice.company, 40, LAID.invoice.w - 40, 'on the invoice'); for (const n of [p.odd.person, p.odd.agent]) fits(out, n.name, 46, 230, 'under the helper');
  order(out, 'RailsLaid', [['the invoice', p.invoice.at], ...p.steps.map((s): [string, number] => [s.name, s.at]), ['the dotted rails', p.ghostAt], ['the guide', p.guide.at], ['the walk', p.guide.walkAt], ['the odd name', p.invoice.oddAt], ['the thought', p.thought.at], ['the grey trail', p.greyAt], ['the rails', p.lay.at], ['the train', p.ride.at], ['the odd invoice', p.odd.at], ['its ✗', p.odd.failAt], ['the person', p.odd.person.at], ['the agent', p.odd.agent.at]]); if (p.guide.walkUntilAt > p.greyAt) out.push('the trail turns grey while the guide still walks'); if (p.guide.awayAt > p.lay.at) out.push('the guide still stands where the rails come'); if (p.odd.at < p.ride.until - 30) out.push('the odd invoice starts before the train has gone');
  const n = savedAt(p, p.ride.until); if (expect?.saved !== undefined && expect.saved !== n) out.push(`expect saved: ${expect.saved}, it is ${n}`); return [...out, ...bandProblems('RailsLaid', p.tags, p.chips)];
};
export const laidWindows = (p: RailsLaidProps): ActivityWindow[] => [...frameWindows(p), { from: p.guide.walkAt, to: p.guide.walkUntilAt }, ...p.lay.stationsAt.map((a) => ({ from: a, to: a + 24 })), { from: p.ride.at, to: p.ride.until }, { from: p.odd.at, to: p.odd.agent.at + 20 }];

// ── CodeRoute ────────────────────────────────────────────────────────────────────────────────────────────
export type CodeRouteProps = Band & {
  lines: string[]; note: string; codeAt: number; focus: Array<{ at: number; lines: number[] }>;
  rails?: { at: number; names: string[]; ridesAt: number[]; routeAt: number; testsAt: number[] };
  trail?: { at: number; goalAt: number; toolsAt: number; loopAt: number; loopUntilAt: number; max: number; hiddenAt: number; fenceAt: number; countAt: number; countUntilAt: number; bagAt: number; padAt: number };
};
export const ROUTE = { panel: { x: 96, w: 1728, top: 132, pad: 28 }, sizes: [50, 48, 46, 44, 42, 40], lineH: 1.42, noteSize: 36, floor: 850, rail: 838, stations: [380, 960, 1540], station: 1.5, train: 1.36, ring: { x: 640, y: 846, rx: 240, ry: 0 }, flag: { x: 1560, y: 846 } } as const;
/** the largest type at which the code fits the wide panel */
export const routeFit = (lines: string[], width: (t: string, s: number) => number) => ROUTE.sizes.find((s) => (lines.length < 4 || s <= 44) && lines.every((l) => width(l, s) <= ROUTE.panel.w - 88));
export const roundsAt = (t: NonNullable<CodeRouteProps['trail']>, f: number): number => (f < t.loopAt ? 0 : f < t.countAt ? Math.min(3, 1 + Math.floor((3 * (f - t.loopAt)) / Math.max(1, t.loopUntilAt - t.loopAt))) : Math.min(t.max, 3 + Math.floor(((t.max - 3) * (f - t.countAt)) / Math.max(1, t.countUntilAt - t.countAt))));
export const codeRouteProblems = (p: CodeRouteProps, width: (t: string, s: number) => number, expect?: { rounds?: number }): string[] => {
  const out: string[] = []; if (!p.rails === !p.trail) out.push('either rails or a trail under the code'); if (routeFit(p.lines, width) === undefined) out.push('a line of code is too long for the panel'); if (p.lines.length > 5) out.push('at most five lines, or the picture has no room'); fits(out, p.note, ROUTE.noteSize, 460, 'on the panel'); for (const k of p.focus) for (const n of k.lines) if (n < 1 || n > p.lines.length) out.push(`there is no line ${n}`);
  if (p.rails) { const r = p.rails; if (r.names.length !== 3 || r.ridesAt.length !== 3 || r.testsAt.length !== 3) out.push('three stations need three names, three arrivals and three tests'); for (const n of r.names) mono(out, n, 40, 420, 'under its station'); order(out, 'CodeRoute', [['the code', p.codeAt], ['the rails', r.at], ...r.ridesAt.map((a, i): [string, number] => [`station ${i + 1}`, a]), ['the route', r.routeAt], ...r.testsAt.map((a, i): [string, number] => [`test ${i + 1}`, a])]); }
  if (p.trail) { const t = p.trail; order(out, 'CodeRoute', [['the code', p.codeAt], ['the goal', t.goalAt], ['the tools', t.toolsAt], ['the loop', t.loopAt], ['the hidden route', t.hiddenAt], ['the fence', t.fenceAt], ['the limit', t.countAt], ['the last round', t.countUntilAt], ['the tools it needs', t.bagAt], ['the safe place', t.padAt]]); if (!p.lines.some((l) => new RegExp(`\\b${t.max}\\b`).test(l))) out.push(`the code does not say ${t.max}`); if (expect?.rounds !== undefined && roundsAt(t, t.countUntilAt) !== expect.rounds) out.push(`expect rounds: ${expect.rounds}, it is ${roundsAt(t, t.countUntilAt)}`); }
  return [...out, ...bandProblems('CodeRoute', p.tags, p.chips)];
};
export const routeWindows = (p: CodeRouteProps): ActivityWindow[] => [...frameWindows(p), ...(p.rails ? [...p.rails.ridesAt, ...p.rails.testsAt].map((a) => ({ from: a - 24, to: a + 20 })) : []), ...(p.trail ? [{ from: p.trail.loopAt, to: p.trail.loopUntilAt }, { from: p.trail.countAt, to: p.trail.countUntilAt }] : [])];

// ── RouteSigns ───────────────────────────────────────────────────────────────────────────────────────────
export type RouteArt = 'letter' | 'train' | 'guide' | 'summit';
export type RouteSignsProps = Band & { walkAt: number; signsAt: number; signs: Array<{ lines: string[]; at: number; art: RouteArt; name: string; yesAt: number; hints: TextAtK[] }>; paper?: { at: number }; lost?: { at: number } };
export const RSIGNS = { xs: [270, 730, 1190, 1650], ground: [842, 806, 734, 600], sign: { y: 158, w: 408, h: 168, size: 50, line: 62 }, name: { size: 54 }, hint: { size: 40 }, walker: 0.4 } as const;
/** the path climbs from sign to sign up to the summit */
export const signGround = (x: number): number => { const X = [-80, 400, 520, 860, 990, 1310, 1480, 1980], Y = [842, 842, 806, 806, 734, 734, 600, 600], i = Math.max(1, X.findIndex((q) => q >= x)); return lerp(Y[i - 1], Y[i], smooth((x - X[i - 1]) / (X[i] - X[i - 1]))); };
export const rsignProblems = (p: RouteSignsProps): string[] => {
  const out: string[] = []; if (p.signs.length !== 4 || new Set(p.signs.map((s) => s.art)).size !== 4) out.push('four different signs'); for (const s of p.signs) { s.lines.forEach((l) => fits(out, l, RSIGNS.sign.size, RSIGNS.sign.w - 30, 'on the sign')); fits(out, s.name, RSIGNS.name.size, 430, 'under its picture'); for (const h of s.hints) fits(out, h.text, RSIGNS.hint.size, 430, 'under its name'); s.hints.forEach((h, i) => { if (i && h.at <= s.hints[i - 1].at) out.push(`"${h.text}" comes before "${s.hints[i - 1].text}"`); }); }
  order(out, 'RouteSigns', [['the signs', p.signsAt], ...p.signs.flatMap((s): Array<[string, number]> => [[`"${s.lines.join(' ')}"`, s.at], [s.name, s.yesAt]]), ['the lost guide', p.lost?.at]]); if (p.paper && (p.paper.at < p.signs[1].at || p.paper.at + 66 > p.signs[1].yesAt)) out.push(`RouteSigns: the paper is written between "${p.signs[1].lines.join(' ')}" and "${p.signs[1].name}"`); return [...out, ...bandProblems('RouteSigns', p.tags, p.chips)];
};
export const rsignWindows = (p: RouteSignsProps): ActivityWindow[] => [...frameWindows(p), ...p.signs.map((s) => ({ from: s.at - 30, to: s.at + 30 })), ...(p.paper ? [{ from: p.paper.at, to: p.paper.at + 70 }] : []), ...(p.lost ? [{ from: p.lost.at, to: p.lost.at + 120 }] : [])];

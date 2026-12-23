// Lesson 1.4: a bicycle, a van, a truck and a crane. The street, the fleet with its names, the prices, the three questions, the gate, two ways to start, the test on real
// examples. No React. Prices per day, factors, counts of right answers and every position are computed here.
import { interWidth, wrapInter } from '../theme/textWidth';
import { travel, type Level } from './effortModel';
import { bandProblems, type MemoryTag, type NameChip } from './flowShared';
import type { ActivityWindow } from './timeline';

export const VEHICLES = ['bicycle', 'van', 'truck', 'crane'] as const;
export type VehicleKind = (typeof VEHICLES)[number];
export type MailIcon = 'bill' | 'box' | 'back';
type Band = { tags: MemoryTag[]; chips: NameChip[] };
const w = (from: number, len = 20): ActivityWindow => ({ from, to: from + len });
const band = (p: Band): ActivityWindow[] => [...p.tags.map((t) => w(t.at, 34)), ...p.chips.map((c) => w(c.at, 14))];
export const CRANE = { height: 420, reach: 230, tail: 118, mast: 44 } as const;
export const BOX = { x: -171, y: -94, size: 40, step: 45 } as const;
/** height over the ground at size 1 */
export const TALL: Record<VehicleKind, number> = { bicycle: 230, van: 222, truck: 268, crane: 494 };

// ── VehicleStreet ────────────────────────────────────────────────────────────────────────────────────────
export type Trip = { by: 'crane' | 'bicycle'; door: number; at: number; land: number };
export type StreetCard = { title: string; at: number; right: number; time: { value: number; at: number }; cost: { value: number; at: number; over: number } };
export type StreetProps = Band & {
  pile: string; pileAt: number; doors: Array<{ name: string; icon: MailIcon; at: number }>; craneAt: number; /** the crane steps back while the bicycle works */ away?: { at: number; back: number };
  trips: Trip[]; /** the last letter stays on the hook */ hang?: { at: number }; beam?: { at: number; land: number }; stream?: { at: number; every: number; count: number }; cards: StreetCard[]; label?: string;
};
export const STREET = { ground: 740, mast: 196, height: 520, reach: 1610, tail: 100, pile: 440, up: 400, doors: [1190, 1430, 1670], door: { w: 216, h: 250 }, ride: 34, bike: 0.8, letters: 5, card: { y: 772, w: 848, h: 122, gap: 32 } } as const;
const clamp = (t: number) => Math.min(1, Math.max(0, t));
const smooth = (t: number) => { const k = clamp(t); return k * k * (3 - 2 * k); };
/** the hook: x on the street and height over the ground, and which trip hangs on it */
export const hookAt = (p: StreetProps, f: number): { x: number; h: number; trip: number; beam: boolean } => {
  const S = STREET, low = 74, keys: Array<{ f: number; x: number; h: number }> = [{ f: -1e4, x: S.pile, h: S.up }];
  const go = (at: number, land: number, x0: number, h0: number, x1: number, h1: number) => { const L = land - at, lead = Math.max(keys.at(-1)!.f + 1, at - 30); keys.push({ ...keys.at(-1)!, f: lead }, { f: at, x: x0, h: S.up }, { f: at + L * 0.16, x: x0, h: h0 }, { f: at + L * 0.4, x: x0, h: S.up }, { f: at + L * 0.78, x: x1, h: S.up }, { f: land, x: x1, h: h1 }, { f: land + 24, x: x1, h: S.up }); };
  const cr = p.trips.map((t, i) => ({ t, i })).filter((x) => x.t.by === 'crane');
  for (const { t } of cr) go(t.at, t.land, S.pile, low + 60, S.doors[t.door], low);
  if (p.beam) go(p.beam.at, p.beam.land, 800, low, S.doors[1], S.door.h + 74);
  if (p.hang) { const q = keys.at(-1)!; keys.push({ ...q, f: Math.max(q.f + 1, p.hang.at - 60) }, { f: p.hang.at - 24, x: S.pile, h: low + 60 }, { f: p.hang.at + 40, x: 960, h: 240 }); }
  const i = Math.max(0, keys.filter((k) => k.f <= f).length - 1), a = keys[i], b = keys[i + 1] ?? a, k = b === a ? 0 : smooth((f - a.f) / Math.max(1, b.f - a.f));
  const on = cr.find((x) => f >= x.t.at + (x.t.land - x.t.at) * 0.16 && f < x.t.land), hang = p.hang && f >= p.hang.at - 24 ? p.trips.length : undefined;
  return { x: a.x + (b.x - a.x) * k, h: a.h + (b.h - a.h) * k, trip: on?.i ?? hang ?? -1, beam: Boolean(p.beam && f >= p.beam.at + (p.beam.land - p.beam.at) * 0.16 && f < p.beam.land) };
};
/** bicycle trips: the given ones, and the stream */
export const ridesOf = (p: StreetProps): Trip[] => [...p.trips.filter((t) => t.by === 'bicycle'), ...(p.stream ? Array.from({ length: p.stream.count }, (_, i) => ({ by: 'bicycle' as const, door: [2, 0, 1][i % 3], at: p.stream!.at + i * p.stream!.every, land: p.stream!.at + i * p.stream!.every + STREET.ride })) : [])];
/** letters left in the pile. When the bicycle takes over (and when the crane comes back) the same pile starts again; a stream of bicycles empties it */
export const pileLeft = (p: StreetProps, f: number) => {
  const gone = (ts: Trip[]) => ts.filter((t) => f >= (t.by === 'crane' ? t.at + (t.land - t.at) * 0.16 : t.at)).length, back = p.away !== undefined && f >= p.away.back, bike = p.stream !== undefined || (p.away !== undefined && f >= p.away.at);
  return Math.max(0, STREET.letters - (back ? (p.hang && f >= p.hang.at - 24 ? 1 : 0) : gone(bike ? ridesOf(p) : p.trips.filter((t) => t.by === 'crane'))));
};
export const streetProblems = (p: StreetProps, expect?: { cheaper?: number }): string[] => {
  const out: string[] = [], cr = p.trips.filter((t) => t.by === 'crane');
  if (interWidth(p.pile, 42, 700) > 260) out.push(`"${p.pile}" does not fit over the letters: shorten it`);
  for (const d of p.doors) if (interWidth(d.name, 42, 700) > STREET.door.w - 24) out.push(`"${d.name}" does not fit on its door: shorten it`);
  for (const c of p.cards) if (interWidth(c.title, 40, 700) > 440) out.push(`"${c.title}" does not fit on its card: shorten it`);
  p.trips.forEach((t, i) => { if (!p.doors[t.door]) out.push(`trip ${i + 1}: there is no door ${t.door + 1}`); if (t.at < p.pileAt || (t.by === 'crane' && t.at < p.craneAt + 20)) out.push(`trip ${i + 1} starts before everything is there`); if (t.land < t.at + (t.by === 'crane' ? 60 : 16)) out.push(`trip ${i + 1} is too short to be seen`); });
  cr.forEach((t, i) => { if (i && t.at < cr[i - 1].land + 30) out.push('the crane starts its next trip before the hook is back'); });
  if (expect?.cheaper !== undefined && !(p.cards.length === 2 && p.cards[expect.cheaper].cost.value < p.cards[1 - expect.cheaper].cost.value)) out.push('expect cheaper: it is not');
  return [...out, ...bandProblems('VehicleStreet', p.tags, p.chips)];
};
export const streetWindows = (p: StreetProps): ActivityWindow[] => [w(0), w(p.pileAt, 40), ...p.doors.map((d) => w(d.at)), w(p.craneAt, 34), ...p.trips.map((t) => ({ from: t.at, to: t.land + 14 })), ...(p.away ? [w(p.away.at), w(p.away.back)] : []), ...(p.hang ? [w(p.hang.at - 40, 80)] : []), ...(p.beam ? [{ from: p.beam.at, to: p.beam.land }] : []), ...(p.stream ? [w(p.stream.at, p.stream.every * p.stream.count + STREET.ride)] : []), ...p.cards.flatMap((c) => [w(c.at), w(c.right), w(c.time.at, 40), w(c.cost.at, c.cost.over)]), ...band(p)];

// ── VehicleFleet ─────────────────────────────────────────────────────────────────────────────────────────
export type FleetItem = { kind: VehicleKind; load: string; loadAt: number; name: string; at: number; model?: string; modelAt?: number; gist?: string; gistAt?: number };
export type FleetProps = Band & { items: FleetItem[]; claude: boolean; date?: { text: string; at: number }; pulses: number[] };
export const FLEET = { x0: 312, step: 432, ground: 630, s: { bicycle: 1.16, van: 0.98, truck: 0.86, crane: 0.9 }, plate: { y: 672, w: 404, h: 92 }, gist: { y: 806, size: 40, line: 50 } } as const;
export const fleetX = (i: number) => FLEET.x0 + i * FLEET.step;
/** as few lines as fit, then as even as possible (no single word on the last line) */
export const gistLines = (t: string) => { const S = FLEET.gist.size, n = wrapInter(t, S, FLEET.plate.w, 600).length; let w = FLEET.plate.w; while (w > 80 && wrapInter(t, S, w - 8, 600).length === n && wrapInter(t, S, w - 8, 600).every((l) => interWidth(l, S, 600) <= w - 8)) w -= 8; return wrapInter(t, S, w, 600); };
export const fleetProblems = (p: FleetProps): string[] => {
  const out: string[] = [];
  p.items.forEach((x, i) => {
    for (const t of [x.name, x.load, ...(x.model ? [x.model] : [])]) if (interWidth(t, 50, 700) > FLEET.plate.w - 24) out.push(`"${t}" does not fit under its vehicle: shorten it`);
    if (x.gist && (gistLines(x.gist).length > 2 || gistLines(x.gist).some((l) => interWidth(l, FLEET.gist.size, 600) > FLEET.plate.w))) out.push(`"${x.gist}" is longer than two lines: shorten it`);
    if (x.at < x.loadAt) out.push(`the ${x.kind} comes before its load`);
    if (x.modelAt !== undefined && x.modelAt < x.at + 20) out.push(`"${x.model}" comes before the ${x.kind} is there`);
    if (i && x.at < p.items[i - 1].at) out.push(`the ${x.kind} does not come after the ${p.items[i - 1].kind}`);
  });
  return [...out, ...bandProblems('VehicleFleet', p.tags, p.chips)];
};
export const fleetWindows = (p: FleetProps): ActivityWindow[] => [w(0), ...p.items.flatMap((x) => [w(x.loadAt, 24), w(x.at, 30), ...(x.modelAt !== undefined ? [w(x.modelAt, 60)] : []), ...(x.gistAt !== undefined ? [w(x.gistAt)] : [])]), ...(p.date ? [w(p.date.at)] : []), ...p.pulses.map((a) => w(a, 44)), ...band(p)];

// ── PriceBars ────────────────────────────────────────────────────────────────────────────────────────────
export type PriceRow = { kind: VehicleKind; name: string; /** cents per million tokens */ input: number; output: number; from: boolean; at: number };
export type PriceProps = Band & { rows: PriceRow[]; unit: string; date: { text: string; at: number; pulses: number[] }; outputAt: number; factor: { at: number; over: number }; day: { oneAt: number; manyAt: number; questions: number; tokens: number; label: string; until: number } };
export const PRICE = { y: 304, step: 154, name: 316, bar: { x: 640, w: 640, h: 56 }, input: 1500, output: 1824, head: 196 } as const;
export const usd = (cents: number) => { const d = cents / 100; return `$${d >= 100 ? Math.round(d).toString().replace(/\B(?=(\d{3})+$)/g, ',') : d % 1 ? d.toFixed(2) : String(d)}`; };
export const barOf = (p: PriceProps, cents: number) => (cents / Math.max(...p.rows.map((r) => r.input))) * PRICE.bar.w;
export const factorOf = (p: PriceProps) => p.rows.at(-1)!.input / p.rows[0].input;
/** cents for `n` questions, input tokens only */
export const dayCents = (p: PriceProps, r: PriceRow, n: number) => (r.input * p.day.tokens * n) / 1e6;
export const priceProblems = (p: PriceProps, expect?: { factor?: number; out_times?: number; day?: number[] }): string[] => {
  const out: string[] = [];
  for (const r of p.rows) if (interWidth(r.name, 46, 700) > PRICE.bar.x - PRICE.name - 16) out.push(`"${r.name}" does not fit before its bar: shorten it`);
  p.rows.forEach((r, i) => { if (i && (r.at <= p.rows[i - 1].at || r.input < p.rows[i - 1].input)) out.push(`"${r.name}": from the cheapest to the most expensive, one after the other`); });
  if (p.outputAt < p.rows.at(-1)!.at + 14 || p.factor.at < p.outputAt || p.day.oneAt < p.factor.at + p.factor.over || p.day.manyAt < p.day.oneAt + 20 || p.day.until < p.day.manyAt + 40) out.push('first the prices, then output, the factor, one question, many questions');
  if (p.rows.some((r) => dayCents(p, r, 1) >= 1)) out.push('one question costs a cent or more: "under 1 cent" would be wrong');
  if (expect?.factor !== undefined && Math.abs(expect.factor - factorOf(p)) > 1e-6) out.push(`expect factor: ${expect.factor}, it is ${factorOf(p)}`);
  if (expect?.out_times !== undefined) for (const r of p.rows) if (Math.abs(r.output / r.input - expect.out_times) > 1e-6) out.push(`expect out_times: "${r.name}" is ${r.output / r.input}`);
  expect?.day?.forEach((d, i) => { const is = p.rows[i] ? dayCents(p, p.rows[i], p.day.questions) / 100 : NaN; if (Math.abs(is - d) > 1e-6) out.push(`expect day: row ${i + 1} $${d}, it is $${is}`); });
  return [...out, ...bandProblems('PriceBars', p.tags, p.chips)];
};
export const priceWindows = (p: PriceProps): ActivityWindow[] => [w(0), ...p.rows.map((r) => w(r.at, 30)), w(p.outputAt, 40), w(p.factor.at, p.factor.over), w(p.day.oneAt), w(p.day.manyAt, 50), w(p.day.until), w(p.date.at), ...p.date.pulses.map((a) => w(a, 44)), ...band(p)];

// ── ThreeCorners ─────────────────────────────────────────────────────────────────────────────────────────
export const CORNERS = ['quality', 'speed', 'cost'] as const;
export type CornerId = (typeof CORNERS)[number];
export type CornersProps = Band & { center: string; askAt: number; corners: Record<CornerId, { name: string; q: string; at: number; qAt: number }>; decideAt: number; jobs: Array<{ text: string; corner: CornerId; at: number; land: number }> };
export const TRI = { quality: { x: 960, y: 290 }, speed: { x: 480, y: 800 }, cost: { x: 1440, y: 800 }, card: { w: 740, h: 188 }, mid: { x: 960, y: 612 }, job: { w: 462, h: 104 }, seat: { quality: { x: 1588, y: 290 }, speed: { x: 344, y: 616 }, cost: { x: 1590, y: 616 } } } as const;
export const cornersProblems = (p: CornersProps): string[] => {
  const out: string[] = [];
  for (const id of CORNERS) { const c = p.corners[id]; if (interWidth(c.q, 42, 600) > TRI.card.w - 60) out.push(`"${c.q}" does not fit on its card: shorten it`); if (c.at < p.askAt + 10 || c.qAt < c.at) out.push(`"${c.name}" comes too early`); }
  p.jobs.forEach((j, i) => { if (interWidth(j.text, 44, 700) > TRI.job.w - 40) out.push(`"${j.text}" does not fit: shorten it`); if (j.land < j.at + 8) out.push(`"${j.text}" must be seen in the middle first`); if (i && j.at < p.jobs[i - 1].land + 18) out.push(`"${j.text}" comes before "${p.jobs[i - 1].text}" is at its corner`); if (p.jobs.findIndex((x) => x.corner === j.corner) !== i) out.push(`two jobs at "${j.corner}"`); });
  return [...out, ...bandProblems('ThreeCorners', p.tags, p.chips)];
};
export const cornersWindows = (p: CornersProps): ActivityWindow[] => [w(0, 30), w(p.askAt, 34), ...CORNERS.flatMap((id) => [w(p.corners[id].at), w(p.corners[id].qAt)]), w(p.decideAt, 60), ...p.jobs.flatMap((j) => [w(j.at), w(j.land, 26)]), ...band(p)];

// ── RuleGate ─────────────────────────────────────────────────────────────────────────────────────────────
export type GateProps = Band & { gateAt: number; sign: string; signAt: number; rule: string; ruleAt: number; names: [string, string, string]; arriveAt: number; stops: [number, number]; passAt: number; later: { text: string; at: number }; label: string };
export const GATE = { ground: 780, post: 1110, arm: 316, armY: 160, s: 0.84, wait: [606, 268], end: 1590, start: -300, drive: 46, sign: { x: 1080, y: 330, w: 640, h: 190 } } as const;
export const gateProblems = (p: GateProps): string[] => {
  const out: string[] = [];
  if (interWidth(p.rule, 62, 700) > GATE.sign.w - 60) out.push(`"${p.rule}" does not fit on the sign: shorten it`);
  for (const n of p.names) if (interWidth(n, 64, 700) > 330) out.push(`"${n}" does not fit on a wagon: shorten it`);
  if (p.arriveAt < p.gateAt || p.stops[0] < Math.max(p.arriveAt + 40, p.ruleAt) || p.stops[1] < p.stops[0] || p.passAt < p.stops[1] + 20) out.push('first the gate, the rule, the models that must stop, then the one that may pass');
  return [...out, ...bandProblems('RuleGate', p.tags, p.chips)];
};
export const gateWindows = (p: GateProps): ActivityWindow[] => [w(0), w(p.gateAt, 24), w(p.signAt), w(p.ruleAt), w(p.arriveAt, 54), w(p.stops[0], 30), w(p.stops[1], 30), w(p.passAt, GATE.drive + 30), w(p.later.at), ...band(p)];

// ── TwoStarts ────────────────────────────────────────────────────────────────────────────────────────────
export type StartPath = { when: string; whenAt: number; then: string; thenAt: number; until: number };
export type StartsProps = Band & { ends: [string, string]; paths: StartPath[]; moves: Array<{ to: number; at: number; fresh: boolean }>; marks: Array<{ at: number; is: 'test' | 'ok' | 'fail'; until: number }>; dial?: { at: number; from: Level; to: Level; turnAt: number; ghost?: { to: number; at: number } }; pulses: number[] };
export const STARTS = { x: 96, w: 420, gap: 16, base: 852, first: 96, rise: 74, s: { bicycle: 0.72, van: 0.66, truck: 0.62, crane: 0.52 }, hop: 26, text: { x: 96, when: 52, then: 82, w: 1000 } } as const;
export const stepTop = (i: number) => STARTS.base - STARTS.first - i * STARTS.rise;
export const stepX = (i: number) => STARTS.x + i * (STARTS.w + STARTS.gap) + STARTS.w / 2;
export const pinY = (i: number) => stepTop(i) - TALL[VEHICLES[i]] * STARTS.s[VEHICLES[i]] - 16;
export const startsProblems = (p: StartsProps): string[] => {
  const out: string[] = [];
  p.paths.forEach((x, i) => { if (interWidth(x.when, STARTS.text.when, 700) > STARTS.text.w || interWidth(x.then, STARTS.text.then, 700) > STARTS.text.w) out.push(`"${x.when} / ${x.then}" does not fit: shorten it`); if (i && x.whenAt < p.paths[i - 1].until) out.push(`"${x.when}" comes before the first way has gone`); });
  p.moves.forEach((m, i) => { const q = p.moves[i - 1]; if (q && m.at < q.at + STARTS.hop) out.push('the marker moves before its last move has ended'); if (q && !m.fresh && Math.abs(m.to - q.to) !== 1) out.push('the marker goes one step at a time'); });
  if (p.dial && p.paths.some((x) => x.until > p.dial!.at)) out.push('the dial comes before the text has gone');
  return [...out, ...bandProblems('TwoStarts', p.tags, p.chips)];
};
export const startsWindows = (p: StartsProps): ActivityWindow[] => [w(0, 40), ...p.paths.flatMap((x) => [w(x.whenAt), w(x.thenAt)]), ...p.moves.map((m) => w(m.at, STARTS.hop)), ...p.marks.map((m) => ({ from: m.at, to: m.is === 'test' ? m.until : m.at + 20 })), ...(p.dial ? [w(p.dial.at), w(p.dial.turnAt, 30), ...(p.dial.ghost ? [w(p.dial.ghost.at, 30)] : [])] : []), ...p.pulses.map((a) => w(a, 44)), ...band(p)];
export const dialAt = (p: StartsProps, f: number, no: (l: Level) => number) => (p.dial ? travel([{ to: no(p.dial.from), at: p.dial.at }, { to: no(p.dial.to), at: p.dial.turnAt }], f, 30) : 0);

// ── ModelTest ────────────────────────────────────────────────────────────────────────────────────────────
export type TestSide = { name: string; kind: VehicleKind; at: number; runAt: number; over: number; /** wrong answers per row of 20 */ wrong: number[]; time?: number; cost?: number; gone?: { text: string; at: number } };
export type TestProps = Band & {
  few?: { at: number; ask: string; tickAt: number; happyAt: number; noAt: number; mark: string }; collect?: { at: number; text: string; answersAt: number; answers: string }; sides: [TestSide, TestSide];
  rows: string[]; countAt: number; meters?: { timeAt: number; costAt: number }; flag?: { row: number; at: number; text: string }; winner?: { side: number; at: number; text: string }; pulses: number[]; label: string;
};
export const TEST = { cols: 20, rows: 5, panel: { x: [96, 984], y: 164, w: 840, h: 690 }, big: { x: 320, y: 330, cell: 64 }, meter: { x: 190, w: 560 } } as const;
export const gridOf = (p: TestProps) => (p.rows.length ? { x: 196, y: 164, cell: 31, line: 60 } : { x: 40, y: 146, cell: 38, line: 38 });
export const rightOf = (s: TestSide) => TEST.cols * TEST.rows - s.wrong.reduce((a, b) => a + b, 0);
/** wrong ones are spread over their row, the same on every render */
export const isWrong = (s: TestSide, row: number, col: number) => { const n = s.wrong[row] ?? 0; for (let i = 0; i < n; i++) if ((i * 7 + 4 + row * 5) % TEST.cols === col) return true; return false; };
export const testProblems = (p: TestProps, expect?: { right?: [number, number] }): string[] => {
  const out: string[] = [], g = gridOf(p);
  if (p.rows.length && p.rows.length !== TEST.rows) out.push(`rows: give ${TEST.rows} names, or none`);
  for (const r of p.rows) if (interWidth(r, 34, 600) > g.x - 40) out.push(`"${r}" does not fit beside its row: shorten it`);
  for (const s of p.sides) { if (interWidth(s.name, 48, 700) > 560) out.push(`"${s.name}" does not fit: shorten it`); if (s.runAt < s.at) out.push(`"${s.name}" is tested before it is there`); if (p.countAt < s.runAt + s.over && !p.rows.length) out.push('the count comes before the test has ended'); if (p.meters && (s.time === undefined || s.cost === undefined)) out.push(`"${s.name}" needs time and cost for the meters`); }
  if (p.few && (p.few.happyAt < p.few.tickAt + 20 || p.few.noAt < p.few.happyAt)) out.push('few: first the ticks, then the smile, then "no"');
  if (p.collect && p.sides.some((s) => s.at < p.collect!.at + 40)) out.push('the models come before the examples');
  if (p.flag && (p.sides[1].wrong[p.flag.row] ?? 0) <= (p.sides[0].wrong[p.flag.row] ?? 0)) out.push('flag: this row did not get worse');
  if (p.winner && !((p.sides[p.winner.side].cost ?? 1) < (p.sides[1 - p.winner.side].cost ?? 0) && rightOf(p.sides[p.winner.side]) >= rightOf(p.sides[1 - p.winner.side]))) out.push('the winner must be as good and cheaper');
  expect?.right?.forEach((n, i) => { if (rightOf(p.sides[i]) !== n) out.push(`expect right: "${p.sides[i].name}" ${n}, it is ${rightOf(p.sides[i])}`); });
  return [...out, ...bandProblems('ModelTest', p.tags, p.chips)];
};
export const testWindows = (p: TestProps): ActivityWindow[] => [w(0), ...(p.few ? [w(p.few.at, 30), w(p.few.tickAt, 40), w(p.few.happyAt), w(p.few.noAt)] : []), ...(p.collect ? [w(p.collect.at, 60), w(p.collect.answersAt, 40)] : []), ...p.sides.flatMap((s) => [w(s.at, 30), w(s.runAt, s.over), ...(s.gone ? [w(s.gone.at)] : [])]), w(p.countAt), ...(p.meters ? [w(p.meters.timeAt, 40), w(p.meters.costAt, 40)] : []), ...(p.flag ? [w(p.flag.at, 30)] : []), ...(p.winner ? [w(p.winner.at, 30)] : []), ...p.pulses.map((a) => w(a, 44)), ...band(p)];

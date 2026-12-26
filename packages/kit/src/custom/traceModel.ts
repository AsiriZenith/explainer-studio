// Lesson 5.7: reading a trace. A hotel that says "fully booked" with twelve free rooms; a package that takes the wrong truck and its tracking page; the page becomes a trace; the trace of the hotel; a function that prints it; who may read it; the way up from the wrong answer; typical signs; one window lights up.
// No React. Where the truck is, how many rooms are free, which step was the first wrong one, what the code prints: all computed here.
import { bandProblems, lerp, type MemoryTag, type NameChip } from './flowShared';
import { clamp01, fits, frameWindows, mono, order, type TextAtK } from './keyModel';
import { codeFit, type CodeFocus } from './crossModel';
import type { ActivityWindow } from './timeline';

type Band = { tags: MemoryTag[]; chips: NameChip[] };
type P2 = { x: number; y: number };
const windowsOf = (...xs: Array<[number, number]>): ActivityWindow[] => xs.map(([from, to]) => ({ from, to }));

// ── the hotel ────────────────────────────────────────────────────────────────────────────────────────────
export const HOUSE12 = { x: 1010, y: 150, w: 814, ground: 868, sign: { y: 206, h: 76, size: 54 }, win: { x: 1052, y: 266, w: 150, h: 104, sx: 193, sy: 134 }, desk: { x: 1052, y: 684, w: 316, h: 132 }, door: { x: 1510, y: 676, w: 176 } } as const;
export const ROOMS = 12;
export const windowAt = (i: number): P2 => ({ x: HOUSE12.win.x + (i % 4) * HOUSE12.win.sx, y: HOUSE12.win.y + Math.floor(i / 4) * HOUSE12.win.sy });
const STEP = 5;
/** the frame on which window i shows "free" */
export const freeFrame = (at: number, i: number) => at + STEP * i;
/** how many free rooms are counted at frame f */
export const freeCount = (at: number, f: number): number => Array.from({ length: ROOMS }, (_, i) => i).filter((i) => f >= freeFrame(at, i)).length;

export type RoomsFreeProps = Band & { sign: string; at: number; agentAt: number; ask: TextAtK; answer: TextAtK; leaveAt: number; managerAt: number; plan: string; free: TextAtK; count: string; teamAt: number; knobs: TextAtK[]; tries: TextAtK[]; sameAt: number; wayAt: number; unseen: TextAtK };
export const FREE = { ask: 50, plan: { x: 590, y: 168, w: 380, h: 600 }, panel: { x: 110, y: 470, w: 800, h: 400 } } as const;
export const freeProblems = (p: RoomsFreeProps): string[] => {
  const out: string[] = []; fits(out, p.sign, HOUSE12.sign.size, 420, 'on the hotel'); fits(out, p.ask.text, FREE.ask, 560, 'in the bubble'); fits(out, p.answer.text, FREE.ask, 560, 'in the bubble'); fits(out, p.free.text, 42, 130, 'in a window'); fits(out, p.count, 44, 330, 'on the plan'); fits(out, p.plan, 48, 320, 'on the plan'); for (const k of p.knobs) fits(out, k.text, 48, 330, 'under the knob'); for (const t of p.tries) fits(out, t.text, 44, 640, 'on the prompt'); fits(out, p.unseen.text, 60, 790, 'beside the paper'); if (p.knobs.length !== 2) out.push('two knobs'); if (p.tries.length !== 2) out.push('two tries');
  order(out, 'RoomsFree', [['the hotel', p.at], ['the agent', p.agentAt], ['the question', p.ask.at], ['the answer', p.answer.at], ['the way out', p.leaveAt], ['the manager', p.managerAt], ['the free rooms', p.free.at], ['the team', p.teamAt], ...p.knobs.map((k): [string, number] => [k.text, k.at]), ...p.tries.map((k): [string, number] => [k.text, k.at]), ['the same answer', p.sameAt], ['the way', p.wayAt], ['nobody looked', p.unseen.at]]); return [...out, ...bandProblems('RoomsFree', p.tags, p.chips)];
};
export const freeWindows = (p: RoomsFreeProps): ActivityWindow[] => [...frameWindows(p, 40), ...windowsOf([p.free.at, p.free.at + STEP * ROOMS + 16], [p.leaveAt, p.leaveAt + 90])];

export type LastWindowProps = Band & { sign: string; at: number; ask: TextAtK; call: TextAtK; okAt: number; answer: TextAtK; viewAt: number; inAt: number; left: { text: string; at: number }; truckAt: number };
/** free rooms after one guest has moved in */
export const roomsLeft = (p: Pick<LastWindowProps, 'left'>, f: number) => (f >= p.left.at ? ROOMS - 1 : ROOMS);
export const lastWindowProblems = (p: LastWindowProps): string[] => {
  const out: string[] = []; fits(out, p.sign, HOUSE12.sign.size, 420, 'on the hotel'); fits(out, p.ask.text, FREE.ask, 560, 'in the bubble'); fits(out, p.answer.text, FREE.ask, 560, 'in the bubble'); mono(out, p.call.text, 42, 700, 'on the tool call'); fits(out, p.left.text, 50, 400, 'on the card'); if (/\d{4}/.test(p.call.text)) out.push('no real year on the screen: write "this year"');
  order(out, 'LastWindow', [['the hotel', p.at], ['the question', p.ask.at], ['the call', p.call.at], ['its ✓', p.okAt], ['the answer', p.answer.at], ['the garden', p.viewAt], ['the guest', p.inAt], ['the rooms left', p.left.at], ['the truck', p.truckAt]]); return [...out, ...bandProblems('LastWindow', p.tags, p.chips)];
};
export const lastWindowWindows = (p: LastWindowProps): ActivityWindow[] => [...frameWindows(p, 40), ...windowsOf([p.truckAt, p.truckAt + 170])];

// ── the way of the package ───────────────────────────────────────────────────────────────────────────────
export const MAP = { shop: { x: 190, y: 560 }, center: { x: 560, y: 610 }, north: { x: 790, y: 236 }, home: { x: 850, y: 836 }, list: { x: 1190, y: 150, w: 650, h: 716, head: 104, size: 46 } } as const;
const q2 = (a: P2, b: P2, m: P2, n = 24): P2[] => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return { x: u * u * a.x + 2 * u * t * m.x + t * t * b.x, y: u * u * a.y + 2 * u * t * m.y + t * t * b.y }; });
/** the four roads: to the sorting center, the wrong one to the north, the long way back, and the right one it never took */
export const ROADS = { first: q2(MAP.shop, MAP.center, { x: 370, y: 500 }), wrong: q2(MAP.center, MAP.north, { x: 560, y: 360 }), back: q2(MAP.north, { x: 988, y: 836 }, { x: 1230, y: 480 }), right: q2(MAP.center, MAP.home, { x: 620, y: 800 }) } as const;
export const roadLength = (r: readonly P2[]) => r.slice(1).reduce((s, p, i) => s + Math.hypot(p.x - r[i].x, p.y - r[i].y), 0);
/** the point after a share t of the road, and the direction there */
export const onRoad = (r: readonly P2[], t: number): P2 & { dx: number; dy: number } => {
  let left = clamp01(t) * roadLength(r);
  for (let i = 1; i < r.length; i++) { const a = r[i - 1], b = r[i], d = Math.hypot(b.x - a.x, b.y - a.y); if (left <= d || i === r.length - 1) { const u = d ? Math.min(1, left / d) : 0; return { x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), dx: b.x - a.x, dy: b.y - a.y }; } left -= d; }
  return { ...r[0], dx: 1, dy: 0 };
};
export type ParcelStop = { day: string; text: string; at: number };
export type ParcelMapProps = Band & { at: number; due: TextAtK; today: TextAtK; call: TextAtK; driver: TextAtK; openAt: number; title: string; stops: ParcelStop[]; cities: { center: string; north: string; home: string }; southAt: number; wrongAt: number };
type Trip = { road: keyof typeof ROADS; from: number; to: number };
/** three trips: every one ends when the next line of the tracking page is there */
export const tripsOf = (p: Pick<ParcelMapProps, 'stops'>): Trip[] => { const s = p.stops; return [{ road: 'first', from: s[0].at + 16, to: s[1].at + 20 }, { road: 'wrong', from: s[1].at + 34, to: s[2].at + 40 }, { road: 'back', from: s[3].at - 10, to: s[4].at + 46 }]; };
export const tripK = (t: Trip, f: number) => { const u = clamp01((f - t.from) / Math.max(1, t.to - t.from)); return u * u * (3 - 2 * u); };
/** where the truck is at frame f; it never jumps, because every road begins where the last one ends */
export const truckAt = (p: Pick<ParcelMapProps, 'stops'>, f: number) => { const ts = tripsOf(p), i = ts.reduce((q, t, j) => (f >= t.from ? j : q), 0); return { ...onRoad(ROADS[ts[i].road], tripK(ts[i], f)), road: ts[i].road }; };
export const parcelProblems = (p: ParcelMapProps): string[] => {
  const out: string[] = [], L = MAP.list; if (p.stops.length !== 5) return ['five lines on the tracking page']; for (const s of p.stops) { fits(out, s.text, L.size, 390, 'on the tracking page'); fits(out, s.day, L.size, 110, 'as a day'); } fits(out, p.title, 52, 420, 'over the list'); for (const d of [p.due.text, p.today.text]) fits(out, d, 92, 260, 'on the calendar'); fits(out, p.call.text, 48, 620, 'in the bubble'); fits(out, p.driver.text, 48, 560, 'in the bubble'); for (const n of Object.values(p.cities)) fits(out, n, 42, 330, 'on the map');
  order(out, 'ParcelMap', [['the street', p.at], ['the day', p.due.at], ['today', p.today.at], ['the call', p.call.at], ['the driver', p.driver.at], ['the page', p.openAt], ...p.stops.slice(0, 3).map((s): [string, number] => [s.text, s.at]), ['the south', p.southAt], ['the wrong truck', p.wrongAt], ...p.stops.slice(3).map((s): [string, number] => [s.text, s.at])]);
  tripsOf(p).forEach((t, i, a) => { if (t.to <= t.from) out.push(`trip ${i + 1} has no time`); if (i && t.from < a[i - 1].to) out.push(`trip ${i + 1} starts before trip ${i} has ended`); }); return [...out, ...bandProblems('ParcelMap', p.tags, p.chips)];
};
export const parcelWindows = (p: ParcelMapProps): ActivityWindow[] => [...frameWindows(p, 36), ...windowsOf(...tripsOf(p).map((t): [number, number] => [t.from, t.to]))];

// ── the page becomes a trace ─────────────────────────────────────────────────────────────────────────────
export type StepKind = 'message' | 'write' | 'call' | 'result' | 'answer';
export type TraceNamesProps = Band & { at: number; title: { name: string; at: number; then: { name: string; at: number } }; unit: { name: string; then: string; at: number }; rows: Array<{ from: string; to: string; kind: StepKind; at: number }>; time: { at: number; values: string[] }; cost: { at: number; values: string[] }; toy: string; doorAt: number; blame: TextAtK; upAt: number; stopRow: number };
export const NAMES = { x: 96, y: 150, w: 1090, head: 110, row: 119, size: 47, sum: 36, door: { x: 1560, ground: 868 } } as const;
export const traceNamesProblems = (p: TraceNamesProps): string[] => {
  const out: string[] = [], n = p.rows.length; if (n !== 5) out.push('five lines'); if (p.rows[n - 1]?.kind !== 'answer') out.push('the last line is the answer'); if (p.time.values.length !== n || p.cost.values.length !== n) out.push('a time and a cost for every line'); if (p.stopRow < 1 || p.stopRow >= n) out.push('the reason is further up than the answer');
  for (const r of p.rows) { fits(out, r.from, NAMES.size, 600, 'on the line'); fits(out, r.to, NAMES.size, 600, 'on the line'); } for (const t of [p.title.name, p.title.then.name]) fits(out, t, 58, 480, 'over the list'); for (const t of [p.unit.name, p.unit.then]) fits(out, t, 44, 260, 'over the list'); for (const v of [...p.time.values, ...p.cost.values]) if (v) mono(out, v, NAMES.sum, 140, 'beside the line'); fits(out, p.toy, 38, 260, 'over the numbers'); fits(out, p.blame.text, 48, 420, 'in the bubble');
  order(out, 'TraceNames', [['the page', p.at], ['its real name', p.title.then.at], ['the steps', p.unit.at], ...p.rows.slice(0, 4).map((r): [string, number] => [r.to, r.at]), ['the time', p.time.at], ['the cost', p.cost.at], ['the answer', p.rows[4]?.at], ['the blame', p.blame.at], ['the way up', p.upAt]]); return [...out, ...bandProblems('TraceNames', p.tags, p.chips)];
};
export const traceNamesWindows = (p: TraceNamesProps): ActivityWindow[] => frameWindows(p, 40);

// ── the trace of the hotel ───────────────────────────────────────────────────────────────────────────────
export type Verdict = 'ok' | 'fail';
export type HotelLine = { kind: StepKind; text: string; then?: string; at: number };
export type TraceLensProps = Band & { at: number; lines: HotelLine[]; lens: { text: string; ask: string; at: number; showAt: number }; emptyAt: number; guess: TextAtK; firstAt: number; whyAt: number; prompt: string; date: TextAtK & { landAt: number }; fixAt: number };
export const LENS = { x: 96, y: 156, w: 1150, h: 150, step: 182, size: 48, side: { x: 1300, w: 524 } } as const;
/** the first line, from the top, that was not reasonable */
export const firstWrong = (verdicts: readonly Verdict[]): number => verdicts.indexOf('fail');
export const lensProblems = (p: TraceLensProps): string[] => {
  const out: string[] = []; if (p.lines.length !== 4) return ['four lines']; for (const l of p.lines) for (const t of [l.text, l.then]) if (t) (l.kind === 'call' || l.kind === 'result' ? mono : fits)(out, t, LENS.size, 860, 'on the line'); if (p.lines[1].kind !== 'call') out.push('line 2 is the call of the tool'); if (p.lines[2].text !== '[ ]') out.push('the tool answers with an empty list: [ ]'); fits(out, p.lens.text, 62, 330, 'under the lens'); fits(out, p.lens.ask, 62, 330, 'under the lens'); fits(out, p.guess.text, 46, 470, 'in the bubble'); fits(out, p.prompt, 44, 400, 'on the prompt'); fits(out, p.date.text, 50, 420, 'on the card');
  for (const t of [p.lens.text, p.date.text, ...p.lines.flatMap((l) => [l.text, l.then ?? ''])]) if (/\b(19|20)\d\d\b/.test(t)) out.push(`"${t}": no real year on the screen`); if (!p.lines[1].text.includes(p.lens.text)) out.push(`line 2 must say "${p.lens.text}"`); if (p.lines[1].then?.includes(p.lens.text)) out.push('after the repair line 2 must say something else');
  order(out, 'TraceLens', [['the trace', p.at], ['line 1', p.lines[0].at], ['line 2', p.lines[1].at], ['the lens', p.lens.at], ['what it shows', p.lens.showAt], ['line 3', p.lines[2].at], ['nothing', p.emptyAt], ['line 4', p.lines[3].at], ['the guess', p.guess.at], ['the first wrong step', p.firstAt], ['why', p.whyAt], ['the card', p.date.at], ['its place', p.date.landAt], ['the repair', p.fixAt]]); return [...out, ...bandProblems('TraceLens', p.tags, p.chips)];
};
export const lensWindows = (p: TraceLensProps): ActivityWindow[] => frameWindows(p, 40);

// ── the code that prints it ──────────────────────────────────────────────────────────────────────────────
/** the labels and what stands behind them, read out of the print calls */
export const printsOf = (lines: readonly string[]): Array<{ label: string; args: string[] }> => { const t = lines.join('\n').replace(/\n\s+/g, ' '); return [...t.matchAll(/print\("(\w+)\s*",\s*([^)]*)\)/g)].map((m) => ({ label: m[1], args: m[2].split(',').map((s) => s.trim().replace(/^\w+\./, '')) })); };
export type SlipRow = { text: string; note?: string; at: number };
export type TraceCodeProps = Band & { lines: string[]; at: number; focus: CodeFocus[]; passAt: number; slips: Array<{ label: string; at: number; rows: SlipRow[] }>; count: TextAtK; note: TextAtK };
export const TCODE = { code: { x: 66, y: 150, w: 1350, pad: 24 }, sizes: [35, 34], lineH: 1.56, roll: { x: 1476, w: 372, top: 330, size: 36, row: 47 }, note: 40 } as const;
/** the height of the paper that has come out at frame f */
export const rollLength = (p: Pick<TraceCodeProps, 'slips'>, f: number): number => p.slips.reduce((h, s) => h + 58 * clamp01((f - s.at) / 12) + s.rows.reduce((q, r) => q + TCODE.roll.row * clamp01((f - r.at) / 10), 0) + 16 * clamp01((f - s.at) / 12), 0);
export const traceCodeProblems = (p: TraceCodeProps): string[] => {
  const out: string[] = [], pr = printsOf(p.lines); if (p.lines.length > 14) out.push('at most 14 lines'); if (codeFit(p.lines, TCODE.code.w, TCODE.sizes) === undefined) out.push('a line of code is too long for the panel'); for (const k of p.focus) for (const n of k.lines) if (!p.lines[n - 1]) out.push(`there is no line ${n}`);
  if (pr.map((x) => x.label).join() !== p.slips.map((s) => s.label).join()) out.push(`the code prints ${pr.map((x) => x.label).join(', ')}, the paper shows ${p.slips.map((s) => s.label).join(', ')}`); else pr.forEach((x, i) => { if (x.args.length !== p.slips[i].rows.length) out.push(`${x.label} prints ${x.args.length} values (${x.args.join(', ')}), the paper shows ${p.slips[i].rows.length}`); });
  for (const s of p.slips) for (const r of s.rows) { const w = [...r.text].length * 0.6 * TCODE.roll.size + (r.note ? [...r.note].length * 0.56 * 32 + 16 : 0); if (w > TCODE.roll.w - 56) out.push(`"${r.text}" does not fit on the paper: shorten it`); } if (rollLength(p, 1e6) > 560) out.push('the paper is too long'); fits(out, p.note.text, TCODE.note, 1300, 'under the code'); fits(out, p.count.text, 44, 300, 'over the code');
  order(out, 'TraceCode', [['the code', p.at], ['the steps pass', p.passAt], ...p.slips.flatMap((s): Array<[string, number]> => [[s.label, s.at], ...s.rows.map((r): [string, number] => [`${s.label}: ${r.text}`, r.at])]), ['the count', p.count.at]]); return [...out, ...bandProblems('TraceCode', p.tags, p.chips)];
};
export const traceCodeWindows = (p: TraceCodeProps): ActivityWindow[] => frameWindows(p, 30);

// ── who may read it ──────────────────────────────────────────────────────────────────────────────────────
export type TraceLockProps = Band & { at: number; service: string; wire: TextAtK; monitor: TextAtK; careAt: number; inside: Array<{ text: string; kind: 'name' | 'address' | 'chat'; at: number }>; lock: { at: number; okAt: number; noAt: number }; store: { at: number; keep: number } };
export const LOCK = { monitor: { x: 1180, y: 160, w: 644, h: 470 }, sheet: { x: 560, y: 160, w: 800, h: 640, size: 50 } } as const;
export const traceLockProblems = (p: TraceLockProps): string[] => {
  const out: string[] = []; if (p.inside.length !== 3) out.push('three private things'); for (const x of p.inside) fits(out, x.text, LOCK.sheet.size, 520, 'on the trace'); fits(out, p.service, 46, 330, 'on the service'); fits(out, p.wire.text, 46, 400, 'on the wire'); fits(out, p.monitor.text, 46, 520, 'on the monitor'); if (p.store.keep < 0 || p.store.keep >= p.inside.length) out.push('at least one thing is not stored');
  order(out, 'TraceLock', [['the service', p.at], ['the wire', p.wire.at], ['the care', p.careAt], ...p.inside.map((x): [string, number] => [x.text, x.at]), ['the lock', p.lock.at], ['who may', p.lock.okAt], ['who may not', p.lock.noAt], ['the store', p.store.at]]); return [...out, ...bandProblems('TraceLock', p.tags, p.chips)];
};
export const traceLockWindows = (p: TraceLockProps): ActivityWindow[] => [...frameWindows(p, 40), ...windowsOf([p.wire.at, p.careAt])];

// ── the way up ───────────────────────────────────────────────────────────────────────────────────────────
export type ClimbLine = { kind: StepKind; text: string; /** what it says after the repair */ then?: string; /** the frame on which somebody stands on this line */ at?: number; is?: Verdict; /** the frame of the verdict */ isAt?: number };
export type TraceClimbProps = Band & { at: number; lines: ClimbLine[]; question: TextAtK; yes: string; no: string; placeAt: number; repairAt: number; notAt: number };
export const CLIMB = { x: 470, y: 156, w: 1354, h: 150, step: 182, size: 50, ladder: { x: 300, half: 66 } } as const;
export const lineY = (i: number) => CLIMB.y + i * CLIMB.step + CLIMB.h / 2;
/** how far up somebody is: the number of the line, with parts, going from the last line to the first wrong one */
export const climbAt = (p: Pick<TraceClimbProps, 'lines'>, f: number): number => { const s = p.lines.map((l, i) => ({ i, at: l.at })).filter((x): x is { i: number; at: number } => x.at !== undefined).sort((a, b) => b.i - a.i); let y = s[0]?.i ?? 0; for (const x of s.slice(1)) { const t = clamp01((f - x.at) / 26); y = lerp(y, x.i, t * t * (3 - 2 * t)); } return y; };
export const climbProblems = (p: TraceClimbProps): string[] => {
  const out: string[] = []; if (p.lines.length !== 4) return ['four lines']; const seen = p.lines.filter((l) => l.at !== undefined), bad = p.lines.findIndex((l) => l.is === 'fail'); for (const l of p.lines) (l.kind === 'call' || l.kind === 'result' ? mono : fits)(out, l.text, CLIMB.size, 880, 'on the line'); p.lines.forEach((l, i) => { if (l.then === undefined) return; if (i < bad) out.push(`"${l.text}": a line above the wrong one does not change`); (l.kind === 'call' || l.kind === 'result' ? mono : fits)(out, l.then, CLIMB.size, 880, 'on the line'); }); if (p.lines[bad]?.then !== undefined && p.lines.some((l, i) => i > bad && l.then === undefined)) out.push('a repaired line changes the lines after it too (then)'); if (p.lines[3].at === undefined) out.push('the way starts at the last line'); if (p.lines.filter((l) => l.is === 'fail').length !== 1) out.push('exactly one line is the first wrong step'); if (p.lines.some((l, i) => i < bad && l.at !== undefined)) out.push('the way stops at the first line that was not reasonable'); if (p.lines.some((l, i) => i > bad && (l.at === undefined || l.is !== 'ok'))) out.push('every line below it was reasonable'); for (const l of seen) if (l.isAt === undefined) out.push(`"${l.text}" needs its verdict (is_at)`); for (const t of [p.yes, p.no]) fits(out, t, 46, 300, 'beside the line'); fits(out, p.question.text, 44, 720, 'in the bubble');
  order(out, 'TraceClimb', [['the trace', p.at], ...[...p.lines].reverse().flatMap((l): Array<[string, number | undefined]> => [[l.text, l.at], [`${l.text}: the verdict`, l.isAt]]), ['the place', p.placeAt], ['the repair', p.repairAt], ['not the last line', p.notAt]]); return [...out, ...bandProblems('TraceClimb', p.tags, p.chips)];
};
export const climbWindows = (p: TraceClimbProps): ActivityWindow[] => frameWindows(p, 44);

// ── typical signs ────────────────────────────────────────────────────────────────────────────────────────
export type TraceSignsProps = Band & { at: number; signs: Array<{ kind: 'empty' | 'again' | 'rug'; text: string; at: number }>; times: number; homeAt: number; repairs: { prompt: { name: string; text: string; at: number }; tool: { name: string; lines: string[]; at: number } }; okAt: number };
export const SIGNS = { w: 552, gap: 36, x: 96, y: 170, h: 660, size: 46 } as const;
/** how often the same call has run at frame f */
export const timesAt = (at: number, times: number, f: number) => Math.max(0, Math.min(times, 1 + Math.floor((f - at - 6) / 13)));
export const signsProblems = (p: TraceSignsProps): string[] => {
  const out: string[] = []; if (p.signs.map((s) => s.kind).join() !== 'empty,again,rug') out.push('the signs are empty, again, rug'); for (const s of p.signs) fits(out, s.text, SIGNS.size, SIGNS.w - 50, 'under the picture'); fits(out, p.repairs.prompt.text, 56, 420, 'on the card'); fits(out, p.repairs.prompt.name, 46, 400, 'on the prompt'); mono(out, p.repairs.tool.name, 46, 420, 'on the tool'); for (const l of p.repairs.tool.lines) fits(out, l, 72, 460, 'on the card');
  order(out, 'TraceSigns', [['the start', p.at], ...p.signs.map((s): [string, number] => [s.text, s.at]), ['the hotel', p.homeAt], ['the date', p.repairs.prompt.at], ['the tool', p.repairs.tool.at], ['the ✓', p.okAt]]); return [...out, ...bandProblems('TraceSigns', p.tags, p.chips)];
};
export const signsWindows = (p: TraceSignsProps): ActivityWindow[] => [...frameWindows(p, 40), ...windowsOf(...p.signs.filter((s) => s.kind === 'again').map((s): [number, number] => [s.at, s.at + 13 * p.times + 20]))];

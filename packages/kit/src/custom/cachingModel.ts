// Lesson 1.5: prompt caching and batches. The bill that goes up, the teacher with one rule book, the coins, two prompts compared from the top, the five-minute clock, the usage
// numbers, a batch for the night and its results. No React. Every amount, match, count and place is computed here.
import { interWidth, monoWidth } from '../theme/textWidth';
import { bandProblems, type MemoryTag, type NameChip } from './flowShared';
import type { ActivityWindow } from './timeline';

type Band = { tags: MemoryTag[]; chips: NameChip[] };
const w = (from: number, len = 20): ActivityWindow => ({ from, to: from + len });
const band = (p: Band): ActivityWindow[] => [...p.tags.map((t) => w(t.at, 34)), ...p.chips.map((c) => w(c.at, 14))];
const clamp = (t: number) => Math.min(1, Math.max(0, t));
const smooth = (t: number) => { const k = clamp(t); return k * k * (3 - 2 * k); };
const ordered = (xs: number[]) => xs.every((x, i) => !i || x >= xs[i - 1]);
const fits = (out: string[], t: string, size: number, max: number, where: string) => { if (interWidth(t, size, 700) > max) out.push(`"${t}" does not fit ${where}: shorten it`); };
/** 100 → "$1.00", 21.5 → "21.5¢" */
export const money = (cents: number) => { const r = Math.round(cents * 10) / 10; return r >= 100 ? `$${(Math.round(r) / 100).toFixed(2)}` : `${r % 1 ? r.toFixed(1) : r}¢`; };
/** what `n` requests cost for the part that is the same: without a cache, with a cache that is read, with a cache that only gets written */
export const cacheCost = (x: { price: number; write: number; read: number }, n: number) => ({ plain: n * x.price, cached: x.price * x.write + (n - 1) * x.price * x.read, writesOnly: n * x.price * x.write });

// ── PromptBill ───────────────────────────────────────────────────────────────────────────────────────────
export type BillSlip = { name: string; cents: number; at: number; /** the amount starts here and counts to `cents` on `countAt` */ from?: number; countAt?: number; /** its name before the amount changes */ was?: string; is?: 'ok' | 'fail' };
export type PromptBillProps = Band & {
  sheetAt: number; line: { cover: string; text: string; seconds: number; coverUntil: number; hotAt: number; failAt?: number; moveAt?: number };
  handbook: { text: string; okAt?: number; okText?: string; pulses: number[] }; questions: Array<{ text: string; at: number }>; sends: number[]; claude?: { at: number; until: number };
  toggle: { text: string; at: number; onAt: number; okAt?: number }; note?: { text: string; at: number }; slips: BillSlip[]; label: string; smile?: { at: number; happyAt: number };
};
export const BILLS = { sheet: { x: 96, y: 160, w: 780, h: 700, pad: 26 }, row: { line: 116, book: 370, ask: 116, gap: 23 }, right: { x: 940, w: 884 }, toggle: { y: 160, h: 116 }, slip: { base: 860, w: 392, gap: 60, unit: 3.9, min: 210, size: 88 }, claude: { x: 1240, y: 410, w: 480, h: 300 }, move: 40, fly: 34 } as const;
/** top of the three rows; `t` 0..1 = the line travels from the top to the end */
export const billRows = (t: number) => { const R = BILLS.row, y0 = BILLS.sheet.y + BILLS.sheet.pad, k = smooth(t); const a = { line: y0, book: y0 + R.line + R.gap, ask: y0 + R.line + R.book + 2 * R.gap }, b = { book: y0, ask: y0 + R.book + R.gap, line: y0 + R.book + R.ask + 2 * R.gap }; return { line: a.line + (b.line - a.line) * k, book: a.book + (b.book - a.book) * k, ask: a.ask + (b.ask - a.ask) * k }; };
export const slipCents = (s: BillSlip, f: number) => (s.from === undefined || s.countAt === undefined ? s.cents : s.from + (s.cents - s.from) * smooth((f - s.countAt) / 30));
/** a longer bill is a higher bill, at true scale down to the shortest slip that still holds its text */
export const slipHeight = (cents: number) => Math.max(BILLS.slip.min, cents * BILLS.slip.unit);
export const slipX = (i: number, n: number) => (n === 1 ? BILLS.right.x : BILLS.right.x + 20 + i * (BILLS.slip.w + BILLS.slip.gap));
export const clockText = (p: PromptBillProps, f: number) => { const s = p.line.seconds + Math.max(0, Math.floor((f - p.line.coverUntil) / 30)); return p.line.text.replace('{time}', `09:00:${String(s % 60).padStart(2, '0')}`); };
export const billProblems = (p: PromptBillProps, expect?: { factor?: number }): string[] => {
  const out: string[] = [], S = BILLS;
  fits(out, p.line.text.replace('{time}', '09:00:00'), 46, S.sheet.w - 190, 'on its line'); fits(out, p.handbook.text, 52, S.sheet.w - 380, 'beside the book'); if (p.handbook.okText) fits(out, p.handbook.okText, 44, S.sheet.w - 460, 'under the book name');
  for (const q of p.questions) fits(out, q.text, 42, S.sheet.w - 190, 'on the question line');
  fits(out, p.toggle.text, 46, 400, 'beside the switch'); if (p.note) fits(out, p.note.text, 44, 220, 'beside the switch');
  for (const s of p.slips) { fits(out, s.name, 42, S.slip.w - 40, 'on the bill'); if (slipHeight(Math.max(s.cents, s.from ?? 0)) > S.slip.base - 300) out.push(`the bill "${s.name}" is too long for the picture`); if ((s.from === undefined) !== (s.countAt === undefined)) out.push(`"${s.name}": from and count_at belong together`); }
  if (p.slips.length + (p.smile ? 1 : 0) > 2) out.push('two bills, or one bill and a face');
  if (p.toggle.onAt < p.toggle.at) out.push('the switch moves before it is there');
  if (p.claude && (p.slips.some((s) => s.at < p.claude!.until) || p.sends.some((a) => a < p.claude!.at + 10 || a + S.fly > p.claude!.until))) out.push('the requests fly while Claude is there; the bill comes after that');
  if (!p.claude && p.sends.length) out.push('sends need claude');
  if (expect?.factor !== undefined) { const [a, b] = p.slips, is = b ? b.cents / a.cents : NaN; if (Math.abs(is - expect.factor) > 1e-6) out.push(`expect factor: ${expect.factor}, it is ${is}`); }
  return [...out, ...bandProblems('PromptBill', p.tags, p.chips)];
};
export const billWindows = (p: PromptBillProps): ActivityWindow[] => [w(p.sheetAt, 40), ...p.questions.map((q) => w(q.at)), ...p.sends.map((a) => w(a, BILLS.fly)), ...(p.claude ? [w(p.claude.at), w(p.claude.until)] : []), w(p.toggle.at), w(p.toggle.onAt), ...[p.toggle.okAt, p.handbook.okAt, p.note?.at, p.line.failAt, p.smile?.at, p.smile?.happyAt].flatMap((a) => (a === undefined ? [] : [w(a)])), w(p.line.hotAt, 40), { from: p.line.coverUntil, to: p.line.coverUntil + 400 }, ...(p.line.moveAt !== undefined ? [w(p.line.moveAt, BILLS.move)] : []), ...p.handbook.pulses.map((a) => w(a, 44)), ...p.slips.flatMap((s) => [w(s.at), ...(s.countAt !== undefined ? [w(s.countAt, 36)] : [])]), ...band(p)];

// ── GradeDesk ────────────────────────────────────────────────────────────────────────────────────────────
type Named = { name: string; at: number; then?: { name: string; at: number } };
export type GradeDeskProps = Band & {
  count: number; pile: Named; book: Named; helper: Named; readText: string;
  first: { openAt: number; readAt: number; readTo: number; gradeAt: number; closeAt: number }; again: { at: number; over: number }; noAt: number;
  once: { openAt: number; readAt: number; readTo: number; gradeAt: number; every: number; stay?: { text: string; at: number } };
  keep?: { text: string; at: number }; next?: { at: number; sameAt: number; goAt: number }; gains: Array<{ text: string; at: number }>;
};
export const GRADE = { desk: { x: 96, y: 336, w: 1728, h: 516 }, head: { x: 960, y: 216 }, pile: { x: 262, y: 594 }, book: { x: 764, y: 586, w: 296, h: 322 }, slot: { x: 1276, y: 586 }, done: { x: 1636, y: 594 }, essay: { w: 226, h: 288 }, label: 806, slide: 14, sheet: 5, turn: 14, counter: { x: 96, y: 214 }, gain: 958 } as const;
/** how often the book was read, how many essays are done, and how far the book is open */
export const gradeState = (p: GradeDeskProps, f: number): { read: number; done: number; open: number; page: number; fresh: boolean } => {
  const a = p.first, b = p.again, o = p.once, T = GRADE.turn;
  if (f >= o.openAt - 24) {
    const reading = f >= o.readAt && f < o.readTo;
    return { read: f >= o.readAt ? 1 : 0, done: f < o.gradeAt ? 0 : Math.min(p.next ? p.count - 1 : p.count, Math.floor((f - o.gradeAt) / o.every)), open: smooth((f - o.openAt) / 18), page: reading ? ((f - o.readAt) / T) % 1 : 0, fresh: true };
  }
  if (f >= b.at) { const k = clamp((f - b.at) / b.over), n = 1 + Math.floor(k * (p.count - 1) + 1e-9); return { read: n, done: n, open: k >= 1 ? 1 - smooth((f - b.at - b.over) / 18) : smooth((f - b.at) / 12), page: k < 1 ? ((f - b.at) / 9) % 1 : 0, fresh: false }; }
  return { read: f >= a.readAt ? 1 : 0, done: f >= a.gradeAt + 2 * GRADE.slide + 10 ? 1 : 0, open: smooth((f - a.openAt) / 18) * (1 - smooth((f - a.closeAt) / 18)), page: f >= a.readAt && f < a.readTo ? ((f - a.readAt) / T) % 1 : 0, fresh: false };
};
export const gradeProblems = (p: GradeDeskProps): string[] => {
  const out: string[] = [], a = p.first, o = p.once;
  for (const x of [p.pile, p.book, p.helper]) for (const t of [x.name, x.then?.name].filter((v): v is string => Boolean(v))) fits(out, t, 42, 270, 'on the desk');
  if (!ordered([a.openAt, a.readAt, a.readTo, a.gradeAt, a.closeAt, p.again.at, p.again.at + p.again.over, p.noAt, o.openAt, o.readAt, o.readTo, o.gradeAt])) out.push('the story goes: open, read, grade, close, again for every essay, nobody works like that, then open once, read once, grade all');
  if (p.next && p.next.at < o.gradeAt + (p.count - 1) * o.every) out.push('the next question comes before the others are done');
  if (p.next && !ordered([p.next.at, p.next.sameAt, p.next.goAt])) out.push('next: at, same_at, go_at');
  const last = p.gains[0]?.at; if (last !== undefined && [...p.chips, ...p.tags].some((c) => (c.until ?? Infinity) > last)) out.push('the gains stand in the bottom band: the chip must be gone');
  return [...out, ...bandProblems('GradeDesk', p.tags, p.chips)];
};
export const gradeWindows = (p: GradeDeskProps): ActivityWindow[] => [w(0), w(p.pile.at, 40), w(p.book.at), w(p.helper.at), ...[p.pile, p.book, p.helper].flatMap((x) => (x.then ? [w(x.then.at)] : [])), w(p.first.openAt), { from: p.first.readAt, to: p.first.readTo }, w(p.first.gradeAt, 40), w(p.first.closeAt), w(p.again.at, p.again.over), w(p.noAt), w(p.once.openAt - 24, 42), { from: p.once.readAt, to: p.once.readTo }, w(p.once.gradeAt, p.count * p.once.every), ...(p.once.stay ? [w(p.once.stay.at)] : []), ...(p.keep ? [w(p.keep.at, 44)] : []), ...(p.next ? [w(p.next.at), w(p.next.sameAt, 44), w(p.next.goAt, 30)] : []), ...p.gains.map((g) => w(g.at)), ...band(p)];

// ── CacheCoins ───────────────────────────────────────────────────────────────────────────────────────────
export type CoinsProps = Band & {
  price: number; write: number; read: number; count: number; names: [string, string]; oneAt: number; restAt: number; totalAt: number;
  cacheAt: number; writeAt: number; extraAt: number; readAt: number; readRestAt: number; cachedAt: number; compareAt?: number; note?: { text: string; at: number; until: number }; hot: number[]; alone?: { at: number; worseAt: number }; words: { write: string; read: string }; label: string;
};
export const COINS = { x: 96, step: 134, w: 106, h: 16, pitch: 19, base: [446, 866], head: [172, 518], down: 190, total: { x: 1824, size: 92 }, fall: 14 } as const;
export const coinTotals = (p: CoinsProps) => ({ ...cacheCost(p, p.count), alone: { plain: p.price, cached: p.price * p.write } });
/** whole coins and the last part of one */
export const coinsOf = (cents: number): number[] => { const n = Math.floor(cents + 1e-9), rest = cents - n; return [...Array.from({ length: n }, () => 1), ...(rest > 1e-6 ? [rest] : [])]; };
export const coinsProblems = (p: CoinsProps, expect?: { plain?: number; cached?: number; alone?: [number, number] }): string[] => {
  const out: string[] = [], t = coinTotals(p), eq = (a: number, b: number) => Math.abs(a - b) < 1e-6;
  if (p.price * p.write * COINS.pitch > COINS.base[1] - COINS.head[1] - 70) out.push('the first stack is too high for its row');
  if (COINS.x + (p.count - 1) * COINS.step + COINS.w > 1440) out.push('too many stacks for one row');
  if (!ordered([p.oneAt, p.restAt, p.totalAt, p.cacheAt, p.writeAt, p.extraAt, p.readAt, p.readRestAt, p.cachedAt, ...(p.alone ? [p.alone.at, p.alone.worseAt] : [])])) out.push('first the row without a cache, then write, read, the sum, and last the case that nobody reads');
  if (expect?.plain !== undefined && !eq(expect.plain, t.plain)) out.push(`expect plain: ${expect.plain}, it is ${t.plain}`);
  if (expect?.cached !== undefined && !eq(expect.cached, t.cached)) out.push(`expect cached: ${expect.cached}, it is ${t.cached}`);
  if (expect?.alone && !(eq(expect.alone[0], t.alone.plain) && eq(expect.alone[1], t.alone.cached))) out.push(`expect alone: it is ${t.alone.plain} and ${t.alone.cached}`);
  return [...out, ...bandProblems('CacheCoins', p.tags, p.chips)];
};
export const coinsWindows = (p: CoinsProps): ActivityWindow[] => [w(0), w(p.oneAt, 34), w(p.restAt, 50), w(p.totalAt, 26), w(p.cacheAt), w(p.writeAt, 34), w(p.extraAt, 30), w(p.readAt), w(p.readRestAt, 40), w(p.cachedAt, 34), ...(p.compareAt !== undefined ? [w(p.compareAt, 40)] : []), ...(p.note ? [w(p.note.at), w(p.note.until)] : []), ...p.hot.map((a) => w(a, 44)), ...(p.alone ? [w(p.alone.at, 40), w(p.alone.worseAt)] : []), ...band(p)];

// ── PromptMatch ──────────────────────────────────────────────────────────────────────────────────────────
export type MatchIcon = 'clock' | 'tools' | 'rules' | 'book' | 'chat';
export type MatchRow = { id: string; icon: MatchIcon; a: string; b: string; tall: boolean; /** both texts appear on their words (otherwise with the sheet) */ aAt?: number; bAt?: number; hot: number[]; okAt?: number };
export type MatchProps = Band & {
  names: [string, string]; rows: MatchRow[]; after: string[]; startAt: number; exactAt: number[]; diffAt: number; deadAt: number; deadText: string; copies: { title: string; at: number[]; extra: { text: string; at: number }; read: { text: string; at: number } }; moveAt: number; good: { text: string; at: number };
};
export const MATCH = { x: [96, 748], w: 604, y: 214, h: 84, tall: 236, gap: 12, cache: { x: 1412, w: 412 }, move: 34, size: 38, pill: { w: 220, h: 60, size: 36 } } as const;
/** how many rows match from the top, in this order: the cache stops at the first difference */
export const prefix = (rows: MatchRow[], order: string[]) => { let n = 0; for (const id of order) { const r = rows.find((x) => x.id === id); if (!r || r.a !== r.b) break; n++; } return n; };
export const matchTops = (rows: MatchRow[], order: string[]): Record<string, number> => { let y: number = MATCH.y; return Object.fromEntries(order.map((id) => { const r = rows.find((x) => x.id === id)!, at = y; y += (r.tall ? MATCH.tall : MATCH.h) + MATCH.gap; return [id, at]; })); };
export const matchProblems = (p: MatchProps, expect?: { before?: number; after?: number }): string[] => {
  const out: string[] = [], ids = p.rows.map((r) => r.id);
  if ([...ids].sort().join() !== [...p.after].sort().join()) { out.push('after: name every row exactly once'); return out; }
  const y = matchTops(p.rows, ids), last = p.rows.at(-1)!; if (y[last.id] + (last.tall ? MATCH.tall : MATCH.h) > 866) out.push('the rows are higher than the picture');
  for (const r of p.rows) for (const t of [r.a, r.b]) fits(out, t, MATCH.size, MATCH.w - 150, 'on its row');
  const b = prefix(p.rows, ids), a = prefix(p.rows, p.after), below = p.rows[b + 1];
  if (below) for (const t of [below.a, below.b]) fits(out, t, MATCH.size, MATCH.w - 150 - MATCH.pill.w, `beside "${p.deadText}"`); fits(out, p.deadText, MATCH.pill.size, MATCH.pill.w - 40, 'in its pill');
  if (expect?.before !== undefined && expect.before !== b) out.push(`expect before: ${expect.before}, ${b} rows match`);
  if (expect?.after !== undefined && expect.after !== a) out.push(`expect after: ${expect.after}, ${a} rows match`);
  p.after.forEach((id, i) => { const ok = p.rows.find((r) => r.id === id)!.okAt !== undefined; if (ok !== i < a) out.push(ok ? `"${id}" gets a tick, but it does not match` : `"${id}" matches: give it ok_at`); });
  if (!ordered([p.startAt, p.diffAt, p.deadAt, ...p.copies.at, p.copies.extra.at, p.copies.read.at, p.moveAt]) || p.rows.some((r) => r.okAt !== undefined && r.okAt < p.moveAt + MATCH.move)) out.push('first the difference, then the copies, then the new order, then the ticks');
  fits(out, p.copies.read.text, 40, 284, 'under the copies'); fits(out, p.good.text, 44, MATCH.cache.w - 40, 'under the copy');
  return [...out, ...bandProblems('PromptMatch', p.tags, p.chips)];
};
export const matchWindows = (p: MatchProps): ActivityWindow[] => [w(0, 30), w(p.startAt, 40), ...p.exactAt.map((a) => w(a, 44)), w(p.diffAt), w(p.deadAt, 44), ...p.copies.at.map((a) => w(a)), w(p.copies.extra.at), w(p.copies.read.at), w(p.moveAt, MATCH.move), w(p.good.at), ...p.rows.flatMap((r) => [r.aAt, r.bAt, r.okAt].flatMap((a) => (a === undefined ? [] : [w(a)])).concat(r.hot.map((a) => w(a, 44)))), ...band(p)];

// ── CacheClock ───────────────────────────────────────────────────────────────────────────────────────────
export type ClockProps = Band & { book: string; minutes: number; at: number; runAt: number; /** minutes that pass in one second of video */ speed: number; uses: number[]; long: { text: string; at: number }; short: string; cost: { at: number; text: string; values: [number, number] } };
export const DIAL2 = { a: { x: 560, y: 494, r: 262 }, b: { x: 1370, y: 494, r: 262 }, refill: 14 } as const;
/** minutes left: it runs down, and every use puts it back to the full time */
export const minutesLeft = (p: ClockProps, f: number) => { const last = [...p.uses].reverse().find((u) => f >= u), drain = (from: number, to: number) => Math.max(0, p.minutes - (Math.max(0, to - from) / 30) * p.speed); if (last === undefined) return drain(p.runAt, f); const i = p.uses.indexOf(last), before = drain(i ? p.uses[i - 1] + DIAL2.refill : p.runAt, last), k = smooth((f - last) / DIAL2.refill); return k < 1 ? before + (p.minutes - before) * k : drain(last + DIAL2.refill, f); };
export const mmss = (m: number) => { const s = Math.ceil(m * 60 - 1e-6); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
export const clockProblems = (p: ClockProps, sceneFrames = 0): string[] => {
  const out: string[] = []; fits(out, p.book, 44, 330, 'under the book'); fits(out, p.long.text, 72, 380, 'in the clock');
  if (!ordered([p.at, p.runAt, ...p.uses]) || p.cost.at < p.long.at) out.push('first the clock, then it runs, then the uses; the prices come after the second clock');
  p.uses.forEach((u, i) => { if (minutesLeft(p, u) <= 0) out.push(`the cache is already gone at use ${i + 1}`); }); if (sceneFrames && minutesLeft(p, sceneFrames) <= 0) out.push('the clock reaches zero before the scene ends: use a lower speed');
  return [...out, ...bandProblems('CacheClock', p.tags, p.chips)];
};
export const clockWindows = (p: ClockProps): ActivityWindow[] => [w(0), w(p.at), { from: p.runAt, to: p.runAt + 2000 }, ...p.uses.map((u) => w(u - 18, 40)), w(p.long.at), w(p.cost.at, 34), ...band(p)];

// ── UsageMeter ───────────────────────────────────────────────────────────────────────────────────────────
export type UsageProps = Band & { title: string; titleAt: number; cols: [{ field: string; name: string; at: number }, { field: string; name: string; at: number }]; tokens: number; requests: string[]; writeAt: number; readAt: number; stuck?: { at: number; failAt: number; text: string; textAt: number }; foot?: string; label: string };
export const USAGE = { x: 96, name: 300, col: [396, 1122], w: 702, head: 274, y: 388, row: 118, bar: 78, size: 42 } as const;
/** tokens written and read by request i: only the first one writes, unless the start changes every time */
export const usageOf = (p: UsageProps, i: number, stuck: boolean) => (stuck || i === 0 ? { written: p.tokens, read: 0 } : { written: 0, read: p.tokens });
export const usageProblems = (p: UsageProps): string[] => {
  const out: string[] = [];
  for (const c of p.cols) if (monoWidth(c.field, USAGE.size) > USAGE.w) out.push(`"${c.field}" does not fit over its column`);
  for (const r of p.requests) fits(out, r, 44, USAGE.name - 24, 'before its bars'); if (p.stuck) fits(out, p.stuck.text, 52, USAGE.w, 'under the numbers');
  if (!ordered([p.titleAt, p.writeAt, p.readAt, ...(p.stuck ? [p.stuck.at, p.stuck.failAt, p.stuck.textAt] : [])])) out.push('first written, then read, then the case that goes wrong');
  return [...out, ...bandProblems('UsageMeter', p.tags, p.chips)];
};
export const usageWindows = (p: UsageProps): ActivityWindow[] => [w(0, 30), w(p.titleAt), ...p.cols.map((c) => w(c.at)), w(p.writeAt, 30), w(p.readAt, 40), ...(p.stuck ? [w(p.stuck.at, 34), w(p.stuck.failAt), w(p.stuck.textAt)] : []), ...band(p)];

// ── BatchTray ────────────────────────────────────────────────────────────────────────────────────────────
export type TrayProps = Band & {
  sky: { at: number }; hurry: { text: string; at: number }; chair: { text: string; at: number }; pile: { count: number; text: string; at: number }; due: { text: string; at: number }; tray: { text: string; at: number }; dropAt: number; later: { text: string; at: number };
  half: { at: number; normal: string; batch: string; label: string }; hours: { at: number; most: { hours: number; text: string; at: number }; max: { hours: number; text: string; at: number } };
};
export const TRAY = { floor: 800, pile: { x: 330, w: 330, h: 232, sheets: 24, pitch: 11 }, box: { x: 960, w: 520, h: 250 }, window: { x: 1370, y: 156, w: 454, h: 330 }, bar: { x: 96, y: 902, w: 1728, h: 56 }, drop: 36, price: { x: 96, y: 540, w: 454 }, middle: 900 } as const;
export const hoursX = (p: TrayProps, h: number) => TRAY.bar.x + (h / p.hours.max.hours) * TRAY.bar.w;
export const num = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ',');
export const trayProblems = (p: TrayProps): string[] => {
  const out: string[] = []; fits(out, `${num(p.pile.count)} ${p.pile.text}`, 50, 520, 'over the pile'); fits(out, p.tray.text, 50, TRAY.box.w - 40, 'on the tray'); fits(out, p.chair.text, 48, 560, 'under the chair'); fits(out, p.hurry.text, 48, 560, 'on the desk');
  if (!ordered([p.hurry.at, p.chair.at, p.pile.at, p.due.at, p.tray.at, p.dropAt, p.later.at, p.half.at, p.hours.at, p.hours.most.at, p.hours.max.at])) out.push('first work that can wait, then the pile, the tray, the price, the hours');
  if (p.hours.most.hours >= p.hours.max.hours) out.push('hours: most must be less than max');
  fits(out, p.half.normal, 42, TRAY.price.w - 48, 'on its bar'); fits(out, p.half.batch, 42, TRAY.price.w / 2 - 40, 'on the half bar'); fits(out, p.half.label, 66, TRAY.price.w, 'under the bars');
  if (p.tags.length + p.chips.length) out.push('the hours stand in the bottom band: no tags, no chips');
  return out;
};
export const trayWindows = (p: TrayProps): ActivityWindow[] => [w(0, 30), w(p.sky.at, 60), w(p.hurry.at), w(p.chair.at, 34), w(p.pile.at, 60), w(p.due.at), w(p.tray.at), w(p.dropAt, TRAY.drop + 10), w(p.later.at, 60), w(p.half.at, 34), w(p.hours.at), w(p.hours.most.at, 34), w(p.hours.max.at, 34)];

// ── BatchMatch ───────────────────────────────────────────────────────────────────────────────────────────
export type BatchItem = { id: string; ask: string; answer: string };
export type BatchMatchProps = Band & { heads: [string, string]; items: BatchItem[]; /** the order in which the results come back: positions 0.. */ back: number[]; backAt: number; every: number; idAt: number; matchAt: number; homeAt: number; wait?: { at: number; now: { text: string; then: string; at: number }; later: { text: string; then: string; at: number } } };
export const PAIR = { x: [96, 1064], w: 760, y: 236, h: 126, gap: 24, head: 184, size: 44, go: 30, card: { x: [96, 984], y: 170, w: 840, h: 680 } } as const;
export const pairY = (i: number) => PAIR.y + i * (PAIR.h + PAIR.gap);
/** where result `i` stands: in the order it came, then beside its own request */
export const resultY = (p: BatchMatchProps, i: number, f: number) => { const from = pairY(p.back.indexOf(i)), k = smooth((f - p.homeAt) / PAIR.go); return from + (pairY(i) - from) * k; };
export const batchMatchProblems = (p: BatchMatchProps): string[] => {
  const out: string[] = [], n = p.items.length;
  if ([...p.back].sort((a, b) => a - b).join() !== p.items.map((_, i) => i).join()) out.push('back: name every item exactly once');
  else if (p.back.every((x, i) => x === i)) out.push('back: the results come in the same order, so the picture shows nothing');
  if (new Set(p.items.map((x) => x.id)).size !== n) out.push('every item needs its own id');
  for (const x of p.items) { if (monoWidth(x.id, 40) > 260) out.push(`"${x.id}" is too long`); fits(out, x.ask, PAIR.size, PAIR.w - 320, 'on its card'); fits(out, x.answer, PAIR.size, PAIR.w - 320, 'on its card'); }
  if (!ordered([p.backAt, p.idAt, p.matchAt, p.homeAt]) || (p.wait && p.wait.at < p.homeAt + PAIR.go)) out.push('first the mixed results, then the ids, the lines, the right places, then the person who waits');
  if (p.wait) for (const x of [p.wait.now, p.wait.later]) { fits(out, x.text, 56, PAIR.card.w - 80, 'on its card'); fits(out, x.then, 56, PAIR.card.w - 160, 'on its card'); }
  return [...out, ...bandProblems('BatchMatch', p.tags, p.chips)];
};
export const batchMatchWindows = (p: BatchMatchProps): ActivityWindow[] => [w(0, 30), w(p.backAt, p.every * p.items.length + 16), w(p.idAt, 40), w(p.matchAt, 34), w(p.homeAt, PAIR.go + 20), ...(p.wait ? [w(p.wait.at), w(p.wait.now.at, 60), w(p.wait.later.at, 60)] : []), ...band(p)];

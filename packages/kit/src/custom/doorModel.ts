// Lesson 2.6: errors, limits and retries. A bakery with one door, two baskets, buckets with a tap, a crowd that knocks, retries on a time line, the SDK as a courier, the monthly cap, the outage of the hook.
// No React. Water levels, counts and the time line of the retries are computed here.
import { interWidth, monoWidth, wrapInter } from '../theme/textWidth';
import { bandProblems, type MemoryTag, type NameChip } from './flowShared';
import type { ActivityWindow } from './timeline';

type Band = { tags: MemoryTag[]; chips: NameChip[] };
export type TextAtF = { text: string; at: number };
export type Side = 'fix' | 'wait';
const w = (from: number, len = 20): ActivityWindow => ({ from, to: from + len });
const opt = (...xs: Array<number | undefined>): ActivityWindow[] => xs.flatMap((a) => (a === undefined ? [] : [w(a)]));
const band = (p: Band): ActivityWindow[] => [...p.tags.map((t) => w(t.at, 34)), ...p.chips.map((c) => w(c.at, 14))];
export const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
const fits = (out: string[], t: string, size: number, max: number, where: string, mono = false) => { if ((mono ? monoWidth(t, size) : interWidth(t, size, 700)) > max) out.push(`"${t}" does not fit ${where}: shorten it`); };
const order = (out: string[], who: string, xs: Array<[string, number | undefined]>) => { const s = xs.filter((x): x is [string, number] => x[1] !== undefined); s.slice(1).forEach(([n, a], i) => { if (a < s[i][1]) out.push(`${who}: ${n} (f${a}) comes before ${s[i][0]} (f${s[i][1]})`); }); };
export const comma = (n: number) => Math.round(n).toLocaleString('en-US');
/** 0 ≤ x < 1, always the same for the same two numbers */
export const chance = (i: number, k: number) => { const s = Math.sin(i * 127.1 + k * 311.7 + 11.3) * 43758.5453; return s - Math.floor(s); };

/** the bakery in its own coordinates, the ground at y = h; `flip` = the door on the left */
export const BAKERY = { w: 684, h: 690, door: { x: 464, w: 196, y: 320 }, hatch: { w: 148, h: 158, y: 346 }, window: { x: 40, w: 370, y: 296, h: 220 }, sign: { y: 0, h: 88, size: 52 } } as const;
export const doorX = (flip: boolean) => (flip ? BAKERY.w - BAKERY.door.x - BAKERY.door.w : BAKERY.door.x) + BAKERY.door.w / 2;

// ── BakeryDoor ───────────────────────────────────────────────────────────────────────────────────────────
export type DoorIcon = 'door' | 'key' | 'clock';
export type BakeryDoorProps = Band & {
  sign: string; at: number; visitor: { name: string; at: number }; knocks: number[]; says: Array<{ text: string; icon: DoorIcon; at: number; basket: Side; dropAt: number }>;
  /** knocking again and again, and nobody opens */ many?: { at: number; until: number; count: number }; baskets: { at: number; fix: string; wait: string; pulses: Array<{ side: Side; at: number }> }; ask?: { fix: TextAtF; wait: TextAtF };
};
export const DOOR = { house: { x: 96, y: 160 }, visitor: { x: 890, s: 0.72 }, ground: 850, card: { x: 1044, y: 172, w: 780, h: 118, step: 136, size: 50 }, basket: { x: [1044, 1444], y: 706, w: 380, h: 146, size: 44 }, ask: { y: 330, h: 170, size: 44 } } as const;
export const doorProblems = (p: BakeryDoorProps): string[] => {
  const out: string[] = []; fits(out, p.sign, BAKERY.sign.size, 380, 'on the sign'); if (p.says.length > 3) out.push('three answers at most');
  for (const s of p.says) { fits(out, s.text, DOOR.card.size, DOOR.card.w - 170, 'on its card'); order(out, `"${s.text}"`, [['the answer', s.at], ['the baskets', p.baskets.at], ['the fall', s.dropAt]]); }
  p.says.forEach((s, i) => { if (i && s.at <= p.says[i - 1].at) out.push(`answer ${i + 1} is not after answer ${i}`); }); for (const n of [p.baskets.fix, p.baskets.wait]) fits(out, n, DOOR.basket.size, DOOR.basket.w - 30, 'on its basket');
  if (p.ask) for (const t of [p.ask.fix, p.ask.wait]) { fits(out, t.text, DOOR.ask.size, DOOR.basket.w - 36, 'over its basket'); for (const s of p.says) if (t.at < s.dropAt + 20) out.push(`"${t.text}" comes while "${s.text}" is still there`); }
  return [...out, ...bandProblems('BakeryDoor', p.tags, p.chips)];
};
export const doorWindows = (p: BakeryDoorProps): ActivityWindow[] => [w(0), w(p.at, 26), w(p.visitor.at, 34), ...p.knocks.map((a) => w(a, 30)), ...p.says.flatMap((s) => [w(s.at, 24), w(s.dropAt, 30)]), ...(p.many ? [{ from: p.many.at, to: p.many.until + 14 }] : []), w(p.baskets.at, 24), ...p.baskets.pulses.map((x) => w(x.at, 40)), ...(p.ask ? [w(p.ask.fix.at), w(p.ask.wait.at)] : []), ...band(p)];

// ── ErrorBaskets ─────────────────────────────────────────────────────────────────────────────────────────
export type ErrorBasketsProps = Band & {
  sign: string; at: number; codes: Array<{ code: string; text: string; gist: string; basket: Side; at: number; dropAt: number }>; baskets: { at: number; fix: string; wait: string; pulses: Array<{ side: Side; at: number }> };
  ticket?: { text: string; at: number; saveAt: number; log: string; line: string; note?: TextAtF };
};
export const CODES = { house: { x: 96, y: 150, s: 0.6 }, card: { x: 560, y: 176, w: 1264, h: 300, code: 200, text: 60, textW: 720 }, basket: { x: [96, 990], w: 834, y: 760, h: 100, back: 620, size: 48 }, chip: { w: 184, h: 126, code: 62, gist: 34, y: 624 }, ticket: { x: 560, w: 560, h: 210, size: 42 }, log: { x: 1204, w: 620, size: 38 } } as const;
export const codeLines = (t: string) => wrapInter(t, CODES.card.text, CODES.card.textW, 700);
/** the place of a number in its basket: 0, 1, 2 … from the left, and how many lie there in the end */
export const chipSpot = (codes: ErrorBasketsProps['codes'], i: number) => { const same = codes.filter((c) => c.basket === codes[i].basket), n = codes.slice(0, i).filter((c) => c.basket === codes[i].basket).length, B = CODES.basket, x0 = B.x[codes[i].basket === 'fix' ? 0 : 1]; return { x: x0 + (B.w / same.length) * (n + 0.5), y: CODES.chip.y + CODES.chip.h / 2, n: same.length }; };
/** what the documentation says: 408, 409, 429 and everything from 500 up may be tried again */
export const mayRetry = (code: string) => { const n = Number(code); return n === 408 || n === 409 || n === 429 || n >= 500; };
export const codesProblems = (p: ErrorBasketsProps): string[] => {
  const out: string[] = []; fits(out, p.sign, BAKERY.sign.size, 380, 'on the sign');
  for (const c of p.codes) { if (codeLines(c.text).length > 3) out.push(`"${c.text}" is too long: three lines at most`); fits(out, c.gist, CODES.chip.gist, CODES.chip.w - 14, 'under its number'); if (mayRetry(c.code) !== (c.basket === 'wait')) out.push(`${c.code} is in the wrong basket`); if (c.dropAt < Math.max(c.at + 20, p.baskets.at)) out.push(`${c.code} falls too early`); }
  p.codes.forEach((c, i) => { const b = p.codes[i - 1]; if (i && c.at < b.dropAt) out.push(`${c.code} comes before ${b.code} has gone`); }); for (const s of ['fix', 'wait'] as const) if (p.codes.filter((c) => c.basket === s).length > 4) out.push('four numbers in a basket at most');
  if (p.ticket) { const t = p.ticket; fits(out, t.text, CODES.ticket.size, CODES.ticket.w - 40, 'on the ticket', true); fits(out, t.line, CODES.log.size, CODES.log.w - 60, 'in the log', true); order(out, 'ErrorBaskets', [['the last number', Math.max(...p.codes.map((c) => c.dropAt))], ['the ticket', t.at], ['saving it', t.saveAt], ['the note', t.note?.at]]); if (t.note) fits(out, t.note.text, 40, CODES.log.w - 40, 'under the log'); }
  return [...out, ...bandProblems('ErrorBaskets', p.tags, p.chips)];
};
export const codesWindows = (p: ErrorBasketsProps): ActivityWindow[] => [w(0), w(p.at), w(p.baskets.at, 24), ...p.baskets.pulses.map((x) => w(x.at, 40)), ...p.codes.flatMap((c) => [w(c.at, 24), w(c.dropAt, 28)]), ...(p.ticket ? [w(p.ticket.at, 24), w(p.ticket.saveAt, 34), ...opt(p.ticket.note?.at)] : []), ...band(p)];

// ── LimitBuckets ─────────────────────────────────────────────────────────────────────────────────────────
export type Take = { at: number; amount: number };
export type LimitBucketsProps = Band & {
  code?: TextAtF; per?: TextAtF; buckets: Array<{ name: string; at: number }>; /** one bucket comes close */ close: { at: number; bucket: number; name: string }; rate: number; start: number; takes: Take[]; tap?: number;
  /** many at once: the bucket is empty, the next one gets nothing */ burst: { at: number; cups: number; emptyAt: number; code: string }; retry: { text: string; seconds: number; at: number; until: number }; cached: { at: number; label: string; note: string; noteAt: number }; /** short lines left and right of the close bucket, until the burst */ notes: Array<{ text: string; side: 'left' | 'right'; at: number; until?: number }>;
};
export const BUCKET = { w: 340, bottom: 262, h: 330, three: { x: [384, 960, 1536], y: 410, s: 1 }, big: { x: 960, y: 404, s: 1.24 }, side: 470, note: { size: 48, w: 520, line: 62 }, name: 48, card: { x: 1010, w: 814, y: 180 }, dip: 16, sip: 14 } as const;
/** the level (0 to 1) after every frame: the tap adds `rate` per second, every scoop takes its part between its dip and 14 frames later */
export const levelAt = (start: number, ratePerSecond: number, takes: Take[], f: number, fps = 30): number => {
  let l = start; for (let t = 1; t <= f; t++) { l = Math.min(1, l + ratePerSecond / fps); for (const k of takes) if (t > k.at + BUCKET.dip && t <= k.at + BUCKET.dip + BUCKET.sip) l = Math.max(0, l - k.amount / BUCKET.sip); } return l;
};
export const allTakes = (p: LimitBucketsProps): Take[] => [...p.takes, ...Array.from({ length: p.burst.cups }, (_, i) => ({ at: p.burst.at + 4 * i, amount: 1.25 / p.burst.cups }))];
export const bucketLevel = (p: LimitBucketsProps, f: number) => levelAt(p.start, p.rate, allTakes(p), f);
export const bucketProblems = (p: LimitBucketsProps): string[] => {
  const out: string[] = []; if (p.buckets.length !== 3) out.push(`three buckets, not ${p.buckets.length}`); if (p.close.bucket < 1 || p.close.bucket > p.buckets.length) out.push(`there is no bucket ${p.close.bucket}`); for (const b of p.buckets) fits(out, b.name, BUCKET.name, 500, 'under its bucket'); fits(out, p.close.name, BUCKET.name, 760, 'under the bucket');
  order(out, 'LimitBuckets', [['the last bucket', Math.max(...p.buckets.map((b) => b.at))], ['the close view', p.close.at], ['the first scoop', p.takes[0]?.at], ['the burst', p.burst.at], ['the empty bucket', p.burst.emptyAt], ['the waiting time', p.retry.at], ['its end', p.retry.until], ['the cached scoop', p.cached.at], ['its note', p.cached.noteAt]]);
  for (const t of p.takes) if (bucketLevel(p, t.at + BUCKET.dip + BUCKET.sip) < 0.25) out.push(`a small scoop at f${t.at} nearly empties the bucket: it must never run dry`); if (bucketLevel(p, p.burst.emptyAt) > 0.08) out.push('the bucket is not empty after the burst'); if (bucketLevel(p, p.retry.until) < 0.3) out.push('after the waiting time there is still no water: raise `rate`');
  fits(out, `${p.retry.text}: ${p.retry.seconds}`, 60, BUCKET.card.w - 60, 'on its card', true); fits(out, p.cached.note, 50, BUCKET.card.w - 100, 'on its card'); fits(out, p.cached.label, 34, 150, 'on the scoop'); for (const n of p.notes) { if (noteLines(n.text).length > 3) out.push(`"${n.text}" is too long: three lines at most`); if (n.at < p.close.at || (n.until ?? p.burst.emptyAt) > p.burst.emptyAt) out.push(`"${n.text}" belongs between the close view and the empty bucket`); } return [...out, ...bandProblems('LimitBuckets', p.tags, p.chips)];
};
/** as few lines as possible, and no short last line */
export const noteLines = (t: string): string[] => { const wrap = (wd: number) => wrapInter(t, BUCKET.note.size, wd, 700); let best = wrap(BUCKET.note.w); for (let wd = BUCKET.note.w - 20; wd > 160; wd -= 20) { const ls = wrap(wd); if (ls.length !== best.length) break; best = ls; } return best; };
export const bucketWindows = (p: LimitBucketsProps): ActivityWindow[] => [w(0), ...opt(p.code?.at, p.per?.at), ...p.buckets.map((b) => w(b.at, 30)), w(p.close.at, 40), ...p.takes.map((t) => w(t.at, 50)), ...opt(p.tap), ...p.notes.map((n) => w(n.at)), w(p.burst.at, 60), w(p.burst.emptyAt, 30), { from: p.retry.at, to: p.retry.until + 10 }, w(p.cached.at, 70), w(p.cached.noteAt), ...band(p)];

// ── DoorCrowd ────────────────────────────────────────────────────────────────────────────────────────────
export type DoorCrowdProps = Band & {
  sign: { name: string; then?: TextAtF }; people: number; label: { name: string; then?: TextAtF }; at: number; full?: TextAtF; /** everybody knocks at once */ rounds: number[]; count?: { at: number; text: string }; /** no more bread */ stopAt: number;
  bucket: { at: number; name: string; from: number; takes: number[]; dryAt: number };
};
export const CROWD = { house: { x: 96, y: 160 }, ground: 850, x: 850, cols: 9, rows: 3, s: 0.44, wide: 106, tight: 60, bucket: { x: 1640, y: 480, s: 0.86 }, label: 48 } as const;
export const knocksAt = (p: DoorCrowdProps, f: number) => p.people * p.rounds.filter((a) => f >= a).length;
/** every try takes the drops that came in since the last one; the last one leaves nothing */
export const crowdLevel = (p: DoorCrowdProps, f: number): number => { const b = p.bucket, n = b.takes.length; let l = b.from; b.takes.forEach((a, i) => { l -= (b.from / n) * clamp01((f - a - 8) / 14); if (i === n - 1) l = Math.max(0, l); }); const last = b.takes[n - 1] ?? b.at; const drip = f > last + 22 ? 0.05 * (((f - last - 22) % 26) / 26) : 0; return Math.max(0, l) + drip; };
export const crowdProblems = (p: DoorCrowdProps): string[] => {
  const out: string[] = []; for (const t of [p.sign.name, p.sign.then?.text]) if (t) fits(out, t, BAKERY.sign.size, 380, 'on the sign'); for (const t of [p.label.name, p.label.then?.text]) if (t) fits(out, t, CROWD.label, 560, 'over the crowd'); if (p.full) fits(out, p.full.text, 44, 150, 'on the door'); fits(out, p.bucket.name, 40, 400, 'under the bucket');
  p.rounds.forEach((a, i) => { if (i && a - p.rounds[i - 1] < 10) out.push(`knock ${i + 1} comes too fast after knock ${i}`); }); if (!p.bucket.takes.length) out.push('somebody must take the water'); order(out, 'DoorCrowd', [['the crowd', p.at], ['the first knock', p.rounds[0]], ['the bucket', p.bucket.at], ['the first take', p.bucket.takes[0]], ['the dry bucket', p.bucket.dryAt]]); if (crowdLevel(p, p.bucket.dryAt) > 0.06) out.push('the bucket is not empty yet');
  return [...out, ...bandProblems('DoorCrowd', p.tags, p.chips)];
};
export const crowdWindows = (p: DoorCrowdProps): ActivityWindow[] => [w(0), w(p.at, 40), ...opt(p.full?.at, p.sign.then?.at, p.label.then?.at, p.count?.at), ...p.rounds.map((a) => w(a, 34)), w(p.stopAt, 50), w(p.bucket.at, 34), ...p.bucket.takes.map((a) => w(a, 30)), w(p.bucket.dryAt), ...band(p)];

// ── RetryTimes ───────────────────────────────────────────────────────────────────────────────────────────
export type RetryTimesProps = Band & {
  dots: number; per: number; unit: string; /** how many dots the door can serve in half a second */ room: number; waits: Array<{ seconds: number; at: number }>; first: { at: number; text: string }; line: TextAtF; spread: { at: number; text: string }; stop: { at: number; text: string }; tell: { at: number; text: string; when: string };
};
export const TIMES = { x: 150, w: 1640, base: 800, dot: 15.4, cols: 3, bin: 0.5, top: 168 } as const;
export type Spot = { /** in seconds, a whole or a half one */ bin: number; n: number; ok: boolean };
/** Dot i, try k: the half second in which it knocks, its place in that pile, and whether there was room. `jitter` = everybody waits 0.5 to 1.5 times as long. Try 0 = the first failure: no room at all. */
export const retryRun = (p: Pick<RetryTimesProps, 'dots' | 'room'> & { waits: Array<{ seconds: number }> }, jitter: boolean): { spots: Array<Array<Spot | null>>; left: number[] } => {
  const at = Array.from({ length: p.dots }, () => 0), alive = Array.from({ length: p.dots }, () => true), used = new Map<number, number>(), spots: Array<Array<Spot | null>> = [Array.from({ length: p.dots }, (_, i) => ({ bin: 0, n: i, ok: false }))], left = [p.dots]; used.set(0, p.dots);
  p.waits.forEach((q, k) => {
    const row: Array<Spot | null> = at.map(() => null), todo = at.map((_, i) => i).filter((i) => alive[i]); for (const i of todo) at[i] += q.seconds * (jitter ? 0.5 + chance(i, k + 1) : 1);
    for (const i of [...todo].sort((a, b) => at[a] - at[b] || a - b)) { const bin = Math.max(TIMES.bin, Math.round(at[i] / TIMES.bin) * TIMES.bin), n = used.get(bin) ?? 0, ok = n < p.room; used.set(bin, n + 1); row[i] = { bin, n, ok }; if (ok) alive[i] = false; }
    spots.push(row); left.push(alive.filter(Boolean).length);
  });
  return { spots, left };
};
export const lastSecond = (p: Pick<RetryTimesProps, 'waits'>) => p.waits.reduce((a, q) => a + q.seconds, 0);
export const secondX = (p: Pick<RetryTimesProps, 'waits'>, s: number) => TIMES.x + ((s + 0.5) / (lastSecond(p) + 3.4)) * TIMES.w;
export const timesProblems = (p: RetryTimesProps, expect?: { left?: number; left_together?: number }): string[] => {
  const out: string[] = [], a = retryRun(p, false).left.at(-1)! * p.per, b = retryRun(p, true).left.at(-1)! * p.per; if (expect?.left !== undefined && expect.left !== b) out.push(`expect left: ${expect.left}, it is ${b}`); if (expect?.left_together !== undefined && expect.left_together !== a) out.push(`expect left_together: ${expect.left_together}, it is ${a}`); if (b >= a) out.push('the spread must help: fewer people wait at the end');
  p.waits.forEach((q, i) => { const b0 = p.waits[i - 1]; if (b0 && (q.seconds !== 2 * b0.seconds)) out.push(`${q.seconds} s is not twice ${b0.seconds} s: the waiting time doubles`); if (b0 && q.at - b0.at < 8) out.push(`${q.seconds} s comes too fast`); }); order(out, 'RetryTimes', [['the first failure', p.first.at], ['the first wait', p.waits[0]?.at], ['the spread', p.spread.at], ['the end', p.stop.at], ['the message', p.tell.at]]);
  if (Math.ceil(p.dots / TIMES.cols) * TIMES.dot > 330) out.push(`${p.dots} dots make a pile that is too high`); if (tellLines(p.tell.text).length > 2) out.push(`"${p.tell.text}" is too long: two lines at most`); fits(out, p.first.text, 40, 420, 'over the first pile'); return [...out, ...bandProblems('RetryTimes', p.tags, p.chips)];
};
export const tellLines = (t: string) => wrapInter(t, 42, 620, 700);
export const timesWindows = (p: RetryTimesProps): ActivityWindow[] => [w(0), w(p.first.at, 26), ...p.waits.map((q) => w(q.at, 30)), w(p.line.at), w(p.spread.at, 50), w(p.stop.at), w(p.tell.at), ...band(p)];

// ── SdkCourier ───────────────────────────────────────────────────────────────────────────────────────────
export type CourierTry = { go: number; knock: number; is: 'ok' | 'fail'; /** the number that comes back */ code?: string; wait?: { text?: string; seconds: number; at: number; until: number } };
export type SdkCourierProps = Band & { app: { name: string; at: number }; sign: string; courier: { name: string; at: number }; call: TextAtF; tries: CourierTry[]; triesLabel: TextAtF; backAt: number; more?: { code: string; at: number; retries: number; countAt: number } };
export const COURIER = { app: { x: 96, y: 430, w: 300, h: 250 }, house: { x: 1140, y: 160 }, ground: 850, home: 540, wait: 800, door: 1098, s: 0.72, panel: { x: 430, y: 160, w: 610, h: 190 } } as const;
export const courierX = (p: SdkCourierProps, f: number, ease: (t: number) => number): number => { const C = COURIER; let x: number = C.home; for (const t of p.tries) { const k = ease(clamp01((f - t.go) / Math.max(1, t.knock - t.go))); x += (C.door - x) * k; if (t.is === 'fail') x += (C.wait - x) * ease(clamp01((f - t.knock - 16) / 18)); } return x + (C.home - x) * ease(clamp01((f - p.backAt) / 34)); };
export const courierProblems = (p: SdkCourierProps, retries = 2): string[] => {
  const out: string[] = []; if (p.tries.length !== retries + 1) out.push(`${retries} retries = ${retries + 1} tries, not ${p.tries.length}`); if (p.tries.at(-1)?.is !== 'ok' || p.tries.slice(0, -1).some((t) => t.is === 'ok')) out.push('only the last try works'); p.tries.forEach((t, i) => { const b = p.tries[i - 1]; if (t.knock - t.go < 12) out.push(`try ${i + 1}: 12 frames to the door at least`); if (b && t.go < b.knock + 34) out.push(`try ${i + 1} starts before try ${i} is over`); if (t.wait?.text) fits(out, t.wait.text, 40, 330, 'beside the courier', true); if (t.code && t.is === 'ok') out.push(`try ${i + 1} worked: no error number`); });
  fits(out, p.app.name, 46, 300, 'under the app'); fits(out, p.sign, BAKERY.sign.size, 380, 'on the sign'); fits(out, p.triesLabel.text, 40, COURIER.panel.w - 40, 'over the tries'); if (p.more) { fits(out, p.more.code, 44, COURIER.panel.w + 330, 'in the code', true); if (p.more.retries < 3 || p.more.retries > 6) out.push('three to six retries fit'); order(out, 'SdkCourier', [['the way back', p.backAt], ['the code', p.more.at], ['the new number', p.more.countAt]]); }
  return [...out, ...bandProblems('SdkCourier', p.tags, p.chips)];
};
export const courierWindows = (p: SdkCourierProps): ActivityWindow[] => [w(0), w(p.app.at), w(p.courier.at), w(p.call.at, 30), w(p.triesLabel.at), ...p.tries.flatMap((t) => [{ from: t.go, to: t.knock + 40 }, ...(t.wait ? [{ from: t.wait.at, to: t.wait.until }] : [])]), w(p.backAt, 50), ...(p.more ? [w(p.more.at), w(p.more.countAt, 30)] : []), ...band(p)];

// ── MonthlyCap ───────────────────────────────────────────────────────────────────────────────────────────
export type MonthlyCapProps = Band & { code: { text: string; gist: string; at: number; gistAt: number; /** a second line under the meaning */ verdict?: TextAtF }; tapAt: number; tries: number[]; raise: TextAtF; month: { text: string; at: number; from: number }; note?: TextAtF };
export const CAP = { bucket: { x: 520, y: 404, s: 1.24 }, code: { x: 1010, y: 170, w: 814, h: 190 }, two: { x: [1010, 1432], y: 420, w: 392, h: 400, size: 44 }, note: { y: 912, size: 40 } } as const;
export const capProblems = (p: MonthlyCapProps): string[] => {
  const out: string[] = []; fits(out, p.code.gist, 50, 470, 'on its card'); if (p.code.verdict) fits(out, p.code.verdict.text, 48, 470, 'on its card'); for (const t of [p.raise.text, p.month.text]) fits(out, t, CAP.two.size, CAP.two.w - 40, 'on its card'); if (p.note) { fits(out, p.note.text, CAP.note.size, 1700, 'at the bottom', true); if (p.tags.length + p.chips.length) out.push('the note stands where a tag would be'); } if (p.month.from < 2 || p.month.from > 31) out.push('the month starts to turn on a day from 2 to 31');
  order(out, 'MonthlyCap', [['the number', p.code.at], ['its meaning', p.code.gistAt], ['its second line', p.code.verdict?.at], ['the first try', p.tries[0]], ['raising it', p.raise.at], ['the new month', p.month.at]]); return [...out, ...bandProblems('MonthlyCap', p.tags, p.chips)];
};
export const capWindows = (p: MonthlyCapProps): ActivityWindow[] => [w(0), w(p.code.at), w(p.code.gistAt), ...opt(p.code.verdict?.at), w(p.tapAt), ...p.tries.map((a) => w(a, 50)), w(p.raise.at, 30), w(p.month.at, 60), ...opt(p.note?.at), ...band(p)];

// ── OutageDay ────────────────────────────────────────────────────────────────────────────────────────────
export type OutageDayProps = Band & {
  title: string; people: { count: number; at: number }; /** minutes after nine, on these words */ clock: Array<{ at: number; min: number }>; api: { name: string; from: number; to: number; label: TextAtF }; app: { name: string; from: number; to: number; is: 'down' | 'slow'; label?: TextAtF }; lanesAt: number;
  code?: { at: number; until: number; lines: string[]; loopAt: number }; pulses: Array<{ at: number; what: 'api' | 'app' | 'phone' }>;
};
export const OUTAGE = { phone: { x: 110, y: 150, w: 400, h: 710 }, grid: { x: 640, y: 214, cols: 17, dx: 69, dy: 84, w: 36, h: 62, n: 50 }, axis: { x: 640, w: 1160, from: -3, to: 23 }, lane: { api: 548, app: 690, h: 74 }, ticks: 800, code: { x: 640, y: 160, w: 1160, h: 300, size: 48 } } as const;
export const minuteX = (m: number) => { const A = OUTAGE.axis; return A.x + ((m - A.from) / (A.to - A.from)) * A.w; };
/** the clock between two words: it hurries to the next time just before that word */
export const minuteAt = (p: Pick<OutageDayProps, 'clock'>, f: number, ease: (t: number) => number): number => { let m = p.clock[0]?.min ?? 0; p.clock.slice(1).forEach((c, i) => { const len = Math.min(26, c.at - p.clock[i].at); m += (c.min - p.clock[i].min) * ease(clamp01((f - c.at) / Math.max(1, len))); }); return m; };
export const clockText = (min: number) => { const t = 9 * 60 + Math.floor(min + 1e-6); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
export const outageProblems = (p: OutageDayProps, expect?: { api_minutes?: number; app_minutes?: number }): string[] => {
  const out: string[] = [], A = OUTAGE.axis; const a = p.api.to - p.api.from, b = Math.min(p.app.to, p.clock.at(-1)?.min ?? 0) - p.app.from; if (expect?.api_minutes !== undefined && expect.api_minutes !== a) out.push(`expect api_minutes: ${expect.api_minutes}, it is ${a}`); if (expect?.app_minutes !== undefined && expect.app_minutes !== b) out.push(`expect app_minutes: ${expect.app_minutes}, it is ${b}`);
  for (const [n, l] of [[p.api.name, 'api'], [p.app.name, 'app']] as const) fits(out, n, 40, 400, `over the ${l} row`); fits(out, p.title, 44, OUTAGE.phone.w - 60, 'on the phone'); for (const m of p.clock) if (m.min < A.from || m.min > A.to) out.push(`minute ${m.min} is not on the time line`); p.clock.forEach((c, i) => { if (i && (c.at <= p.clock[i - 1].at || c.min < p.clock[i - 1].min)) out.push(`the clock runs back at step ${i + 1}`); });
  if (p.code) { if (p.code.lines.length > 3) out.push('three lines of code at most'); for (const l of p.code.lines) fits(out, l, OUTAGE.code.size, 860, 'on the code card', true); order(out, 'OutageDay', [['the code', p.code.at], ['the loop', p.code.loopAt], ['its end', p.code.until]]); } return [...out, ...bandProblems('OutageDay', p.tags, p.chips)];
};
export const outageWindows = (p: OutageDayProps): ActivityWindow[] => [w(0), w(p.people.at, 40), w(p.lanesAt), ...p.clock.slice(1).map((c) => w(c.at, 30)), w(p.api.label.at), ...opt(p.app.label?.at), ...(p.code ? [w(p.code.at), { from: p.code.loopAt, to: p.code.until + 12 }] : []), ...p.pulses.map((x) => w(x.at, 40)), ...band(p)];

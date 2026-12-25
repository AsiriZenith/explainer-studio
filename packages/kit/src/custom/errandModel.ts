// Lesson 5.3: subagents. A helper brings three hotels and none takes dogs; a neighbor shops with a note; two desks with a wall between them; a better note; sixty pages that never reach the main desk; three helpers at three doors; the code of one helper; a trip for a salt shaker; when to send one; a hotel by the sea.
// No React. What stands on the note, how many pages lie where, which hotel is right, where the neighbor is: all computed here.
import { bandProblems, lerp, type MemoryTag, type NameChip } from './flowShared';
import { clamp01, fits, frameWindows, order, type TextAtK } from './keyModel';
import { DESK, minutesOf, type NameAt, type SwapAt } from './newsModel';
import { interWidth } from '../theme/textWidth';
import type { ActivityWindow } from './timeline';

type Band = { tags: MemoryTag[]; chips: NameChip[] };
export type ErrandKind = 'hotel' | 'train' | 'weather';
export type HelperTool = 'search' | 'read' | 'times' | 'forecast' | 'book';
export type TopicIcon = 'sea' | 'sun' | 'money';
export type CostIcon = 'read' | 'zero' | 'pay';
export type WhenIcon = 'pages' | 'alone' | 'result';
export const GROUND = 850;
export const HOTEL = { w: 300, h: 370 } as const;
const ease = (t: number) => { const u = clamp01(t); return u * u * (3 - 2 * u); };
const plate = (out: string[], t: string, w: number, s = 1) => fits(out, t, DESK.size * s, w * s - 36, 'on the desk');
const swapFits = (out: string[], n: SwapAt, size: number, max: number, where: string) => { fits(out, n.name, size, max, where); if (n.then) fits(out, n.then.name, size, max, where); };
const windowsOf = (...xs: Array<[number, number]>): ActivityWindow[] => xs.map(([from, to]) => ({ from, to }));
/** pages that have come between `at` and `until` */
export const pagesAt = (p: { count: number; at: number; until: number }, f: number): number => Math.round(p.count * clamp01((f - p.at) / Math.max(1, p.until - p.at)));

// ── HelperHotels ─────────────────────────────────────────────────────────────────────────────────────────
export type Money = { price: string; at: number };
export type HelperHotelsProps = Band & {
  chat: { name: string; at: number; who: string; first: { lines: string[]; at: number; dogAt: number; pulses: number[] }; topics: Array<{ icon: TopicIcon; at: number }>; reply: TextAtK };
  helper: { at: number; thereAt: number }; pages: { count: number; at: number; until: number }; hotels: Money[]; pricesAt: number; dog: { at: number }; signsAt: number[]; wonderAt: number;
};
export const CHAT = { x: 96, y: 150, w: 690, h: 700, head: 84, first: { x: 220, y: 262, w: 540, h: 190, size: 44 }, topics: { y: 548, xs: [330, 490, 650] }, reply: { x: 126, y: 660, w: 560, h: 120, size: 46 } } as const;
export const CARDS = { xs: [860, 1190, 1520], y: 160 } as const;
export const hotelsProblems = (p: HelperHotelsProps, expect?: { pages?: number }): string[] => {
  const out: string[] = []; fits(out, p.chat.name, 46, CHAT.w - 80, 'on the chat'); for (const l of p.chat.first.lines) fits(out, l, CHAT.first.size, CHAT.first.w - 190, 'in the bubble'); fits(out, p.chat.reply.text, CHAT.reply.size, CHAT.reply.w - 60, 'in the bubble'); if (p.hotels.length !== 3 || p.signsAt.length !== 3) out.push('three hotels, three signs'); for (const h of p.hotels) fits(out, h.price, 46, 124, 'on the photo');
  order(out, 'HelperHotels', [['the chat', p.chat.at], ['the first message', p.chat.first.at], ['the dog in it', p.chat.first.dogAt], ...p.chat.topics.map((t): [string, number] => [t.icon, t.at]), ['the answer', p.chat.reply.at], ['the helper', p.helper.at], ['the pages', p.pages.at], ...p.hotels.map((h, i): [string, number] => [`hotel ${i + 1}`, h.at]), ['the prices', p.pricesAt], ...p.signsAt.map((a, i): [string, number] => [`sign ${i + 1}`, a]), ['the question', p.wonderAt]]);
  if (p.pages.until > (p.hotels[0]?.at ?? Infinity)) out.push('the hotels come before the pages are read'); if (expect?.pages !== undefined && expect.pages !== p.pages.count) out.push(`expect pages: ${expect.pages}, it is ${p.pages.count}`); return [...out, ...bandProblems('HelperHotels', p.tags, p.chips)];
};
export const hotelsWindows = (p: HelperHotelsProps): ActivityWindow[] => [...frameWindows(p), ...windowsOf([p.helper.at, p.helper.thereAt], [p.pages.at, p.pages.until])];

// ── ShoppingNote ─────────────────────────────────────────────────────────────────────────────────────────
export const PLACES = { kitchen: { x: 60, y: 150, w: 740 }, oven: 206, shelf: { x: 660, y: 344 }, salt: { x: 728, y: 337 }, table: { x: 680, y: 690, w: 226 }, milk: 616, friend: 724, cook: 432, door: 926, lamp: 1040, store: 1630, shop: 1756, people: 0.78 } as const;
export const SHEET = { x: 1140, y: 290, w: 400, h: 236, size: 72, name: 50 } as const;
export type ShoppingNoteProps = Band & {
  you: NameAt; neighbor: NameAt; store: NameAt; empty: { at: number }; note: { name: string; word: string; at: number; wordAt: number };
  walk: { goAt: number; thereAt: number; backAt: number; homeAt: number }; clock: { start: string; to: string; at: number; until: number; goneAt: number }; goodAt: number; friend: { at: number; failAt: number }; thought: { text: string; at: number; pulses: number[] };
  missing: { at: number }; wonderAt: number; fineAt: number; onlyAt: number; readAt: number;
};
/** where the neighbor is (0 = your door, 1 = in the store), which way they look and if they walk */
export const walkAt = (w: ShoppingNoteProps['walk'], f: number) => { const a = clamp01((f - w.goAt) / Math.max(1, w.thereAt - w.goAt)), b = clamp01((f - w.backAt) / Math.max(1, w.homeAt - w.backAt)), v = ease(a) - ease(b); return { v, moving: (a > 0 && a < 1) || (b > 0 && b < 1), side: (f >= w.goAt && f < w.backAt ? 1 : -1) as 1 | -1, inside: a >= 1 && b <= 0, has: f >= w.backAt }; };
export const noteProblems = (p: ShoppingNoteProps, expect?: { minutes?: number }): string[] => {
  const out: string[] = [], S = SHEET; for (const n of [p.you, p.neighbor]) fits(out, n.name, 50, 300, 'under the floor'); fits(out, p.store.name, 62, 370, 'over the store'); fits(out, p.note.name, S.name, S.w, 'under the note'); fits(out, p.note.word, S.size, S.w - 130, 'on the note'); fits(out, p.thought.text, 48, 370, 'in the thought');
  if (p.note.word.toLowerCase().includes(p.thought.text.toLowerCase().replace(/[^a-z- ]/g, ''))) out.push('the thought stands on the note: then nothing is missing'); const min = minutesOf(p.clock.to) - minutesOf(p.clock.start); if (min <= 0) out.push('the clock runs back'); if (expect?.minutes !== undefined && expect.minutes !== min) out.push(`expect minutes: ${expect.minutes}, it is ${min}`);
  order(out, 'ShoppingNote', [['you', p.you.at], ['the missing milk', p.empty.at], ['the neighbor', p.neighbor.at], ['the store', p.store.at], ['the note', p.note.at], ['its word', p.note.wordAt], ['the way there', p.walk.goAt], ['the store door', p.walk.thereAt], ['the way back', p.walk.backAt], ['the milk on the table', p.walk.homeAt], ['its praise', p.goodAt], ['the friend', p.friend.at], ['the ✗', p.friend.failAt], ['the thought', p.thought.at], ['the empty line', p.missing.at], ['the question', p.wonderAt], ['the answer', p.fineAt], ['the note alone', p.onlyAt], ['the look at it', p.readAt]]); return [...out, ...bandProblems('ShoppingNote', p.tags, p.chips)];
};
export const noteWindows = (p: ShoppingNoteProps): ActivityWindow[] => [...frameWindows(p), ...windowsOf([p.walk.goAt, p.walk.thereAt], [p.walk.backAt, p.walk.homeAt + 20], [p.clock.at, p.clock.until])];

// ── OwnDesk ──────────────────────────────────────────────────────────────────────────────────────────────
export type OwnDeskProps = Band & {
  store: string; you: SwapAt; neighbor: SwapAt; note: SwapAt & { word: string }; giveAt: number; desksAt: number; emptyAt: number; chat: { name: string; at: number; blindAt: number }; dog: { at: number; blindAt: number };
  sees: { own: TextAtK; task: TextAtK & { lines: string[] } }; workAt: number; report: { at: number; homeAt: number }; fork: TextAtK;
};
export const ROOMS = { wall: 960, s: 1.15, w: 400, main: 700, sub: 1400, board: { x: 96, y: 166, w: 390, h: 420 }, dog: { x: 250, s: 0.62 }, own: { x: 992, y: 166, w: 366, h: 206 }, task: { x: 1462, y: 166, w: 366, h: 206 }, fork: 38, pile: 1560, home: 846 } as const;
export const ownDeskProblems = (p: OwnDeskProps): string[] => {
  const out: string[] = [], R = ROOMS; for (const n of [p.you, p.neighbor]) { swapFits(out, n, 50, 420, 'under the floor'); if (!n.then) out.push(`"${n.name}" needs its real name`); } if (p.you.then) plate(out, p.you.then.name, R.w, R.s); if (p.neighbor.then) plate(out, p.neighbor.then.name, R.w, R.s); swapFits(out, p.note, SHEET.name, SHEET.w, 'under the note'); fits(out, p.note.word, SHEET.size, SHEET.w - 130, 'on the note');
  fits(out, p.chat.name, 40, R.board.w - 40, 'on the chat'); fits(out, p.sees.own.text, 38, R.own.w - 30, 'on its card'); fits(out, p.sees.task.text, 38, R.task.w - 30, 'on its card'); for (const l of p.sees.task.lines) fits(out, l, 38, R.task.w - 40, 'on the task'); fits(out, p.fork.text, R.fork, 860, 'under the floor'); if (p.sees.task.lines.some((l) => /dog/i.test(l))) out.push('here the dog must be missing on the task');
  order(out, 'OwnDesk', [['the real name of the neighbor', p.neighbor.then?.at], ['the real name of the cook', p.you.then?.at], ['the task', p.giveAt], ['the desks', p.desksAt], ['the empty desk', p.emptyAt], ['the look at the chat', p.chat.blindAt], ['the look at the dog', p.dog.blindAt], ['its instructions', p.sees.own.at], ['its task', p.sees.task.at], ['the work', p.workAt], ['the report', p.report.at], ['its arrival', p.report.homeAt]]); return [...out, ...bandProblems('OwnDesk', p.tags, p.chips)];
};
export const ownDeskWindows = (p: OwnDeskProps): ActivityWindow[] => [...frameWindows(p), ...windowsOf([p.workAt, p.report.at], [p.report.at, p.report.homeAt + 10])];

// ── BetterNote ───────────────────────────────────────────────────────────────────────────────────────────
export type BetterNoteProps = Band & { note: { name: string; at: number; lines: Array<TextAtK & { added?: boolean }> }; old: string[]; oldAt: number; pencilAt: number; hotels: Money[]; limit: number; dogAt: number };
export const BETTER = { x: 96, y: 160, w: 690, h: 470, size: 50, head: 96, line: 112 } as const;
const dollars = (t: string) => Number(t.replace(/[^\d.]/g, ''));
export const betterProblems = (p: BetterNoteProps, expect?: { under?: number }): string[] => {
  const out: string[] = [], B = BETTER; fits(out, p.note.name, 50, B.w - 80, 'on the note'); for (const l of p.note.lines) fits(out, l.text, B.size, B.w - (l.added ? 160 : 74), 'on the note'); if (p.old.length !== 3 || p.hotels.length !== 3) out.push('three hotels before, three after'); for (const t of [...p.old, ...p.hotels.map((h) => h.price)]) fits(out, t, 46, 124, 'on the photo');
  const added = p.note.lines.filter((l) => l.added).map((l) => l.text).join(' '); if (!/dog/i.test(added)) out.push('the better note must name the dog'); if (!added.includes(`$${p.limit}`)) out.push(`the better note must name the limit $${p.limit}`); for (const h of p.hotels) if (dollars(h.price) >= p.limit) out.push(`${h.price} is not under $${p.limit}`); if (expect?.under !== undefined && expect.under !== p.limit) out.push(`expect under: ${expect.under}, it is ${p.limit}`);
  order(out, 'BetterNote', [['the note', p.note.at], ...p.note.lines.map((l): [string, number] => [`"${l.text}"`, l.at]), ...p.hotels.map((h): [string, number] => [h.price, h.at])]); if (p.note.lines.some((l) => l.added && l.at < p.pencilAt)) out.push('a line is added before the pencil is there'); return [...out, ...bandProblems('BetterNote', p.tags, p.chips)];
};
export const betterWindows = (p: BetterNoteProps): ActivityWindow[] => frameWindows(p);

// ── CleanDesk ────────────────────────────────────────────────────────────────────────────────────────────
export type CleanDeskProps = Band & { main: NameAt; helper: NameAt; wishesAt: number; pages: { count: number; at: number; until: number }; whatif: { at: number; until: number; overAt: number }; sweepAt: number; report: { at: number; homeAt: number }; messAt: number; cleanAt: number };
export const CLEAN = { main: 480, helper: 1440, s: 1.3, w: 480, wish: { xs: [-190, 0, 190], w: 150, h: 128 }, sweep: 26, fly: 26 } as const;
/** pages on the main desk: only in the "what if", never in the real way */
export const mainPages = (p: Pick<CleanDeskProps, 'pages' | 'whatif' | 'sweepAt'>, f: number): number => (f >= p.sweepAt + CLEAN.sweep ? 0 : pagesAt({ count: p.pages.count, at: p.whatif.at, until: p.whatif.until }, f));
export const cleanProblems = (p: CleanDeskProps, expect?: { pages?: number; main?: number }): string[] => {
  const out: string[] = []; plate(out, p.main.name, CLEAN.w, CLEAN.s); plate(out, p.helper.name, CLEAN.w, CLEAN.s); order(out, 'CleanDesk', [['the main desk', p.main.at], ['the wishes', p.wishesAt], ['the mess', p.messAt], ['the helper', p.helper.at], ['its pages', p.pages.at], ['the pages on the main desk', p.whatif.at], ['the lost wishes', p.whatif.overAt], ['the way back', p.sweepAt], ['the report', p.report.at], ['its arrival', p.report.homeAt], ['the clean desk', p.cleanAt]]); if (p.pages.until > p.whatif.at) out.push('the pages must be read before they fall on the main desk');
  const end = mainPages(p, p.cleanAt); if (end !== 0) out.push(`${end} pages still lie on the main desk`); if (expect?.pages !== undefined && expect.pages !== p.pages.count) out.push(`expect pages: ${expect.pages}, it is ${p.pages.count}`); if (expect?.main !== undefined && expect.main !== end) out.push(`expect main: ${expect.main}, it is ${end}`); return [...out, ...bandProblems('CleanDesk', p.tags, p.chips)];
};
export const cleanWindows = (p: CleanDeskProps): ActivityWindow[] => [...frameWindows(p), ...windowsOf([p.pages.at, p.pages.until], [p.whatif.at, p.whatif.until], [p.sweepAt, p.sweepAt + 30])];

// ── ThreeErrands ─────────────────────────────────────────────────────────────────────────────────────────
export type ThreeErrandsProps = Band & { main: NameAt; doors: Array<{ kind: ErrandKind; name: string; at: number; tools: Array<{ tool: HelperTool; name: string }> }>; goAt: number; thereAt: number; ownAt: number; toolsAt: number[] };
export const ERRANDS = { main: 290, s: 1.1, w: 370, doors: [780, 1170, 1560], door: { w: 230, h: 400 }, helper: 194, hs: 0.52, belt: 918, size: 38 } as const;
export const errandsProblems = (p: ThreeErrandsProps): string[] => {
  const out: string[] = []; if (p.doors.length !== 3 || new Set(p.doors.map((d) => d.kind)).size !== 3) out.push('three different doors'); if (p.toolsAt.length !== 3) out.push('three belts'); plate(out, p.main.name, ERRANDS.w, ERRANDS.s); for (const d of p.doors) { fits(out, d.name, 48, 330, 'over its door'); if (d.tools.reduce((a, t) => a + 74 + interWidth(t.name, ERRANDS.size, 700) + 22, -22) > 392) out.push(`the tools of "${d.name}" do not fit under its door`); }
  order(out, 'ThreeErrands', [['the main desk', p.main.at], ['the start', p.goAt], ['the doors', p.thereAt], ...p.doors.map((d): [string, number] => [d.name, d.at]), ['their instructions', p.ownAt], ...p.toolsAt.map((a, i): [string, number] => [`belt ${i + 1}`, a])]); return [...out, ...bandProblems('ThreeErrands', p.tags, p.chips)];
};
export const errandsWindows = (p: ThreeErrandsProps): ActivityWindow[] => [...frameWindows(p), { from: p.goAt, to: p.thereAt }];

// ── HelperCode ───────────────────────────────────────────────────────────────────────────────────────────
export type HelperCodeProps = Band & {
  lines: string[]; codeAt: number; focus: Array<{ at: number; lines: number[] }>; helper: NameAt & { nameAt: number }; when: TextAtK & { pulses?: number[] }; how: TextAtK; tools: Array<{ tool: HelperTool; name: string; at: number }>; away: { tool: HelperTool; name: string; at: number }; trick: TextAtK & { until: number }; main: NameAt; sendAt: number; note: TextAtK;
};
export const HCODE = { panel: { x: 96, y: 160, w: 1260, pad: 26 }, sizes: [36, 35, 34], lineH: 1.4, col: { x: 1386, w: 456, mid: 1614 }, helper: { y: 832, s: 0.92 }, card: { w: 218, h: 124, y: 160, size: 38 }, belt: 906, main: { x: 1484, y: 246, s: 0.6 } } as const;
export const hcodeFit = (lines: string[], width: (t: string, s: number) => number) => HCODE.sizes.find((s) => lines.every((l) => width(l, s) <= HCODE.panel.w - 74));
export const hcodeProblems = (p: HelperCodeProps, width: (t: string, s: number) => number): string[] => {
  const out: string[] = [], code = p.lines.join('\n'), H = HCODE; if (hcodeFit(p.lines, width) === undefined) out.push('a line of code is too long for the panel'); if (p.lines.length > 14) out.push('at most 14 lines'); for (const k of p.focus) for (const n of k.lines) if (!p.lines[n - 1]) out.push(`there is no line ${n}`); order(out, 'HelperCode', p.focus.map((k, i): [string, number] => [`focus ${i + 1}`, k.at])); fits(out, p.helper.name, 34, 250, 'on the badge'); if (!code.includes(`"${p.helper.name}"`)) out.push(`"${p.helper.name}" is not the name in the code`);
  for (const k of [p.when, p.how]) fits(out, k.text, H.card.size, H.card.w - 24, 'on its card'); fits(out, p.trick.text, 40, 330, 'on the page'); fits(out, p.note.text, 38, 150, 'on the note'); fits(out, p.main.name, 40, 230, 'beside the main agent'); if (p.tools.length !== 2) out.push('two tools on the belt'); for (const t of [...p.tools, p.away]) fits(out, t.name, 36, 130, 'under its tool');
  const own = p.lines.find((l) => /^\s*tools=/.test(l)) ?? ''; if (new RegExp(p.away.name, 'i').test(own)) out.push(`"${p.away.name}" is in the tools of the helper`); if ((own.match(/"/g) ?? []).length / 2 !== p.tools.length) out.push('the belt does not have the tools of the code');
  order(out, 'HelperCode', [['the code', p.codeAt], ['the helper', p.helper.at], ['its badge', p.helper.nameAt], ['the description', p.when.at], ['the prompt', p.how.at], ...p.tools.map((t): [string, number] => [t.name, t.at]), [p.away.name, p.away.at], ['the page', p.trick.at], ['the main agent', p.main.at], ['the start', p.sendAt], ['the note', p.note.at]]); return [...out, ...bandProblems('HelperCode', p.tags, p.chips)];
};
export const hcodeWindows = (p: HelperCodeProps): ActivityWindow[] => frameWindows(p);

// ── SaltTrip ─────────────────────────────────────────────────────────────────────────────────────────────
export type SaltTripProps = Band & { store: string; you: SwapAt; neighbor: NameAt; costs: Array<TextAtK & { icon: CostIcon }>; costsOutAt: number; coat: { at: number; goAt: number }; salt: { at: number; failAt: number }; smallAt: number; takeAt: number; okAt: number };
export const SALT = { xs: [866, 1186, 1506], y: 150, w: 300, h: 176, size: 36 } as const;
export const saltProblems = (p: SaltTripProps): string[] => { const out: string[] = []; if (p.costs.length !== 3) out.push('three costs'); for (const k of p.costs) fits(out, k.text, SALT.size, SALT.w - 20, 'on its card'); swapFits(out, p.you, 50, 420, 'under the floor'); fits(out, p.neighbor.name, 50, 300, 'under the floor'); fits(out, p.store, 62, 370, 'over the store'); order(out, 'SaltTrip', [['the neighbor', p.neighbor.at], ...p.costs.map((k): [string, number] => [`"${k.text}"`, k.at]), ['the free sky', p.costsOutAt], ['the coat', p.coat.at], ['the way', p.coat.goAt], ['the salt', p.salt.at], ['the ✗', p.salt.failAt], ['the small task', p.smallAt], ['the hand', p.takeAt], ['the ✓', p.okAt]]); return [...out, ...bandProblems('SaltTrip', p.tags, p.chips)]; };
export const saltWindows = (p: SaltTripProps): ActivityWindow[] => [...frameWindows(p), { from: p.coat.goAt, to: p.salt.failAt }];

// ── WhenToSend ───────────────────────────────────────────────────────────────────────────────────────────
export type WhenToSendProps = Band & { steps: { names: string[]; both: string; at: number; threadsAt: number; togetherAt: number; okAt: number; until: number }; page: { name: string; at: number; pullAt: number; tearAt: number; until: number }; signs: Array<TextAtK & { icon: WhenIcon }>; signsAt: number };
export const WHEN = { s: 1.3, w: 380, xs: [520, 1400], page: { x: 960, y: 430, w: 460, h: 330 }, board: { xs: [380, 960, 1540], y: 190, w: 540, h: 400 }, size: 46 } as const;
export const whenProblems = (p: WhenToSendProps): string[] => { const out: string[] = []; if (p.steps.names.length !== 2 || p.signs.length !== 3) out.push('two steps, three signs'); for (const n of p.steps.names) plate(out, n, WHEN.w, WHEN.s); plate(out, p.steps.both, WHEN.w, WHEN.s); fits(out, p.page.name, 44, WHEN.page.w / 2 - 30, 'on the page'); for (const k of p.signs) fits(out, k.text, WHEN.size, WHEN.board.w - 40, 'on its sign'); order(out, 'WhenToSend', [['the steps', p.steps.at], ['the threads', p.steps.threadsAt], ['one desk', p.steps.togetherAt], ['its ✓', p.steps.okAt], ['its end', p.steps.until], ['the page', p.page.at], ['the pull', p.page.pullAt], ['the tear', p.page.tearAt], ['the end of the page', p.page.until], ['the signs', p.signsAt], ...p.signs.map((k): [string, number] => [`"${k.text}"`, k.at])]); return [...out, ...bandProblems('WhenToSend', p.tags, p.chips)]; };
export const whenWindows = (p: WhenToSendProps): ActivityWindow[] => [...frameWindows(p), { from: p.page.pullAt, to: p.page.tearAt + 20 }];

// ── SeaHotel ─────────────────────────────────────────────────────────────────────────────────────────────
export type SeaHotelProps = Band & { name: string; at: number; small: TextAtK; view: TextAtK; dog: { at: number; okAt: number } };
export const SEA = { house: { x: 640, y: 206, w: 1180 }, room: { x: 690, y: 330, w: 1080 }, window: { x: 1392, y: 384, w: 300, h: 190 }, bed: 1430, dog: 896, size: 44 } as const;
export const seaProblems = (p: SeaHotelProps): string[] => { const out: string[] = []; fits(out, p.name, 64, 420, 'over the hotel'); fits(out, p.small.text, SEA.size, 340, 'in the room'); fits(out, p.view.text, SEA.size, 260, 'beside the window'); order(out, 'SeaHotel', [['the hotel', p.at], ['the small room', p.small.at], ['the view', p.view.at], ['the dog', p.dog.at], ['its ✓', p.dog.okAt]]); return [...out, ...bandProblems('SeaHotel', p.tags, p.chips)]; };
export const seaWindows = (p: SeaHotelProps): ActivityWindow[] => [...frameWindows(p), { from: 0, to: p.dog.okAt + 60 }];
/** a point on the way of something that flies in a small arc */
export const flyAt = (a: { x: number; y: number }, b: { x: number; y: number }, up: number, t: number) => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) - up * Math.sin(Math.PI * t) });

// Lesson 2.2: conversations that remember. A hotel at night with its chat assistant, the front desk with one folder for every guest, the four steps of one turn, the whole reply,
// one folder for two guests, folders that get thicker, and pages you must not rewrite. No React. Every place, count, page and token is computed here.
import { interWidth, monoWidth, wrapInter } from '../theme/textWidth';
import { bandProblems, type MemoryTag, type NameChip } from './flowShared';
import type { ActivityWindow } from './timeline';

type Band = { tags: MemoryTag[]; chips: NameChip[] };
export type TextAtF = { text: string; at: number };
export type Tone = 'a' | 'b' | 'n';
export type Hair = 'long' | 'short' | 'dev';
export type Swap = { name: string; at: number; then?: { name: string; at: number } };
const w = (from: number, len = 20): ActivityWindow => ({ from, to: from + len });
const opt = (...xs: Array<number | undefined>): ActivityWindow[] => xs.flatMap((a) => (a === undefined ? [] : [w(a)]));
const band = (p: Band): ActivityWindow[] => [...p.tags.map((t) => w(t.at, 34)), ...p.chips.map((c) => w(c.at, 14))];
const clamp = (t: number) => Math.min(1, Math.max(0, t));
const smooth = (t: number) => { const k = clamp(t); return k * k * (3 - 2 * k); };
const ordered = (xs: Array<number | undefined>) => { const v = xs.filter((x): x is number => x !== undefined); return v.every((x, i) => !i || x >= v[i - 1]); };
const fits = (out: string[], t: string, size: number, max: number, where: string) => { if (interWidth(t, size, 700) > max) out.push(`"${t}" does not fit ${where}: shorten it`); };
export const thousands = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

// ── HotelChat ───────────────────────────────────────────────────────────────────────────────────────────
export type HotelGuest = { name: string; hair: Hair; tone: Tone; /** window 0 to 5, from the top left */ room: number; at: number; plate?: { text: string; at: number }; happyAt?: number };
export type HotelMessage = { from: 'guest' | 'app'; text: string; at: number; failAt?: number; okAt?: number; pulses: number[] };
export type HotelChatProps = Band & {
  sign: string; title: string; claude?: TextAtF; /** the hotel stands alone until this word */ panelAt?: number; week?: { title: string; at: number; over: number; checks: TextAtF[]; until: number }; darkAt: number; live?: TextAtF;
  guests: HotelGuest[]; messages: HotelMessage[]; /** what one message gives away: a line from it to a window */ leak?: { message: number; guest: number; at: number };
  fix?: { was: string; now: string; at: number }; morningAt?: number;
};
export const HOTEL = {
  sky: { x: 96, y: 160, w: 764, h: 700 }, house: { x: 196, y: 338, w: 564, h: 522 }, win: { x: 232, y: 386, w: 136, h: 136, dx: 178, dy: 186 }, door: { x: 408, y: 746, w: 140 },
  panel: { x: 916, y: 160, w: 908, h: 700, bar: 92, pad: 36 }, size: 48, line: 58, padX: 32, padY: 20, gap: 26, max: 836, mark: 66, code: 32, codeH: 150, day: { r: 44, step: 116, y: 420 }, check: { y: 540, step: 104, size: 50 },
} as const;
export const winAt = (i: number) => ({ x: HOTEL.win.x + (i % 3) * HOTEL.win.dx, y: HOTEL.win.y + Math.floor(i / 3) * HOTEL.win.dy });
export const hotelChat = (p: HotelChatProps) => {
  const P = HOTEL.panel; let y = P.y + P.bar + P.pad + (p.fix ? HOTEL.codeH + HOTEL.gap : 0);
  return p.messages.map((m) => {
    const extra = m.failAt !== undefined || m.okAt !== undefined ? HOTEL.mark : 0, lines = wrapInter(m.text, HOTEL.size, HOTEL.max - 2 * HOTEL.padX - extra, 600);
    const width = Math.ceil(Math.max(...lines.map((l) => interWidth(l, HOTEL.size, 600)))) + 2 * HOTEL.padX + extra, h = lines.length * HOTEL.line + 2 * HOTEL.padY;
    const row = { lines, w: width, h, y, x: m.from === 'guest' ? P.x + P.w - P.pad - width : P.x + P.pad };
    y += h + HOTEL.gap; return row;
  });
};
export const hotelProblems = (p: HotelChatProps): string[] => {
  const out: string[] = [], P = HOTEL.panel, rows = hotelChat(p), last = rows[rows.length - 1];
  fits(out, p.sign, 58, 380, 'on the roof'); fits(out, p.title, 42, P.w - (p.claude ? 440 : 80), 'in the window title'); if (p.claude) fits(out, p.claude.text, 36, 320, 'in the window title'); if (p.live) fits(out, p.live.text, 40, 300, 'over the house');
  for (const [i, r] of rows.entries()) { if (r.w > P.w - 2 * P.pad) out.push(`message ${i + 1} is too wide`); if (i && p.messages[i].at <= p.messages[i - 1].at) out.push(`message ${i + 1} comes before message ${i}`); }
  if (last && last.y + last.h > P.y + P.h - 20) out.push('the messages do not fit in the window: shorten them');
  if (p.week) { for (const c of p.week.checks) fits(out, c.text, HOTEL.check.size, 600, 'in the test list'); if (!ordered([p.week.at, ...p.week.checks.map((c) => c.at), p.week.until, ...p.messages.map((m) => m.at)])) out.push('the test week comes first, then the real chat'); }
  if (p.fix) for (const t of [p.fix.was, p.fix.now]) if (monoWidth(t, HOTEL.code) > P.w - 2 * P.pad - 100) out.push(`"${t}" does not fit in the code box`);
  if (new Set(p.guests.map((g) => g.room)).size !== p.guests.length) out.push('two guests in one room');
  if (p.leak && (!p.messages[p.leak.message] || !p.guests[p.leak.guest]?.plate)) out.push('leak: needs its message, and a guest with a plate on the window');
  if (p.morningAt !== undefined && p.morningAt < p.darkAt + 40) out.push('first the night, then the morning');
  return [...out, ...bandProblems('HotelChat', p.tags, p.chips)];
};
export const hotelWindows = (p: HotelChatProps): ActivityWindow[] => [w(0), ...opt(p.claude?.at, p.live?.at, p.panelAt), w(p.darkAt, 40), ...(p.morningAt !== undefined ? [w(p.morningAt, 60)] : []), ...(p.week ? [w(p.week.at, p.week.over), ...p.week.checks.map((c) => w(c.at)), w(p.week.until)] : []), ...p.guests.flatMap((g) => [w(g.at), ...opt(g.plate?.at, g.happyAt)]), ...p.messages.flatMap((m) => [w(m.at), ...opt(m.failAt, m.okAt), ...m.pulses.map((a) => w(a, 44))]), ...(p.leak ? [w(p.leak.at, 40)] : []), ...(p.fix ? [w(p.fix.at, 44)] : []), ...band(p)];

// ── FrontDesk ────────────────────────────────────────────────────────────────────────────────────────────
export type DeskFolder = { name: string; tone: Tone; hair: Hair; at: number };
export type DeskVisit = { folder: number; at: number; takeAt: number; openAt: number; readAt?: number; ask?: TextAtF; answer?: TextAtF; writeAt?: number; backAt: number; leaveAt: number };
export type FrontDeskProps = Band & { clerk: Swap; shelf: Swap; paper: Swap; memory: { text: string; shows: Array<{ at: number; until: number }> }; folders: DeskFolder[]; visits: DeskVisit[]; own?: { at: number; pulses: number[] } };
export const FDESK = { shelf: { x: 96, y: 176, w: 700, h: 436, pad: 26 }, cell: { w: 204, h: 170, gap: 18 }, counter: { x: 96, y: 672, w: 1728, h: 188, top: 34 }, clerk: { x: 966, y: 462, s: 1.12 }, guest: { x: 1660, y: 462, s: 1.12, from: 2140 }, open: { x: 1318, y: 634, w: 208, h: 236 }, label: 790, size: 44, bubble: { size: 40, line: 48, pad: 28 }, go: 24 } as const;
export const cellAt = (i: number) => { const S = FDESK.shelf, C = FDESK.cell; return { x: S.x + S.pad + C.w / 2 + (i % 3) * (C.w + C.gap), y: S.y + S.pad + C.h / 2 + Math.floor(i / 3) * (C.h + 30) }; };
/** where a folder is: `out` 0 = on the shelf, 1 = on the desk; how far it is open; how many lines it has */
export const folderState = (p: FrontDeskProps, i: number, f: number): { out: number; open: number; lines: number; write: number; read: number; active: boolean } => {
  let lines = 2 + (i % 2), s = { out: 0, open: 0, lines, write: 0, read: 0, active: false };
  for (const v of p.visits.filter((x) => x.folder === i)) {
    if (f < v.takeAt) break;
    const back = v.backAt, out = smooth((f - v.takeAt) / FDESK.go) * (1 - smooth((f - back - 12) / FDESK.go)), write = v.writeAt !== undefined ? smooth((f - v.writeAt) / 28) : 0;
    s = { out, open: smooth((f - v.openAt) / 14) * (1 - smooth((f - back) / 12)), lines, write, read: v.readAt !== undefined && f >= v.readAt && f < v.readAt + 34 ? (f - v.readAt) / 34 : 0, active: f < back + 12 + FDESK.go };
    if (v.writeAt !== undefined && f >= v.writeAt + 28) { lines += 1; s = { ...s, lines, write: 0 }; }
  }
  return s;
};
export const bubbleOf = (t: string, max = 360) => { const B = FDESK.bubble, lines = wrapInter(t, B.size, max, 700); return { lines, w: Math.max(...lines.map((l) => interWidth(l, B.size, 700))) + 2 * B.pad, h: lines.length * B.line + 2 * B.pad - 8 }; };
export const frontDeskProblems = (p: FrontDeskProps): string[] => {
  const out: string[] = [];
  for (const s of [p.shelf]) for (const t of [s.name, s.then?.name]) if (t) fits(out, t, FDESK.size, 520, 'on the shelf board');
  for (const s of [p.clerk, p.paper]) for (const t of [s.name, s.then?.name]) if (t) fits(out, t, FDESK.size, 300, 'on the desk');
  for (const x of p.folders) fits(out, x.name, 42, FDESK.cell.w - 40, 'on its folder');
  for (const v of p.visits) { for (const b of [v.ask, v.answer]) if (b && bubbleOf(b.text).lines.length > 2) out.push(`"${b.text}": two short lines fit in a bubble`); if (!ordered([v.at, v.takeAt, v.openAt, v.readAt, v.answer?.at, v.writeAt, v.backAt, v.leaveAt])) out.push(`the visit of ${p.folders[v.folder]?.name}: come, take, open, read, answer, write, put back, leave`); if (!p.folders[v.folder]) out.push('a visit without a folder'); }
  p.visits.forEach((v, i) => { const b = p.visits[i - 1]; if (b && (v.at < b.leaveAt || v.takeAt < b.backAt + 12)) out.push('one guest after the other: the folder goes back first'); });
  p.memory.shows.forEach((m) => { if (p.visits.some((v) => v.answer && v.answer.at < m.until && m.at < v.leaveAt)) out.push('the memory and an answer cannot share one bubble'); });
  return [...out, ...bandProblems('FrontDesk', p.tags, p.chips)];
};
export const frontDeskWindows = (p: FrontDeskProps): ActivityWindow[] => [w(0), ...[p.clerk, p.shelf, p.paper].flatMap((s) => [w(s.at), ...(s.then ? [w(s.then.at, 24)] : [])]), ...p.memory.shows.flatMap((m) => [w(m.at), w(m.until)]), ...p.folders.map((x) => w(x.at, 16)), ...p.visits.flatMap((v) => [w(v.at, 26), w(v.takeAt, FDESK.go), w(v.openAt, 14), ...(v.readAt !== undefined ? [w(v.readAt, 34)] : []), ...opt(v.ask?.at, v.answer?.at), ...(v.writeAt !== undefined ? [w(v.writeAt, 28)] : []), w(v.backAt, 36), w(v.leaveAt, 26)]), ...(p.own ? [w(p.own.at), ...p.own.pulses.map((a) => w(a, 44))] : []), ...band(p)];

// ── TurnLoop ─────────────────────────────────────────────────────────────────────────────────────────────
export type LoopIcon = 'shelf' | 'ask' | 'claude' | 'save';
export type TurnLoopProps = Band & { at: number; pages: number; steps: Array<{ icon: LoopIcon; text: string; at: number }>; next?: TextAtF };
export const LOOP = { x: [282, 734, 1186, 1638], y: 340, r: 164, label: 560, size: 44, line: 52, track: 872, folder: { w: 216, h: 130, y: 776 }, go: 24, home: 54 } as const;
/** pages in the folder after `n` finished steps: the question adds one, the reply adds one */
export const loopPages = (p: TurnLoopProps, f: number) => p.pages + p.steps.filter((s) => (s.icon === 'ask' || s.icon === 'save') && f >= s.at + LOOP.go).length;
export const loopProblems = (p: TurnLoopProps): string[] => {
  const out: string[] = [];
  for (const s of p.steps) { const l = wrapInter(s.text, LOOP.size, 400, 700); if (l.length > 2) out.push(`"${s.text}" needs ${l.length} lines, 2 fit`); }
  if (!ordered([p.at, ...p.steps.map((s) => s.at), p.next?.at])) out.push('the steps come in their order');
  return [...out, ...bandProblems('TurnLoop', p.tags, p.chips)];
};
export const loopWindows = (p: TurnLoopProps): ActivityWindow[] => [w(p.at, 44), ...p.steps.map((s) => w(s.at, 34)), ...(p.next ? [w(p.next.at, LOOP.home)] : []), ...band(p)];

// ── WholeReply ───────────────────────────────────────────────────────────────────────────────────────────
export type WholeReplyProps = Band & { title: string; folder: string; blocks: Array<{ type: string; text: string; pulses: number[] }>; only: { block: number; at: number; failAt: number }; all: { at: number; okAt: number } };
export const WHOLE = { x: 96, w: 700, y: 170, h: 680, pad: 34, head: 92, block: { h: 158, gap: 24 }, folder: { x: 1100, y: 250, w: 724, h: 600, tab: 84 }, go: 28 } as const;
export const wholeY = (i: number) => WHOLE.y + WHOLE.head + 8 + i * (WHOLE.block.h + WHOLE.block.gap);
export const slotY = (i: number) => WHOLE.folder.y + WHOLE.folder.tab + 16 + i * (WHOLE.block.h + 16);
export const wholeProblems = (p: WholeReplyProps): string[] => {
  const out: string[] = [], bw = WHOLE.w - 2 * WHOLE.pad;
  if (monoWidth(p.title, 42) > bw) out.push(`"${p.title}" does not fit over the reply`); if (monoWidth(p.folder, 42) > 330) out.push(`"${p.folder}" does not fit on the tab`);
  for (const b of p.blocks) { if (monoWidth(b.type, 40) > bw - 60) out.push(`"${b.type}" does not fit in its block`); fits(out, b.text, 38, bw - 60, 'in its block'); }
  if (!ordered([p.only.at, p.only.failAt, p.all.at, p.all.okAt])) out.push('first only the text ✗, then the whole reply ✓'); if (!p.blocks[p.only.block]) out.push('only: this block does not exist');
  return [...out, ...bandProblems('WholeReply', p.tags, p.chips)];
};
export const wholeWindows = (p: WholeReplyProps): ActivityWindow[] => [w(0), ...p.blocks.flatMap((b) => b.pulses.map((a) => w(a, 44))), w(p.only.at, WHOLE.go), w(p.only.failAt), w(p.all.at, WHOLE.go + 12), w(p.all.okAt), ...band(p)];

// ── SharedFolder ─────────────────────────────────────────────────────────────────────────────────────────
export type SharedNote = { who: 0 | 1; text: string; at: number };
export type SharedFolderProps = Band & {
  code: TextAtF; forAll?: TextAtF; people: [HotelGuestLite, HotelGuestLite]; alone: { name: string; at: number; note: TextAtF; okAt: number; until: number }; notes: SharedNote[];
  read: { at: number; over: number }; answer: { text: string; at: number; failAt: number; until: number }; one?: TextAtF; not?: { text: string; at: number; strikeAt: number }; splitAt: number; check: { text: string; at: number; okAt: number }; first: { at: number; until: number; /** what the second person says at the start */ says?: TextAtF };
};
export type HotelGuestLite = { name: string; hair: Hair; tone: Tone; at: number };
export const SHARED = { person: { x: [200, 1720], y: 470, s: 1 }, name: 716, bot: { x: [1200, 1440], y: 240, s: 0.7 }, folder: { w: 640, y: 344, h: 516, tab: 76 }, own: { x: [640, 1280], w: 590 }, note: { w: 540, size: 38, line: 46, pad: 16, gap: 14 }, go: 24, split: 34 } as const;
export const noteLines = (t: string) => wrapInter(t, SHARED.note.size, SHARED.note.w - 122, 600);
export const noteH = (t: string) => Math.max(88, noteLines(t).length * SHARED.note.line + 2 * SHARED.note.pad);
/** y of every note inside a folder that holds exactly these notes */
export const noteTops = (texts: string[]) => { let y: number = SHARED.folder.y + SHARED.folder.tab + 22; return texts.map((t) => { const at = y; y += noteH(t) + SHARED.note.gap; return at; }); };
export const sharedProblems = (p: SharedFolderProps, expect?: { mixed?: number }): string[] => {
  const out: string[] = [], end = SHARED.folder.y + SHARED.folder.h - 14, tops = noteTops(p.notes.map((n) => n.text)), last = p.notes.length - 1;
  if (last >= 0 && tops[last] + noteH(p.notes[last].text) > end) out.push('the notes do not fit in the folder: fewer or shorter notes');
  if (monoWidth(p.code.text, 42) > 420) out.push(`"${p.code.text}" does not fit on the tab`); fits(out, p.check.text, 42, 470, 'on the folder');
  if (new Set(p.notes.map((n) => n.who)).size < 2) out.push('both guests need a note, or nothing gets mixed');
  if (!ordered([p.first.at, p.code.at, p.first.until, p.alone.at, p.alone.note.at, p.alone.okAt, p.alone.until, ...p.notes.map((n) => n.at), p.read.at, p.answer.at, p.answer.failAt, p.splitAt, p.check.at, p.check.okAt])) out.push('the story goes: one list, one guest ✓, two guests, their notes, read, wrong answer ✗, split, check');
  if (p.answer.until > p.splitAt) out.push('the wrong answer leaves before the folder splits');
  const people = new Set(p.notes.map((n) => n.who)).size; if (expect?.mixed !== undefined && expect.mixed !== people) out.push(`expect mixed: ${expect.mixed}, notes of ${people} guests are in the folder`);
  return [...out, ...bandProblems('SharedFolder', p.tags, p.chips)];
};
export const sharedWindows = (p: SharedFolderProps): ActivityWindow[] => [w(0), w(p.first.at), w(p.first.until), ...opt(p.first.says?.at), w(p.code.at, 30), ...opt(p.forAll?.at, p.one?.at, p.not?.at, p.not?.strikeAt), w(p.alone.at, 24), w(p.alone.note.at, 24), w(p.alone.okAt), w(p.alone.until), ...p.people.map((x) => w(x.at, 24)), ...p.notes.map((n) => w(n.at, SHARED.go)), w(p.read.at, p.read.over), w(p.answer.at), w(p.answer.failAt), w(p.answer.until), w(p.splitAt, SHARED.split + 10), w(p.check.at, 24), w(p.check.okAt, 30), ...band(p)];

// ── PageStacks ───────────────────────────────────────────────────────────────────────────────────────────
export type PageStacksProps = Band & {
  count: number; each: number; at: number; /** before the stacks: a folder that gets thicker, then what one page means */ intro?: { growAt: number; unit: string; unitAt: number }; firstAt: number; second: { q: number; a: number; next: number; sumAt: number }; third: { at: number; sumAt: number }; restAt: number; over: number;
  typed: TextAtF; read: TextAtF; label: string; travel?: number; cache?: TextAtF; fold?: { at: number; /** 0 = every page goes into the note */ keep: number; part: string; old: string; oldAt: number; news?: string; newsAt?: number; by?: TextAtF };
};
export const STACK = { x: 96, step: 133, w: 108, h: 22, pitch: 28, base: 846, /** the first three requests are drawn this much larger */ zoom: 3, side: { x: 1470, w: 354 }, big: { x: 660, w: 600, h: 24, pitch: 31, note: 150 }, /** the one large note when no page stays */ all: { x: 560, y: 390, w: 800, h: 320 }, go: 34 } as const;
/** request n sends the whole folder: n questions and n − 1 answers */
export const sheetsOf = (n: number) => 2 * n - 1;
export const stackTotals = (p: { count: number; each: number }) => ({ typed: p.count * p.each, read: Array.from({ length: p.count }, (_, i) => sheetsOf(i + 1) * p.each).reduce((a, b) => a + b, 0), last: sheetsOf(p.count) * p.each });
/** the frame on which sheet `s` (0 = the oldest) of request `n` (1 …) lands */
export const sheetAt = (p: PageStacksProps, n: number, s: number): number => {
  if (n === 1) return p.firstAt; if (n === 2) return [p.second.q, p.second.a, p.second.next][s]; if (n === 3) return p.third.at + s * 5;
  return p.restAt + ((n - 4) / Math.max(1, p.count - 3)) * p.over + s * 1.2;
};
export const stacksProblems = (p: PageStacksProps, expect?: { typed?: number; read?: number; last?: number }): string[] => {
  const out: string[] = [], t = stackTotals(p);
  if (STACK.base - sheetsOf(p.count) * STACK.pitch < 210) out.push('the last stack is too high'); if (STACK.x + (p.count - 1) * STACK.step + STACK.w > STACK.side.x - 20) out.push('too many stacks for one row');
  for (const x of [p.typed, p.read]) fits(out, x.text, 44, STACK.side.w, 'beside the stacks'); if (p.intro) fits(out, p.intro.unit, 64, 940, 'on the page');
  if (!ordered([p.at, p.intro?.growAt, p.intro?.unitAt, p.firstAt, p.second.q, p.second.a, p.second.next, p.second.sumAt, p.third.at, p.third.sumAt, p.restAt, p.restAt + p.over, p.typed.at, p.read.at, p.travel, p.cache?.at, p.fold?.at, p.fold?.oldAt, p.fold?.newsAt, p.fold?.by?.at])) out.push('requests 1, 2, 3, the rest, typed, read, then cache and summary');
  if (p.fold && p.fold.keep >= sheetsOf(p.count) - 1) out.push('fold: keep some of the newest pages, not all');
  if (p.fold && p.fold.keep > 0 && (p.fold.news === undefined || p.fold.newsAt === undefined)) out.push('fold: the pages that stay need `news` and `news_at`');
  if (p.fold && p.fold.keep === 0 && (p.fold.news !== undefined || p.fold.newsAt !== undefined)) out.push('fold: with keep 0 no page stays, so leave out `news`');
  if (p.fold && p.fold.keep > 0 && p.fold.by) out.push('fold: `by` stands under the one large note, it needs keep 0');
  for (const k of ['typed', 'read', 'last'] as const) if (expect?.[k] !== undefined && expect[k] !== t[k]) out.push(`expect ${k}: ${expect[k]}, it is ${t[k]}`);
  return [...out, ...bandProblems('PageStacks', p.tags, p.chips)];
};
export const stacksWindows = (p: PageStacksProps): ActivityWindow[] => [w(p.at), ...(p.intro ? [w(p.intro.growAt, 44), w(p.intro.unitAt, 24)] : []), w(p.firstAt), w(p.second.q), w(p.second.a), w(p.second.next), w(p.second.sumAt), w(p.third.at, 40), w(p.third.sumAt), w(p.restAt, p.over + 30), w(p.typed.at, 36), w(p.read.at, 46), ...(p.travel !== undefined ? [w(p.travel, 60)] : []), ...opt(p.cache?.at), ...(p.fold ? [w(p.fold.at, STACK.go), w(p.fold.oldAt, 40), ...opt(p.fold.newsAt), ...opt(p.fold.by?.at)] : []), ...band(p)];

// ── PageTrain ────────────────────────────────────────────────────────────────────────────────────────────
export type PageTrainProps = Band & {
  pages: number; first: string; addAt: number; add: string; keepAt: number; edit: { page: number; at: number }; erase: { page: number; at: number }; cache: { text: string; at: number; breakAt: number }; think: { page: number; text: string; at: number; linkAt: number; /** what the line back to page 1 means */ link?: string; /** the changed page is shown once more */ hitAt?: number; fail: string; failAt: number };
  rewindAt: number; noEdit: { at: number }; news: TextAtF; cut: { at: number; text: string; textAt: number; /** a title over the clean start */ title?: string };
};
export const TRAIN = { x: 96, y: 270, w: 222, h: 460, gap: 29, line: 46, cache: { y: 206, size: 46 }, foot: 790 } as const;
export const trainX = (i: number) => TRAIN.x + i * (TRAIN.w + TRAIN.gap);
/** pages that still match from the start after a change on page `edit` (1 …) */
export const keptPages = (pages: number, edit?: number) => (edit === undefined ? pages : edit - 1);
export const trainProblems = (p: PageTrainProps, expect?: { kept?: number }): string[] => {
  const out: string[] = [], kept = keptPages(p.pages, Math.min(p.edit.page, p.erase.page));
  if (trainX(p.pages) + TRAIN.w > 1824) out.push('too many pages for one row');
  for (const t of [p.first, p.news.text, p.add, p.cut.text]) for (const word of t.split(' ')) fits(out, word, 40, TRAIN.w - 30, 'on a page'); fits(out, p.think.text, 36, TRAIN.w - 30, 'on a page'); fits(out, p.think.fail, 44, 700, 'under the pages'); if (p.think.link) fits(out, p.think.link, 46, 1100, 'under the pages'); if (p.cut.title) fits(out, p.cut.title, 52, 1200, 'over the new start');
  if (!(p.edit.page > 1 && p.edit.page < p.think.page && p.think.page <= p.pages)) out.push('the change is on an old page, before the page with the thinking block');
  if (!ordered([p.addAt, p.keepAt, p.edit.at, p.erase.at, p.cache.at, p.cache.breakAt, p.think.at, p.think.linkAt, p.think.hitAt, p.think.failAt, p.rewindAt, p.noEdit.at, p.news.at, p.cut.at, p.cut.textAt])) out.push('the story goes: add, keep, edit ✗, cache, thinking ✗, rewind, new page ✓, clean cut');
  if (expect?.kept !== undefined && expect.kept !== kept) out.push(`expect kept: ${expect.kept}, ${kept} pages still match`);
  return [...out, ...bandProblems('PageTrain', p.tags, p.chips)];
};
export const trainWindows = (p: PageTrainProps): ActivityWindow[] => [w(0, 40), w(p.addAt), w(p.keepAt, 40), w(p.edit.at, 40), w(p.erase.at, 40), w(p.cache.at), w(p.cache.breakAt, 30), w(p.think.at), w(p.think.linkAt, 30), ...(p.think.hitAt !== undefined ? [w(p.think.hitAt, 50)] : []), w(p.think.failAt), w(p.rewindAt, 30), w(p.noEdit.at, 40), w(p.news.at, 30), w(p.cut.at, 40), w(p.cut.textAt), ...band(p)];

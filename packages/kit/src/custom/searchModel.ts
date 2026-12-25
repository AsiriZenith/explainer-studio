// Lesson 3.6: full context or retrieval. A washing machine and its help assistant, a thin cookbook, a library with a librarian, two ways into the prompt, a pile of pages under a line, three reasons to search, a map of meaning, a piece without its title.
// No React. What a picture may show (is the right page among the results? is this pile under the line? was the title cut off?) is computed here.
import { interWidth } from '../theme/textWidth';
import { bandProblems, type MemoryTag, type NameChip } from './flowShared';
import { fits, frameWindows, mono, order, type TextAtK } from './keyModel';
import type { ActivityWindow } from './timeline';

type Band = { tags: MemoryTag[]; chips: NameChip[] };
type NameAt = { name: string; at: number };
/** the same words, letters and digits only: "E18:" and "e18" are the same */
export const tokensOf = (s: string): string[] => s.toLowerCase().match(/[a-z0-9]+/g) ?? [];
/** does the search by exact words find this text? every token of the question's code must stand in it */
export const exactHit = (text: string, code: string) => { const t = tokensOf(text), c = tokensOf(code); return c.length > 0 && c.every((w) => t.includes(w)); };
export const group = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ',');

// ── WasherHelp ───────────────────────────────────────────────────────────────────────────────────────────
export type WasherHelpProps = Band & {
  washer: { at: number; code: string; codeAt: number; /** the water goes, then the drum turns and the display shows a time */ fixed?: { drainAt: number; runAt: number; time: string } };
  customer: { at: number; hair: 'long' | 'short'; lines: TextAtK[] }; claude: { at: number };
  answer: { at: number; lines: TextAtK[]; is: 'fail' | 'ok'; markAt: number; pulses: number[] };
  manual?: { count: number; unit: string; at: number; page: { no: number; at: number; lines: TextAtK[]; pulses: number[] } };
  tries: Array<TextAtK & { failAt: number }>; wait?: TextAtK;
};
export const WASH = {
  floor: 862, washer: { x: 96, w: 384, h: 496 }, alone: { x: 96, w: 480, h: 640 }, person: { x: 640, s: 0.8 }, personAlone: { x: 760, s: 0.86 }, claude: { x: 960, s: 0.9 }, claudeAlone: { x: 1540, s: 1.1 },
  ask: { x: 400, y: 232, w: 608, h: 156, size: 46, line: 60 }, askAlone: { x: 936, y: 232, w: 560, h: 156, size: 50, line: 64 }, answer: { x: 1010, y: 264, w: 500, h: 220, size: 46, line: 60 }, answerAlone: { x: 1540, y: 262, w: 560, h: 230, size: 50, line: 64 },
  stack: { x: 1440, w: 384, top: 214, size: 48 }, page: { x: 1112, y: 478, w: 712, h: 262, size: 45, line: 62 }, tries: { y: 938, xs: [660, 1260], size: 48 }, wait: { x: 820, y: 330 },
} as const;
export const washerProblems = (p: WasherHelpProps): string[] => {
  const out: string[] = [], W = WASH, alone = !p.manual, A = alone ? W.askAlone : W.ask, R = alone ? W.answerAlone : W.answer;
  for (const l of p.customer.lines) fits(out, l.text, A.size, A.w - 50, 'in the message'); for (const l of p.answer.lines) fits(out, l.text, R.size, R.w - 50, 'in the answer'); for (const t of p.tries) fits(out, t.text, W.tries.size, 460, 'under the picture');
  mono(out, p.washer.code, 92, 230, 'on the display'); if (p.washer.fixed) mono(out, p.washer.fixed.time, 92, 260, 'on the display');
  if (!p.customer.lines.some((l) => exactHit(l.text, p.washer.code))) out.push(`the message does not name "${p.washer.code}"`);
  const M = p.manual, said = p.answer.lines.map((l) => l.text).join(' ');
  if (M) { for (const l of M.page.lines) fits(out, l.text, W.page.size, W.page.w - 90, 'on the page'); if (!M.page.lines.some((l) => exactHit(l.text, p.washer.code))) out.push(`the page does not name "${p.washer.code}": then the answer was right`); if (M.page.no > M.count) out.push(`page ${M.page.no} of ${M.count}: there is no such page`); if (p.answer.is === 'ok') out.push('the hook with the manual is about a wrong answer'); }
  if (p.washer.fixed && p.answer.is !== 'ok') out.push('the machine runs after a wrong answer'); if (p.answer.is === 'ok' && !/drain|filter/i.test(said)) out.push('the good answer does not say what the page says');
  order(out, 'WasherHelp', [['the machine', p.washer.at], ['the assistant', p.claude.at], ['the pages', M?.at], ['the customer', p.customer.at], ...p.customer.lines.map((l): [string, number] => [`"${l.text}"`, l.at]), ['the answer', p.answer.at], ...p.answer.lines.map((l): [string, number] => [`"${l.text}"`, l.at])]);
  order(out, 'WasherHelp', [['the answer', p.answer.at], ['the page', M?.page.at], ...(M?.page.lines ?? []).map((l): [string, number] => [`"${l.text}"`, l.at]), ...p.tries.flatMap((t): Array<[string, number]> => [[`"${t.text}"`, t.at], ['its ✗', t.failAt]])]);
  order(out, 'WasherHelp', [['the answer', p.answer.at], ['the water', p.washer.fixed?.drainAt], ['the machine runs', p.washer.fixed?.runAt]]);
  return [...out, ...bandProblems('WasherHelp', p.tags, p.chips)];
};
export const washerWindows = (p: WasherHelpProps): ActivityWindow[] => [...frameWindows(p), ...(p.manual ? [{ from: p.manual.at, to: p.manual.at + 50 }] : []), ...(p.washer.fixed ? [{ from: p.washer.fixed.drainAt, to: p.washer.fixed.drainAt + 60 }, { from: p.washer.fixed.runAt, to: p.washer.fixed.runAt + 600 }] : [])];

// ── ThinCookbook ─────────────────────────────────────────────────────────────────────────────────────────
export const DISHES = ['egg', 'mushroom', 'fish', 'pot', 'rice', 'bread', 'pear'] as const;
export type Dish = (typeof DISHES)[number];
export type ThinCookbookProps = Band & { wish: { dish: Dish; at: number; askAt: number }; book: NameAt; dishes: Dish[]; fanAt: number; lookAt: number; until: number; foundAt: number; pulses: number[] };
export const FAN = { person: { x: 260, s: 0.92 }, floor: 862, cloud: { x: 330, y: 270, w: 440, h: 230 }, book: { x: 1200, y: 560, w: 330, h: 430 }, pivot: { x: 1200, y: 1330 }, r: 790, turn: 11.6, card: { w: 236, h: 330 } } as const;
export const fanProblems = (p: ThinCookbookProps): string[] => {
  const out: string[] = []; if (!p.dishes.includes(p.wish.dish)) out.push(`no page is about ${p.wish.dish}`); if (new Set(p.dishes).size !== p.dishes.length) out.push('a dish stands on two pages'); fits(out, p.book.name, 54, FAN.book.w - 56, 'on the book');
  order(out, 'ThinCookbook', [['the wish', p.wish.at], ['how long?', p.wish.askAt], ['the book', p.book.at], ['the pages', p.fanAt], ['the look', p.lookAt], ['the end of the look', p.until], ['the page', p.foundAt]]); return [...out, ...bandProblems('ThinCookbook', p.tags, p.chips)];
};
export const fanWindows = (p: ThinCookbookProps): ActivityWindow[] => [...frameWindows(p), { from: p.lookAt, to: p.until }];

// ── LibraryTrip ──────────────────────────────────────────────────────────────────────────────────────────
type Helper = NameAt & { goAt: number; landAt: number; brings: number; /** the right one is among them */ hit: boolean; /** what its pieces say; without it they have grey lines */ text?: string };
export type LibraryTripProps = Band & {
  kind: 'books' | 'pieces'; shelf: { at: number; name?: string; /** until this word the whole frame is shelves */ narrowAt?: number; count?: { n: number; unit: string; at: number }; /** whole documents fall into pieces */ cutAt?: number };
  reader: { kind: 'person' | 'claude'; at: number; worryAt?: number; okAt?: number; /** what is fine about it */ okText?: string }; ask: { dish?: Dish; text?: string; at: number; goAt: number }; helpers: Helper[]; table: { name?: string; at: number; okAt?: number };
  /** the one that is right, on the shelf */ right?: { at: number; label?: string; pulses: number[] };
  maybe?: { at: number; until: number; /** words under the table: if it is there */ text?: string; /** and if it is not */ other?: string }; read?: { at: number; until: number }; noneAt?: number; badAt?: number; says?: { lines: TextAtK[] }; wall?: { at: number; pulses: number[] }; onlyAt?: number; mergeAt?: number;
};
export const TRIP = {
  floor: 862, shelf: { x: 96, y: 196, w: 780, full: 1728, rows: 5 }, helper: { x: 1016, s: 0.8, reach: 560 }, table: { x: 1164, w: 400, y: 736 }, reader: { x: 1704, s: 0.8, claude: 0.8 }, book: { w: 62, gap: 12, h: 176 },
  bot: { w: 196, h: 158, one: 490, two: [330, 650], size: 42 }, sheet: { x: 1172, y: 170, w: 392, h: 556, head: 74, row: 74, size: 40 }, grid: { cols: 8, rows: 7, w: 84, h: 82, gapX: 15, gapY: 12 }, bubble: { x: 1500, y: 250, w: 640, h: 170, size: 54, line: 68 }, wall: { x: 1016, w: 190 }, fly: 44,
} as const;
/** books per row of the whole wall of shelves, their widths and heights: always the same wall */
export const BOOKS_ROW = 72;
export const bookAt = (row: number, i: number) => { const h = (row * 37 + i * 53 + ((i * i) % 11) * 7) % 100; return { w: 18 + (h % 11), h: 0.7 + ((h * 7) % 26) / 100, tone: h % 3 }; };
/** the places the helper takes from, and the place of the right one: never the same */
export const RIGHT_BOOK = { row: 1, i: 6 }, RIGHT_CELL = { col: 1, row: 1 };
export const TAKEN_BOOKS = [{ row: 0, i: 18 }, { row: 1, i: 21 }, { row: 2, i: 15 }, { row: 3, i: 19 }, { row: 2, i: 23 }] as const;
export const TAKEN_CELLS = [{ col: 6, row: 0 }, { col: 4, row: 2 }, { col: 7, row: 3 }, { col: 5, row: 5 }, { col: 6, row: 6 }] as const;
export const cellXY = (col: number, row: number, open: number) => { const G = TRIP.grid, S = TRIP.shelf, doc = Math.floor(col / 2), closed = { x: S.x + 14 + doc * 196 + (col % 2) * G.w, y: S.y + 34 + row * G.h }, wide = { x: S.x + 2 + col * (G.w + G.gapX), y: S.y + row * (G.h + G.gapY) }; return { x: closed.x + (wide.x - closed.x) * open, y: closed.y + (wide.y - closed.y) * open }; };
/** is the right one on the table when everybody has come back? */
export const rightOnTable = (p: Pick<LibraryTripProps, 'helpers'>) => p.helpers.some((h) => h.hit);
export const tripProblems = (p: LibraryTripProps, expect?: { found?: boolean }): string[] => {
  const out: string[] = [], T = TRIP, H = p.helpers, found = rightOnTable(p);
  if (H.length > 2) out.push('two helpers at most'); if (p.kind === 'books' && H.length > 1) out.push('one librarian for books'); H.forEach((h) => fits(out, h.name, T.bot.size, 290, 'under the helper')); for (const l of p.says?.lines ?? []) fits(out, l.text, T.bubble.size, T.bubble.w - 60, 'in the bubble'); if (p.table.name) fits(out, p.table.name, 48, T.sheet.w - 60, 'over the table'); if (p.right?.label) fits(out, p.right.label, 36, T.grid.w - 6, 'on the piece'); if (p.ask.text) fits(out, p.ask.text, T.sheet.size, T.sheet.w - 60, 'on the question');
  for (const t of [p.maybe?.text, p.maybe?.other]) if (t) fits(out, t, 46, 440, 'under the table'); if (p.reader.okText) fits(out, p.reader.okText, 46, 236, 'over the reader');
  if (H.reduce((s, h) => s + h.brings, 0) > 6 || H.some((h) => h.brings < 1)) out.push('one to six things on the table'); if (!found && (p.mergeAt !== undefined || p.reader.okAt !== undefined)) out.push('nobody brought the right one: the end cannot be good'); if (found && (p.says || p.noneAt !== undefined)) out.push('the right one is on the table: then the answer is there'); if (p.kind === 'pieces' && p.ask.dish) out.push('a dish is for books'); if (p.maybe && found) out.push('"if" needs a table without the right one');
  if (expect?.found !== undefined && expect.found !== found) out.push(`expect found: ${expect.found}, it is ${found}`);
  order(out, 'LibraryTrip', [['the shelves', p.shelf.at], ['the cut', p.shelf.cutAt], ['the question', p.ask.at], ['its way', p.ask.goAt], ['the helper goes', H[0]?.goAt], ['the helper is back', H[0]?.landAt], ['if it is there', p.maybe?.at], ['if not', p.maybe?.until], ['the reading', p.read?.at], ['nothing', p.noneAt], ['the bubble', p.says?.lines[0]?.at]]);
  for (const h of H) if (h.landAt - h.goAt < 40) out.push(`${h.name}: ${h.landAt - h.goAt} frames are too short for the way there and back (40)`);
  if (H[1]) order(out, 'LibraryTrip', [['the first helper', H[0].landAt], ['the second helper', H[1].at], ['it goes', H[1].goAt], ['it is back', H[1].landAt], ['together', p.mergeAt]]); return [...out, ...bandProblems('LibraryTrip', p.tags, p.chips)];
};
export const tripWindows = (p: LibraryTripProps): ActivityWindow[] => [...frameWindows(p), ...p.helpers.map((h) => ({ from: h.goAt, to: h.landAt + 24 })), ...(p.read ? [{ from: p.read.at, to: p.read.until }] : [])];

// ── TwoWays ──────────────────────────────────────────────────────────────────────────────────────────────
export type TwoWaysProps = Band & { at: number; left: { name: string; hotAt: number; then: NameAt }; right: NameAt; pour: { at: number; until: number; name: string; pages: number }; claudeAt: number };
export const WAYS = { y: 176, h: 660, w: 820, left: 96, right: 1004, name: { size: 66 }, sheet: { x: 1010, y: 176, w: 420, h: 660, head: 88 }, claude: { x: 1650, y: 470, s: 1.2 }, pages: { cols: 4, w: 78, h: 100, gap: 14 } } as const;
export const waysProblems = (p: TwoWaysProps): string[] => { const out: string[] = []; for (const t of [p.left.name, p.left.then.name, p.right.name]) fits(out, t, WAYS.name.size, WAYS.w - 80, 'under its picture'); fits(out, p.pour.name, 56, WAYS.sheet.w - 60, 'over the sheet'); if (p.pour.pages < 8 || p.pour.pages > 20) out.push('8 to 20 pages'); order(out, 'TwoWays', [['the two pictures', p.at], ['the first one', p.left.hotAt], ['its name', p.left.then.at], ['the pages', p.pour.at], ['the last page', p.pour.until]]); return [...out, ...bandProblems('TwoWays', p.tags, p.chips)]; };
export const waysWindows = (p: TwoWaysProps): ActivityWindow[] => [...frameWindows(p), { from: p.pour.at, to: p.pour.until + 30 }];

// ── PageLine ─────────────────────────────────────────────────────────────────────────────────────────────
export type PageLineProps = Band & {
  at: number; low: { name: string; at: number }; high: { name: string; at: number }; askAt: number; simpleAt: number; line: { at: number; tokens: number; pages: number; tokensAt: number; pagesAt: number };
  pile: { name: string; pages: number; at: number; until: number }; putAt: number; free: { at: number; okAt: number };
};
export const LINE = { floor: 862, y: 420, pile: { x: 150, w: 460 }, label: { size: 58 }, name: { x: 700, size: 72 }, claude: { x: 1640, y: 640, s: 0.88 }, lens: { x: 1560, y: 276 } } as const;
/** how many pixels a pile of n pages is high: the line stands at `pages` */
export const pileHeight = (p: Pick<PageLineProps, 'line'>, n: number) => ((LINE.floor - LINE.y) * n) / p.line.pages;
/** the way for this pile */
export const wayFor = (p: Pick<PageLineProps, 'line' | 'pile'>): 'all' | 'search' => (p.pile.pages < p.line.pages ? 'all' : 'search');
export const lineProblems = (p: PageLineProps, expect?: { way?: 'all' | 'search'; tokens_per_page?: number }): string[] => {
  const out: string[] = [], w = wayFor(p), per = p.line.tokens / p.line.pages; fits(out, p.low.name, LINE.name.size, 780, 'under the line'); fits(out, p.high.name, LINE.name.size, 780, 'over the line'); fits(out, p.pile.name, 44, LINE.pile.w, 'on the pile');
  if (w !== 'all') out.push(`the pile has ${p.pile.pages} pages, more than ${p.line.pages}: it does not go in as a whole`); if (expect?.way && expect.way !== w) out.push(`expect way: ${expect.way}, it is ${w}`); if (expect?.tokens_per_page !== undefined && expect.tokens_per_page !== per) out.push(`expect tokens_per_page: ${expect.tokens_per_page}, it is ${per}`);
  order(out, 'PageLine', [['the picture', p.at], ['the question', p.askAt], ['the simple one', p.simpleAt], ['the line', p.line.at], ['its tokens', p.line.tokensAt], ['its pages', p.line.pagesAt], ['everything in', p.putAt], ['no search', p.free.at], ['its ✓', p.free.okAt]]); order(out, 'PageLine', [['the pile', p.pile.at], ['the whole pile', p.pile.until], ['everything in', p.putAt]]); return [...out, ...bandProblems('PageLine', p.tags, p.chips)];
};
export const lineWindows = (p: PageLineProps): ActivityWindow[] => [...frameWindows(p), { from: p.pile.at, to: p.pile.until }];

// ── WhenSearch ───────────────────────────────────────────────────────────────────────────────────────────
export type WhenSearchProps = Band & { at: number; cards: Array<{ sign: 'much' | 'change' | 'private'; name: string; at: number }> };
export const WHEN = { y: 176, h: 660, w: 552, gap: 36, size: 58, art: 270 } as const;
export const whenProblems = (p: WhenSearchProps): string[] => { const out: string[] = []; for (const c of p.cards) fits(out, c.name, WHEN.size, WHEN.w - 50, 'under its picture'); if (new Set(p.cards.map((c) => c.sign)).size !== 3) out.push('three different signs'); order(out, 'WhenSearch', p.cards.map((c): [string, number] => [`"${c.name}"`, c.at])); return [...out, ...bandProblems('WhenSearch', p.tags, p.chips)]; };
export const whenWindows = (p: WhenSearchProps): ActivityWindow[] => p.cards.flatMap((c) => [{ from: c.at, to: c.at + 90 }]).concat(frameWindows(p));

// ── MeaningMap ───────────────────────────────────────────────────────────────────────────────────────────
export type MeaningMapProps = Band & {
  start: { code: string; at: number; count: number; unit: string; countAt: number }; map: { at: number; name: string }; places: Array<{ text: string; u: number; v: number }>;
  first: { text: string; at: number; landAt: number; to: number; word: string; toWord: string; wordsAt: number; okAt: number }; second: { at: number; askAt: number; nothingAt: number; codeAt: number; brings: { text: string; count: number; at: number; badAt: number } };
};
export const MAP = { x: 96, y: 160, w: 1728, h: 706, size: 46, h1: 96, under: 128, ask: { x: 960, y: 520 }, code: { x: 880, y: 560, size: 92 }, group: { x: 1390, y: 690, w: 150, h: 186 } } as const;
export const placeXY = (q: { u: number; v: number }) => ({ x: MAP.x + MAP.w * q.u, y: MAP.y + MAP.h * q.v });
export const boxW = (t: string) => interWidth(t, MAP.size, 700) + 64;
/** a search by meaning may only be praised when the words are really different */
export const sameWords = (a: string, b: string) => tokensOf(a).filter((w) => w.length > 2 && tokensOf(b).includes(w));
export const mapProblems = (p: MeaningMapProps): string[] => {
  const out: string[] = [], M = MAP, t = p.places[p.first.to - 1]; if (!t) return [`there is no place ${p.first.to}`];
  for (const q of p.places) { const { x, y } = placeXY(q), w = boxW(q.text) / 2; if (x - w < M.x || x + w > M.x + M.w || y - 48 < M.y || y + 48 > M.y + M.h) out.push(`"${q.text}" is not wholly on the map`); }
  const same = sameWords(p.first.text, t.text); if (same.length) out.push(`"${same.join(', ')}" stands in both: then exact words would find it, too`); if (!p.first.text.includes(p.first.word)) out.push(`"${p.first.word}" is not in the question`); if (!t.text.includes(p.first.toWord)) out.push(`"${p.first.toWord}" is not in "${t.text}"`); if (exactHit(p.second.brings.text, p.start.code)) out.push(`"${p.second.brings.text}" names the code: then the search was right`); if (p.places.some((q) => exactHit(q.text, p.start.code))) out.push('a place on the map names the code'); if (p.second.brings.count !== 5) out.push('five pages, as in the library');
  order(out, 'MeaningMap', [['the code', p.start.at], ['the pages', p.start.countAt], ['the map', p.map.at], ['the question', p.first.at], ['its place', p.first.landAt], ['the words', p.first.wordsAt], ['its ✓', p.first.okAt], ['the code comes', p.second.at], ['what does it mean?', p.second.askAt], ['nothing', p.second.nothingAt], ['just a code', p.second.codeAt], ['the five pages', p.second.brings.at], ['their ✗', p.second.brings.badAt]]); return [...out, ...bandProblems('MeaningMap', p.tags, p.chips)];
};

// ── CutPiece ─────────────────────────────────────────────────────────────────────────────────────────────
export type CutPieceProps = Band & { piece: { text: string; at: number; /** until this word the piece has grey lines */ textAt?: number }; askAt: number; guesses: Array<{ sign: 'filter' | 'hose'; name: string; at: number }>; page: { at: number; title: string; titleAt: number }; cut: { at: number; until: number }; label: { text: string; at: number; glueAt: number; okAt: number }; meant: 'filter' | 'hose' };
export const CUT = { page: { x: 480, y: 160, w: 960, h: 690 }, piece: { x: 510, y: 520, w: 900, h: 150, size: 48 }, title: { y: 252, size: 66 }, cutY: 440, label: { w: 660, h: 104, size: 54 }, guess: { xs: [270, 1650], y: 560, size: 54 } } as const;
export const cutProblems = (p: CutPieceProps): string[] => {
  const out: string[] = [], C = CUT; fits(out, p.piece.text, C.piece.size, C.piece.w - 60, 'on the piece'); fits(out, p.page.title, C.title.size, C.page.w - 80, 'over the page'); fits(out, p.label.text, C.label.size, C.label.w - 70, 'on the label'); for (const g of p.guesses) fits(out, g.name, C.guess.size, 320, 'under its picture');
  const says = (t: string, w: string) => tokensOf(t).includes(w); if (says(p.piece.text, p.meant)) out.push('the piece says what is meant: then there is no trap'); if (!says(p.page.title, p.meant)) out.push(`the title does not say "${p.meant}"`); if (!says(p.label.text, p.meant)) out.push(`the label does not say "${p.meant}": it does not help`);
  order(out, 'CutPiece', [['the piece', p.piece.at], ['its words', p.piece.textAt], ['what?', p.askAt], ...p.guesses.map((g): [string, number] => [g.name, g.at]), ['the page', p.page.at], ['its title', p.page.titleAt], ['the scissors', p.cut.at], ['the end of the cut', p.cut.until], ['the label', p.label.at], ['the glue', p.label.glueAt], ['its ✓', p.label.okAt]]); return [...out, ...bandProblems('CutPiece', p.tags, p.chips)];
};
export const cutWindows = (p: CutPieceProps): ActivityWindow[] => [...frameWindows(p), { from: p.cut.at, to: p.cut.until + 30 }];

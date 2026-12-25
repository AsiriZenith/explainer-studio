// Lesson 3.5: grounding and citations. A dog in an office and a page that is about parking, two guides at a tower, words that fit like a puzzle, a way out, quotes first, threads from an answer to its sentences, two limits.
// No React. What a picture may show (is the word on that page? does this quote stand in the document? what was left out?) is computed here.
import { interWidth } from '../theme/textWidth';
import { bandProblems, type MemoryTag, type NameChip } from './flowShared';
import { fits, frameWindows, order, type TextAtK } from './keyModel';
import type { ActivityWindow } from './timeline';

type Band = { tags: MemoryTag[]; chips: NameChip[] };
const words = (s: string): string[] => s.toLowerCase().match(/[a-z0-9]+/g) ?? [];
/** a word and its plural are the same word here: dog, dogs */
const stem = (w: string) => (w.length > 3 && w.endsWith('s') ? w.slice(0, -1) : w);
export const hasWord = (text: string, word: string) => words(text).some((w) => stem(w) === stem(word.toLowerCase()));

// ── DogOffice ────────────────────────────────────────────────────────────────────────────────────────────
export type DogOfficeProps = Band & {
  /** what the question is about; the build looks for it on the page of the handbook */ about: string; at: number; wish?: { at: number; until: number }; calendar: { day: string; at: number; okAt?: number };
  answer: { at: number; lines: TextAtK[]; /** this part names a page */ page?: string; pageAt?: number; sureAt?: number; okAt?: number; /** the answer goes up and makes room; without it, it is up from the start */ upAt?: number };
  dog: { at: number }; boss: { at: number; name?: string; says?: TextAtK }; book?: { name: string; at: number; openAt: number; page: number; head: TextAtK; flipAt: number; none: TextAtK }; calmAt?: number; askAt?: number;
};
export const DOGS = { floor: 862, omar: { x: 226, s: 0.86 }, dog: { x: 520, s: 0.84 }, dogAlone: { x: 640, s: 0.86 }, cloud: { x: 640, y: 330, w: 580, h: 340 }, card: { w: 680, h: 300, size: 50, line: 82, low: { x: 700, y: 300 }, high: { x: 780, y: 152 } }, claude: { low: { x: 1630, y: 420, s: 1.02 }, high: { x: 1660, y: 258, s: 0.72 } }, boss: { x: 1660, s: 0.78 }, bubble: { x: 1310, y: 560, w: 330, h: 120, size: 60 }, book: { x: 1150, y: 664, w: 290, h: 350, head: 58, no: 44 }, calendar: { x: 110, y: 172, w: 250, h: 236, size: 62 } } as const;
/** is the thing that the answer speaks about on this page? */
export const onPage = (p: Pick<DogOfficeProps, 'about' | 'book'>) => !!p.book && hasWord(p.book.head.text, p.about);
export const dogProblems = (p: DogOfficeProps, expect?: { on_page?: boolean }): string[] => {
  const out: string[] = [], D = DOGS, B = p.book; for (const l of p.answer.lines) fits(out, l.text, D.card.size, D.card.w - 90, 'in the answer'); fits(out, p.calendar.day, D.calendar.size, D.calendar.w - 24, 'on the calendar'); if (p.boss.says) fits(out, p.boss.says.text, D.bubble.size, D.bubble.w - 60, 'in the bubble'); if (p.boss.name) fits(out, p.boss.name, 42, 300, 'under the person');
  if (p.answer.page !== undefined && !p.answer.lines.some((l) => l.text.includes(p.answer.page!))) out.push(`"${p.answer.page}" is not in the answer`);
  if (B) { fits(out, B.head.text, D.book.head, D.book.w - 40, 'on the page'); fits(out, B.none.text, 44, D.book.w - 30, 'on the left page'); if (onPage(p)) out.push(`the page is about "${p.about}": then the answer was right`); if (p.answer.page && !words(p.answer.page).includes(String(B.page))) out.push(`the answer names "${p.answer.page}", the book opens at page ${B.page}`); if (p.boss.says) out.push('the bubble stands where the book is: one of them'); }
  if (expect?.on_page !== undefined && expect.on_page !== onPage(p)) out.push(`expect on_page: ${expect.on_page}, it is ${onPage(p)}`);
  order(out, 'DogOffice', [['the person', p.at], ['the wish', p.wish?.at], ['the end of the wish', p.wish?.until], ['the answer', p.answer.at], ...p.answer.lines.map((l): [string, number] => [`"${l.text}"`, l.at]), ['it sounds sure', p.answer.sureAt], ['the page number', p.answer.pageAt], ['the answer goes up', p.answer.upAt], ['the book', B?.at], ['the open book', B?.openAt], ['its page', B?.head.at], ['the other pages', B?.flipAt], ['nothing found', B?.none.at], ['the calm answer', p.calmAt], ['the question', p.askAt]]);
  if (B && p.answer.upAt === undefined) out.push('the book needs room: give the answer an up_at'); return [...out, ...bandProblems('DogOffice', p.tags, p.chips)];
};

// ── TwoGuides ────────────────────────────────────────────────────────────────────────────────────────────
type GuideSide = { at: number; claudeAt?: number; says?: TextAtK };
export type TwoGuidesProps = Band & {
  at: number; left: GuideSide & { doubtAt?: number; failAt?: number; dimAt?: number }; right: GuideSide & { walkAt: number; pointAt: number; pulses: number[] };
  sign?: { top: string; big: string; at: number; readAt: number }; doc?: { name: string; at: number; onlyAt: number; only: string; okAt: number }; sureAt?: number;
};
export const GUIDES = { floor: 862, tower: { x: 960, w: 400, top: 176 }, left: { x: 300, s: 0.92 }, right: { x: 1420, from: 1790, s: 0.92 }, machine: 1.06, bubble: { left: { x: 350, y: 270 }, right: { x: 1560, y: 270 }, w: 508, h: 170, size: 68 }, sign: { x: 960, y: 610, w: 330, h: 190, top: 50, big: 96 }, doc: { x: 960, y: 566, w: 420, h: 540, size: 56 } } as const;
export const guideProblems = (p: TwoGuidesProps): string[] => {
  const out: string[] = [], G = GUIDES; for (const s of [p.left.says, p.right.says]) if (s) fits(out, s.text, G.bubble.size, G.bubble.w - 60, 'in the bubble'); if (p.sign) { fits(out, p.sign.top, G.sign.top, G.sign.w - 40, 'on the sign'); fits(out, p.sign.big, G.sign.big, G.sign.w - 40, 'on the sign'); } if (p.doc) { fits(out, p.doc.name, G.doc.size, G.doc.w - 60, 'on the document'); fits(out, p.doc.only, 50, G.doc.w - 60, 'on the document'); }
  if (!p.sign === !p.doc) out.push('the right guide points at a sign or at a document: give one of them');
  order(out, 'TwoGuides', [['the tower', p.at], ['the first guide', p.left.at], ['what it says', p.left.says?.at], ['the second guide', p.right.walkAt], ['the finger', p.right.pointAt], ['the sign', p.sign?.at], ['the reading', p.sign?.readAt]]);
  order(out, 'TwoGuides', [['the document', p.doc?.at], ['only this', p.doc?.onlyAt], ['its ✓', p.doc?.okAt]]); return [...out, ...bandProblems('TwoGuides', p.tags, p.chips)];
};

// ── FitWords ─────────────────────────────────────────────────────────────────────────────────────────────
export type FitWordsProps = Band & { at: number; pieces: Array<TextAtK & { pulses: number[] }>; firms: { at: number }; shineAt: number; bornAt: number; book: { name: string; at: number; text: string; closedAt: number } };
export const FIT = { y: 494, h: 196, size: 58, pad: 66, knob: 34, firms: { y: 330, w: 178, gap: 34, n: 6 }, book: { x: 640, y: 752, w: 190, h: 210 }, text: { x: 800, y: 752, size: 72 } } as const;
/** the places of the pieces, side by side and centred */
export const pieceSpots = (p: Pick<FitWordsProps, 'pieces'>) => { const ws = p.pieces.map((q) => interWidth(q.text, FIT.size, 700) + 2 * FIT.pad), all = ws.reduce((a, b) => a + b, 0); let x = 960 - all / 2; return ws.map((w) => { const s = { x, w }; x += w; return s; }); };
export const fitProblems = (p: FitWordsProps): string[] => {
  const out: string[] = [], s = pieceSpots(p); if (p.pieces.length !== 3) out.push('three pieces: the question and two that fit'); if (s[0] && s[0].x < 96) out.push('the pieces are wider than the picture: shorten a text'); fits(out, p.book.text, FIT.text.size, 700, 'beside the book');
  order(out, 'FitWords', [['the row', p.at], ['the question', p.pieces[0]?.at], ['the second piece', p.pieces[1]?.at], ['the companies', p.firms.at], ['the shine', p.shineAt], ['the third piece', p.pieces[2]?.at], ['the page is born', p.bornAt], ['the closed book', p.book.closedAt]]); return [...out, ...bandProblems('FitWords', p.tags, p.chips)];
};

// ── WayOut ───────────────────────────────────────────────────────────────────────────────────────────────
export type WayOutProps = Band & {
  question: { text: string; at: number; noAt: number; askAt: number }; book: string; first: { name: string; at: number; say: string; goAt: number; out: string; outAt: number }; second: { name: string; at: number; openAt: number; goAt: number; okAt: number }; prompt: { at: number; lines: TextAtK[] };
};
export const WAY = { floor: 880, door: { w: 270, h: 380, left: 350, right: 1570 }, plate: { w: 480, h: 92, size: 48 }, claude: { x: 960, s: 0.94 }, prompt: { x: 96, y: 150, w: 1728, h: 204, size: 56, line: 78 }, card: { x: 760, y: 252, w: 760, h: 150, size: 56 }, book: { x: 1440, y: 252, w: 150, h: 176 }, out: { w: 260, h: 120, size: 52 }, reach: 330 } as const;
export const wayProblems = (p: WayOutProps): string[] => {
  const out: string[] = [], W = WAY; for (const t of [p.first.name, p.second.name]) fits(out, t, W.plate.size, W.plate.w - 50, 'over its door'); fits(out, p.question.text, W.card.size, W.card.w - 60, 'on the card'); fits(out, p.first.out, W.out.size, W.out.w - 30, 'on the slip'); for (const t of [p.first.say, ...p.prompt.lines.map((l) => l.text)]) fits(out, t, W.prompt.size, W.prompt.w - 110, 'in the prompt'); if (p.prompt.lines.length !== 2) out.push('two lines in the prompt');
  order(out, 'WayOut', [['the question', p.question.at], ['no answer', p.question.noAt], ['what now?', p.question.askAt], ['the first door', p.first.at], ['the way to it', p.first.goAt], ['what comes out', p.first.outAt], ['the second door', p.second.at], ['the prompt', p.prompt.at], ...p.prompt.lines.map((l): [string, number] => [`"${l.text}"`, l.at]), ['the open door', p.second.openAt], ['the way out', p.second.goAt], ['its ✓', p.second.okAt]]); return [...out, ...bandProblems('WayOut', p.tags, p.chips)];
};

// ── the document of QuotesFirst and CiteThreads ──────────────────────────────────────────────────────────
/** a quote names a sentence by its number, so it can never say something else */
const numberProblems = (out: string[], lines: string[], nos: number[]) => { for (const n of nos) if (!(n >= 1 && n <= lines.length)) out.push(`there is no sentence ${n}: the document has 1 to ${lines.length}`); };

// ── QuotesFirst ──────────────────────────────────────────────────────────────────────────────────────────
export type QuotesFirstProps = Band & { doc: { name: string; at: number; until: number; lines: string[] }; ask: TextAtK; quotes: { name: string; at: number; items: Array<{ no: number; at: number }>; pulseAt: number }; answer: { name: string; at: number; lines: TextAtK[]; pulseAt: number } };
export const QUOTES = { doc: { x: 96, y: 150, w: 640, h: 800, head: 92, size: 38, row: 74, long: 26 }, quotes: { x: 772, y: 150, w: 690, h: 372 }, answer: { x: 772, y: 578, w: 690, h: 372 }, head: 92, size: 37, claude: { x: 1650, y: 360, s: 1.02 }, ask: { x: 1655, y: 756, w: 326, h: 190, size: 40, line: 58 } } as const;
/** the long document: short sentences stand between many grey lines. Row of sentence i */
export const rowOf = (i: number) => 3 + i * 4;
export const quoteProblems = (p: QuotesFirstProps): string[] => {
  const out: string[] = [], Q = QUOTES; fits(out, p.doc.name, 50, Q.doc.w - 60, 'over the document'); for (const l of p.doc.lines) fits(out, l, Q.doc.size, Q.doc.w - 60, 'in the document'); numberProblems(out, p.doc.lines, p.quotes.items.map((x) => x.no)); for (const x of p.quotes.items) fits(out, `“${p.doc.lines[x.no - 1] ?? ''}”`, Q.size, Q.quotes.w - 60 - 50, 'on its card'); if (p.quotes.items.length !== 2) out.push('two quotes, please'); if (p.answer.lines.length > 2) out.push('two lines of answer at most'); for (const l of p.answer.lines) fits(out, l.text, 50, Q.answer.w - 70, 'in the answer'); for (const l of p.ask.text.split('\n')) fits(out, l, Q.ask.size, Q.ask.w - 40, 'under Claude');
  order(out, 'QuotesFirst', [['the document', p.doc.at], ['the question', p.ask.at], ['the quotes', p.quotes.at], ...p.quotes.items.map((x): [string, number] => [`quote ${x.no}`, x.at]), ['the answer', p.answer.at], ...p.answer.lines.map((l): [string, number] => [`"${l.text}"`, l.at]), ['first the sign', p.quotes.pulseAt], ['then the story', p.answer.pulseAt]]); return [...out, ...bandProblems('QuotesFirst', p.tags, p.chips)];
};
export const quoteWindows = (p: QuotesFirstProps): ActivityWindow[] => [...frameWindows(p), { from: p.doc.at, to: p.doc.until }];

// ── CiteThreads ──────────────────────────────────────────────────────────────────────────────────────────
export type CiteThreadsProps = Band & {
  typed: { text: string; at: number; wrongAt: number; outAt: number }; toggle: { name: string; at: number; onAt: number }; doc: { name: string; at: number; cutAt: number; lines: string[] };
  answer: { name: string; at: number; claims: Array<{ text: string; no: number; at: number; threadAt: number; quoteAt: number }> }; realAt: number; ghost: { text: string; at: number; noAt: number };
};
export const CITE = { doc: { x: 96, y: 150, w: 790, h: 716, head: 92, size: 44, row: 118, no: 30 }, answer: { x: 1080, y: 300, w: 744, h: 566, head: 84, size: 54, block: 236 }, toggle: { x: 1080, y: 150, w: 744, h: 120, size: 54 }, typed: { x: 1130, y: 480, w: 860, h: 260, size: 104 }, claude: { x: 390, y: 480, s: 1.2 }, ghost: { w: 520, h: 92, size: 46 }, fly: 34 } as const;
export const sentenceY = (i: number) => CITE.doc.y + CITE.doc.head + 24 + CITE.doc.row / 2 + i * CITE.doc.row;
export const claimY = (i: number) => CITE.answer.y + CITE.answer.head + 58 + i * CITE.answer.block;
/** the sentence that names this thing, or 0: there is no such place */
export const placeFor = (lines: string[], about: string) => lines.findIndex((l) => words(about).some((w) => w.length > 3 && hasWord(l, w) && !/^\d+$/.test(w) && w !== 'page')) + 1;
export const citeProblems = (p: CiteThreadsProps, expect?: { ghost_place?: number }): string[] => {
  const out: string[] = [], C = CITE, ls = p.doc.lines, g = placeFor(ls, p.ghost.text); fits(out, p.doc.name, 52, C.doc.w - 60, 'over the document'); for (const l of ls) fits(out, l, C.doc.size, C.doc.w - 130, 'in the document'); if (ls.length > 5) out.push('five sentences at most'); fits(out, p.typed.text, C.typed.size, C.typed.w - 100, 'on the card'); fits(out, p.toggle.name, C.toggle.size, 460, 'beside the switch'); fits(out, p.ghost.text, C.ghost.size, C.ghost.w - 80, 'on its card'); if (p.answer.claims.length !== 2) out.push('two claims, please');
  numberProblems(out, ls, p.answer.claims.map((x) => x.no)); for (const x of p.answer.claims) { fits(out, x.text, C.answer.size, C.answer.w - 130, 'in the answer'); fits(out, `“${ls[x.no - 1] ?? ''}”`, 40, C.answer.w - 96 - 70, 'under its claim'); } if (g) out.push(`"${p.ghost.text}" has a place (sentence ${g}): then it could happen`); if (expect?.ghost_place !== undefined && expect.ghost_place !== g) out.push(`expect ghost_place: ${expect.ghost_place}, it is ${g}`);
  order(out, 'CiteThreads', [['the typed page', p.typed.at], ['it is wrong', p.typed.wrongAt], ['it goes', p.typed.outAt], ['the switch', p.toggle.at], ['the document', p.doc.at], ['switched on', p.toggle.onAt], ['the cut', p.doc.cutAt], ['the answer', p.answer.at], ...p.answer.claims.flatMap((x): Array<[string, number]> => [[`"${x.text}"`, x.at], ['its thread', x.threadAt]]), ...p.answer.claims.map((x): [string, number] => [`the quote ${x.no}`, x.quoteAt]), ['a real place', p.realAt], ['the page about dogs', p.ghost.at], ['no place', p.ghost.noAt]]); return [...out, ...bandProblems('CiteThreads', p.tags, p.chips)];
};

// ── CiteLimits ───────────────────────────────────────────────────────────────────────────────────────────
export type CiteLimitsProps = Band & { at: number; quote: { name: string; text: string; at: number; /** the words that the answer leaves out */ missed: string }; claim: { text: string; at: number; failAt: number }; person: { at: number; findAt: number }; pair: { name: string; at: number; a: string; b: string; bAt: number; box: string; boxAt: number; meetAt: number; code: string; failAt: number } };
export const LIMITS = { one: { x: 96, w: 850 }, two: { x: 1000, w: 824 }, y: 150, h: 800, head: { y: 56, size: 50 }, quote: { y: 262, h: 150, size: 50 }, claim: { y: 488, h: 130, size: 52 }, person: { x: 230, floor: 946, s: 0.95 }, bubble: { x: 590, y: 760, w: 440, h: 122, size: 58 }, chip: { w: 326, h: 130, size: 41 }, box: { y: 262, h: 648 } } as const;
export const limitProblems = (p: CiteLimitsProps): string[] => {
  const out: string[] = [], L = LIMITS; fits(out, `“${p.quote.text}”`, L.quote.size, L.one.w - 90, 'on the quote'); fits(out, p.claim.text, L.claim.size, L.one.w - 150, 'in the answer'); for (const t of [p.pair.a, p.pair.b]) fits(out, t, L.chip.size, L.chip.w - 24, 'on its card'); fits(out, `${p.quote.missed}!`, L.bubble.size, L.bubble.w - 50, 'in the bubble'); fits(out, p.quote.name, L.head.size, L.one.w - 150, 'over the quote'); fits(out, p.pair.name, L.head.size, L.two.w - 150, 'over the request'); fits(out, p.pair.box, 50, L.two.w - 100, 'over the request'); fits(out, p.pair.code, 110, L.two.w - 160, 'in the request'); if (!p.quote.text.includes(p.quote.missed)) out.push(`"${p.quote.missed}" is not in the quote`); else if (p.claim.text.toLowerCase().includes(p.quote.missed.toLowerCase())) out.push('the answer says all of it: then nothing was misunderstood');
  order(out, 'CiteLimits', [['the first thing', p.at], ['the quote', p.quote.at], ['the answer', p.claim.at], ['it is wrong', p.claim.failAt], ['the person', p.person.at], ['the find', p.person.findAt], ['the second thing', p.pair.at], ['the other one', p.pair.bAt], ['the request', p.pair.boxAt], ['they meet', p.pair.meetAt], ['the error', p.pair.failAt]]); return [...out, ...bandProblems('CiteLimits', p.tags, p.chips)];
};

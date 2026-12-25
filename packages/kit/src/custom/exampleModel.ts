// Lesson 3.2: teaching with examples. A clinic that sorts messages, three red apples and a green pear, a tone in words and in two replies, a magnet, loud and quiet, a field with four corners, one tag around every example.
// No React. What a picture may show (is this message loud? does loudness alone give the label? where does it land?) is computed here.
import { interWidth, wrapInter } from '../theme/textWidth';
import { bandProblems, type MemoryTag, type NameChip } from './flowShared';
import { fits, frameWindows, order, type TextAtK } from './keyModel';
import type { ActivityWindow } from './timeline';

type Band = { tags: MemoryTag[]; chips: NameChip[] };
export type Pile = 'urgent' | 'normal';
export type LabelledMessage = { text: string; label: Pile };
/** a word that is shouted: capital letters (two or more), or an exclamation mark */
export const loudWord = (w: string) => /!/.test(w) || (/[A-Z]{2,}/.test(w) && !/[a-z]/.test(w));
export const isLoud = (t: string) => t.split(/\s+/).some(loudWord);
/** does loudness alone give the label? True when all loud examples have one label, and no quiet example has the same one */
export const loudDecides = (xs: LabelledMessage[]): boolean => { const of = (loud: boolean) => new Set(xs.filter((x) => isLoud(x.text) === loud).map((x) => x.label)), a = of(true), b = of(false); return a.size === 1 && ![...a].some((l) => b.has(l)); };
/** where a model that learned from these examples puts a message in this story: by its loudness when that explains all of them, otherwise by its meaning */
export const landsIn = (xs: LabelledMessage[], m: { text: string; means: Pile }): Pile => { if (!loudDecides(xs)) return m.means; const loud = xs.find((x) => isLoud(x.text))!.label; return isLoud(m.text) ? loud : loud === 'urgent' ? 'normal' : 'urgent'; };
/** the lines of a message card, each word with its place; the card and the build use the same function */
export const cardWords = (t: string, size: number, max: number): Array<{ word: string; line: number; x: number; w: number; from: number }> => {
  let from = 0; return wrapInter(t, size, max, 700).flatMap((l, line) => { let x = 0; return l.split(' ').map((word) => { const w = interWidth(word, size, 700), out = { word, line, x, w, from }; x += w + interWidth(' ', size, 700); from += word.length + 1; return out; }); });
};
export const CARD_PAD = 34;
const card = (out: string[], t: string, size: number, w: number, n: number, where: string) => { const ls = wrapInter(t, size, w - 2 * CARD_PAD, 700); if (ls.length > n || ls.some((l) => interWidth(l, size, 700) > w - 2 * CARD_PAD)) out.push(`"${t}" needs more than ${n} line${n > 1 ? 's' : ''} ${where}: shorten it`); };
const inside = (out: string[], t: string, part: string) => { if (!t.includes(part)) out.push(`"${part}" is not in "${t}"`); };

// ── ClinicSort ───────────────────────────────────────────────────────────────────────────────────────────
export type SortExample = LabelledMessage & { at: number; okAt?: number; /** the card turns over and shows another example */ then?: LabelledMessage & { at: number } };
export type ClinicSortProps = Band & {
  clinic?: { name: string; at: number; until: number }; sortAt: number; trays: Record<Pile, { name: string; at: number }>; start: Record<Pile, number>; flow?: { at: number; until: number; every: number };
  examples: SortExample[]; tests?: { at: number; until: number; every: number }; sky?: { at: number };
  message: { parts: TextAtK[]; means: Pile; at: number; landAt: number }; readAt?: number; askAt?: number;
};
export const SORT = { ex: { y: 150, w: 500, h: 200, gap: 30, size: 40, line: 48 }, claude: { x: 960, y: 566, s: 1.1 }, tray: { w: 410, h: 112, base: 862, x: { urgent: 301, normal: 1619 }, size: 58, step: 13 }, big: { x: 526, y: 398, w: 868, h: 440, size: 54, line: 74 }, small: 0.44, fly: 26, fall: 46 } as const;
export const messageText = (p: Pick<ClinicSortProps, 'message'>) => p.message.parts.map((x) => x.text).join(' ');
/** the examples as they are at frame f: a card that turned over shows its second text */
export const examplesAt = (p: Pick<ClinicSortProps, 'examples'>, f: number): LabelledMessage[] => p.examples.map((x) => (x.then && f >= x.then.at ? x.then : x)).map((x) => ({ text: x.text, label: x.label }));
/** the tray in which the message lands, from the examples of that moment */
export const landing = (p: Pick<ClinicSortProps, 'examples' | 'message'>): Pile => landsIn(examplesAt(p, p.message.landAt), { text: messageText(p), means: p.message.means });
/** every third message of the day is urgent */
export const pileOf = (i: number): Pile => (i % 3 === 1 ? 'urgent' : 'normal');
export const sortFlights = (p: Pick<ClinicSortProps, 'flow' | 'tests'>): Array<{ at: number; to: Pile; test: boolean }> => [p.flow, p.tests].flatMap((q, t) => (q ? Array.from({ length: Math.max(0, Math.ceil((q.until - q.at) / q.every)) }, (_, i) => ({ at: q.at + i * q.every, to: pileOf(i), test: t === 1 })) : []));
export const pileCount = (p: Pick<ClinicSortProps, 'flow' | 'tests' | 'start'>, k: Pile, f: number) => p.start[k] + sortFlights(p).filter((x) => x.to === k && f >= x.at + SORT.fly).length;
export const sortProblems = (p: ClinicSortProps, expect?: { lands?: Pile; right?: boolean }): string[] => {
  const out: string[] = [], E = SORT.ex, B = SORT.big; if (p.examples.length !== 3) out.push('three example cards, please');
  for (const x of p.examples.flatMap((q) => [q, ...(q.then ? [q.then] : [])])) card(out, x.text, E.size, E.w, 3, 'on its card'); card(out, messageText(p), B.size, B.w, 5, 'on the large card'); for (const k of ['urgent', 'normal'] as const) { fits(out, p.trays[k].name, SORT.tray.size, SORT.tray.w - 50, 'on its tray'); if (pileCount(p, k, Infinity) > 16) out.push(`${pileCount(p, k, Infinity)} cards on the pile "${k}", at most 16 fit: fewer flights`); }
  if (p.clinic) fits(out, p.clinic.name, 60, 380, 'on the sign');
  order(out, 'ClinicSort', [['the clinic', p.clinic?.at], ['Claude', p.sortAt], ['the first message', p.flow?.at], ['the first example', p.examples[0]?.at], ['the last ✓', Math.max(...p.examples.map((x) => x.okAt ?? x.then?.at ?? x.at))], ['the tests', p.tests?.at], ['the message', p.message.at], ...p.message.parts.map((x): [string, number] => [`"${x.text}"`, x.at]), ['its way', p.message.landAt], ['the reading', p.readAt], ['the question', p.askAt]]);
  const to = landing(p), right = to === p.message.means; if (expect?.lands && expect.lands !== to) out.push(`expect lands: ${expect.lands}, it is ${to}`); if (expect?.right !== undefined && expect.right !== right) out.push(`expect right: ${expect.right}, it is ${right}`); return [...out, ...bandProblems('ClinicSort', p.tags, p.chips)];
};
export const sortWindows = (p: ClinicSortProps): ActivityWindow[] => [...frameWindows(p), ...(p.clinic ? [{ from: p.clinic.at, to: p.clinic.until }] : []), ...[p.flow, p.tests].flatMap((q) => (q ? [{ from: q.at, to: q.until + SORT.fly }] : [])), { from: p.message.landAt, to: p.message.landAt + SORT.fall }];

// ── RipeApples ───────────────────────────────────────────────────────────────────────────────────────────
export type RipeApplesProps = Band & { word: string; /** the thought cloud appears */ wordAt: number; learned: string; child: { at: number }; apples: Array<{ at: number; okAt: number }>; pear: { at: number; softAt: number; askAt: number; noAt: number }; drainAt: number; learnedAt: number; pulses: number[]; shareAt: number; stuckAt: number };
export const RIPE = { floor: 838, apple: { first: { x: [250, 610, 970], s: 1.42 }, then: { x: [220, 462, 704], s: 0.96 } }, pear: { x: 1000, s: 1.4 }, child: { x: 1580, y: 606, s: 1.22 }, cloud: { x: 1546, y: 276, w: 556, h: 250, size: 78 }, label: 54 } as const;
export const ripeProblems = (p: RipeApplesProps): string[] => {
  const out: string[] = []; if (p.apples.length !== 3) out.push('three apples, please'); fits(out, p.word, RIPE.label, 180, 'on the label'); for (const t of ['?', p.learned]) if (interWidth(`${p.word} = ${t}`, RIPE.cloud.size, 700) > RIPE.cloud.w - 120) out.push(`"${p.word} = ${t}" does not fit in the cloud`);
  order(out, 'RipeApples', [['the child', p.child.at], ['the cloud', p.wordAt], ...p.apples.flatMap((x, i): Array<[string, number]> => [[`apple ${i + 1}`, x.at], ['its label', x.okAt]]), ['the pear', p.pear.at], ['the soft pear', p.pear.softAt], ['the question', p.pear.askAt], ['the ✗', p.pear.noAt], ['the red drops', p.drainAt], [`"${p.learned}"`, p.learnedAt], ['the ring', p.shareAt], ['the end', p.stuckAt]]); return [...out, ...bandProblems('RipeApples', p.tags, p.chips)];
};

// ── ToneFog ──────────────────────────────────────────────────────────────────────────────────────────────
export type ToneFogProps = Band & { doubt: { at: number; noAt: number; steerAt: number; until: number }; words: { title: string; at: number; lines: TextAtK[]; fogAt: number; lostAt: number }; replies: Array<TextAtK>; title: string; done: { at: number; text: string } };
export const FOG = { left: { x: 96, y: 160, w: 690, h: 500 }, right: { x: 1134, y: 160, w: 690, h: 500 }, head: 44, words: { size: 56, line: 70 }, reply: { h: 190, gap: 22, size: 44, line: 56 }, claude: { x: 960, y: 356, s: 0.98 }, answer: { y: 706, h: 146, w: 1080, size: 54 }, wheel: { x: 960, y: 700, r: 150 } } as const;
export const fogProblems = (p: ToneFogProps): string[] => {
  const out: string[] = []; if (p.words.lines.length !== 2 || p.replies.length !== 2) out.push('two lines and two replies, please'); for (const t of [p.words.title, p.title]) fits(out, t, FOG.head, FOG.left.w - 60, 'over its side'); for (const l of p.words.lines) card(out, l.text, FOG.words.size, FOG.left.w, 2, 'on the left sheet'); for (const r of p.replies) card(out, r.text, FOG.reply.size, FOG.right.w, 2, 'on its card'); fits(out, p.done.text, FOG.answer.size, FOG.answer.w - 80, 'on the answer');
  order(out, 'ToneFog', [['the "?"', p.doubt.at], ['the ✓', p.doubt.noAt], ['the wheel', p.doubt.steerAt], ['its end', p.doubt.until], ['the words', p.words.at], ...p.words.lines.map((x): [string, number] => [`"${x.text}"`, x.at]), ['the fog', p.words.fogAt], ['the lost look', p.words.lostAt], ...p.replies.map((x): [string, number] => [`"${x.text}"`, x.at]), ['the answer', p.done.at]]); return [...out, ...bandProblems('ToneFog', p.tags, p.chips)];
};

// ── ExamplePull ──────────────────────────────────────────────────────────────────────────────────────────
export type PullTile = 'format' | 'tone' | 'line';
export type ExamplePullProps = Band & { tiles: Array<{ kind: PullTile; text: string; at: number }>; magnet: { at: number; cards: string; cardsAt: number }; answer: { name: string; at: number; pullAt: number }; extra: { text: string; at: number } };
export const PULL = { tile: { w: 556, h: 640, gap: 30, y: 200, size: 60 }, magnet: { x: 610, y: 500 }, answer: { from: 1540, to: 1262, y: 500, w: 600, h: 440 } } as const;
export const pullProblems = (p: ExamplePullProps): string[] => {
  const out: string[] = []; if (p.tiles.length !== 3 || new Set(p.tiles.map((t) => t.kind)).size !== 3) out.push('three different pictures: format, tone, line'); for (const t of p.tiles) fits(out, t.text, PULL.tile.size, PULL.tile.w - 60, 'under its picture'); fits(out, p.answer.name, 50, PULL.answer.w - 60, 'on the answer'); fits(out, p.magnet.cards, 40, 220, 'on an example card'); fits(out, p.extra.text, 40, 130, 'on the thing that sticks, too');
  order(out, 'ExamplePull', [...p.tiles.map((t): [string, number] => [`"${t.text}"`, t.at]), ['the magnet', p.magnet.at], ['the example cards', p.magnet.cardsAt], ['the answer', p.answer.at], ['its way', p.answer.pullAt], ['the other things', p.extra.at]]); return [...out, ...bandProblems('ExamplePull', p.tags, p.chips)];
};

// ── LoudQuiet ────────────────────────────────────────────────────────────────────────────────────────────
export type LoudQuietProps = Band & { note: string; clinic: { name: string; until: number }; /** three empty cards */ cardsAt: number; examples: Array<LabelledMessage & { at: number }>; askAt: number; loudAt: number; learned: { text: string; at: number }; message: { text: string; at: number; polite: { part: string; at: number }; danger: { part: string; at: number } }; pearAt: number; quietAt: number; /** the cloud with what was learned lights up again */ pulses: number[] };
export const LOUD = { row: { x: 96, y: 160, w: 1120, h: 206, gap: 26, size: 60, line: 70 }, small: 0.58, meter: { x: 1320, w: 420 }, msg: { x: 790, y: 160, w: 1034, h: 440, size: 54, line: 72 }, eq: { y: 640, h: 220 } } as const;
export const loudProblems = (p: LoudQuietProps, expect?: { loud?: number; message_loud?: boolean; decides?: boolean }): string[] => {
  const out: string[] = [], n = p.examples.filter((x) => isLoud(x.text)).length; if (p.examples.length !== 3) out.push('three examples, please'); for (const x of p.examples) card(out, x.text, LOUD.row.size, LOUD.row.w, 2, 'on its card'); card(out, p.message.text, LOUD.msg.size, LOUD.msg.w, 5, 'on its card'); inside(out, p.message.text, p.message.polite.part); inside(out, p.message.text, p.message.danger.part); fits(out, p.learned.text, 66, 560, 'in the cloud'); fits(out, p.note, 34, 500, 'in the corner');
  if (expect?.loud !== undefined && expect.loud !== n) out.push(`expect loud: ${expect.loud}, it is ${n}`); if (expect?.message_loud !== undefined && expect.message_loud !== isLoud(p.message.text)) out.push(`expect message_loud: ${expect.message_loud}, it is ${isLoud(p.message.text)}`); if (expect?.decides !== undefined && expect.decides !== loudDecides(p.examples)) out.push(`expect decides: ${expect.decides}, it is ${loudDecides(p.examples)}`);
  order(out, 'LoudQuiet', [['the empty cards', p.cardsAt], ...p.examples.map((x): [string, number] => [`"${x.text}"`, x.at]), ['the "?"', p.askAt], ['the red words', p.loudAt], [`"${p.learned.text}"`, p.learned.at], ['the message', p.message.at], ['the polite part', p.message.polite.at], ['the pear', p.pearAt], ['the quiet message', p.quietAt], ['the danger', p.message.danger.at]]); return [...out, ...bandProblems('LoudQuiet', p.tags, p.chips)];
};

// ── FourCorners ──────────────────────────────────────────────────────────────────────────────────────────
export type CornerCard = LabelledMessage & { at: number };
export type FourCornersProps = Band & { first: { at: number; real: TextAtK; perfect: TextAtK; name: string; perfectName: string; until: number }; field: { at: number }; cards: CornerCard[]; clue: { text: string; at: number; noAt: number } };
export const CORNER = { x: 330, y: 214, w: 730, h: 296, gap: 22, card: { w: 640, h: 236, size: 48, line: 58 }, head: 50, pair: { w: 830, h: 560, y: 190, size: 64, line: 84 } } as const;
/** the place of a card in the field: loud left, quiet right; urgent on top, normal below. It comes from the text and the label, nobody writes it down */
export const cornerOf = (x: LabelledMessage) => ({ col: isLoud(x.text) ? 0 : 1, row: x.label === 'urgent' ? 0 : 1 });
export const cornerAt = (q: { col: number; row: number }) => ({ x: CORNER.x + q.col * (CORNER.w + CORNER.gap), y: CORNER.y + q.row * (CORNER.h + CORNER.gap) });
export const cornerProblems = (p: FourCornersProps, expect?: { corners?: number; decides?: boolean }): string[] => {
  const out: string[] = [], at = p.cards.map((x) => { const q = cornerOf(x); return `${q.col}${q.row}`; }), n = new Set(at).size; if (n !== at.length) out.push('two cards in the same corner: every example must be different'); for (const x of p.cards) card(out, x.text, CORNER.card.size, CORNER.card.w, 3, 'in its corner'); card(out, p.first.real.text, CORNER.pair.size, CORNER.pair.w, 4, 'on its card'); card(out, p.first.perfect.text, CORNER.pair.size, CORNER.pair.w, 4, 'on its card'); fits(out, p.clue.text, 50, 390, 'on the sign'); for (const t of [p.first.name, p.first.perfectName]) fits(out, t, 58, CORNER.pair.w, 'under its card');
  if (expect?.corners !== undefined && expect.corners !== n) out.push(`expect corners: ${expect.corners}, it is ${n}`); if (expect?.decides !== undefined && expect.decides !== loudDecides(p.cards)) out.push(`expect decides: ${expect.decides}, it is ${loudDecides(p.cards)}`);
  order(out, 'FourCorners', [['the pair', p.first.at], ['the real message', p.first.real.at], ['the perfect one', p.first.perfect.at], ['its end', p.first.until], ['the field', p.field.at], ...p.cards.map((x): [string, number] => [`"${x.text}"`, x.at]), ['the clue', p.clue.at], ['its ✗', p.clue.noAt]]); return [...out, ...bandProblems('FourCorners', p.tags, p.chips)];
};

// ── TagWrap ──────────────────────────────────────────────────────────────────────────────────────────────
export type TagWrapProps = Band & { at: number; examples: LabelledMessage[]; message: string; tag: string; messageTag: string; wrapAt: number; endAt: number; boxAt: number; count: { from: number; to: number; at: number; text: string }; ask: { at: number; text: string } };
export const WRAP = { x: 96, w: 1000, top: 156, bottom: 866, row: 92, size: 39, label: 32, tagH: 46, tagSize: 34, side: { x: 1180, w: 644 } } as const;
/** the height of one example: loose, or between its two tags */
export const wrapProblems = (p: TagWrapProps): string[] => {
  const out: string[] = []; if (p.examples.length !== 3) out.push('three examples, please'); for (const x of p.examples) fits(out, x.text, WRAP.size, WRAP.w - 230, 'before its label'); fits(out, p.message, WRAP.size, WRAP.w - 110, 'on the sheet'); if (p.count.from >= p.count.to || p.count.to > 6) out.push('the count goes from a small to a larger number, up to 6'); fits(out, p.count.text, 46, WRAP.side.w - 20, 'under the numbers'); if (wrapInter(p.ask.text, 46, 560, 700).length > 2) out.push(`"${p.ask.text}" needs more than two lines in the bubble`);
  order(out, 'TagWrap', [['the sheet', p.at], ['the tags', p.wrapAt], ['the end of an example', p.endAt], ['the box of the message', p.boxAt], ['the numbers', p.count.at], ['the question', p.ask.at]]); return [...out, ...bandProblems('TagWrap', p.tags, p.chips)];
};

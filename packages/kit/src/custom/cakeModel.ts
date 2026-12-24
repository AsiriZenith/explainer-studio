// Lesson 3.1: clear prompts. A cake order that says too little, the story that stays in a head, a first day at work, two prompts, a rule and its reason, what to do instead of what to avoid, papers that get mixed, long papers first, a party.
// No React. What a picture may show (did every child get a slice? which paper is on top?) is computed here.
import { interWidth, wrapInter } from '../theme/textWidth';
import { bandProblems, type MemoryTag, type NameChip } from './flowShared';
import type { Swap } from './hotelModel';
import { clamp01, fits, frameWindows, order, type TextAtK } from './keyModel';
import type { ActivityWindow } from './timeline';

type Band = { tags: MemoryTag[]; chips: NameChip[] };
const lines = (out: string[], t: string, size: number, max: number, n: number, where: string) => { if (wrapInter(t, size, max, 700).length > n || t.split(' ').some((w) => interWidth(w, size, 700) > max)) out.push(`"${t}" needs more than ${n} line${n > 1 ? 's' : ''} ${where}: shorten it`); };

/** the party of the hook and of the end: eleven guests and one birthday child behind the table; the child in the middle is number 0 */
export const PARTY = { table: { x: 96, w: 1728, y: 792, h: 70 }, note: { x: 96, y: 160, w: 560, h: 286, size: 46, line: 66 }, cakeX: 376, balloon: { x: 1372, y: 236 }, childS: 0.66, guestS: 0.46 } as const;
/** the line of each ✓: one for every line, or, when there are as many ticks as sentences, the line where that sentence ends */
export const tickLines = (lines: string[], ticks: number): number[] => { const ends = lines.flatMap((l, i) => (/[.!?]$/.test(l.trim()) ? [i] : [])); return ticks < lines.length && ends.length === ticks ? ends : lines.map((_, i) => i).slice(0, ticks); };
export const CHILDREN: ReadonlyArray<{ x: number; y: number; s: number; tone: 'a' | 'b' | 'n'; hair: 'long' | 'short' }> = [
  { x: 1290, y: 664, s: PARTY.childS, tone: 'a', hair: 'short' },
  ...[960, 1125, 1290, 1455, 1620].map((x, i) => ({ x, y: 452, s: PARTY.guestS, tone: (['b', 'n', 'b', 'n', 'b'] as const)[i], hair: (['long', 'short', 'long', 'short', 'long'] as const)[i] })),
  ...[800, 945, 1090, 1480, 1606, 1732].map((x, i) => ({ x, y: 700, s: PARTY.guestS, tone: (['n', 'b', 'n', 'n', 'b', 'n'] as const)[i], hair: (['short', 'long', 'short', 'long', 'short', 'long'] as const)[i] })),
];

// ── CakeOrder ────────────────────────────────────────────────────────────────────────────────────────────
/** the three floors of the tall cake: how high their middle is above the foot, and how wide they are (cakeThings.tsx draws them) */
export const TIERS = [{ w: 420, h: 150 }, { w: 306, h: 130 }, { w: 200, h: 112 }] as const;
export const tierY = (i: number) => -62 - TIERS.slice(0, i).reduce((a, t) => a + t.h, 0) - TIERS[i].h / 2;
export const TIERS_AT = TIERS.map((t, i) => ({ y: tierY(i), w: t.w }));
export type CakeOrderProps = Band & {
  person: { name: string; at: number; wishAt: number }; shop: { name: string; at: number }; note: { lines: string[]; at: number; writeAt: number[]; moveAt: number };
  baker: { at: number; badge: TextAtK; starAt: number }; cake: { at: number; floorsAt: number[]; parts: TextAtK[]; shineAt: number }; party: { at: number; age: string; guestsAt: number; failAt: number }; checks: number[]; askAt: number;
};
export const ORDER = { lena: { x: 420, base: 862, s: 1.02 }, shop: { x: 1060, y: 172, s: 1 }, big: { x: 500, y: 236, w: 800, h: 380, size: 66, line: 94 }, baker: { x: 376, y: 616, s: 0.92 }, cake: { x: 1130, s: 1.12 }, small: 0.62, part: { x: 1440, size: 52 } } as const;
export const orderProblems = (p: CakeOrderProps, expect?: { children?: number }): string[] => {
  const out: string[] = []; if (p.note.lines.length !== p.note.writeAt.length) out.push('every line of the note needs its word (write_at)'); if (p.note.lines.length > 3) out.push('three lines on the note at most');
  for (const l of p.note.lines) { fits(out, l, PARTY.note.size, PARTY.note.w - 130, 'on the note'); fits(out, l, ORDER.big.size, ORDER.big.w - 150, 'on the large note'); } for (const x of p.cake.parts) fits(out, x.text, ORDER.part.size, 1824 - ORDER.part.x, 'beside the cake'); fits(out, p.shop.name, 60, 390, 'on the sign'); fits(out, p.baker.badge.text, 34, 134, 'on the badge'); if (p.checks.length > p.note.lines.length) out.push('more ticks than lines on the note');
  order(out, 'CakeOrder', [['the note', p.note.at], ...p.note.writeAt.map((a, i): [string, number] => [`line ${i + 1}`, a]), ['the baker', p.baker.at], ['the cake', p.cake.at], ...p.cake.floorsAt.map((a, i): [string, number] => [`floor ${i + 2}`, a]), ...p.cake.parts.map((x): [string, number] => [`"${x.text}"`, x.at]), ['the party', p.party.at], ['the guests', p.party.guestsAt], ['the ✗', p.party.failAt], ...p.checks.map((a, i): [string, number] => [`✓ ${i + 1}`, a]), ['the question', p.askAt]]);
  if (expect?.children !== undefined && expect.children !== CHILDREN.length) out.push(`expect children: ${expect.children}, it is ${CHILDREN.length}`); return [...out, ...bandProblems('CakeOrder', p.tags, p.chips)];
};

// ── StoryInHead ──────────────────────────────────────────────────────────────────────────────────────────
export type StoryInHeadProps = Band & { baker: { at: number; skill: TextAtK; until: number }; note: { lines: string[]; at: number }; gaps: TextAtK[]; person: { at: number }; cards: TextAtK[]; tryAt: number; failAt: number };
export const HEAD = { baker: { x: 470, y: 470, s: 1.5 }, note: { x: 1190, y: 160, w: 634, h: 702, size: 50, line: 70 }, gap: { y: 474, h: 112, step: 134, size: 46 }, lena: { x: 316, y: 654, s: 1.08 }, cloud: { x: 480, y: 160, w: 596, h: 440 }, card: { w: 470, h: 108, step: 126, size: 50 } } as const;
export const headProblems = (p: StoryInHeadProps): string[] => {
  const out: string[] = []; if (p.gaps.length !== p.cards.length) out.push('every gap on the note needs its card in the head'); if (p.cards.length > 3) out.push('three cards at most'); for (const l of p.note.lines) fits(out, l, HEAD.note.size, HEAD.note.w - 80, 'on the note'); for (const x of p.gaps) fits(out, x.text, HEAD.gap.size, HEAD.note.w - 120, 'on the note'); for (const x of p.cards) fits(out, x.text, HEAD.card.size, HEAD.card.w - 50, 'on its card'); fits(out, p.baker.skill.text, 58, 240, 'beside the baker');
  order(out, 'StoryInHead', [['the baker', p.baker.at], ['the skill', p.baker.skill.at], ['the way out', p.baker.until], ...p.gaps.map((x): [string, number] => [`"${x.text}"`, x.at]), ['the person', p.person.at], ...p.cards.map((x): [string, number] => [`"${x.text}"`, x.at]), ['the try', p.tryAt], ['the ✗', p.failAt]]); return [...out, ...bandProblems('StoryInHead', p.tags, p.chips)];
};

// ── FirstDay ─────────────────────────────────────────────────────────────────────────────────────────────
export type FirstDayProps = Band & { who: Swap; paper: Swap; badge: TextAtK; world: TextAtK; unknown: TextAtK[]; test: { at: number; person: string; giveAt: number; readAt: number; lostAt: number; tooAt: number } };
export const DAY = { who: { x: 430, y: 420, s: 1.42 }, name: { y: 836, size: 60 }, paper: { x: 1090, y: 178, w: 560, h: 560 }, world: { x: 1010, y: 400, r: 176 }, box: { x: 1270, w: 554, h: 190, gap: 32, y: 170, size: 52 }, test: { person: 400, claude: 1520, y: 440, s: 1.2, paper: 960 } } as const;
export const dayProblems = (p: FirstDayProps): string[] => {
  const out: string[] = []; if (p.unknown.length !== 3) out.push('three closed boxes, please'); for (const x of p.unknown) fits(out, x.text, DAY.box.size, DAY.box.w - 170, 'on its box'); fits(out, p.badge.text, 34, 134, 'on the badge'); fits(out, p.world.text, 52, 420, 'under the globe'); for (const n of [p.who, p.paper]) for (const t of [n.name, n.then?.name]) if (t) fits(out, t, DAY.name.size, 480, 'under its picture'); fits(out, p.test.person, DAY.name.size, 560, 'under the person');
  order(out, 'FirstDay', [['the name', p.who.then?.at], ['the badge', p.badge.at], ['the world', p.world.at], ...p.unknown.map((x): [string, number] => [`"${x.text}"`, x.at]), ['the test', p.test.at], ['the paper', p.test.giveAt], ['the reading', p.test.readAt], ['the first "?"', p.test.lostAt], ['the second "?"', p.test.tooAt]]); return [...out, ...bandProblems('FirstDay', p.tags, p.chips)];
};

// ── TwoPrompts ───────────────────────────────────────────────────────────────────────────────────────────
export type PromptSign = 'who' | 'short' | 'first' | 'next';
export type TwoPromptsProps = Band & { shop: { name: string; at: number; mails: number[]; until: number }; first: { title: string; text: string; word: string; at: number; writeAt: number }; asks: TextAtK[]; second: { title: string; at: number; parts: Array<{ sign: PromptSign; text: string; at: number }> }; wand: { at: number; noAt: number }; colleague: { at: number }; /** an arrow runs down beside the parts */ stepsAt: number; numbersAt: number };
/** the first prompt stands large in the middle until the second one comes: how much larger */
export const TWO_LARGE = 1.3;
export const TWO = { left: { x: 96, w: 610, y: 160, h: 340 }, right: { x: 746, w: 1078, y: 160, h: 702 }, head: { h: 82, size: 42 }, first: { size: 56, line: 76 }, ask: { y: 536, h: 96, step: 112, size: 46 }, part: { size: 46, line: 58, text: 850, sign: 92 } } as const;
export const twoProblems = (p: TwoPromptsProps): string[] => {
  const out: string[] = []; if (p.second.parts.length !== 4) out.push('four parts, please'); if (p.asks.length > 3) out.push('three questions at most'); lines(out, p.first.text, TWO.first.size, TWO.left.w - 70, 3, 'on the first card'); if (!p.first.text.split(' ').includes(p.first.word)) out.push(`the word "${p.first.word}" is not in the first prompt`); for (const x of p.asks) fits(out, x.text, TWO.ask.size, TWO.left.w - 80, 'in its bubble'); for (const x of p.second.parts) lines(out, x.text, TWO.part.size, TWO.part.text, 2, 'on the second card'); fits(out, p.shop.name, 60, 390, 'on the sign');
  order(out, 'TwoPrompts', [['the shop', p.shop.at], ...p.shop.mails.map((a, i): [string, number] => [`email ${i + 1}`, a]), ['the first prompt', p.first.at], ['its text', p.first.writeAt], ...p.asks.map((x): [string, number] => [`"${x.text}"`, x.at]), ['the second prompt', p.second.at], ...p.second.parts.map((x): [string, number] => [`"${x.text}"`, x.at]), ['the wand', p.wand.at], ['its ✗', p.wand.noAt], ['the colleague', p.colleague.at], ['the arrow', p.stepsAt], ['the numbers', p.numbersAt]]); return [...out, ...bandProblems('TwoPrompts', p.tags, p.chips)];
};

// ── ReasonLight ──────────────────────────────────────────────────────────────────────────────────────────
export type LitKind = 'dots' | 'link' | 'table' | 'emoji' | 'code' | 'short';
export type ReasonLightProps = Band & { word: { text: string; slotAt: number; pulses: number[]; at: number; until: number }; rule: { text: string; at: number }; reason: { text: string; at: number; joinAt: number }; claude: { at: number; guessAt: number; knowsAt: number }; light: { at: number; growAt: number }; voice: { at: number; stuckAt: number }; things: Array<{ kind: LitKind; at: number }>; pulses: number[] };
export const LIGHT = { cx: 1290, cy: 510, small: [150, 126], big: [534, 352], rule: { x: 96, y: 160, w: 600, h: 136, size: 54 }, join: { y: 340, size: 46 }, reason: { y: 384, h: 136, size: 50 }, claude: { x: 236, y: 672, s: 0.74 }, voice: { x: 520, y: 700 }, word: 190 } as const;
export const THING_AT: Record<LitKind, [number, number]> = { dots: [1290, 510], link: [1290, 268], table: [1000, 460], emoji: [1580, 460], code: [1112, 712], short: [1468, 712] };
/** the size of the light at frame f: how much of the way from the small to the large one */
export const lightAt = (p: ReasonLightProps['light'], f: number) => clamp01((f - p.growAt) / 40);
/** is this thing inside the light of size t (0 = small, 1 = large)? */
export const isLit = (k: LitKind, t: number) => { const [x, y] = THING_AT[k], rx = LIGHT.small[0] + (LIGHT.big[0] - LIGHT.small[0]) * t, ry = LIGHT.small[1] + (LIGHT.big[1] - LIGHT.small[1]) * t; return ((x - LIGHT.cx) / rx) ** 2 + ((y - LIGHT.cy) / ry) ** 2 <= 1; };
export const lightProblems = (p: ReasonLightProps, expect?: { covered?: number[] }): string[] => {
  const out: string[] = []; if (interWidth(p.word.text, LIGHT.word, 700) > 1500) out.push(`"${p.word.text}" is too long for the large word`); fits(out, p.rule.text, LIGHT.rule.size, LIGHT.rule.w - 60, 'on the rule'); fits(out, p.reason.text, LIGHT.reason.size, LIGHT.rule.w - 50, 'on the reason'); if (!p.things.some((t) => t.kind === 'dots')) out.push('the rule itself (dots) must be one of the things');
  for (const t of p.things) if (t.kind !== 'dots' && t.at < p.light.growAt) out.push(`"${t.kind}" gets its mark before the light is there`);
  order(out, 'ReasonLight', [['the empty place', p.word.slotAt], ['the word', p.word.at], ['its end', p.word.until], ['the rule', p.rule.at], ['Claude', p.claude.at], ['the light', p.light.at], ['the guess', p.claude.guessAt], ['the reason', p.reason.at], ['the large light', p.light.growAt]]);
  const n = [0, 1].map((t) => p.things.filter((x) => isLit(x.kind, t)).length); if (expect?.covered && expect.covered.join() !== n.join()) out.push(`expect covered: ${expect.covered.join(', ')}, it is ${n.join(', ')}`); return [...out, ...bandProblems('ReasonLight', p.tags, p.chips)];
};

// ── CakeWish ─────────────────────────────────────────────────────────────────────────────────────────────
export type NoCake = 'chocolate' | 'coffee' | 'rum';
export type CakeWishProps = Band & { signs: { do: TextAtK; avoid: TextAtK; until: number }; baker: { at: number }; no: Array<{ kind: NoCake; at: number }>; still: { at: number; text: string; cheeseAt: number; until: number }; wish: { text: string; at: number; berriesAt: number; okAt: number; until: number }; prompts: { at: number; bad: TextAtK; good: TextAtK; until: number }; limit: { text: string; at: number; nutAt: number }; last: { at: number; pulses: number[] } };
export const WISH = { sign: { w: 800, h: 430, y: 270, size: 64 }, baker: { x: 330, y: 480, s: 1.36 }, no: { x: 660, w: 366, gap: 33, y: 160, h: 300, size: 48 }, still: { x: 660, y: 492, w: 1164, h: 370 }, wish: { x: 1240, base: 800, s: 1.7, size: 62, y: 214 }, card: { w: 780, h: 690, y: 166, size: 52, line: 68 }, limit: { x: 96, y: 330, w: 460, h: 400 } } as const;
export const wishProblems = (p: CakeWishProps): string[] => {
  const out: string[] = []; if (p.no.length !== 3) out.push('three crossed-out cakes, please'); for (const s of [p.signs.do, p.signs.avoid]) fits(out, s.text, WISH.sign.size, WISH.sign.w - 90, 'on its sign'); fits(out, p.wish.text, WISH.wish.size, 1140, 'over the cake'); for (const x of [p.prompts.bad, p.prompts.good]) lines(out, x.text, WISH.card.size, WISH.card.w - 110, 2, 'on its card'); fits(out, p.limit.text, 56, WISH.limit.w - 60, 'on the sign'); fits(out, p.still.text, 54, 420, 'beside the "?"');
  order(out, 'CakeWish', [['"to do"', p.signs.do.at], ['"to avoid"', p.signs.avoid.at], ['the baker', p.baker.at], ...p.no.map((x): [string, number] => [`no ${x.kind}`, x.at]), ['the "?"', p.still.at], ['the cheese cake', p.still.cheeseAt], ['the wish', p.wish.at], ['the strawberries', p.wish.berriesAt], ['its ✓', p.wish.okAt], ['the prompts', p.prompts.at], ['the bad one', p.prompts.bad.at], ['the good one', p.prompts.good.at], ['the limit', p.limit.at], ['the nut', p.limit.nutAt], ['the last picture', p.last.at]]); return [...out, ...bandProblems('CakeWish', p.tags, p.chips)];
};

// ── MixedPapers ──────────────────────────────────────────────────────────────────────────────────────────
export type PaperKind = 'rules' | 'doc' | 'mail';
export type MixedPapersProps = Band & { sheet: { name: string; at: number }; papers: Array<{ kind: PaperKind; name: string; at: number }>; mixAt: number; claude: { at: number; lostAt: number } };
/** how many strips each paper leaves in the prompt, and in which order they lie after they are mixed */
export const STRIPS: Record<PaperKind, number> = { rules: 2, doc: 5, mail: 2 };
export const MIX = { left: { x: 96, w: 440, h: 208, gap: 34, y: 170, size: 46 }, sheet: { x: 626, y: 160, w: 640, h: 702 }, strip: { y: 262, step: 64, h: 46 }, claude: { x: 1560, y: 430, s: 1.3 } } as const;
export const stripsOf = (papers: Array<{ kind: PaperKind }>) => papers.flatMap((q, p) => Array.from({ length: STRIPS[q.kind] }, (_, i) => ({ p, kind: q.kind, i })));
/** the place of strip i after the mix: a fixed shuffle in which no two neighbours stay neighbours */
export const mixed = (n: number): number[] => { const step = [4, 5, 7, 2, 3].find((s) => { let a = s, b = n; while (b) [a, b] = [b, a % b]; return a === 1 && s < n - 1 && s > 1; }) ?? 1; return Array.from({ length: n }, (_, i) => (i * step + 2) % n); };
export const mixProblems = (p: MixedPapersProps): string[] => { const out: string[] = []; if (new Set(p.papers.map((x) => x.kind)).size !== p.papers.length) out.push('every paper once'); if (p.papers.length !== 3) out.push('three papers, please'); for (const x of p.papers) fits(out, x.name, MIX.left.size, MIX.left.w - 100, 'on its paper'); fits(out, p.sheet.name, 46, 480, 'on the prompt'); order(out, 'MixedPapers', [['the prompt', p.sheet.at], ...p.papers.map((x): [string, number] => [`"${x.name}"`, x.at]), ['the mix', p.mixAt], ['Claude', p.claude.at], ['the "?"', p.claude.lostAt]]); return [...out, ...bandProblems('MixedPapers', p.tags, p.chips)]; };

// ── LongFirst ────────────────────────────────────────────────────────────────────────────────────────────
export type LongFirstProps = Band & { rows: Array<{ kind: 'doc' | 'rules' | 'ask'; name: string }>; at: number; lookAt: number; topAt: number; endAt: number; gain: { title: string; percent: number; at: number; upAt: number; note: string; noteAt: number } };
export const LONG = { x: 96, w: 940, y: 160, bottom: 862, gap: 22, h: { doc: 370, rules: 130, ask: 158 }, size: 50, gain: { x: 1110, w: 714, base: 720, h: 380, bar: 170 } } as const;
/** the order of the rows after the long document went up and the question went down */
export const rowOrder = (p: Pick<LongFirstProps, 'rows' | 'topAt' | 'endAt'>, f: number): string[] => { let o = p.rows.map((r) => r.kind as string); if (f >= p.topAt) o = ['doc', ...o.filter((k) => k !== 'doc')]; if (f >= p.endAt) o = [...o.filter((k) => k !== 'ask'), 'ask']; return o; };
export const rowTop = (o: string[], kind: string): number => { let y: number = LONG.y; for (const k of o) { if (k === kind) return y; y += LONG.h[k as keyof typeof LONG.h] + LONG.gap; } return y; };
export const longProblems = (p: LongFirstProps, expect?: { order?: string[] }): string[] => {
  const out: string[] = []; if (new Set(p.rows.map((r) => r.kind)).size !== 3) out.push('three different rows: doc, rules, ask'); for (const r of p.rows) fits(out, r.name, LONG.size, LONG.w - 220, 'on its paper'); fits(out, p.gain.note, 40, LONG.gain.w - 20, 'under the bars'); fits(out, p.gain.title, 52, LONG.gain.w - 40, 'over the bars');
  order(out, 'LongFirst', [['the papers', p.at], ['the look', p.lookAt], ['the long document', p.topAt], ['the question', p.endAt], ['the bars', p.gain.at], ['the higher bar', p.gain.upAt]]); const o = rowOrder(p, Infinity); if (expect?.order && expect.order.join() !== o.join()) out.push(`expect order: ${expect.order.join(', ')}, it is ${o.join(', ')}`); return [...out, ...bandProblems('LongFirst', p.tags, p.chips)];
};

// ── CakeParty ────────────────────────────────────────────────────────────────────────────────────────────
export type CakePartyProps = Band & { note: { lines: string[]; at: number; writeAt: number[]; moveAt: number }; baker: { at: number; until: number }; cake: { at: number }; party: { at: number; age: string }; slices: { count: number; at: number; every: number }; emptyAt: number };
export const FEST = { big: { x: 96, y: 160, w: 900, h: 560, size: 72, line: 118 }, baker: { x: 1420, y: 440, s: 1.5 }, plate: { x: PARTY.cakeX, y: 640, rx: 236, ry: 132 }, fly: 26 } as const;
/** slices that are still on the plate at frame f */
export const slicesLeft = (p: Pick<CakePartyProps, 'slices'>, f: number) => Math.max(0, p.slices.count - (f < p.slices.at ? 0 : Math.floor((f - p.slices.at) / p.slices.every) + 1));
export const partyProblems = (p: CakePartyProps, expect?: { left?: number }): string[] => {
  const out: string[] = [], end = p.slices.at + (p.slices.count - 1) * p.slices.every + FEST.fly; if (p.slices.count !== CHILDREN.length) out.push(`${CHILDREN.length} children sit at the table, but there are ${p.slices.count} slices`); if (p.note.lines.length !== p.note.writeAt.length || p.note.lines.length > 3) out.push('one to three lines on the note, each with its word');
  for (const l of p.note.lines) { fits(out, l, FEST.big.size, FEST.big.w - 110, 'on the note'); fits(out, l, PARTY.note.size, PARTY.note.w - 60, 'on the small note'); } if (end > p.emptyAt + 30) out.push(`the last slice lands at f${end}, but the plate is empty at f${p.emptyAt}`);
  order(out, 'CakeParty', [['the note', p.note.at], ...p.note.writeAt.map((a, i): [string, number] => [`line ${i + 1}`, a]), ['the baker', p.baker.at], ['the party', p.party.at], ['the cake', p.cake.at], ['the slices', p.slices.at], ['the empty plate', p.emptyAt]]); if (expect?.left !== undefined && expect.left !== slicesLeft(p, Infinity)) out.push(`expect left: ${expect.left}, it is ${slicesLeft(p, Infinity)}`); return [...out, ...bandProblems('CakeParty', p.tags, p.chips)];
};
export const partyWindows = (p: CakePartyProps): ActivityWindow[] => [...frameWindows(p), { from: p.slices.at, to: p.slices.at + p.slices.count * p.slices.every + FEST.fly }];

// Lesson 4.4: tool, Skill or MCP? A kitchen with a new cook (oven, back door, recipe book), three wrong Monday reports, an empty place on a shelf, a prompt that grows to a hundred recipes, a shelf that is read step by step, a path with three signs, one page on a desk.
// No React. What a picture may show (which place is still empty? how many tokens do the titles take?) is computed here.
import { bandProblems, type MemoryTag, type NameChip } from './flowShared';
import { fits, frameWindows, mono, order, type TextAtK } from './keyModel';
import type { ActivityWindow } from './timeline';

type Band = { tags: MemoryTag[]; chips: NameChip[] };
type NameAt = { name: string; at: number };
export type Money = '$' | '€';

// ── NewCook ──────────────────────────────────────────────────────────────────────────────────────────────
export type KitchenPlace = 'oven' | 'tools' | 'door' | 'book';
export type NewCookProps = Band & {
  /** `walkAt` = the cook comes in from the left; `claudeAt` = the cook turns into Claude */ cook: { at: number; walkAt?: number; claudeAt?: number };
  tools: { ovenAt: number; knifeAt: number; mixerAt: number; useAt?: number }; door: { openAt: number; crateAt: number; what: 'food' | 'numbers'; foodAt?: number; bringsAt?: number };
  gapAt?: number; book?: { at: number; openAt?: number; hotAt?: number }; /** two actions over the counter */ cards: TextAtK[];
  guest?: { at: number; order?: TextAtK; verdict: { text: string; at: number; is: 'ok' | 'fail' } }; soup?: { at: number; serveAt: number; fishAt?: number }; report?: { at: number; until: number };
  names: Array<{ place: KitchenPlace; name: string; at: number; then?: NameAt; gist?: TextAtK; gives?: TextAtK; /** only the book: its name moves up to it, so that it does not stand under the guest */ upAt?: number }>; pulses: number[];
};
export const COOKING = { floor: 846, room: { x: 72, y: 150, w: 1776 }, oven: { x: 262, s: 0.98 }, counter: { x: 412, w: 262, h: 286 }, cook: { x: 806, s: 0.88 }, door: { x: 1060 }, shelf: { x: 1330, w: 480, y: 420 }, gap: { x: 1594, w: 148, h: 190 }, table: { x: 1450, y: 700 }, guest: { x: 1690, s: 0.74 }, bubble: { x: 1404, y: 520, w: 440, h: 106, size: 40 }, page: { x: 1594, y: 640, w: 380, h: 330 }, xs: { oven: 314, tools: 384, door: 1060, book: 1594 }, name: 892, up: 196, gist: 954, serve: 30 } as const;
export const cookProblems = (p: NewCookProps): string[] => {
  const out: string[] = [], G = COOKING; for (const n of p.names) { fits(out, n.name, 48, 460, 'under its place'); if (n.then) fits(out, n.then.name, 60, 460, 'under its place'); for (const t of [n.gist, n.gives]) if (t) fits(out, t.text, 42, 560, 'under its name'); }
  for (const n of p.names) if (n.upAt !== undefined && (n.place !== 'book' || n.gist || n.gives)) out.push('only the name of the book can move up, and without a second line'); if (new Set(p.names.map((n) => n.place)).size !== p.names.length) out.push('one place has two names'); for (const k of p.cards) mono(out, k.text, 40, 330, 'on the card');
  const V = p.guest; if (V) { fits(out, V.verdict.text, G.bubble.size, G.bubble.w - 40, 'in the bubble'); if (V.order) fits(out, V.order.text, G.bubble.size, G.bubble.w - 40, 'in the bubble'); }
  // the soup is only right when the recipe is there
  if (V) { const has = p.book !== undefined && p.soup !== undefined && p.book.at <= p.soup.at; if (V.verdict.is === 'ok' && !has) out.push('without the recipe book this is not the soup of the house'); if (V.verdict.is === 'fail' && has) out.push('the recipe book was there: the soup can not be wrong'); if (!p.soup) out.push('a guest says something about a soup nobody made'); }
  if (V && p.book?.openAt !== undefined) out.push('the open page would lie on the guest'); if (p.names.some((n) => n.gist || n.gives) && p.tags.length) out.push('the second line under the names and a tag need the same place');
  order(out, 'NewCook', [['the cook', p.cook.at], ['the oven', p.tools.ovenAt], ['the knife', p.tools.knifeAt], ['the mixer', p.tools.mixerAt]]); order(out, 'NewCook', [['the open door', p.door.openAt], ['the crate', p.door.crateAt]]);
  order(out, 'NewCook', [['the order', V?.order?.at], ['the soup', p.soup?.at], ['the plate', p.soup?.serveAt], ['the verdict', V === undefined || p.soup === undefined ? undefined : V.verdict.at]]); for (const n of p.names) order(out, 'NewCook', [[n.name, n.at], [n.then?.name ?? '', n.then?.at], [n.gist?.text ?? '', n.gist?.at], [n.gives?.text ?? '', n.gives?.at]]);
  return [...out, ...bandProblems('NewCook', p.tags, p.chips)];
};
export const cookWindows = (p: NewCookProps): ActivityWindow[] => [...frameWindows(p), ...(p.tools.useAt !== undefined ? [{ from: p.tools.useAt, to: p.tools.useAt + 80 }] : []), ...(p.soup ? [{ from: p.soup.at, to: p.soup.serveAt + 40 }] : [])];

// ── MondayReports ────────────────────────────────────────────────────────────────────────────────────────
export type SystemKind = 'database' | 'calendar' | 'files';
export type Wrong = 'pages' | 'euros' | 'returns';
export type MondayReportsProps = Band & { assistant: NameAt; systems: Array<NameAt & { kind: SystemKind }>; reachAt: number; boss: { at: number }; weeks: Array<{ at: number; wrong: Wrong; count?: number; label: string; badAt: number }>; chat: { title: string; at: number; lines: TextAtK[]; goneAt: number }; /** what the boss asks for, before the first report */ wish?: TextAtK & { until: number }; idea: { text: string; at: number; noAt: number } };
export const MONDAYS = { floor: 846, sys: { x: 262, ys: [236, 452, 668], name: 42 }, claude: { x: 690, s: 1.14 }, sheet: { xs: [1036, 1336, 1636], y: 344, w: 206, h: 252 }, week: 158, label: { y: 504, size: 46 }, chat: { x: 920, y: 560, w: 600, h: 286, size: 42 }, boss: { x: 1690, s: 0.58 }, idea: { x: 1210, y: 690, w: 580, h: 110, size: 44 }, name: 892 } as const;
export const mondaysProblems = (p: MondayReportsProps, expect?: { pages?: number }): string[] => {
  const out: string[] = [], G = MONDAYS; if (p.systems.length !== 3 || p.weeks.length !== 3) out.push('three systems and three Mondays'); for (const s of p.systems) fits(out, s.name, G.sys.name, 340, 'under its picture'); for (const w of p.weeks) { fits(out, w.label, G.label.size, 280, 'under the report'); if ((w.wrong === 'pages') !== (w.count !== undefined)) out.push('a report with too many pages needs their number, the others have none'); if (w.count !== undefined && !w.label.includes(String(w.count))) out.push(`"${w.label}" does not say ${w.count}`); }
  for (const l of p.chat.lines) fits(out, l.text, G.chat.size, G.chat.w - 120, 'in the chat'); for (const t of [p.idea.text, p.wish?.text ?? '']) fits(out, t, G.idea.size, G.idea.w - 40, 'in the bubble'); if (p.wish && p.wish.until > p.weeks[0].at) out.push('the wish still stands when the report comes'); if (expect?.pages !== undefined && !p.weeks.some((w) => w.count === expect.pages)) out.push(`expect pages: ${expect.pages}, no report has them`);
  order(out, 'MondayReports', [['the assistant', p.assistant.at], ...p.systems.map((s): [string, number] => [s.name, s.at]), ['everything in reach', p.reachAt], ...p.weeks.flatMap((w, i): Array<[string, number]> => [[`report ${i + 1}`, w.at], [`"${w.label}"`, w.badAt]]), ['the chat', p.chat.at], ...p.chat.lines.map((l): [string, number] => [`"${l.text}"`, l.at]), ['the empty chat', p.chat.goneAt], ['the idea', p.idea.at], ['the no', p.idea.noAt]]); return [...out, ...bandProblems('MondayReports', p.tags, p.chips)];
};
export const mondaysWindows = (p: MondayReportsProps): ActivityWindow[] => [...frameWindows(p), { from: p.reachAt, to: p.reachAt + 60 }];

// ── RecipeGap ────────────────────────────────────────────────────────────────────────────────────────────
export type RecipeGapProps = Band & { rows: { tools: NameAt & { okAt: number }; doors: NameAt & { okAt: number }; recipe: NameAt & { emptyAt: number } }; chat: { title: string; at: number; wishes: TextAtK[]; fresh: NameAt; blankAt: number }; plug: { at: number }; folder: { name: string; at: number } };
export const GAPS = { box: { x: 96, y: 166, w: 780, h: 680 }, rows: 3, text: { x: 136, size: 52 }, art: 640, chat: { x: 964, y: 166, w: 860, h: 680, size: 50 }, wish: { h: 104, gap: 22 }, fly: 26 } as const;
export const gapRow = (i: number) => { const h = GAPS.box.h / GAPS.rows; return { y: GAPS.box.y + i * h, h, cy: GAPS.box.y + (i + 0.5) * h }; };
export const wishSpot = (i: number) => ({ x: GAPS.chat.x + GAPS.chat.w - 48, y: GAPS.chat.y + 158 + i * (GAPS.wish.h + GAPS.wish.gap) });
export const gapProblems = (p: RecipeGapProps, expect?: { wishes?: number }): string[] => {
  const out: string[] = [], R = p.rows; for (const r of [R.tools, R.doors, R.recipe]) fits(out, r.name, GAPS.text.size, 330, 'in its row'); if (p.chat.wishes.length < 3 || p.chat.wishes.length > 4) out.push('three or four wishes'); for (const w of p.chat.wishes) fits(out, w.text, GAPS.chat.size, 640, 'in the chat'); mono(out, p.folder.name, 33, 280, 'on the folder');
  order(out, 'RecipeGap', [[R.tools.name, R.tools.at], [`${R.tools.name} ✓`, R.tools.okAt], [R.doors.name, R.doors.at], [`${R.doors.name} ✓`, R.doors.okAt], ['the empty row', R.recipe.emptyAt], ...p.chat.wishes.map((w): [string, number] => [`"${w.text}"`, w.at]), ['the new chat', p.chat.fresh.at], ['it knows nothing', p.chat.blankAt], ['one more plug', p.plug.at], ['the folder', p.folder.at]]); if (expect?.wishes !== undefined && expect.wishes !== p.chat.wishes.length) out.push(`expect wishes: ${expect.wishes}, it is ${p.chat.wishes.length}`); return [...out, ...bandProblems('RecipeGap', p.tags, p.chips)];
};
export const gapWindows = (p: RecipeGapProps): ActivityWindow[] => [...frameWindows(p), { from: p.folder.at, to: p.folder.at + 60 }];

// ── ReadAloud ────────────────────────────────────────────────────────────────────────────────────────────
export type ReadAloudProps = Band & { cook: { at: number }; idea: TextAtK & { until: number }; paper: NameAt; oneAt: number; okAt: number; many: { count: number; at: number; until: number }; unit: { one: string; many: string }; readAt: number; soup: { at: number; coldAt: number } };
export const ALOUD = { floor: 846, cook: { x: 268, s: 0.98 }, idea: { x: 960, y: 270, w: 820, h: 124, size: 50 }, strip: { x: 440, y: 400, h: 236, right: 1824, cell: 196 }, count: { y: 290, size: 112 }, pot: { x: 1640, s: 0.98 }, name: 892 } as const;
/** how many recipes are on the paper at frame f */
export const recipesAt = (p: Pick<ReadAloudProps, 'many' | 'oneAt'>, f: number): number => (f < p.oneAt ? 0 : f < p.many.at ? 1 : Math.min(p.many.count, Math.round(1 + ((p.many.count - 1) * (f - p.many.at)) / Math.max(1, p.many.until - p.many.at))));
export const aloudProblems = (p: ReadAloudProps, expect?: { recipes?: number }): string[] => {
  const out: string[] = []; fits(out, p.idea.text, ALOUD.idea.size, ALOUD.idea.w - 60, 'in the bubble'); fits(out, p.paper.name, 46, 520, 'under the paper'); order(out, 'ReadAloud', [['the cook', p.cook.at], ['the idea', p.idea.at], ['one recipe', p.oneAt], ['its ✓', p.okAt], ['many recipes', p.many.at], ['the last one', p.many.until], ['the cold soup', p.soup.coldAt]]); if (p.idea.until > p.oneAt) out.push('the idea still stands where the number comes'); if (expect?.recipes !== undefined && recipesAt(p, p.many.until) !== expect.recipes) out.push(`expect recipes: ${expect.recipes}, it is ${recipesAt(p, p.many.until)}`); return [...out, ...bandProblems('ReadAloud', p.tags, p.chips)];
};
export const aloudWindows = (p: ReadAloudProps): ActivityWindow[] => [...frameWindows(p), { from: p.many.at, to: p.many.until }, { from: p.readAt, to: p.readAt + 120 }];

// ── SkillShelf ───────────────────────────────────────────────────────────────────────────────────────────
export type SkillShelfProps = Band & { claude: NameAt; skills: string[]; start: number; right: number; titles: { text: string; at: number; about: string; nameAt: number; whenAt: number; tokens: number; costAt: number }; ask: TextAtK; pull: { at: number; text: string; steps: number; readAt: number }; extra: { line: string; at: number; openAt: number; text: string }; cleanAt: number; growAt: number };
export const SHELF = { floor: 846, x: 96, w: 1728, top: 214, board: 500, slots: 16, claude: { x: 232, s: 0.8 }, head: { y: 172, size: 42 }, card: { x: 520, y: 552, w: 1304, h: 256 }, ask: { x: 1000, y: 672, w: 760, h: 118, size: 50 }, book: { x: 860, y: 690, w: 480, h: 290 }, extra: { x: 1560, y: 690, w: 236, h: 280 }, name: 892, spine: { w: 90, size: 31 } } as const;
export const slotX = (i: number) => SHELF.x + (SHELF.w / SHELF.slots) * (i + 0.5);
/** what Claude reads at the start: only the titles */
export const titleTokens = (p: Pick<SkillShelfProps, 'start' | 'titles'>) => p.start * p.titles.tokens;
export const shelfProblems = (p: SkillShelfProps, expect?: { title_tokens?: number }): string[] => {
  const out: string[] = [], G = SHELF; if (p.skills.length > G.slots) out.push(`${p.skills.length} books, but only ${G.slots} places`); if (p.start >= p.skills.length) out.push('nothing is left for the shelf to grow'); if (p.right < 1 || p.right > p.start) out.push('the right book is not on the shelf at the start'); if (new Set(p.skills).size !== p.skills.length) out.push('the same Skill stands there twice');
  for (const s of p.skills) { mono(out, s, G.spine.size, G.board - G.top - 28, 'on its back'); if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(s)) out.push(`"${s}": a Skill name has lowercase letters, digits and hyphens`); } fits(out, p.titles.text, G.head.size, 1100, 'over the shelf'); fits(out, p.titles.about, 44, G.card.w - 80, 'on the card'); fits(out, p.ask.text, G.ask.size, G.ask.w - 60, 'in the request'); fits(out, p.pull.text, 46, 620, 'under the book'); fits(out, p.extra.text, 46, 560, 'under the page'); mono(out, p.extra.line, 30, 380, 'on the page');
  order(out, 'SkillShelf', [['Claude', p.claude.at], ['the titles', p.titles.at], ['the name', p.titles.nameAt], ['the description', p.titles.whenAt], ['their tokens', p.titles.costAt], ['the request', p.ask.at], ['the book', p.pull.at], ['its steps', p.pull.readAt], ['the example', p.extra.at], ['the second page', p.extra.openAt], ['the clean desk', p.cleanAt], ['more books', p.growAt]]); if (expect?.title_tokens !== undefined && expect.title_tokens !== titleTokens(p)) out.push(`expect title_tokens: ${expect.title_tokens}, it is ${titleTokens(p)}`); return [...out, ...bandProblems('SkillShelf', p.tags, p.chips)];
};
export const shelfWindows = (p: SkillShelfProps): ActivityWindow[] => [...frameWindows(p), { from: p.titles.at, to: p.titles.at + 50 }, { from: p.growAt, to: p.growAt + 60 }];

// ── ThreeSigns ───────────────────────────────────────────────────────────────────────────────────────────
export type SignArt = 'oven' | 'door' | 'book';
export type ThreeSignsProps = Band & { walkAt: number; signsAt: number; signs: Array<{ lines: string[]; at: number; art: SignArt; name: string; yesAt: number; hintAt?: number }> };
export const SIGNS = { floor: 846, xs: [384, 960, 1536], post: -176, sign: { y: 172, w: 520, h: 176, size: 50, line: 62 }, art: { dx: 84 }, walker: { s: 0.66 }, name: { y: 902, size: 64 } } as const;
export const signsProblems = (p: ThreeSignsProps): string[] => {
  const out: string[] = []; if (p.signs.length !== 3 || new Set(p.signs.map((s) => s.art)).size !== 3) out.push('three different signs'); for (const s of p.signs) { s.lines.forEach((l) => fits(out, l, SIGNS.sign.size, SIGNS.sign.w - 40, 'on the sign')); fits(out, s.name, SIGNS.name.size, 480, 'under its picture'); } order(out, 'ThreeSigns', [['the signs', p.signsAt], ...p.signs.flatMap((s): Array<[string, number | undefined]> => [[`"${s.lines.join(' ')}"`, s.at], [`the hint of ${s.name}`, s.hintAt], [s.name, s.yesAt]])]); return [...out, ...bandProblems('ThreeSigns', p.tags, p.chips)];
};
export const signsWindows = (p: ThreeSignsProps): ActivityWindow[] => [...frameWindows(p), ...p.signs.map((s) => ({ from: s.at - 20, to: s.at + 30 }))];

// ── OnePage ──────────────────────────────────────────────────────────────────────────────────────────────
export type OnePageProps = Band & { page: { at: number }; checks: TextAtK[]; boss: { name: string; at: number; smileAt: number }; quietAt: number };
export const ONEPAGE = { floor: 846, page: { x: 900, y: 496, w: 420, h: 560 }, checks: { x: 164, ys: [330, 482, 634], size: 56 }, boss: { x: 1450, s: 1.16 }, bubble: { x: 1700, y: 236, w: 220, h: 116 }, name: 892 } as const;
export const onePageProblems = (p: OnePageProps): string[] => { const out: string[] = []; if (p.checks.length !== 3) out.push('three things to check'); for (const t of p.checks) fits(out, t.text, ONEPAGE.checks.size, 460, 'beside the page'); order(out, 'OnePage', [['the page', p.page.at], ...p.checks.map((t): [string, number] => [`"${t.text}"`, t.at]), ['the smile', p.boss.smileAt], ['the silence', p.quietAt]]); return [...out, ...bandProblems('OnePage', p.tags, p.chips)]; };
export const onePageWindows = (p: OnePageProps): ActivityWindow[] => frameWindows(p);

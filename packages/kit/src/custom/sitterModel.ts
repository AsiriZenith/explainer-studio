// Lesson 6.1: CLAUDE.md, settings and permissions. A team whose sheet of rules grows; a house sitter with a note and a ring of keys; the note gets its real name; the sheet is cut; three lists in a settings file; deny, then ask, then allow; four shelves; two modes; seven o'clock.
// No React. How long the sheet is, what the clock says, which list decides about a command: all computed here.
import { bandProblems, lerp, type MemoryTag, type NameChip } from './flowShared';
import { clamp01, fits, frameWindows, mono, order, type TextAtK } from './keyModel';
import type { SwapAt } from './newsModel';
import { codeFit, type CodeFocus } from './crossModel';
import type { ActivityWindow } from './timeline';

type Band = { tags: MemoryTag[]; chips: NameChip[] };
const windowsOf = (...xs: Array<[number, number]>): ActivityWindow[] => xs.map(([from, to]) => ({ from, to }));
const smooth = (t: number) => { const k = clamp01(t); return k * k * (3 - 2 * k); };

// ── the sheet with the rules ─────────────────────────────────────────────────────────────────────────────
/** the office: the sheet hangs at the left on the wall, reaches the floor and goes on along the floor */
export const SHEET = { x: 120, y: 150, w: 440, floor: 820, strip: 86, head: 74, line: 29, end: 1800 } as const;
const LENGTHS: Array<[number, number]> = [[0, 0], [10, 374], [80, 470], [200, 590], [600, 670 + 1240]];
/** how much paper there is for n lines, in px along the paper */
export const sheetLength = (n: number): number => { const i = LENGTHS.findIndex(([m]) => n <= m); if (i <= 0) return i === 0 ? 0 : LENGTHS[LENGTHS.length - 1][1]; const [a, la] = LENGTHS[i - 1], [b, lb] = LENGTHS[i]; return lerp(la, lb, (n - a) / (b - a)); };
/** the part on the wall and the part on the floor */
export const sheetParts = (n: number) => { const len = sheetLength(n), wall = Math.min(len, SHEET.floor - SHEET.y); return { wall, floor: Math.max(0, len - wall) }; };
/** a number that runs from `from` to `to` between two frames */
export const countAt = (q: { from: number; to: number; at: number; until: number }, f: number) => Math.round(lerp(q.from, q.to, smooth((f - q.at) / Math.max(1, q.until - q.at))));
export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] as const;
/** the month on the calendar while the pages fly */
export const monthAt = (m: { from: string; to: string; at: number; until: number }, f: number): string => { const a = MONTHS.indexOf(m.from as never), b = MONTHS.indexOf(m.to as never); return MONTHS[Math.round(lerp(a, b, clamp01((f - m.at) / Math.max(1, m.until - m.at))))]; };

// ── RulesScroll ──────────────────────────────────────────────────────────────────────────────────────────
export type Counted = { from: number; to: number; at: number; until: number };
export type RulesScrollProps = Band & { at: number; title: string; readAt: number; changeAt: number; sheet: { at: number; linesAt: number }; count: Counted; months: { from: string; to: string }; checks: Array<{ text: string; okAt: number; lostAt: number }>; mistakes: Array<{ at: number; addAt: number }>; shout: TextAtK & { failAt: number }; moreAt: number };
export const TEAM = { cal: { x: 648, y: 150, w: 440, h: 236 }, person: { x: 868, s: 0.8 }, panel: { x: 1180, y: 150, w: 644, h: 344, size: 48, row: 100 }, bot: { x: 1502, s: 0.68 }, shout: { x: 868, y: 612, size: 80, h: 142 } } as const;
export const scrollProblems = (p: RulesScrollProps): string[] => {
  const out: string[] = []; fits(out, p.title, 48, SHEET.w - 60, 'on the sheet'); for (const q of p.checks) fits(out, q.text, TEAM.panel.size, TEAM.panel.w - 170, 'in the list'); fits(out, p.shout.text, TEAM.shout.size, 1020, 'on the banner'); if (p.checks.length !== 3) out.push('three things that work'); for (const m of [p.months.from, p.months.to]) if (!MONTHS.includes(m as never)) out.push(`"${m}" is not a month`); if (p.count.from >= p.count.to) out.push('the sheet must grow');
  order(out, 'RulesScroll', [['the office', p.at], ['reading', p.readAt], ['changing', p.changeAt], ['the sheet', p.sheet.at], ['its lines', p.sheet.linesAt], ...p.checks.map((q): [string, number] => [`${q.text} ✓`, q.okAt]), ...p.mistakes.flatMap((m, i): Array<[string, number]> => [[`mistake ${i + 1}`, m.at], [`rule ${i + 1}`, m.addAt]]), ['the growth', p.count.at], ['its end', p.count.until], ...p.checks.map((q): [string, number] => [`${q.text} lost`, q.lostAt]), ['the capital letters', p.shout.at], ['no help', p.shout.failAt], ['the more', p.moreAt]]);
  return [...out, ...bandProblems('RulesScroll', p.tags, p.chips)];
};
export const scrollWindows = (p: RulesScrollProps): ActivityWindow[] => [...frameWindows(p, 30), ...windowsOf([p.count.at, p.count.until])];

// ── the house ────────────────────────────────────────────────────────────────────────────────────────────
export const HOME = { floor: 868, win: { x: 90, y: 168, w: 300, h: 270 }, clock: { x: 520, y: 292, r: 80 }, lamp: { x: 890, y: 150 }, table: { x: 890, w: 560, top: 676 }, bin: 612, radiator: { x: 100, y: 548, w: 280, h: 230 }, wall: 1452, door: { x: 1694, w: 262, h: 520 }, sitter: 1290, cat: { x: 330, y: 1022 }, bowl: { x: 566, y: 1026 } } as const;
/** the big note over the table */
export const NOTE = { x: 890, y: 452, w: 556, h: 336, size: 45, row: 82, paper: 9 } as const;
/** minutes after twelve: the clock goes from one time to the other */
export const clockAt = (q: { from: number; to: number; at: number; until: number }, f: number) => lerp(q.from, q.to, smooth((f - q.at) / Math.max(1, q.until - q.at)));
/** "7:00" → 420 */
export const minutesOf = (t: string) => { const [h, m] = t.split(':').map(Number); return (h % 12) * 60 + m; };

export type ClockRun = { from: string; to: string; at: number; until: number };
export type SitterKitchenProps = Band & { at: number; leaveAt: number; sitterAt: number; newAt: number; noteAt: number; lines: Array<{ text: string; at: number; what: 'cat' | 'bin' | 'heater' }>; half: TextAtK; keysAt: number; keys: Array<{ text: string; at: number }>; study: { name: string; at: number; lockAt: number; goneAt: number }; pages: { n: number; at: number; until: number; word: string }; clock: ClockRun; hungryAt: number; reading: { page: number; at: number } };
const noteLines = (out: string[], xs: Array<{ text: string }>) => { if (xs.length !== 3) out.push('three lines on the note'); for (const l of xs) fits(out, l.text, NOTE.size, NOTE.w - 60, 'on the note'); };
export const kitchenProblems = (p: SitterKitchenProps): string[] => {
  const out: string[] = []; noteLines(out, p.lines); if (p.keys.length !== 2) out.push('two keys on the ring'); for (const k of [...p.keys.map((q) => q.text), p.study.name]) fits(out, k, 42, 210, 'under the key'); if (p.reading.page >= p.pages.n) out.push('the sitter is still reading: the page must be before the last one'); if (minutesOf(p.clock.to) <= minutesOf(p.clock.from)) out.push('the clock goes forward');
  order(out, 'SitterKitchen', [['the kitchen', p.at], ['you leave', p.leaveAt], ['the sitter', p.sitterAt], ['never been here', p.newAt], ['the note', p.noteAt], ...p.lines.map((l): [string, number] => [`"${l.text}"`, l.at]), ['half a page', p.half.at], ['the keys', p.keysAt], ...p.keys.map((k): [string, number] => [k.text, k.at]), ['the study', p.study.at], ['its lock', p.study.lockAt], ['no key', p.study.goneAt], ['the pages', p.pages.at], ['the end of the pages', p.pages.until], ['the hungry cat', p.hungryAt], ['still reading', p.reading.at]]);
  if (p.clock.until > p.hungryAt + 12) out.push('first it is time to eat, then the cat is hungry'); return [...out, ...bandProblems('SitterKitchen', p.tags, p.chips)];
};
export const kitchenWindows = (p: SitterKitchenProps): ActivityWindow[] => [...frameWindows(p, 40), ...windowsOf([p.pages.at, p.pages.until], [p.clock.at, p.clock.until])];

// ── SitterNames ──────────────────────────────────────────────────────────────────────────────────────────
export type SitterNamesProps = Band & { at: number; note: SwapAt; sitter: SwapAt; freshAt: number; readAt: number; lines: TextAtK[]; places: [{ name: string; who: string; at: number; whoAt: number }, { name: string; who: string; at: number; whoAt: number }]; everyAt: number; command: TextAtK & { doneAt: number }; writeAt: number };
export const PLACES = { box: [{ x: 96, y: 150, w: 850, h: 520 }, { x: 974, y: 150, w: 850, h: 520 }], name: 52, who: 46, term: { x: 96, y: 706, w: 1728, h: 164, size: 62 } } as const;
export const nameProblems = (p: SitterNamesProps): string[] => {
  const out: string[] = []; noteLines(out, p.lines); for (const n of [p.note, p.sitter]) if (!n.then) out.push(`"${n.name}" needs its real name`); for (const t of [p.note.name, p.note.then?.name ?? '']) if (t) fits(out, t, 54, 400, 'on the plate'); for (const t of [p.sitter.name, p.sitter.then?.name ?? '']) if (t) fits(out, t, 46, 290, 'on the plate'); for (const q of p.places) { fits(out, q.name, PLACES.name, 700, 'on the place'); fits(out, q.who, PLACES.who, 760, 'under the place'); } mono(out, p.command.text, PLACES.term.size, 560, 'in the terminal');
  order(out, 'SitterNames', [['the kitchen', p.at], ['CLAUDE.md', p.note.then?.at], ['the new session', p.sitter.then?.at], ['fresh', p.freshAt], ['the look', p.readAt], ...p.lines.map((l): [string, number] => [`"${l.text}"`, l.at]), ...p.places.flatMap((q): Array<[string, number]> => [[q.name, q.at], [q.who, q.whoAt]]), ['every project', p.everyAt], ['the command', p.command.at], ['its end', p.command.doneAt], ['the first version', p.writeAt]]); return [...out, ...bandProblems('SitterNames', p.tags, p.chips)];
};
export const nameWindows = (p: SitterNamesProps): ActivityWindow[] => [...frameWindows(p, 40), ...windowsOf([p.command.at, p.command.doneAt])];

// ── ScrollCut ────────────────────────────────────────────────────────────────────────────────────────────
export type ScrollCutProps = Band & { at: number; title: string; landAt: number; session: TextAtK; allAt: number; pushAt: number; doubles: Array<{ text: string; at: number }>; sameAt: number; count: Counted; limit: { n: number; text: string; at: number; okAt: number }; parts: { at: number; landAt: number; names: [string, string]; workAt: number; rule: string }; odd: { at: number; text: string; textAt: number; noAt: number; keyAt: number } };
export const CUT_ROOM = { desk: { x: 1500, w: 560, top: 640 }, bot: { x: 1500, y: 404, s: 0.86 }, strips: { x: 620, y: 206, w: 480, h: 96, step: 128, size: 46 }, folders: [{ x: 960, y: 620 }, { x: 1560, y: 620 }], folder: { w: 440, h: 380 }, card: { x: 960, y: 470, h: 210, size: 66 } } as const;
export const cutProblems = (p: ScrollCutProps): string[] => {
  const out: string[] = []; if (p.doubles.length !== 3) out.push('one rule in three ways'); for (const d of p.doubles) fits(out, d.text, CUT_ROOM.strips.size, CUT_ROOM.strips.w - 50, 'on the strip'); for (const n of p.parts.names) mono(out, n, 48, 360, 'on the folder'); fits(out, p.parts.rule, 42, 330, 'on the small rule'); fits(out, p.odd.text, CUT_ROOM.card.size, 1240, 'on the big card'); fits(out, p.session.text, 46, 330, 'over Claude'); if (p.count.to >= p.limit.n) out.push(`${p.count.to} lines are not under ${p.limit.n}`); if (p.count.from <= p.limit.n) out.push('the sheet must be too long at first');
  order(out, 'ScrollCut', [['the office', p.at], ['the file lands', p.landAt], ['the session', p.session.at], ['all of it', p.allAt], ['the push', p.pushAt], ...p.doubles.map((d): [string, number] => [`"${d.text}"`, d.at]), ['the same', p.sameAt], ['the cut', p.count.at], ['its end', p.count.until], ['the limit', p.limit.at], ['its ✓', p.limit.okAt], ['the parts', p.parts.at], ['their places', p.parts.landAt], ['Claude there', p.parts.workAt], ['the odd rule', p.odd.at], ['its text', p.odd.textAt], ['not a note', p.odd.noAt], ['the key', p.odd.keyAt]]); return [...out, ...bandProblems('ScrollCut', p.tags, p.chips)];
};
export const cutWindows = (p: ScrollCutProps): ActivityWindow[] => [...frameWindows(p, 36), ...windowsOf([p.count.at, p.count.until], [p.parts.at, p.parts.landAt + 20])];

// ── the three lists ──────────────────────────────────────────────────────────────────────────────────────
export type ListName = 'deny' | 'ask' | 'allow';
export type RuleLists = Record<ListName, string[]>;
/** Claude Code looks at the lists in this order; the first one that matches decides */
export const LIST_ORDER: readonly ListName[] = ['deny', 'ask', 'allow'];
export const readLists = (code: string): RuleLists | undefined => { try { const p = JSON.parse(code).permissions; return { deny: p.deny ?? [], ask: p.ask ?? [], allow: p.allow ?? [] }; } catch { return undefined; } };
/** does a rule like "Bash(git push *)" or "Read(./.env)" speak about this command or file? (enough for the lesson: a star at the end, a leading "./") */
export const ruleHits = (rule: string, what: string): boolean => { const x = /^\w+\((.*)\)$/.exec(rule)?.[1]; if (x === undefined) return false; const t = x.replace(/^\.\//, ''); return t.endsWith(' *') ? what === t.slice(0, -2) || what.startsWith(t.slice(0, -1)) : what === t; };
export const verdictOf = (lists: RuleLists, what: string): ListName | undefined => LIST_ORDER.find((l) => lists[l].some((r) => ruleHits(r, what)));

export type KeyListsProps = Band & { lines: string[]; at: number; sign: TextAtK; takeAt: number; file: { name: string; at: number }; focus: CodeFocus[]; rows: Array<{ list: ListName; text: string; word: string; at: number; goAt: number; endAt: number }> };
export const LISTS = { code: { x: 96, y: 262, w: 1096, pad: 26 }, sizes: [40, 38, 37, 36], lineH: 1.86, name: { y: 190, size: 46 }, row: { x: 1226, w: 598, ys: [150, 396, 642], h: 224, tile: 42, word: 50 } } as const;
export const listsProblems = (p: KeyListsProps): string[] => {
  const out: string[] = [], r = readLists(p.lines.join('\n')); if (!r) out.push('the code must be a settings file with permissions'); if (codeFit(p.lines, LISTS.code.w, LISTS.sizes) === undefined) out.push('a line of code is too long for the panel'); for (const k of p.focus) for (const n of k.lines) if (!p.lines[n - 1]) out.push(`there is no line ${n}`); mono(out, p.file.name, LISTS.name.size, 900, 'over the code'); if (p.rows.map((q) => q.list).join() !== 'allow,ask,deny') out.push('the rows are allow, ask, deny');
  for (const q of p.rows) { mono(out, q.text, LISTS.row.tile, 230, 'on the tile'); fits(out, q.word, LISTS.row.word, 250, 'in the row'); if (r && verdictOf(r, q.text) !== q.list) out.push(`"${q.text}" is decided by ${verdictOf(r, q.text) ?? 'no list'}, not by ${q.list}`); }
  order(out, 'KeyLists', [['the door', p.at], ['the sign', p.sign.at], ['the key', p.takeAt], ['the file', p.file.at], ...p.rows.flatMap((q): Array<[string, number]> => [[q.list, q.at], [q.text, q.goAt], [q.word, q.endAt]])]); return [...out, ...bandProblems('KeyLists', p.tags, p.chips)];
};
export const listsWindows = (p: KeyListsProps): ActivityWindow[] => frameWindows(p, 36);

// ── DenyFirst ────────────────────────────────────────────────────────────────────────────────────────────
export type DenyFirstProps = Band & { at: number; checker: TextAtK; think: TextAtK & { until: number }; numbersAt: number; lists: RuleLists; cards: Array<{ text: string; at: number; arriveAt: number }>; yes: TextAtK; no: TextAtK; winAt: number; note?: TextAtK };
export const GATES = { floor: 820, bot: { x: 236, s: 0.84 }, x: { deny: 700, ask: 1112, allow: 1524 }, w: 250, top: 360, plate: 300, lane: [690, 600, 510], start: 330, end: 1764, tile: 42 } as const;
/** where a card stops: in front of the gate that decides, or behind the last one when it may run. `none` = no list speaks about it */
export const stopOf = (lists: RuleLists, text: string) => { const v = verdictOf(lists, text); return v === undefined ? { list: v, x: GATES.x.ask - 186 } : v === 'allow' ? { list: v, x: GATES.end } : { list: v, x: GATES.x[v] - 186 }; };
export const denyProblems = (p: DenyFirstProps): string[] => {
  const out: string[] = []; if (p.cards.length !== 3) out.push('three cards'); for (const q of p.cards) mono(out, q.text, GATES.tile, 230, 'on the card'); const v = p.cards.map((q) => verdictOf(p.lists, q.text)); if (v.join() !== LIST_ORDER.join()) out.push(`the cards must show deny, ask and allow in this order, not ${v.map((x) => x ?? 'no list').join(', ')}`); fits(out, p.think.text, 42, 330, 'in the bubble'); fits(out, p.checker.text, 48, 900, 'over the gates'); if (p.note) fits(out, p.note.text, 42, 1500, 'at the bottom');
  order(out, 'DenyFirst', [['the hall', p.at], ['the checker', p.checker.at], ['the thought', p.think.at], ['the order', p.numbersAt], ...p.cards.map((q): [string, number] => [q.text, q.arriveAt]), ['yes', p.yes.at], ['no', p.no.at], ['the winner', p.winAt]]); for (const q of p.cards) if (q.arriveAt <= q.at) out.push(`"${q.text}" needs time to travel`); return [...out, ...bandProblems('DenyFirst', p.tags, p.chips)];
};
export const denyWindows = (p: DenyFirstProps): ActivityWindow[] => [...frameWindows(p, 40), ...windowsOf(...p.cards.map((q): [number, number] => [q.at, q.arriveAt + 30]))];

// ── RuleShelves ──────────────────────────────────────────────────────────────────────────────────────────
export type ShelfKind = 'company' | 'local' | 'project' | 'home';
export type RuleShelvesProps = Band & { at: number; note: { name: string; at: number }; severalAt: number; shelves: Array<{ kind: ShelfKind; name: string; who: string; at: number; whoAt: number }>; no: { text: string; at: number; until: number }; yes: string; switchAt: number; backAt: number };
export const SHELVES = { x: 96, y: 146, w: 1230, h: 178, name: 50, who: 42, chan: 1206, text: 330, toggle: { x: 1452, y: 235 }, person: { x: 1650, s: 1.02 } } as const;
/** company above your local file, above the project, above your home folder */
export const SHELF_ORDER: readonly ShelfKind[] = ['company', 'local', 'project', 'home'];
export const shelfY = (i: number) => SHELVES.y + i * SHELVES.h;
/** the lower edge of the falling "no" at frame f, as a shelf number 0..3 (it falls faster and faster) */
export const fallAt = (p: Pick<RuleShelvesProps, 'no'>, f: number) => 3 * clamp01((f - p.no.at) / Math.max(1, p.no.until - p.no.at)) ** 1.5;
export const shelvesProblems = (p: RuleShelvesProps): string[] => {
  const out: string[] = []; if (p.shelves.map((s) => s.kind).join() !== SHELF_ORDER.join()) out.push(`the shelves are ${SHELF_ORDER.join(', ')}, from the top`); for (const s of p.shelves) { fits(out, s.name, SHELVES.name, 720, 'on the shelf'); fits(out, s.who, SHELVES.who, 720, 'on the shelf'); if (s.whoAt < s.at) out.push(`${s.name}: first the shelf, then who it is for`); }
  order(out, 'RuleShelves', [['the shelves', p.at], ['the note', p.note.at], ['several places', p.severalAt], ['the project', p.shelves[2]?.at], ['the local file', p.shelves[1]?.at], ['the home folder', p.shelves[3]?.at], ['the company', p.shelves[0]?.at], ['the no', p.no.at], ['its end', p.no.until], ['the switch', p.switchAt], ['back', p.backAt]]); return [...out, ...bandProblems('RuleShelves', p.tags, p.chips)];
};
export const shelvesWindows = (p: RuleShelvesProps): ActivityWindow[] => [...frameWindows(p, 36), ...windowsOf([p.no.at, p.no.until])];

// ── SitterModes ──────────────────────────────────────────────────────────────────────────────────────────
export type SitterModesProps = Band & { at: number; plan: TextAtK; walk: { at: number; until: number }; steps: TextAtK[]; stillAt: number; still: string; strangeAt: number; skip: TextAtK; questionsAt: number[]; fenceAt: number; fallAt: number; lockAt: number; only: string };
export const BOX = { x: 420, y: 330, w: 1080, floor: 806, ground: 860 } as const;
export const modesProblems = (p: SitterModesProps): string[] => {
  const out: string[] = []; noteLines(out, p.steps); for (const t of [p.plan.text, p.skip.text]) fits(out, t, 54, 700, 'on the plate'); fits(out, p.still, 46, 520, 'under the plan'); fits(out, p.only, 50, 1000, 'at the bottom'); if (p.questionsAt.length !== 3) out.push('three questions that are skipped');
  order(out, 'SitterModes', [['the house', p.at], ['the plan mode', p.plan.at], ['the walk', p.walk.at], ...p.steps.map((s): [string, number] => [`"${s.text}"`, s.at]), ['nothing changed', p.stillAt], ['the strange house', p.strangeAt], ['the other mode', p.skip.at], ...p.questionsAt.map((q, i): [string, number] => [`question ${i + 1}`, q]), ['the fence', p.fenceAt], ['the fall', p.fallAt], ['the lock', p.lockAt]]); return [...out, ...bandProblems('SitterModes', p.tags, p.chips)];
};
export const modesWindows = (p: SitterModesProps): ActivityWindow[] => [...frameWindows(p, 40), ...p.questionsAt.map((q) => ({ from: q, to: q + 40 })), ...windowsOf([p.walk.at, p.walk.until], [p.skip.at, p.lockAt])];

// ── CatSeven ─────────────────────────────────────────────────────────────────────────────────────────────
export type CatSevenProps = Band & { at: number; lines: string[]; noteAt: number; study: { name: string; at: number; lockAt: number }; clock: ClockRun; ringAt: number; foodAt: number; soundAt: number; closeAt: number; happyAt: number };
export const catProblems = (p: CatSevenProps): string[] => {
  const out: string[] = []; noteLines(out, p.lines.map((text) => ({ text }))); if (minutesOf(p.clock.to) <= minutesOf(p.clock.from)) out.push('the clock goes forward');
  order(out, 'CatSeven', [['the kitchen', p.at], ['the note', p.noteAt], ['the study', p.study.at], ['its lock', p.study.lockAt], ['the end of the clock', p.clock.until], ['the bell', p.ringAt], ['the food', p.foodAt], ['the sound', p.soundAt], ['the camera', p.closeAt], ['the happy cat', p.happyAt]]); return [...out, ...bandProblems('CatSeven', p.tags, p.chips)];
};
export const catWindows = (p: CatSevenProps): ActivityWindow[] => [...frameWindows(p, 40), ...windowsOf([p.clock.at, p.clock.until], [p.foodAt, p.happyAt + 160])];

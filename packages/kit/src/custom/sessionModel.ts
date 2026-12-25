// Lesson 3.4: long sessions. A kitchen plan that loses a wall, a hotel desk with two shifts and a note, a chat that folds into a summary, a list of what to keep, a board on the wall, two boards in an app, old pages that are cleared away, a fresh start with a file.
// No React. What a picture may show (is the wall still there? what is on the note? how many pages are left?) is computed here.
import { interWidth, monoWidth, wrapInter } from '../theme/textWidth';
import { bandProblems, type MemoryTag, type NameChip } from './flowShared';
import { clamp01, fits, frameWindows, mono, order, type TextAtK } from './keyModel';
import type { ActivityWindow } from './timeline';

type Band = { tags: MemoryTag[]; chips: NameChip[] };
const words = (s: string) => s.toLowerCase().match(/[a-z0-9]+/g) ?? [];
/** does a list of lines say this rule? All words of the rule must stand in one line */
export const saysRule = (lines: string[], rule: string) => lines.some((l) => { const have = new Set(words(l)); return words(rule).every((w) => have.has(w)); });

// ── KitchenPlan ──────────────────────────────────────────────────────────────────────────────────────────
export type KitchenThing = 'cupboards' | 'lamps' | 'tiles';
export type KitchenPlanProps = Band & {
  title: { name: string; at: number; then?: { name: string; at: number } }; wall: { at: number; /** the voice names it */ hotAt?: number; pipe?: TextAtK; goneAt?: number; standsAt?: number }; rule: TextAtK; claude: { at: number; agree?: TextAtK; knownAt?: number; askAt?: number };
  clock?: { at: number; runAt: number; until: number; hours: number }; things: Array<{ kind: KitchenThing; at: number }>; shineAt?: number; words: TextAtK[]; board?: { title: string; rule?: string; at: number };
};
export const KITCHEN = { sheet: { x: 96, y: 150, w: 1230, h: 720, head: 84 }, house: { x: 136, y: 250, w: 1150, h: 584 }, wall: { x: 480, w: 40 }, rule: { x: 372, y: 336, w: 296, h: 92, size: 46 }, claude: { x: 1580, y: 290, s: 0.94 }, agree: { y: 594, w: 420, size: 50 }, clock: { x: 1470, y: 774, r: 94 }, words: { x: 1400, y: 654, line: 78, size: 54 }, board: { x: 1370, y: 560, w: 454, h: 290 } } as const;
export const wallStands = (p: Pick<KitchenPlanProps, 'wall'>, f = Infinity) => p.wall.goneAt === undefined || f < p.wall.goneAt;
/** hours on the clock at frame f */
export const hoursAt = (k: NonNullable<KitchenPlanProps['clock']>, f: number) => k.hours * clamp01((f - k.runAt) / Math.max(1, k.until - k.runAt));
export const kitchenProblems = (p: KitchenPlanProps, expect?: { wall?: boolean }): string[] => {
  const out: string[] = [], K = KITCHEN; for (const t of [p.title.name, p.title.then?.name]) if (t) fits(out, t, 50, 900, 'over the plan'); fits(out, p.rule.text, K.rule.size, K.rule.w - 24, 'on the pinned card'); if (p.claude.agree) fits(out, p.claude.agree.text, K.agree.size, K.agree.w - 40, 'under Claude'); if (p.board) { fits(out, p.board.title, 46, K.board.w - 40, 'on the board'); fits(out, p.board.rule ?? p.rule.text, 43, 400, 'on the board'); } for (const w of p.words) fits(out, w.text, K.words.size, 330, 'beside the plan');
  if (p.wall.goneAt !== undefined && p.wall.standsAt !== undefined) out.push('the wall is gone or it stands, not both'); if (p.board && (p.clock || p.words.length)) out.push('the board stands where the clock and the words are: one of them'); if (p.claude.askAt !== undefined && wallStands(p)) out.push('nothing to ask: the wall is still there');
  if (p.clock && p.words.some((w) => w.at < (p.title.then?.at ?? Infinity))) out.push('the words come when the clock is gone (after title.then)');
  order(out, 'KitchenPlan', [['the wall', p.wall.at], ['its name', p.wall.hotAt], ['the pipe', p.wall.pipe?.at], ['"yes"', p.claude.agree?.at], ['the clock', p.clock?.runAt], ...p.things.map((t): [string, number] => [t.kind, t.at]), ['the end of the clock', p.clock?.until], ['the final plan', p.title.then?.at], ...p.words.map((w): [string, number] => [`"${w.text}"`, w.at]), ['the missing wall', p.wall.goneAt], ['the question', p.claude.askAt]]);
  if (expect?.wall !== undefined && expect.wall !== wallStands(p)) out.push(`expect wall: ${expect.wall}, it is ${wallStands(p)}`); return [...out, ...bandProblems('KitchenPlan', p.tags, p.chips)];
};
export const kitchenWindows = (p: KitchenPlanProps): ActivityWindow[] => [...frameWindows(p), ...(p.clock ? [{ from: p.clock.runAt, to: p.clock.until }] : [])];

// ── ShiftNote ────────────────────────────────────────────────────────────────────────────────────────────
export type ShiftNoteProps = Band & {
  sign: string; day: { name: string; at: number; leaveAt: number }; late: { name: string; at: number }; evening: TextAtK; morning: TextAtK; note: { at: number; lines: TextAtK[]; goodAt: number; pulses: number[]; readAt: number };
  guest: { at: number; missAt: number }; forgot: { lines: string[]; at: number; knewAt: number; emptyAt: number; goneAt: number };
};
export const SHIFT = { counter: { x: 96, y: 700, w: 1728, h: 166 }, day: { x: 270, y: 508, s: 0.94 }, late: { x: 1262, y: 508, s: 0.94 }, note: { x: 556, y: 158, w: 560, h: 500, size: 44, line: 108, top: 92 }, window: { x: 1450, y: 156, w: 374, h: 270 }, time: { x: 1637, y: 486, size: 62 }, cloud: { x: 312, y: 236, w: 432, h: 176, size: 46 }, guest: { x: 1650, y: 866, s: 0.62 } } as const;
export const shiftProblems = (p: ShiftNoteProps, expect?: { on_note?: boolean }): string[] => {
  const out: string[] = [], S = SHIFT, on = saysRule(p.note.lines.map((l) => l.text), p.forgot.lines.join(' ')); if (p.note.lines.length !== 3) out.push('three lines on the note: the fourth place is the one that stays empty'); for (const l of p.note.lines) fits(out, l.text, S.note.size, S.note.w - 106, 'on the note'); for (const l of p.forgot.lines) fits(out, l, S.cloud.size, S.cloud.w - 80, 'in the thought'); fits(out, p.sign, 60, 500, 'on the desk'); for (const t of [p.evening, p.morning]) fits(out, t.text, S.time.size, S.window.w, 'under the window'); for (const n of [p.day.name, p.late.name]) fits(out, n, 48, 240, 'on the desk');
  if (on) out.push('the forgotten thing stands on the note: then nothing was forgotten'); if (expect?.on_note !== undefined && expect.on_note !== on) out.push(`expect on_note: ${expect.on_note}, it is ${on}`);
  order(out, 'ShiftNote', [[p.day.name, p.day.at], ['the evening', p.evening.at], [p.late.name, p.late.at], ['the note', p.note.at], ...p.note.lines.map((l): [string, number] => [`"${l.text}"`, l.at]), ['the good note', p.note.goodAt], ['the way home', p.day.leaveAt], ['the morning', p.morning.at], ['the guest', p.guest.at], ['the plane', p.guest.missAt], ['the thought', p.forgot.at], ['he knew it', p.forgot.knewAt], ['the empty line', p.forgot.emptyAt], ['the second look', p.note.readAt], ['the lost thought', p.forgot.goneAt]]); return [...out, ...bandProblems('ShiftNote', p.tags, p.chips)];
};

// ── WallBoard ────────────────────────────────────────────────────────────────────────────────────────────
export type WallBoardProps = Band & { sign: string; day: string; late: string; at: number; missAt: number; board: { title: string; rules: TextAtK[]; at: number }; /** a note goes from one shift to the other */ sends: number[]; stayAt: number };
export const BOARD = { board: { x: 540, y: 150, w: 840, h: 356, title: 58, size: 60, line: 104 }, note: { x: 700, y: 156, w: 520, h: 488 }, slip: { y: 612, w: 170, h: 136, from: 470, to: 1450, len: 40 }, window: { x: 96, y: 150, w: 360, h: 210 }, clock: { x: 1644, y: 254, r: 100 }, day: { x: 276, y: 520, s: 0.9 }, late: { x: 1644, y: 520, s: 0.9 } } as const;
export const boardProblems = (p: WallBoardProps): string[] => {
  const out: string[] = []; fits(out, p.board.title, BOARD.board.title, 760, 'on the board'); for (const r of p.board.rules) fits(out, r.text, BOARD.board.size, 700, 'on the board'); fits(out, p.sign, 60, 500, 'on the desk');
  p.sends.slice(1).forEach((a, i) => { if (a < p.sends[i] + BOARD.slip.len + 4) out.push(`note ${i + 2} leaves before note ${i + 1} has arrived`); }); if (p.sends[0] < p.board.at + 10) out.push('the first note leaves before the board hangs');
  order(out, 'WallBoard', [['the note', p.at], ['the empty line', p.missAt], ['the board', p.board.at], ...p.board.rules.map((r): [string, number] => [`"${r.text}"`, r.at]), ['the board stays', p.stayAt]]); return [...out, ...bandProblems('WallBoard', p.tags, p.chips)];
};
/** how many shift changes are over at frame f; odd = it is dark outside */
export const shiftsAt = (p: Pick<WallBoardProps, 'sends'>, f: number) => p.sends.filter((a) => f >= a + BOARD.slip.len / 2).length;

// ── ChatFold ─────────────────────────────────────────────────────────────────────────────────────────────
export type ChatFoldProps = Band & {
  rule: string; grow: { at: number; until: number }; sends: number[]; fullAt: number; fold: { at: number; until: number }; name: { name: string; at: number; then: { name: string; at: number } }; okAt: number; more: Array<{ at: number }>; cleanAt: number;
  note: { at: number; name: string; then: { name: string; at: number }; text: string; textAt: number; trueAt: number; missAt: number };
};
export const FOLD = { frame: { x: 96, y: 160, w: 640, h: 640 }, first: 84, bar: 44, step: 58, start: 2, full: 11, kept: 3, note: 196, name: { x: 1290, y: 206, size: 76 }, desk: { x: 1290, y: 760, w: 760 }, claude: { x: 1290, y: 420, s: 1.02 }, big: { x: 840, y: 160, w: 620, h: 690, size: 54, line: 74 }, small: { x: 1650, y: 420, s: 0.94 } } as const;
/** messages after the first one at frame f */
export const messagesAt = (p: Pick<ChatFoldProps, 'grow' | 'fold' | 'more'>, f: number) => { const g = FOLD.start + Math.floor((FOLD.full - FOLD.start) * clamp01((f - p.grow.at) / Math.max(1, p.grow.until - p.grow.at)) + 1e-6); return g + p.more.filter((a) => f >= a.at).length; };
/** y of the lower edge of the last message, before the fold */
export const columnEnd = (n: number) => FOLD.frame.y + 24 + FOLD.first + 14 + n * FOLD.step - 14;
export const summaryLines = (t: string) => wrapInter(t, FOLD.big.size, FOLD.big.w - 90, 700);
export const foldProblems = (p: ChatFoldProps, expect?: { rule_in_summary?: boolean }): string[] => {
  const out: string[] = [], F = FOLD, inIt = saysRule([p.note.text], p.rule), ls = summaryLines(p.note.text); fits(out, p.rule, 44, 480, 'on the first message'); for (const t of [p.name.name, p.name.then.name]) fits(out, t, F.name.size, 900, 'on the right'); for (const t of [p.note.name, p.note.then.name]) fits(out, t, 56, 540, 'over the note'); if (ls.length > 5) out.push(`the summary has ${ls.length} lines: 5 at most`);
  if (columnEnd(F.full) <= F.frame.y + F.frame.h) out.push('the full chat still fits its frame'); if (inIt) out.push('the summary says the rule: then the wall is not lost'); if (p.more.length > 3) out.push('three new messages at most'); if (expect?.rule_in_summary !== undefined && expect.rule_in_summary !== inIt) out.push(`expect rule_in_summary: ${expect.rule_in_summary}, it is ${inIt}`);
  order(out, 'ChatFold', [['the chat', p.grow.at], ['the long chat', p.grow.until], ['too long', p.fullAt], ['the fold', p.fold.at], ['the end of the fold', p.fold.until], ['the real name', p.name.then.at], ['new messages', p.more[0]?.at], ['the clean desk', p.cleanAt], ['the note', p.note.at], ['its text', p.note.textAt], ['true', p.note.trueAt], ['the missing wall', p.note.missAt]]); return [...out, ...bandProblems('ChatFold', p.tags, p.chips)];
};
export const foldWindows = (p: ChatFoldProps): ActivityWindow[] => [...frameWindows(p), { from: p.grow.at, to: p.grow.until }, { from: p.fold.at, to: p.fold.until }];

// ── KeepList ─────────────────────────────────────────────────────────────────────────────────────────────
export type KeepIcon = 'rule' | 'why' | 'ask' | 'number';
export type KeepListProps = Band & { api: { at: number }; code: { at: number; lines: string[] }; keep: Array<{ part: string; icon: KeepIcon; text: string; at: number }>; note: { title: string; at: number }; go: { title: string; at: number; items: TextAtK[] } };
export const KEEP = { code: { x: 96, y: 150, w: 1728, size: 46, line: 62, pad: 40 }, note: { x: 1000, y: 482, w: 824, h: 484, head: 76, size: 50, row: 98 }, claude: { x: 236, y: 640, s: 0.92, first: 540 }, go: { x: 662, y: 520, w: 460, h: 88, size: 44 }, bin: { x: 662, base: 966, w: 330, h: 230 } } as const;
export const keepCodeH = (n: number) => KEEP.code.pad * 2 + (n - 1) * KEEP.code.line + KEEP.code.size;
/** where a part of the instructions stands: line, x and width of every piece (a part may run over a line end) */
export const partSpots = (lines: string[], part: string): Array<{ line: number; from: number; len: number }> => {
  const all = lines.join(' '), i = all.indexOf(part); if (i < 0) return []; const out: Array<{ line: number; from: number; len: number }> = []; let start = 0;
  lines.forEach((l, line) => { const a = Math.max(i, start), b = Math.min(i + part.length, start + l.length); if (b > a) out.push({ line, from: a - start, len: b - a }); start += l.length + 1; }); return out;
};
export const keepProblems = (p: KeepListProps): string[] => {
  const out: string[] = [], K = KEEP; if (p.code.lines.length > 4) out.push('four lines of instructions at most'); for (const l of p.code.lines) mono(out, l, K.code.size, K.code.w - 100, 'in the panel'); if (p.keep.length !== 4) out.push('four things to keep'); for (const x of p.keep) { if (!partSpots(p.code.lines, x.part).length) out.push(`"${x.part}" is not in the instructions`); fits(out, x.text, K.note.size, K.note.w - 170, 'on the note'); } fits(out, p.note.title, 48, 700, 'over the note'); fits(out, p.go.title, 44, K.bin.w - 30, 'on the basket'); for (const g of p.go.items) fits(out, g.text, K.go.size, K.go.w - 40, 'on its card');
  order(out, 'KeepList', [['the note', p.note.at], ['the instructions', p.code.at], ...p.keep.map((k): [string, number] => [`"${k.part}"`, k.at]), ['the basket', p.go.at], ...p.go.items.map((g): [string, number] => [`"${g.text}"`, g.at])]); return [...out, ...bandProblems('KeepList', p.tags, p.chips)];
};

// ── TwoBoards ────────────────────────────────────────────────────────────────────────────────────────────
export type TwoBoardsProps = Band & { bothAt: number; first: { name: string; at: number; rule: TextAtK; sends: number[]; foldAt: number; okAt: number }; claude: { at: number }; second: { name: string; at: number; or: TextAtK; who: string; says: TextAtK; saveAt: number; backAt: number; back: string; sameAt: number } };
export const BOARDS = { one: { x: 96, y: 150, w: 720, h: 330 }, chat: { x: 880, y: 150, w: 380, h: 330 }, person: { x: 212, y: 664, s: 0.72 }, says: { x: 540, y: 610, w: 440, h: 104 }, file: { x: 800, y: 540, w: 520, h: 420 }, claude: { x: 1660, y: 420, s: 1.04 }, size: 49, fly: 36 } as const;
export const twoBoardsProblems = (p: TwoBoardsProps): string[] => {
  const out: string[] = [], B = BOARDS; fits(out, p.first.name, 56, B.one.w - 60, 'on the first board'); fits(out, p.first.rule.text, B.size, B.one.w - 110, 'on the first board'); fits(out, p.second.name, 54, 400, 'on the file'); fits(out, p.second.or.text, 46, 380, 'under the file'); for (const t of [p.second.says.text, p.second.back]) fits(out, t, 44, B.says.w - 32, 'on the card'); fits(out, p.second.who, 44, 220, 'under the person'); if (p.second.says.text !== p.second.back) out.push(`"${p.second.back}" is not "${p.second.says.text}", word for word`);
  order(out, 'TwoBoards', [['the two places', p.bothAt], ['the first board', p.first.at], ['the first request', p.first.sends[0]], ['the fold', p.first.foldAt], ['its rule', p.first.rule.at], ['the second board', p.second.at], ['the rule', p.second.says.at], ['the saving', p.second.saveAt], ['the way back', p.second.backAt], ['the same words', p.second.sameAt]]); return [...out, ...bandProblems('TwoBoards', p.tags, p.chips)];
};

// ── ClearAway ────────────────────────────────────────────────────────────────────────────────────────────
export type ClearAwayProps = Band & { count: number; keep: number; pages: { at: number; until: number }; unit: string; oldAt: number; clear: { at: number; until: number }; sign: TextAtK; bar: { name: string; at: number } };
export const CLEAR = { x: 96, y: 160, cols: 5, w: 212, h: 158, gap: 20, sign: { w: 640, h: 230, size: 76 }, claude: { x: 1590, y: 300, s: 0.94 }, count: { x: 1590, y: 626 }, bar: { x: 1356, y: 742, w: 468, h: 76 } } as const;
export const pageSpot = (i: number) => ({ x: CLEAR.x + (i % CLEAR.cols) * (CLEAR.w + CLEAR.gap) + CLEAR.w / 2, y: CLEAR.y + Math.floor(i / CLEAR.cols) * (CLEAR.h + CLEAR.gap) + CLEAR.h / 2 });
export const pageAt = (p: Pick<ClearAwayProps, 'pages' | 'count'>, i: number) => Math.round(p.pages.at + ((p.pages.until - p.pages.at) * i) / Math.max(1, p.count - 1));
/** the frame at which page i is removed, oldest first; the newest `keep` pages stay */
export const clearAtOf = (p: Pick<ClearAwayProps, 'clear' | 'count' | 'keep'>, i: number): number | undefined => (i >= p.count - p.keep ? undefined : Math.round(p.clear.at + ((p.clear.until - p.clear.at) * i) / Math.max(1, p.count - p.keep - 1)));
export const pagesFull = (p: ClearAwayProps, f: number) => Array.from({ length: p.count }, (_, i) => i).filter((i) => f >= pageAt(p, i) && f < (clearAtOf(p, i) ?? Infinity)).length;
export const clearProblems = (p: ClearAwayProps, expect?: { cleared?: number; left?: number }): string[] => {
  const out: string[] = [], left = pagesFull(p, 1e9); if (p.keep >= p.count) out.push('nothing is cleared'); fits(out, p.sign.text, CLEAR.sign.size, CLEAR.sign.w - 60, 'on the sign'); fits(out, p.bar.name, 44, CLEAR.bar.w, 'over the bar'); fits(out, p.unit, 50, 330, 'beside the number');
  order(out, 'ClearAway', [['the first page', p.pages.at], ['the last page', p.pages.until], ['old', p.oldAt], ['the clearing', p.clear.at], ['its end', p.clear.until], ['the sign', p.sign.at]]); if (expect?.left !== undefined && expect.left !== left) out.push(`expect left: ${expect.left}, it is ${left}`); if (expect?.cleared !== undefined && expect.cleared !== p.count - left) out.push(`expect cleared: ${expect.cleared}, it is ${p.count - left}`); return [...out, ...bandProblems('ClearAway', p.tags, p.chips)];
};
export const clearWindows = (p: ClearAwayProps): ActivityWindow[] => [...frameWindows(p), { from: p.pages.at, to: p.pages.until }, { from: p.clear.at, to: p.clear.until }];

// ── FreshStart ───────────────────────────────────────────────────────────────────────────────────────────
export type FreshStartProps = Band & { old: { name: string; at: number; doneAt: number; byeAt: number }; next: { name: string; at: number }; file: { name: string; at: number; lines: TextAtK[]; readAt: number }; openAt: number; best: { shortAt: number; longAt: number } };
export const FRESH = { old: { x: 96, y: 160, w: 440, h: 690 }, file: { x: 620, y: 216, w: 620, h: 500, size: 46, line: 110 }, next: { x: 1324, y: 160, w: 500, h: 690 }, head: 92, small: { x: 1350, y: 276, s: 0.72 } } as const;
export const freshProblems = (p: FreshStartProps): string[] => {
  const out: string[] = [], F = FRESH; fits(out, p.old.name, 50, F.old.w - 120, 'over the old chat'); fits(out, p.next.name, 50, F.next.w - 60, 'over the new chat'); mono(out, p.file.name, 44, F.file.w - 80, 'on the file'); if (p.file.lines.length !== 3) out.push('three lines in the file'); for (const l of p.file.lines) fits(out, l.text, F.file.size, F.file.w - 70, 'in the file');
  order(out, 'FreshStart', [['the old chat', p.old.at], ['the end of the job', p.old.doneAt], ['the new job', p.next.at], ['the old chat goes', p.old.byeAt], ['the file', p.file.at], ...p.file.lines.map((l): [string, number] => [`"${l.text}"`, l.at]), ['the new chat', p.openAt], ['the reading', p.file.readAt], ['the short file', p.best.shortAt], ['the long memory', p.best.longAt]]); return [...out, ...bandProblems('FreshStart', p.tags, p.chips)];
};
export const widthOf = (t: string, size: number, m = false) => (m ? monoWidth(t, size) : interWidth(t, size, 700));

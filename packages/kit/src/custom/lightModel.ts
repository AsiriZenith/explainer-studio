// Lesson 5.6: agent memory. An office where every night starts from zero; a lighthouse with keepers who take turns; a logbook that becomes a folder; a good page; Claude asks and the app writes; one folder for each customer; a stranger with a pen; a fence around the folder; the fifth night.
// No React. How far the lamp has turned, how bright it is, which store writes its dates the other way around, how many minutes a night took: all computed here.
import { bandProblems, lerp, type MemoryTag, type NameChip } from './flowShared';
import { clamp01, fits, frameWindows, mono, order, type TextAtK } from './keyModel';
import type { SwapAt } from './newsModel';
import { codeFit, type CodeFocus } from './crossModel';
import type { ActivityWindow } from './timeline';

type Band = { tags: MemoryTag[]; chips: NameChip[] };
const windowsOf = (...xs: Array<[number, number]>): ActivityWindow[] => xs.map(([from, to]) => ({ from, to }));

// ── the lamp ─────────────────────────────────────────────────────────────────────────────────────────────
/** the lamp turns from frame `from` to frame `to`; it gets faster and slower softly */
export type Spin = { from: number; to: number };
export const SPIN = { up: 30, down: 44, turn: 230 } as const;
/** how far it has turned, in frames at full speed */
export const spun = (runs: readonly Spin[], f: number): number => runs.reduce((q, r) => { const t = Math.max(0, f - r.from), len = Math.max(0, r.to - r.from), a = Math.min(t, SPIN.up, len), b = Math.max(0, Math.min(t, len) - SPIN.up), d = Math.max(0, Math.min(SPIN.down, f - r.to)); return q + (a * a) / (2 * SPIN.up) + b + (len >= SPIN.up ? d - (d * d) / (2 * SPIN.down) : 0); }, 0);
export const lampAngle = (runs: readonly Spin[], f: number) => 0.5 + (2 * Math.PI * spun(runs, f)) / SPIN.turn;
/** 0 dark .. 1 bright: on with the turning, and out when it stands still */
export const lampLight = (runs: readonly Spin[], f: number) => Math.max(0, ...runs.map((r) => clamp01((f - r.from) / 18) * (1 - clamp01((f - r.to - SPIN.down * 0.6) / 20))));
export const FOREVER = 1e6;

// ── LateShift ───────────────────────────────────────────────────────────────────────────────────────────
export type StoreRow = { name: string; date: string };
export type ShiftRun = { name: string; minutes: number; at: number; failAt?: number; foundAt: number; /** the odd date turns around; default: just after the reason */ fixAt?: number; doneAt: number; say?: { text: string; until: number } };
export type LateShiftProps = Band & { title: string; rows: StoreRow[]; at: number; old: Array<{ name: string; minutes: number }>; runs: ShiftRun[]; ready: string; bad: string; note?: TextAtK & { landAt: number }; sea?: { at: number }; wonderAt?: number };
export const SHIFT = { floor: 868, win: { x: 96, y: 150, w: 390, h: 214 }, bot: { x: 292, y: 612, s: 0.86 }, desk: 800, screen: { x: 540, y: 150, w: 740, h: 650, title: 42, row: 54, y0: 304, step: 98 }, card: { x: 1336, y: 150, w: 488, h: 650, gap: 18, name: 44, num: 62 } } as const;
/** the store whose date has the other order than all the others: day and month change places */
export const oddStore = (rows: readonly StoreRow[]): number => { const n = rows.map((r) => r.date.split('/').map(Number)), day = (d: number[]) => d[0] > 12, odd = n.filter(day).length === 1 ? n.findIndex(day) : -1; return odd; };
export const turned = (date: string) => date.split('/').reverse().join('/');
/** the minutes on the card of a run at frame f */
export const minutesAt = (r: Pick<ShiftRun, 'at' | 'foundAt' | 'minutes'>, f: number) => Math.round(r.minutes * clamp01((f - r.at) / Math.max(1, r.foundAt - r.at)));
export const shiftProblems = (p: LateShiftProps): string[] => {
  const out: string[] = [], S = SHIFT, odd = oddStore(p.rows); if (odd < 0) out.push('exactly one store writes the day first'); else p.rows.forEach((r, i) => { if (i !== odd && r.date !== turned(p.rows[odd].date)) out.push(`"${r.date}" and "${p.rows[odd].date}" must be the same day`); });
  if (p.old.length + p.runs.length > 4) out.push('at most four nights'); for (const r of p.rows) fits(out, r.name, S.screen.row, 330, 'on the screen'); fits(out, p.title, S.screen.title, 420, 'over the screen'); fits(out, p.ready, 48, 520, 'under the rows'); fits(out, p.bad, 48, 520, 'under the rows'); for (const r of [...p.old, ...p.runs]) fits(out, r.name, S.card.name, 170, 'on the card'); for (const r of p.runs) if (r.say) fits(out, r.say.text, 44, 345, 'in the bubble'); if (p.note) { fits(out, p.note.text, 48, 640, 'on the note'); if (odd >= 0 && !p.note.text.includes(p.rows[odd].name)) out.push(`the note must name ${p.rows[odd].name}`); }
  order(out, 'LateShift', p.runs.flatMap((r): Array<[string, number | undefined]> => [[r.name, r.at], [`${r.name}: does not fit`, r.failAt], [`${r.name}: the reason`, r.foundAt], [`${r.name}: the turned date`, r.fixAt], [`${r.name}: ready`, r.doneAt]])); return [...out, ...bandProblems('LateShift', p.tags, p.chips)];
};
export const shiftWindows = (p: LateShiftProps): ActivityWindow[] => [...frameWindows(p, 30), ...p.runs.map((r) => ({ from: r.at, to: r.foundAt })), ...(p.sea ? windowsOf([p.sea.at, p.sea.at + 120]) : [])];

// ── LighthouseStory ──────────────────────────────────────────────────────────────────────────────────────
export type LighthouseStoryProps = Band & {
  at: number; keepers: Array<{ at: number }>; leaveAt: number; nextAt: number; darkAt: number; fogAt: number; stopAt: number; insideAt: number; search: { at: number; until: number }; lever: TextAtK; dampAt: number; pushAt: number; onAt: number; safeAt: number;
  boatAt: number; homeAt: number; week: TextAtK & { until: number }; fogTwoAt: number; otherAt: number; tableAt: number; askAt: number;
};
export const CUT = 26;
/** 0 = outside, 1 = in the lamp room */
export const insideK = (cuts: ReadonlyArray<{ at: number; to: 0 | 1 }>, f: number): number => { let k = 0; for (const c of cuts) { const t = clamp01((f - c.at) / CUT); k = lerp(k, c.to, t * t * (3 - 2 * t)); } return k; };
export const storyRuns = (p: Pick<LighthouseStoryProps, 'stopAt' | 'onAt' | 'fogTwoAt'>): Spin[] => [{ from: -400, to: p.stopAt }, { from: p.onAt, to: p.fogTwoAt + 16 }];
export const storyCuts = (p: Pick<LighthouseStoryProps, 'insideAt' | 'boatAt' | 'otherAt'>) => [{ at: p.insideAt, to: 1 as const }, { at: p.boatAt, to: 0 as const }, { at: p.otherAt, to: 1 as const }];
export const storyProblems = (p: LighthouseStoryProps): string[] => {
  const out: string[] = []; if (p.keepers.length !== 3) out.push('three keepers'); fits(out, p.lever.text, 46, 300, 'beside the lever'); fits(out, p.week.text, 54, 620, 'in the sky');
  order(out, 'LighthouseStory', [['the sea', p.at], ...p.keepers.map((k, i): [string, number] => [`keeper ${i + 1}`, k.at]), ['the boat', p.leaveAt], ['the next boat', p.nextAt], ['the dark', p.darkAt], ['the fog', p.fogAt], ['the lamp stops', p.stopAt], ['inside', p.insideAt], ['the search', p.search.at], ['the end of the search', p.search.until], ['damp', p.dampAt], ['the push', p.pushAt], ['the light', p.onAt], ['the ship', p.safeAt], ['outside', p.boatAt], ['home', p.homeAt], ['a week', p.week.at], ['the fog again', p.fogTwoAt], ['the other keeper', p.otherAt], ['the table', p.tableAt], ['the question', p.askAt]]);
  if (p.stopAt + SPIN.down > p.insideAt + CUT + 40) out.push('the lamp must stand still before the keeper looks for the reason'); if (p.lever.at < p.insideAt + CUT) out.push('the lever is inside'); return [...out, ...bandProblems('LighthouseStory', p.tags, p.chips)];
};
export const storyWindows = (p: LighthouseStoryProps): ActivityWindow[] => [...frameWindows(p, 40), ...windowsOf([0, p.stopAt + SPIN.down], [p.search.at, p.search.until], [p.onAt, p.fogTwoAt + 40], [p.tableAt, p.tableAt + 60])];

// ── LogbookNames ─────────────────────────────────────────────────────────────────────────────────────────
export type LogbookNamesProps = Band & { at: number; keeper: SwapAt; skills: TextAtK; last: TextAtK; /** what it knows after the look into the folder */ known?: TextAtK; endAt: number; goneAt: number; book: SwapAt; files: Array<{ name: string; at: number }>; frame: TextAtK; look: { at: number }; write: { at: number; name: string; landAt: number }; note?: TextAtK };
export const NAMED = { frame: { x: 440, y: 150, w: 790, h: 726 }, plate: { y: 206, size: 58, h: 92 }, bot: { x: 835, y: 470, s: 0.92 }, desk: { y: 690, w: 640 }, folder: { x: 1546, y: 520, w: 460, h: 470 }, file: { size: 42, h: 74, step: 86 } } as const;
export const namedProblems = (p: LogbookNamesProps): string[] => {
  const out: string[] = []; for (const n of [p.keeper, p.book]) { if (!n.then) out.push(`"${n.name}" needs its real name`); for (const t of [n.name, n.then?.name ?? '']) if (t) fits(out, t, NAMED.plate.size, 440, 'on the plate'); } for (const t of [p.skills, p.last, ...(p.known ? [p.known] : [])]) fits(out, t.text, 46, 480, 'on the desk'); for (const x of [...p.files.map((q) => q.name), p.write.name]) mono(out, x, NAMED.file.size, 380, 'on the file'); if (p.files.length !== 2) out.push('two files, and one that is written'); fits(out, p.frame.text, 42, 600, 'under the frame'); if (p.note) fits(out, p.note.text, 42, 1500, 'at the bottom');
  order(out, 'LogbookNames', [['the keeper', p.at], ['its real name', p.keeper.then?.at], ['the skills', p.skills.at], ['last night', p.last.at], ['the end', p.endAt], ['gone', p.goneAt], ['the book', p.book.at], ['its real name', p.book.then?.at], ...p.files.map((x): [string, number] => [x.name, x.at]), ['the frame', p.frame.at], ['the look', p.look.at], ['what it knows now', p.known?.at], ['the new file', p.write.at], ['its place', p.write.landAt]]); return [...out, ...bandProblems('LogbookNames', p.tags, p.chips)];
};
export const namedWindows = (p: LogbookNamesProps): ActivityWindow[] => [...frameWindows(p, 36)];

// ── LogbookPages ─────────────────────────────────────────────────────────────────────────────────────────
export type LogEntry = { lines: string[]; at: number; /** the last line comes on its own word */ lastAt?: number; okAt: number };
/** the frame on which line j of an entry begins */
export const lineAt = (e: LogEntry, j: number) => (e.lastAt !== undefined && j === e.lines.length - 1 ? e.lastAt : e.at + 14 * j);
export type LogbookPagesProps = Band & { at: number; poor: Array<{ text: string; at: number }>; poorAt: number; entries: LogEntry[]; repair: { at: number; strikeAt: number }; believe: TextAtK & { wrongAt: number }; never: { keyAt: number; faceAt: number } };
export const PAGES = { x: 96, y: 156, w: 1240, h: 660, size: 47, line: 58, gap: 34, top: 74 } as const;
/** where the lines of the entries stand on the right page */
export const entryTops = (es: ReadonlyArray<{ lines: string[] }>): number[] => { let y = PAGES.y + PAGES.top; return es.map((e) => { const t = y; y += e.lines.length * PAGES.line + PAGES.gap; return t; }); };
export const pagesProblems = (p: LogbookPagesProps): string[] => {
  const out: string[] = []; for (const q of p.poor) fits(out, q.text, 54, 420, 'on the left page'); for (const e of p.entries) for (const l of e.lines) fits(out, l, PAGES.size, 470, 'on the right page'); const n = p.entries.reduce((q, e) => q + e.lines.length, 0); if (n * PAGES.line + (p.entries.length - 1) * PAGES.gap + PAGES.top > PAGES.h - 10) out.push('too many lines on the right page'); fits(out, p.believe.text, 44, 330, 'in the bubble');
  order(out, 'LogbookPages', [['the book', p.at], ...p.poor.map((x): [string, number] => [`"${x.text}"`, x.at]), ['the grey', p.poorAt], ['the first entry', p.entries[0]?.at], ['its last line', p.entries[0]?.lastAt], ['the last entry', p.entries[p.entries.length - 1]?.at], ['the repair', p.repair.at], ['the line', p.repair.strikeAt], ['the next keeper', p.believe.at], ['wrong', p.believe.wrongAt], ['the key', p.never.keyAt], ['the face', p.never.faceAt]]); return [...out, ...bandProblems('LogbookPages', p.tags, p.chips)];
};
export const pagesWindows = (p: LogbookPagesProps): ActivityWindow[] => frameWindows(p, 40);
/** something flies to the page and bounces off: t 0..1 the way in, 1..2 the way out */
export const bounce = (f: number, at: number, from: { x: number; y: number }, hit: { x: number; y: number }, rest: { x: number; y: number }) => { const a = clamp01((f - at) / 18), b = clamp01((f - at - 18) / 26), h = 150 * 4 * b * (1 - b); return b <= 0 ? { x: lerp(from.x, hit.x, a * a), y: lerp(from.y, hit.y, a * a) } : { x: lerp(hit.x, rest.x, b), y: lerp(hit.y, rest.y, b * b) - h * 0.5 }; };

// ── PageAsk ──────────────────────────────────────────────────────────────────────────────────────────────
export type AskCommand = 'view' | 'create' | 'str_replace';
export type PageAskProps = Band & { at: number; claudeAt: number; app: { name: string; at: number }; folder: { name: string; at: number }; asks: Array<{ text: string; command: AskCommand; at: number }>; writeAt: number; places: Array<{ name: string; kind: 'disk' | 'database' | 'cloud'; at: number }> };
export const ASK = { bot: { x: 280, y: 556, s: 1 }, app: { x: 640, y: 190, w: 480, h: 640, size: 54, row: 46 }, folder: { x: 1540, y: 420, w: 500, h: 400 }, places: { y: 804, xs: [1300, 1500, 1700], s: 0.56 }, fly: 14 } as const;
export const askProblems = (p: PageAskProps): string[] => {
  const out: string[] = []; for (const a of p.asks) { fits(out, a.text, 44, 440, 'in the bubble'); mono(out, a.command, ASK.app.row, 330, 'in the app'); } fits(out, p.app.name, ASK.app.size, 400, 'on the app'); mono(out, p.folder.name, 48, 360, 'on the folder'); for (const q of p.places) fits(out, q.name, 42, 200, 'under the place'); if (p.asks.map((a) => a.command).join() !== 'view,create,str_replace') out.push('the commands are view, create, str_replace'); if (p.places.length !== 3) out.push('three places');
  order(out, 'PageAsk', [['the picture', p.at], ['Claude', p.claudeAt], ['the app', p.app.at], ['the folder', p.folder.at], ...p.asks.map((a): [string, number] => [a.command, a.at]), ['the pen', p.writeAt], ...p.places.map((a): [string, number] => [a.name, a.at])]); return [...out, ...bandProblems('PageAsk', p.tags, p.chips)];
};
export const askWindows = (p: PageAskProps): ActivityWindow[] => frameWindows(p, 60);

// ── MemoryCode ───────────────────────────────────────────────────────────────────────────────────────────
/** the folder and the limit of rounds, read out of the code */
export const readMemory = (lines: readonly string[]) => { const t = lines.join('\n'); return { base: /base_path=f"([^"{]+)\{([\w.]+)\}"/.exec(t)?.slice(1) as [string, string] | undefined, rounds: Number(/max_iterations=(\d+)/.exec(t)?.[1]), tool: /tools=\[(\w+)\]/.exec(t)?.[1], made: /^(\w+) = BetaLocalFilesystemMemoryTool\(/m.exec(t)?.[1] }; };
export type MemoryCodeProps = Band & { lines: string[]; at: number; focus: CodeFocus[]; owners: [string, string]; folderAt: number; splitAt: number; shared: { at: number; readAt: number; until: number }; note: TextAtK; loopAt: number; look: TextAtK };
export const MEM = { code: { x: 96, y: 156, w: 1190, pad: 24 }, sizes: [40, 38, 37, 36], lineH: 1.58, view: { x: 1318, y: 156, w: 506, h: 700 }, note: 42 } as const;
export const memoryProblems = (p: MemoryCodeProps): string[] => {
  const out: string[] = [], r = readMemory(p.lines); if (p.lines.length > 14) out.push('at most 14 lines'); if (codeFit(p.lines, MEM.code.w, MEM.sizes) === undefined) out.push('a line of code is too long for the panel'); for (const k of p.focus) for (const n of k.lines) if (!p.lines[n - 1]) out.push(`there is no line ${n}`); for (const o of p.owners) mono(out, o, 44, 170, 'on the folder'); fits(out, p.note.text, MEM.note, 1180, 'under the code'); mono(out, p.look.text, 40, 400, 'in the bubble');
  if (r.base?.[1] !== 'customer.id') out.push('the folder must depend on customer.id'); if (!r.made || r.tool !== r.made) out.push('the memory tool must be in tools=[…]'); if (!r.rounds) out.push('the loop needs max_iterations'); if (!p.look.text.includes('/memories')) out.push('Claude looks into /memories');
  order(out, 'MemoryCode', [['the code', p.at], ['the folder', p.folderAt], ['two folders', p.splitAt], ['one for all', p.shared.at], ['the wrong reader', p.shared.readAt], ['the end of it', p.shared.until], ['the loop', p.loopAt], ['the look', p.look.at]]); return [...out, ...bandProblems('MemoryCode', p.tags, p.chips)];
};
export const memoryWindows = (p: MemoryCodeProps): ActivityWindow[] => frameWindows(p, 40);

// ── StrangerInk ──────────────────────────────────────────────────────────────────────────────────────────
export type StrangerInkProps = Band & { at: number; good: string[]; stranger: { at: number; writeAt: number; until: number; goAt: number }; bad: string[]; keeper: { at: number; readAt: number }; trust: TextAtK; offAt: number };
export const INK = { lamp: 600, page: { x: 1240, y: 128, w: 584, h: 372, size: 50, line: 66 }, table: 1500 } as const;
export const inkProblems = (p: StrangerInkProps): string[] => {
  const out: string[] = []; for (const l of [...p.good, ...p.bad]) fits(out, l, INK.page.size, INK.page.w - 90, 'on the page'); fits(out, p.trust.text, 46, 480, 'in the bubble'); if (p.good.length + p.bad.length > 5) out.push('at most five lines on the page');
  order(out, 'StrangerInk', [['the room', p.at], ['the stranger', p.stranger.at], ['the pen', p.stranger.writeAt], ['the end of the line', p.stranger.until], ['away', p.stranger.goAt], ['the keeper', p.keeper.at], ['the look', p.keeper.readAt], ['the trust', p.trust.at], ['the dark', p.offAt]]); return [...out, ...bandProblems('StrangerInk', p.tags, p.chips)];
};
export const inkRuns = (p: Pick<StrangerInkProps, 'offAt'>): Spin[] => [{ from: -400, to: p.offAt }];
export const inkWindows = (p: StrangerInkProps): ActivityWindow[] => [...frameWindows(p, 40), ...windowsOf([0, p.offAt + 60], [p.stranger.writeAt, p.stranger.until])];

// ── FolderFence ──────────────────────────────────────────────────────────────────────────────────────────
export type FolderFenceProps = Band & { at: number; page: { name: string; at: number }; bad: string; readAt: number; saveAt: number; files: string[]; day: { name: string; then: string; at: number }; check: { at: number; strikeAt: number }; limit: TextAtK; /** one more file while the gauge rises */ more?: TextAtK; /** what lies outside of the fence */ outside?: string; fence: { at: number }; path: { text: string; at: number } };
export const FENCED = { page: { x: 96, y: 150, w: 470, h: 380 }, bot: { x: 760, y: 430, s: 0.8 }, yard: { x: 1010, y: 150, w: 814, h: 716 }, row: { x: 1060, y: 360, w: 540, h: 92, step: 112, size: 44 }, gauge: { x: 1664, w: 70, top: 420, base: 780 } } as const;
/** the row of the bad line: it comes after the good files */
export const badRow = (p: Pick<FolderFenceProps, 'files'>) => p.files.length;
export const fenceProblems = (p: FolderFenceProps): string[] => {
  const out: string[] = []; if (p.files.length !== 2) out.push('two good files'); for (const x of [...p.files, p.bad, ...(p.more ? [p.more.text] : [])]) fits(out, x, FENCED.row.size, FENCED.row.w - 60, 'in the folder'); fits(out, p.bad, 44, FENCED.page.w - 80, 'on the web page'); for (const d of [p.day.name, p.day.then]) fits(out, d, 50, 300, 'on the calendar'); fits(out, p.limit.text, 42, 230, 'over the gauge'); mono(out, p.path.text, 46, 380, 'on the path'); if (p.outside) { fits(out, p.outside, 40, 170, 'on the box outside'); if (!p.path.text.endsWith(p.outside)) out.push(`the path must lead to "${p.outside}"`); } if (!p.path.text.startsWith('../')) out.push('the path must try to leave the folder: ../');
  order(out, 'FolderFence', [['the page', p.at], ['the read', p.readAt], ['the save', p.saveAt], ['tomorrow', p.day.at], ['the check', p.check.at], ['the line', p.check.strikeAt], ['the limit', p.limit.at], ['one more file', p.more?.at], ['the fence', p.fence.at], ['the path', p.path.at]]); return [...out, ...bandProblems('FolderFence', p.tags, p.chips)];
};
export const fenceWindows = (p: FolderFenceProps): ActivityWindow[] => frameWindows(p, 44);

// ── LastBeam ───────────────────────────────────────────────────────────────────────────────────────────
export type LastBeamProps = Band & { at: number; insideAt: number; line: string; readAt: number; pushAt: number; onAt: number; outsideAt: number; ship: { at: number; okAt: number }; bookAt: number };
export const fifthRuns = (p: Pick<LastBeamProps, 'onAt'>): Spin[] => [{ from: p.onAt, to: FOREVER }];
export const fifthProblems = (p: LastBeamProps): string[] => { const out: string[] = []; fits(out, p.line, 48, 560, 'in the book'); order(out, 'LastBeam', [['the fog', p.at], ['inside', p.insideAt], ['the line', p.readAt], ['the push', p.pushAt], ['the light', p.onAt], ['outside', p.outsideAt], ['the ship', p.ship.at], ['its ✓', p.ship.okAt], ['the book', p.bookAt]]); return [...out, ...bandProblems('LastBeam', p.tags, p.chips)]; };
export const fifthWindows = (p: LastBeamProps): ActivityWindow[] => [...frameWindows(p, 40), ...windowsOf([p.onAt, p.onAt + 400])];

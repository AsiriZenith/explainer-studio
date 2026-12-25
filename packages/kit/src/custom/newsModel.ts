// Lesson 5.2: five common patterns. A newspaper office at dark: one prompt with five jobs and a bump in a carpet, five desks, a chain with a gate, a front desk with three doors, three desks at the same time, a chief on a stormy evening, a strict editor, a prompt cut into five, code over the desks it stands for, midnight.
// No React. What is broken, which door a letter goes to, how the vote ends, how many notes are left, what time it is: all computed here.
import { bandProblems, lerp, type MemoryTag, type NameChip } from './flowShared';
import { clamp01, fits, frameWindows, order, type TextAtK } from './keyModel';
import { interWidth } from '../theme/textWidth';
import type { ActivityWindow } from './timeline';

type Band = { tags: MemoryTag[]; chips: NameChip[] };
export type NameAt = { name: string; at: number };
export type SwapAt = NameAt & { then?: NameAt };
export type JobSignName = 'read' | 'write' | 'headline' | 'check' | 'translate' | 'sort';
export const FLOOR = 850;
/** a desk: 170 high at scale 1; the head of the one who works there stands 130 above the top */
export const DESK = { h: 170, head: 130, size: 44 } as const;
export const deskTop = (s: number) => FLOOR - DESK.h * s;
export const FIVE = { xs: [252, 606, 960, 1314, 1668], w: 310 } as const;
/** "9:00" → minutes; a wall clock, so 12 hours are enough */
export const minutesOf = (t: string): number => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
export const timeText = (min: number): string => `${Math.floor((min + 1e-6) / 60)}:${String(Math.floor((min + 1e-6) % 60)).padStart(2, '0')}`;
export type ClockProps = { at: number; start: string; moves: Array<{ at: number; until: number; to: string }> };
export const clockAt = (k: ClockProps, f: number): number => k.moves.reduce((v, m) => lerp(v, minutesOf(m.to), clamp01((f - m.at) / Math.max(1, m.until - m.at))), minutesOf(k.start));
const clockProblems = (k: ClockProps): string[] => k.moves.flatMap((m, i) => { const from = minutesOf(i ? k.moves[i - 1].to : k.start); return [...(minutesOf(m.to) <= from ? [`the clock runs back to ${m.to}`] : []), ...(m.until <= m.at ? ['the clock needs time to turn'] : []), ...(i && m.at < k.moves[i - 1].until ? ['two moves of the clock at once'] : [])]; });
const plate = (out: string[], t: string, w: number, s = 1) => fits(out, t, DESK.size * s, w * s - 36, 'on the desk');
const windowsOf = (...xs: Array<[number, number]>): ActivityWindow[] => xs.map(([from, to]) => ({ from, to }));

// ── CarpetBump ───────────────────────────────────────────────────────────────────────────────────────────
export type BumpCard = { job: number; name: string; good: string; bad: string; gloss?: string; at: number };
export type CarpetBumpProps = Band & { prompt: { name: string; at: number; secondAt: number }; jobs: Array<TextAtK & { sign: JobSignName }>; cards: BumpCard[]; events: Array<{ at: number; card: number; is: 'good' | 'bad' }>; carpet: { at: number; moves: Array<{ at: number; to: number }> } };
export const BUMP = { sheet: { x: 96, y: 160, w: 690, h: 680, head: 92, row: 112, size: 46 }, cards: { x: 850, y: 160, w: 974, h: 208, gap: 28, name: 46, size: 60 }, carpet: { spots: [470, 960, 1450], y: 690, label: 58 } } as const;
/** the card that is broken on frame f, or -1 */
export const brokenAt = (p: Pick<CarpetBumpProps, 'events' | 'cards'>, f: number): number[] => p.cards.map((_, i) => i).filter((i) => { const e = p.events.filter((x) => x.card === i && f >= x.at).pop(); return e?.is === 'bad'; });
/** where the bump stands: it goes down under the foot and comes up in the next place */
export const bumpAt = (c: CarpetBumpProps['carpet'], f: number): number => c.moves.reduce((v, m) => (f >= m.at ? m.to : v), 0);
export const bumpProblems = (p: CarpetBumpProps, expect?: { broken?: string[] }): string[] => {
  const out: string[] = [], S = BUMP.sheet, C = BUMP.cards; fits(out, p.prompt.name, 48, S.w - 60, 'on the prompt'); for (const j of p.jobs) fits(out, j.text, S.size, S.w - 170, 'in its row'); if (p.jobs.length !== 5 || p.cards.length !== 3) out.push('five jobs, three cards');
  for (const k of p.cards) { for (const t of [k.good, k.bad]) fits(out, t, C.size, C.w - 170, 'on its card'); fits(out, k.gloss ? `${k.name}  ${k.gloss}` : k.name, C.name, C.w - 200, 'on its card'); if (!p.jobs[k.job]) out.push(`"${k.name}" belongs to no job`); }
  order(out, 'CarpetBump', [['the prompt', p.prompt.at], ...p.jobs.map((j): [string, number] => [`"${j.text}"`, j.at]), ['the second page', p.prompt.secondAt], ...p.events.map((e): [string, number] => [`${p.cards[e.card]?.name} ${e.is}`, e.at]), ['the carpet', p.carpet.at], ...p.carpet.moves.map((m, i): [string, number] => [`step ${i + 1}`, m.at])]);
  for (const e of p.events) if (brokenAt(p, e.at).length > 1) out.push('two things are broken at once: then it is not a bump that moves'); const last = p.events[p.events.length - 1]; if (last && brokenAt(p, last.at).length !== 1) out.push('at the end one thing must be broken');
  const seq = p.events.filter((e) => e.is === 'bad').map((e) => p.cards[e.card].name); if (expect?.broken && expect.broken.join() !== seq.join()) out.push(`expect broken: ${expect.broken.join(', ')}, it is ${seq.join(', ')}`);
  p.carpet.moves.forEach((m, i) => { if (m.to === (i ? p.carpet.moves[i - 1].to : 0)) out.push(`step ${i + 1}: the bump comes up in the same place`); }); return [...out, ...bandProblems('CarpetBump', p.tags, p.chips)];
};
export const bumpWindows = (p: CarpetBumpProps): ActivityWindow[] => frameWindows(p);

// ── NewsOffice ───────────────────────────────────────────────────────────────────────────────────────────
export type NewsOfficeProps = Band & {
  clock: ClockProps; goal: TextAtK; lampsAt: number; solo: { at: number; jobs: TextAtK[]; page: { name: string; words: string[]; /** this word is in the wrong language */ wrong: number; at: number; failAt: number }; awayAt: number };
  desks: { at: number; names: Array<NameAt & { sign: JobSignName }>; pulseAt?: number }; pathsAt: number; patternsAt: number[]; walkAt: number;
};
export const OFFICE = { clock: { x: 960, y: 232, r: 84 }, solo: { s: 1.08, w: 860, dx: 330, card: { w: 330, h: 86, size: 46 } }, page: { x: 1690, y: 560, w: 330, h: 400 }, icon: { y: 292, w: 268, h: 180 } } as const;
export const officeProblems = (p: NewsOfficeProps): string[] => {
  const out = clockProblems(p.clock); if (p.solo.jobs.length !== 6 || p.desks.names.length !== 5 || p.patternsAt.length !== 5) out.push('six jobs for one person, five desks, five patterns'); for (const j of p.solo.jobs) fits(out, j.text, OFFICE.solo.card.size, OFFICE.solo.card.w - 30, 'on its paper'); for (const n of p.desks.names) plate(out, n.name, FIVE.w); fits(out, p.goal.text, 42, 420, 'under the clock');
  if (!p.solo.page.words[p.solo.page.wrong]) out.push('the wrong word does not stand on the page'); for (const w of p.solo.page.words) fits(out, w, 58, OFFICE.page.w - 40, 'on the page');
  order(out, 'NewsOffice', [['the clock', p.clock.at], ['the lamps', p.lampsAt], ['the goal', p.goal.at], ['one person', p.solo.at], ...p.solo.jobs.map((j): [string, number] => [`"${j.text}"`, j.at]), ['the page', p.solo.page.at], ['its ✗', p.solo.page.failAt], ['the empty desk', p.solo.awayAt], ['the desks', p.desks.at], ...p.desks.names.map((n): [string, number] => [n.name, n.at]), ['the paths', p.pathsAt], ...p.patternsAt.map((a, i): [string, number] => [`pattern ${i + 1}`, a]), ['the walk', p.walkAt]]); return [...out, ...bandProblems('NewsOffice', p.tags, p.chips)];
};
export const officeWindows = (p: NewsOfficeProps): ActivityWindow[] => [...frameWindows(p), ...p.clock.moves.map((m) => ({ from: m.at, to: m.until })), ...windowsOf([p.pathsAt, p.patternsAt[0] ?? p.pathsAt], [p.walkAt, p.walkAt + 70])];

// ── DeskChain ────────────────────────────────────────────────────────────────────────────────────────────
export type DeskChainProps = Band & {
  desks: SwapAt[]; page: { title: string[]; then: string[]; at: number; goAt: number; translateAt: number }; gate: { text: string; at: number; askAt: number };
  second: { at: number; failAt: number; backAt: number; fixAt: number; passAt: number }; claudeAt?: number;
};
export const CHAIN = { xs: [350, 1570], s: 1.3, w: 400, belt: 629, page: { w: 250, h: 270 }, spots: { a: 610, gate: 960, b: 1310 }, slide: 34 } as const;
/** where the second page is, and how much of it is written: half until it is sent back */
export const secondPage = (k: DeskChainProps['second'], f: number) => { const g = (at: number, n: number) => { const t = clamp01((f - at) / n); return t * t * (3 - 2 * t); }, S = CHAIN.spots, inn = g(k.at, 26), back = g(k.backAt, 26), pass = g(k.passAt, 44); return { x: lerp(lerp(lerp(S.a, S.gate, inn), S.a, back), S.b, pass), written: lerp(0.45, 1, g(k.fixAt, 24)), done: g(k.passAt + 46, 14) }; };
export const chainProblems = (p: DeskChainProps): string[] => {
  const out: string[] = []; if (p.desks.length !== 2) out.push('a chain here has two desks'); for (const d of p.desks) { plate(out, d.name, CHAIN.w); if (d.then) plate(out, d.then.name, CHAIN.w); } for (const t of [...p.page.title, ...p.page.then]) fits(out, t, 34, CHAIN.page.w - 20, 'on the page'); fits(out, p.gate.text, 48, 330, 'on the gate');
  order(out, 'DeskChain', [['the page', p.page.at], ['its way', p.page.goAt], ['the translation', p.page.translateAt], ['the gate', p.gate.at], ['the second page', p.second.at], ['its ✗', p.second.failAt], ['the way back', p.second.backAt], ['the missing part', p.second.fixAt], ['its ✓', p.second.passAt]]); if (p.page.translateAt < p.page.goAt + CHAIN.slide - 4) out.push('the page is translated before it is there');
  if (secondPage(p.second, p.second.passAt).written < 1) out.push('a page passes the gate that is not complete'); return [...out, ...bandProblems('DeskChain', p.tags, p.chips)];
};
export const chainWindows = (p: DeskChainProps): ActivityWindow[] => [...frameWindows(p), ...windowsOf([p.page.goAt, p.page.goAt + CHAIN.slide], [p.second.passAt, p.second.passAt + 60])];

// ── LetterSort ───────────────────────────────────────────────────────────────────────────────────────────
export type LetterKind = 'sports' | 'weather' | 'complaint';
export type LetterSortProps = Band & { desk: SwapAt; doors: Array<NameAt & { kind: LetterKind; small?: boolean }>; letters: Array<{ kind: LetterKind; at: number; goAt: number }>; silent: { at: number; until: number }; claudeAt?: number; small?: TextAtK & { coinsAt: number } };
export const SORT = { desk: 330, s: 1.3, w: 430, pile: { x: 640, y: 584 }, doors: [980, 1320, 1660], door: { w: 256, h: 420 }, fly: 30, sign: 44 } as const;
/** the door a letter goes to: the one with its own kind */
export const doorOf = (p: Pick<LetterSortProps, 'doors'>, kind: LetterKind): number => p.doors.findIndex((d) => d.kind === kind);
export const sortedAt = (p: Pick<LetterSortProps, 'doors' | 'letters'>, f: number): number[] => p.doors.map((d) => p.letters.filter((l) => l.kind === d.kind && f >= l.goAt + SORT.fly).length);
export const sortProblems = (p: LetterSortProps, expect?: { sorted?: number[] }): string[] => {
  const out: string[] = []; if (p.doors.length !== 3 || new Set(p.doors.map((d) => d.kind)).size !== 3) out.push('three different doors'); plate(out, p.desk.name, SORT.w); if (p.desk.then) plate(out, p.desk.then.name, SORT.w); for (const d of p.doors) fits(out, d.name, SORT.sign, SORT.door.w + 20, 'over its door'); if (p.small) { fits(out, p.small.text, 42, 330, 'under its door'); if (p.doors.filter((d) => d.small).length !== 1) out.push('one door has the smaller model'); if (p.claudeAt === undefined || p.small.at < p.claudeAt) out.push('a smaller model before anybody is a model'); }
  p.letters.forEach((l, i) => { if (doorOf(p, l.kind) < 0) out.push(`no door for ${l.kind}`); if (l.goAt < l.at + 10) out.push(`letter ${i + 1} leaves before it is there`); if (i && l.at < p.letters[i - 1].goAt) out.push(`letter ${i + 1} lies on letter ${i}`); });
  const last = Math.max(...p.letters.map((l) => l.goAt)) + SORT.fly, n = sortedAt(p, last); if (expect?.sorted && expect.sorted.join() !== n.join()) out.push(`expect sorted: ${expect.sorted.join(', ')}, it is ${n.join(', ')}`); order(out, 'LetterSort', [['the desk', p.desk.at], ...p.doors.map((d): [string, number] => [d.name, d.at])]); return [...out, ...bandProblems('LetterSort', p.tags, p.chips)];
};
export const sortWindows = (p: LetterSortProps): ActivityWindow[] => [...frameWindows(p), ...p.letters.map((l) => ({ from: l.goAt, to: l.goAt + SORT.fly + 10 }))];

// ── SameTime ─────────────────────────────────────────────────────────────────────────────────────────────
export type SameTimeProps = Band & { desks: SwapAt[]; run: { at: number; until: number }; page: { title: string; at: number; until: number; /** the page comes back for a moment, instead of the vote */ again?: { at: number; until: number } }; question: { headline: string; text: string; at: number; copiesAt: number }; votes: Array<{ at: number; yes: boolean }>; result: { text: string; at: number }; claudeAt?: number };
export const SAME = { xs: [350, 960, 1570], s: 1.12, w: 390, page: { w: 160, h: 200 }, whole: { x: 960, y: 278, w: 620, h: 236 }, ask: { x: 960, y: 262, w: 1120, h: 208 } } as const;
export const yesOf = (p: Pick<SameTimeProps, 'votes'>, f: number): number => p.votes.filter((v) => v.yes && f >= v.at).length;
export const sameProblems = (p: SameTimeProps, expect?: { vote?: [number, number] }): string[] => {
  const out: string[] = []; if (p.desks.length !== 3 || p.votes.length !== 3) out.push('three desks, three votes'); for (const d of p.desks) { plate(out, d.name, SAME.w); if (d.then) plate(out, d.then.name, SAME.w); } fits(out, p.page.title, 46, SAME.whole.w - 60, 'on the page'); fits(out, p.question.headline, 60, SAME.ask.w - 80, 'on the card'); fits(out, p.question.text, 46, SAME.ask.w - 380, 'on the card');
  order(out, 'SameTime', [['the clocks', p.run.at], ...p.desks.map((d): [string, number] => [d.name, d.at]), ['the whole page', p.page.at], ['the question', p.question.at], ['the copies', p.question.copiesAt], ...p.votes.map((v, i): [string, number] => [`vote ${i + 1}`, v.at]), ['the result', p.result.at]]); if (p.page.until > p.question.at) out.push('the page still stands where the question comes'); if (p.page.again && (p.page.again.at < p.result.at || p.page.again.until <= p.page.again.at)) out.push('the page comes back only after the result, from … until');
  const said = `${yesOf(p, Infinity)} of ${p.votes.length}`; if (!p.result.text.startsWith(said)) out.push(`the result says "${p.result.text}", the vote is ${said}`); if (expect?.vote && `${expect.vote[0]} of ${expect.vote[1]}` !== said) out.push(`expect vote: ${expect.vote.join(' of ')}, it is ${said}`); return [...out, ...bandProblems('SameTime', p.tags, p.chips)];
};
export const sameWindows = (p: SameTimeProps): ActivityWindow[] => [...frameWindows(p), { from: p.run.at, to: p.run.until }];

// ── ChiefDesk ────────────────────────────────────────────────────────────────────────────────────────────
export type ChiefDeskProps = Band & { chief: SwapAt; clock: ClockProps; storm: { at: number; flashesAt: number[] }; wonder: { at: number; until: number }; workers: Array<{ task: string; at: number; backAt: number; then?: NameAt }>; answer: { at: number; okAt: number }; news: { at: number }; claudeAt?: number };
export const CHIEF = { x: 330, s: 1.3, w: 430, workers: [960, 1310, 1660], ww: 320, window: { x: 640, y: 150, w: 1184, h: 250 }, clock: { x: 330, y: 236, r: 76 }, fly: 26, page: { x: 566, w: 170, h: 214 } } as const;
export const chiefProblems = (p: ChiefDeskProps): string[] => {
  const out = clockProblems(p.clock); if (p.workers.length !== 3) out.push('three workers'); plate(out, p.chief.name, CHIEF.w); if (p.chief.then) plate(out, p.chief.then.name, CHIEF.w); for (const w of p.workers) { plate(out, w.task, CHIEF.ww); if (w.then) plate(out, w.then.name, CHIEF.ww); }
  order(out, 'ChiefDesk', [['the chief', p.chief.at], ['the storm', p.storm.at], ['the question', p.wonder.at], ...p.workers.map((w): [string, number] => [`"${w.task}"`, w.at]), ...p.workers.map((w): [string, number] => [`the answer to "${w.task}"`, w.backAt]), ['the whole answer', p.answer.at], ['its ✓', p.answer.okAt], ['the news', p.news.at]]); if (p.workers.some((w) => w.at < p.storm.at)) out.push('a task is given before the news is there: this chief plans nothing before'); return [...out, ...bandProblems('ChiefDesk', p.tags, p.chips)];
};
export const chiefWindows = (p: ChiefDeskProps): ActivityWindow[] => [...frameWindows(p), ...p.storm.flashesAt.map((a) => ({ from: a, to: a + 24 })), { from: p.news.at, to: p.news.at + 70 }];

// ── EditorLoop ───────────────────────────────────────────────────────────────────────────────────────────
export type EditorLoopProps = Band & { writer: SwapAt; editor: SwapAt; writeAt: number; title: string[]; rounds: Array<{ goAt: number; readAt: number; notes: number; backAt?: number }>; says: Array<TextAtK & { until: number }>; good: { name: string; at: number; lines: TextAtK[] }; claudeAt?: number };
export const EDIT = { xs: [330, 1590], s: 1.3, w: 430, table: 629, page: { w: 270, h: 340 }, spots: [690, 1245], fly: 18, good: { x: 768, y: 292, w: 630, h: 264, size: 42 } } as const;
export const editorPage = (p: Pick<EditorLoopProps, 'rounds'>, f: number) => { let v = 0, r = 0; const g = (at: number) => { const t = clamp01((f - at) / EDIT.fly); return t * t * (3 - 2 * t); }; p.rounds.forEach((q, i) => { if (f >= q.goAt) { v = g(q.goAt); r = i; } if (q.backAt !== undefined && f >= q.backAt) v = 1 - g(q.backAt); }); return { v, round: r }; };
/** notes in the margin: they come when the editor reads, and the writer takes them away */
export const notesAt = (p: Pick<EditorLoopProps, 'rounds'>, f: number): number => { const q = p.rounds.filter((x) => f >= x.readAt).pop(); return q === undefined ? 0 : q.notes; };
export const editorProblems = (p: EditorLoopProps, expect?: { notes?: number[] }): string[] => {
  const out: string[] = [], ns = p.rounds.map((r) => r.notes); for (const d of [p.writer, p.editor]) { plate(out, d.name, EDIT.w); if (d.then) plate(out, d.then.name, EDIT.w); } for (const t of p.title) fits(out, t, 40, EDIT.page.w - 24, 'on the page'); for (const s of p.says) fits(out, s.text, 48, 420, 'in the bubble'); fits(out, p.good.name, 46, EDIT.good.w - 60, 'on the list'); for (const l of p.good.lines) fits(out, l.text, EDIT.good.size, EDIT.good.w - 130, 'on the list');
  ns.slice(1).forEach((n, i) => { if (n >= ns[i]) out.push(`round ${i + 2} has ${n} notes, not fewer than ${ns[i]}`); }); if (ns[ns.length - 1] !== 0) out.push('the loop ends when no note is left'); p.rounds.forEach((r, i) => { if ((r.backAt === undefined) !== (i === p.rounds.length - 1)) out.push('every round but the last sends the page back'); });
  order(out, 'EditorLoop', [['the first page', p.writeAt], ...p.rounds.flatMap((r, i): Array<[string, number | undefined]> => [[`round ${i + 1}`, r.goAt], [`the notes of round ${i + 1}`, r.readAt], [`the way back ${i + 1}`, r.backAt]]), ['the list', p.good.at]]); if (expect?.notes && expect.notes.join() !== ns.join()) out.push(`expect notes: ${expect.notes.join(', ')}, it is ${ns.join(', ')}`); return [...out, ...bandProblems('EditorLoop', p.tags, p.chips)];
};
export const editorWindows = (p: EditorLoopProps): ActivityWindow[] => frameWindows(p);

// ── PromptCut ────────────────────────────────────────────────────────────────────────────────────────────
export type PromptCutProps = Band & { sheet: { name: string; at: number }; jobs: Array<{ text: string; short: string; sign: JobSignName }>; countAt: number; threadsAt: number; fix: { job: number; at: number }; breaks: { job: number; at: number }; cutAt: number; landAt: number; promptsAt: number };
export const CUT = { sheet: { x: 560, y: 160, w: 800, h: 680, head: 92, row: 112 }, line: { x: 250, y: 500 }, small: { w: 104, h: 124 } } as const;
export const cutProblems = (p: PromptCutProps): string[] => {
  const out: string[] = []; if (p.jobs.length !== 5) out.push('five jobs, five desks'); fits(out, p.sheet.name, 48, CUT.sheet.w - 60, 'on the prompt'); for (const j of p.jobs) { fits(out, j.text, 46, CUT.sheet.w - 260, 'in its row'); plate(out, j.short, FIVE.w); } if (p.fix.job === p.breaks.job) out.push('the repair breaks another job, not its own');
  if (!p.jobs[p.fix.job] || !p.jobs[p.breaks.job]) out.push('there is no such job'); order(out, 'PromptCut', [['the prompt', p.sheet.at], ['the five jobs', p.countAt], ['the threads', p.threadsAt], ['the repair', p.fix.at], ['the damage', p.breaks.at], ['the cut', p.cutAt], ['the desks', p.landAt], ['their prompts', p.promptsAt]]); return [...out, ...bandProblems('PromptCut', p.tags, p.chips)];
};
export const cutWindows = (p: PromptCutProps): ActivityWindow[] => [...frameWindows(p), ...windowsOf([p.countAt, p.countAt + 50], [p.cutAt, p.landAt + 50])];

// ── DeskCode ─────────────────────────────────────────────────────────────────────────────────────────────
export type DeskCodeProps = Band & { lines: string[]; note: string; aside?: TextAtK & { line: number }; codeAt: number; focus: Array<{ at: number; lines: number[] }>; desks: Array<{ name: string; sign: JobSignName; /** a check without a model */ plain?: boolean; at: number; workAt: number; /** the line of code it stands for */ line?: number }>; plainAt: number; fix: { desk: number; at: number; okAt: number }; restAt: number };
export const DCODE = { panel: { x: 96, w: 1728, top: 138, pad: 24 }, sizes: [44, 42, 40], lineH: 1.38, s: 0.84, w: 380, xs: [260, 610, 960, 1310, 1660], note: 38 } as const;
export const dcodeFit = (lines: string[], width: (t: string, s: number) => number) => DCODE.sizes.find((s) => lines.every((l) => width(l, s) <= DCODE.panel.w - 88));
export const dcodeProblems = (p: DeskCodeProps, width: (t: string, s: number) => number): string[] => {
  const out: string[] = [], size = dcodeFit(p.lines, width); if (size === undefined) out.push('a line of code is too long for the panel'); if (p.lines.length > 5) out.push('at most five lines, or the desks have no room'); if (p.desks.length > 5) out.push('at most five desks'); fits(out, p.note, DCODE.note, 1000, 'over the code'); for (const d of p.desks) { plate(out, d.name, DCODE.w, DCODE.s); if (d.line !== undefined && !p.lines[d.line - 1]) out.push(`there is no line ${d.line}`); }
  if (p.aside) { const L = p.lines[p.aside.line - 1]; if (L === undefined) out.push(`there is no line ${p.aside.line}`); else if (size && width(L, size) + interWidth(`← ${p.aside.text}`, 38, 700) > DCODE.panel.w - 130) out.push(`"${p.aside.text}" does not fit beside its line`); } for (const k of p.focus) for (const n of k.lines) if (!p.lines[n - 1]) out.push(`there is no line ${n}`);
  if (!p.desks[p.fix.desk] || p.desks[p.fix.desk].plain) out.push('the repaired desk must have a prompt'); order(out, 'DeskCode', [['the code', p.codeAt], ['the plain check', p.plainAt], ['the repair', p.fix.at], ['its ✓', p.fix.okAt], ['the others', p.restAt]]); return [...out, ...bandProblems('DeskCode', p.tags, p.chips)];
};
export const dcodeWindows = (p: DeskCodeProps): ActivityWindow[] => frameWindows(p);

// ── PressRoom ────────────────────────────────────────────────────────────────────────────────────────────
export type PressRoomProps = Band & { clock: { time: string; at: number }; press: { at: number }; pages: Array<{ title: string[]; name: string; at: number }>; chief: { at: number; asleepAt: number } };
export const PRESS = { machine: { x: 96, w: 760, top: 470 }, belt: { x1: 1170, y: 742 }, pages: [{ x: 640, y: 318 }, { x: 1046, y: 318 }], page: { w: 340, h: 300 }, chief: { x: 1560, s: 1.25, w: 430 }, clock: { x: 1430, y: 244, r: 88 }, every: 26 } as const;
export const pressProblems = (p: PressRoomProps): string[] => { const out: string[] = []; if (p.pages.length !== 2) out.push('two front pages'); for (const g of p.pages) { for (const t of g.title) fits(out, t, 44, PRESS.page.w - 60, 'on the front page'); fits(out, g.name, 40, PRESS.page.w - 20, 'on the front page'); } order(out, 'PressRoom', [['the clock', p.clock.at], ['the press', p.press.at], ...p.pages.map((g): [string, number] => [`"${g.name}"`, g.at]), ['the sleeping chief', p.chief.asleepAt]]); return [...out, ...bandProblems('PressRoom', p.tags, p.chips)]; };
export const pressWindows = (p: PressRoomProps): ActivityWindow[] => [...frameWindows(p), { from: p.press.at, to: p.chief.asleepAt + 60 }];

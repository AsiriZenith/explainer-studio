// The effort pictures (night lesson 1.3): EffortDial, EffortStairs, PaperPiles, BudgetBar. No React. What follows from the numbers is computed: which examples fail,
// how high a pile is, whether the answer still fits in max_tokens.
import { interWidth, monoWidth, wrapInter } from '../theme/textWidth';
import { bandProblems, type MemoryTag, type NameChip } from './flowShared';
import type { ActivityWindow } from './timeline';

export const LEVELS = ['low', 'medium', 'high', 'xhigh', 'max'] as const;
export type Level = (typeof LEVELS)[number];
export const levelNo = (l: Level) => LEVELS.indexOf(l);
type Band = { tags: MemoryTag[]; chips: NameChip[] };
const band = (p: Band): ActivityWindow[] => [...p.tags.map((t) => ({ from: t.at, to: t.at + 34 })), ...p.chips.map((c) => ({ from: c.at, to: c.at + 14 }))];
const smooth = (t: number) => { const k = Math.min(1, Math.max(0, t)); return k * k * (3 - 2 * k); };
/** a value that moves from stop to stop; every move takes `len` frames */
export const travel = (moves: Array<{ to: number; at: number }>, f: number, len: number, start = moves[0]?.to ?? 0) => moves.reduce((v, m) => v + (m.to - v) * smooth((f - m.at) / len), start);

// ── EffortDial ───────────────────────────────────────────────────────────────────────────────────────────
export type DialProps = Band & {
  name: string; nameAt: number; /** each level lights up on its word */ steps: number[]; moves: Array<{ to: Level; at: number }>;
  /** the thing you cannot choose, crossed out */ not?: { text: string; at: number; until: number };
  bars: Array<{ name: string; at: number }>; says: Array<{ text: string; at: number; until: number; quote: boolean }>;
};
export const DIAL = { x: 640, y: 640, r: 370, turn: 24, says: 780, size: 46, bars: { x: 1240, w: 584, y: 300, step: 170, h: 54 } } as const;
export const dialAngle = (v: number) => Math.PI * (1 - (0.06 + 0.88 * (v / 4)));
export const dialValue = (p: DialProps, f: number) => travel(p.moves.map((m) => ({ to: levelNo(m.to), at: m.at })), f, DIAL.turn, 0);
export const dialProblems = (p: DialProps): string[] => {
  const out: string[] = [];
  p.steps.forEach((a, i) => { if (i && a <= p.steps[i - 1]) out.push(`"${LEVELS[i]}" does not come after "${LEVELS[i - 1]}"`); });
  p.moves.forEach((m, i) => { if (i && m.at < p.moves[i - 1].at + 8) out.push(`the dial turns to "${m.to}" before the last turn can be seen`); if (m.at < p.steps[levelNo(m.to)] - 4) out.push(`the dial points at "${m.to}" before that level has a name`); });
  p.says.forEach((s, i) => { if (interWidth(s.text, DIAL.size, 700) > 1000) out.push(`"${s.text}" does not fit under the dial: shorten it`); if (i && s.at < p.says[i - 1].until) out.push(`"${s.text}" comes before "${p.says[i - 1].text}" has gone`); });
  for (const b of p.bars) if (interWidth(b.name, 44, 700) > DIAL.bars.w) out.push(`"${b.name}" does not fit: shorten it`);
  if (p.not && p.bars.some((b) => b.at < p.not!.until)) out.push(`the bars come before "${p.not.text}" has gone`);
  return [...out, ...bandProblems('EffortDial', p.tags, p.chips)];
};
export const dialWindows = (p: DialProps): ActivityWindow[] => [{ from: 0, to: 20 }, { from: p.nameAt, to: p.nameAt + 20 }, ...p.steps.map((a) => ({ from: a, to: a + 20 })), ...p.moves.map((m) => ({ from: m.at, to: m.at + DIAL.turn })), ...p.bars.map((b) => ({ from: b.at, to: b.at + 24 })), ...p.says.map((s) => ({ from: s.at, to: s.at + 16 })), ...(p.not ? [{ from: p.not.at, to: p.not.at + 20 }] : []), ...band(p)];

// ── EffortStairs ─────────────────────────────────────────────────────────────────────────────────────────
export type StairRun = { level: Level; at: number; /** the examples are checked from this word on */ checkAt?: number; good?: number; verdict?: { text: string; at: number } };
export type StairsProps = Band & { jobs: Array<{ level: Level; text: string; at: number }>; label: string; examples: { count: number; at: number; text: string }; runs: StairRun[]; pulses: number[] };
export const STAIRS = { x: 96, w: 338, gap: 8, base: 852, first: 128, rise: 104, hop: 26, cols: 10, cell: 62, grid: { x: 96, y: 238 }, check: 30 } as const;
export const stairTop = (i: number) => STAIRS.base - STAIRS.first - i * STAIRS.rise;
export const stairX = (i: number) => STAIRS.x + i * (STAIRS.w + STAIRS.gap);
/** which examples fail when `good` of `count` pass: spread out, the same on every render */
export const failing = (count: number, good: number): Set<number> => { const s = new Set<number>(); for (let i = 0; s.size < count - good; i++) s.add((i * 11 + 7) % count); return s; };
export const stairsProblems = (p: StairsProps): string[] => {
  const out: string[] = [];
  if (p.examples.count % 11 === 0) out.push('examples: any number but a multiple of 11');
  for (const j of p.jobs) if (interWidth(j.text, 36, 600) > STAIRS.w - 40) out.push(`"${j.text}" does not fit on its step: shorten it`);
  p.runs.forEach((r, i) => {
    const prev = p.runs[i - 1];
    if (r.good !== undefined && r.good > p.examples.count) out.push(`run ${i + 1}: more good answers than examples`);
    if (i < p.runs.length - 1 && r.checkAt !== undefined && p.runs[i + 1].at < r.checkAt + STAIRS.check + 10) out.push(`run ${i + 1}: the next run starts before all examples are checked`);
    if (r.good !== undefined && r.checkAt === undefined) out.push(`run ${i + 1}: good needs check_at`);
    if (r.checkAt !== undefined && r.checkAt < Math.max(r.at, p.examples.at)) out.push(`run ${i + 1}: checked before it starts`);
    if (prev && r.at < (prev.verdict?.at ?? prev.checkAt ?? prev.at) + STAIRS.hop) out.push(`run ${i + 1} starts before run ${i} can be read`);
    if (prev && Math.abs(levelNo(r.level) - levelNo(prev.level)) !== 1) out.push(`run ${i + 1}: one step at a time`);
    if (r.verdict && interWidth(r.verdict.text, 44, 700) > 640) out.push(`"${r.verdict.text}" does not fit beside the stairs: shorten it`);
  });
  return [...out, ...bandProblems('EffortStairs', p.tags, p.chips)];
};
export const stairsWindows = (p: StairsProps): ActivityWindow[] => [{ from: 0, to: 40 }, ...p.jobs.map((j) => ({ from: j.at, to: j.at + 16 })), { from: p.examples.at, to: p.examples.at + 40 }, ...p.runs.flatMap((r) => [{ from: r.at, to: r.at + STAIRS.hop }, ...(r.checkAt !== undefined ? [{ from: r.checkAt, to: r.checkAt + STAIRS.check + 12 }] : []), ...(r.verdict ? [{ from: r.verdict.at, to: r.verdict.at + 16 }] : [])]), ...p.pulses.map((a) => ({ from: a, to: a + 44 })), ...band(p)];

// ── PaperPiles ───────────────────────────────────────────────────────────────────────────────────────────
export type PileRow = { q: string; level?: Level; mail: boolean; at: number; sheets: number; sheetsAt: number; /** how long the pile grows */ over: number; answer: string; answerAt: number; pulses: number[] };
export type PaperPilesProps = Band & { rows: PileRow[]; bot?: { name: string; at: number; thinkAt: number[] }; meters?: { time: string; money: string; at: number; pulses: number[] }; label?: string };
export const PILES = { y: [168, 520], h: 320, sheet: 12, max: 20, w: 300, q: { x: 96, w: 440, size: 44 }, a: { w: 430, size: 44 } } as const;
/** x of the pile, the answer and the meters; the bot or the meters take the free column */
export const pileCols = (p: PaperPilesProps) => (p.bot ? { bot: 720, pile: 930, meters: 0, answer: 1394 } : { bot: 0, pile: 600, meters: 990, answer: 1394 });
export const sheetsAt = (r: PileRow, f: number) => Math.round(r.sheets * Math.min(1, Math.max(0, (f - r.sheetsAt) / Math.max(1, r.over))));
export const pilesProblems = (p: PaperPilesProps, expect?: { same_answer?: boolean }): string[] => {
  const out: string[] = [];
  if (p.bot && p.meters) out.push('either the bot or the meters: they share a column');
  p.rows.forEach((r) => {
    const l = wrapInter(r.q, PILES.q.size, PILES.q.w - (r.mail ? 150 : 60), 700);
    if (l.length > 2 || l.some((x) => interWidth(x, PILES.q.size, 700) > PILES.q.w - (r.mail ? 150 : 60))) out.push(`"${r.q}" does not fit on its card: shorten it`);
    if (interWidth(r.answer, PILES.a.size, 700) > PILES.a.w - 130) out.push(`"${r.answer}" does not fit on its answer card: shorten it`);
    if (r.sheets > PILES.max) out.push(`"${r.q}": at most ${PILES.max} sheets`);
    if (r.answerAt < r.sheetsAt + r.over) out.push(`"${r.q}": the answer comes before the thinking has ended`);
  });
  if (expect?.same_answer !== undefined && (new Set(p.rows.map((r) => r.answer)).size === 1) !== expect.same_answer) out.push(`expect same_answer: ${expect.same_answer} is not true`);
  return [...out, ...bandProblems('PaperPiles', p.tags, p.chips)];
};
export const pilesWindows = (p: PaperPilesProps): ActivityWindow[] => [{ from: 0, to: 18 }, ...p.rows.flatMap((r) => [{ from: r.at, to: r.at + 18 }, { from: r.sheetsAt, to: r.sheetsAt + r.over + 14 }, { from: r.answerAt, to: r.answerAt + 18 }, ...r.pulses.map((a) => ({ from: a, to: a + 44 }))]), ...(p.bot ? [{ from: p.bot.at, to: p.bot.at + 20 }, ...p.bot.thinkAt.map((a) => ({ from: a, to: a + 40 }))] : []), ...(p.meters ? [{ from: p.meters.at, to: p.meters.at + 18 }, ...p.meters.pulses.map((a) => ({ from: a, to: a + 40 }))] : []), ...band(p)];

// ── BudgetBar ────────────────────────────────────────────────────────────────────────────────────────────
export type BudgetBarProps = Band & {
  param: string; limit: number; label: string; limitAt: number; thinking: { tokens: number; at: number }; answer: { tokens: number; at: number }; paid: { text: string; at: number };
  /** the limit becomes smaller: the same thinking no longer leaves room */ small: { limit: number; at: number; fillAt: number; lostAt: number; reason: string };
  pulses: number[];
};
export const BUDGET = { x: 96, w: 1728, y: 410, h: 260, slide: 34, fill: 30 } as const;
export const budgetX = (p: BudgetBarProps, tokens: number) => (tokens / p.limit) * BUDGET.w;
/** tokens left for the answer under a limit */
export const roomFor = (p: BudgetBarProps, limit: number) => Math.max(0, limit - p.thinking.tokens);
export const budgetProblems = (p: BudgetBarProps, expect?: { output?: number; room_small?: number }): string[] => {
  const out: string[] = [], sum = p.thinking.tokens + p.answer.tokens;
  if (sum > p.limit) out.push(`thinking and answer (${sum}) do not fit in ${p.limit}: the first picture must work`);
  if (roomFor(p, p.small.limit) > 0) out.push(`the small limit still leaves ${roomFor(p, p.small.limit)} tokens for the answer`);
  if (interWidth('answer', 44, 700) > budgetX(p, p.answer.tokens) - 20) out.push('the answer is too small a part to carry its name: more tokens');
  if (monoWidth(`${p.param} = ${p.small.limit}`, 44) > budgetX(p, p.small.limit)) out.push('the small limit is too narrow for its name');
  if (p.answer.at < p.thinking.at + BUDGET.fill) out.push('the answer comes before the thinking has ended');
  if (p.small.at < p.paid.at + 40 || p.small.fillAt < p.small.at + BUDGET.slide || p.small.lostAt < p.small.fillAt + BUDGET.fill) out.push('small: first the limit, then the thinking, then the lost answer');
  if (expect?.output !== undefined && expect.output !== sum) out.push(`expect output: ${expect.output}, it is ${sum}`);
  if (expect?.room_small !== undefined && expect.room_small !== roomFor(p, p.small.limit)) out.push(`expect room_small: ${expect.room_small}, it is ${roomFor(p, p.small.limit)}`);
  return [...out, ...bandProblems('BudgetBar', p.tags, p.chips)];
};
export const budgetWindows = (p: BudgetBarProps): ActivityWindow[] => [{ from: 0, to: 18 }, { from: p.limitAt, to: p.limitAt + 20 }, { from: p.thinking.at, to: p.thinking.at + BUDGET.fill }, { from: p.answer.at, to: p.answer.at + 24 }, { from: p.paid.at, to: p.paid.at + 24 }, { from: p.small.at, to: p.small.at + BUDGET.slide }, { from: p.small.fillAt, to: p.small.fillAt + BUDGET.fill }, { from: p.small.lostAt, to: p.small.lostAt + 30 }, ...p.pulses.map((a) => ({ from: a, to: a + 44 })), ...band(p)];

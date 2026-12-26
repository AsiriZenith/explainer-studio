// Lesson 5.4: the Agent SDK. A small loop and a pile of code beside it; a street with an empty van and a camper; their real names; the camper cut open; the pile that turns into parts of the camper; the code of one agent; three vehicles and three questions; a camper by the ocean.
// No React. How many lines the pile has, what is still in it, which tools are in the camper and which run without asking: all computed here.
import { bandProblems, lerp, type MemoryTag, type NameChip } from './flowShared';
import { clamp01, fits, frameWindows, order, type TextAtK } from './keyModel';
import type { NameAt, SwapAt } from './newsModel';
import { interWidth } from '../theme/textWidth';
import type { ActivityWindow } from './timeline';

type Band = { tags: MemoryTag[]; chips: NameChip[] };
export const ROAD = 850;
/** the van in its own coordinates: the rear end at x = 0, the ground at y = 0, a loading space of length L and a cab of 310 */
export const VAN = { h: 480, cab: 310, floor: -110, top: -450, L: 540, wheel: 62 } as const;
export const vanWidth = (L: number, s = 1) => (L + VAN.cab) * s;
export type PartKind = 'bed' | 'tank' | 'stove' | 'lamp' | 'lock';
export const PARTS: Record<PartKind, { u: number; w: number; h: number }> = { bed: { u: 0.22, w: 216, h: 100 }, lamp: { u: 0.41, w: 80, h: 90 }, tank: { u: 0.555, w: 82, h: 130 }, stove: { u: 0.75, w: 98, h: 112 }, lock: { u: 0.925, w: 74, h: 262 } };
/** the middle of a part in a loading space of length L */
export const partX = (k: PartKind, L: number = VAN.L) => 26 + (L - 36) * PARTS[k].u;
const windowsOf = (...xs: Array<[number, number]>): ActivityWindow[] => xs.map(([from, to]) => ({ from, to }));
const swapFits = (out: string[], n: SwapAt, size: number, max: number, where: string) => { fits(out, n.name, size, max, where); if (n.then) fits(out, n.then.name, size, max, where); };

// ── the pile of code (LoopPile, PileToCamper) ────────────────────────────────────────────────────────────
export type BlockIcon = 'loop' | 'files' | 'ask' | 'chat' | 'session' | 'own';
export type PileBlock = { icon: BlockIcon; name: string; lines: number };
export const PILE = { gap: 6, small: 72, big: 98, size: 46, count: 84 } as const;
export const blockH = (b: { icon: BlockIcon }) => (b.icon === 'loop' ? PILE.small : PILE.big);
/** the middle of block i in a pile that stands on the road, when only the blocks in `there` are left (0..1 each) */
export const pileY = (blocks: readonly PileBlock[], i: number, there: (j: number) => number = () => 1): number => ROAD - 6 - blockH(blocks[i]) / 2 - blocks.slice(0, i).reduce((a, b, j) => a + (blockH(b) + PILE.gap) * there(j), 0);
export const sumLines = (xs: ReadonlyArray<{ lines: number }>) => xs.reduce((a, b) => a + b.lines, 0);
/** "6000" → "6,000" */
export const withComma = (n: number): string => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ',');
const blockFits = (out: string[], b: PileBlock, w: number) => fits(out, b.name, PILE.size, w - 130, 'on its block');

// ── LoopPile ─────────────────────────────────────────────────────────────────────────────────────────────
export type LoopPileProps = Band & {
  dev: { at: number }; agent: { at: number }; bug: { at: number; okAt: number }; again: { at: number; okAt: number };
  blocks: Array<PileBlock & { at: number }>; unit: string; boss: { at: number; text: string; textAt: number; until: number }; days: TextAtK[]; wonderAt: number;
};
export const HOOK = { dev: 226, boss: 520, agent: 880, bug: 1082, cal: { x: 980, y: 286, w: 270, h: 232 }, pile: { x: 1270, w: 554 }, count: 176 } as const;
/** lines of code on frame f: every block counts up while it lands */
export const linesAt = (blocks: ReadonlyArray<{ lines: number; at: number }>, f: number, len = 24): number => Math.round(blocks.reduce((a, b) => a + b.lines * clamp01((f - b.at) / len), 0));
export const loopPileProblems = (p: LoopPileProps, expect?: { start?: number; lines?: number }): string[] => {
  const out: string[] = []; for (const b of p.blocks) blockFits(out, b, HOOK.pile.w); if (p.blocks[0]?.icon !== 'loop') out.push('the loop must be the first block'); for (const d of p.days) fits(out, d.text, 58, HOOK.cal.w - 30, 'on the calendar'); fits(out, p.boss.text, 50, 380, 'in the bubble'); fits(out, `${withComma(sumLines(p.blocks))} ${p.unit}`, 62, 700, 'over the pile');
  const n = sumLines(p.blocks), first = p.blocks[0]?.lines; if (expect?.lines !== undefined && expect.lines !== n) out.push(`expect lines: ${expect.lines}, it is ${n}`); if (expect?.start !== undefined && expect.start !== first) out.push(`expect start: ${expect.start}, it is ${first}`);
  order(out, 'LoopPile', [['the developer', p.dev.at], ['the agent', p.agent.at], ['the bug', p.bug.at], ...p.blocks.slice(0, 1).map((b): [string, number] => [`"${b.name}"`, b.at]), ['the first ✓', p.bug.okAt], ['the boss', p.boss.at], ['the question of the boss', p.boss.textAt], ...p.blocks.slice(1).map((b): [string, number] => [`"${b.name}"`, b.at]), ['the same bug again', p.again.at], ['its ✓', p.again.okAt], ['the question', p.wonderAt]]); order(out, 'LoopPile', p.days.map((d): [string, number] => [`"${d.text}"`, d.at])); return [...out, ...bandProblems('LoopPile', p.tags, p.chips)];
};
export const loopPileWindows = (p: LoopPileProps): ActivityWindow[] => frameWindows(p, 30);

// ── VanSummer ────────────────────────────────────────────────────────────────────────────────────────────
export type VanSummerProps = Band & {
  you: { at: number; wishAt: number }; van: { at: number; okAt: number }; sleepAt: number; parts: Array<{ kind: PartKind; at: number }>; funAt: number; autumn: { at: number; until: number }; lostAt: number;
  next: { at: number; inAt: number; checks: number[] }; foodAt: number; road: { sign: string; at: number }; goAt: number; morningAt: number;
};
export const STREET = { s: 0.92, van: 64, camper: 1046, you: 958, sign: 941, house: 1500, thought: { x: 958, y: 262 } } as const;
export const summerProblems = (p: VanSummerProps): string[] => {
  const out: string[] = []; if (new Set(p.parts.map((x) => x.kind)).size !== 5) out.push('five different parts'); if (p.next.checks.length !== 3) out.push('three ✓ in the camper'); fits(out, p.road.sign, 40, 164, 'on the road sign');
  order(out, 'VanSummer', [['you', p.you.at], ['the wish', p.you.wishAt], ['the van', p.van.at], ['its ✓', p.van.okAt], ['the missing bed', p.sleepAt], ...p.parts.map((x): [string, number] => [`the ${x.kind}`, x.at]), ['the fun', p.funAt], ['the autumn', p.autumn.at], ['the lost wish', p.lostAt], ['next door', p.next.at], ['the camper', p.next.inAt], ...p.next.checks.map((a, i): [string, number] => [`✓ ${i + 1}`, a]), ['the food', p.foodAt], ['the road', p.road.at], ['the start', p.goAt], ['the morning', p.morningAt]]); return [...out, ...bandProblems('VanSummer', p.tags, p.chips)];
};
export const summerWindows = (p: VanSummerProps): ActivityWindow[] => [...frameWindows(p, 30), ...windowsOf([p.autumn.at, p.autumn.until], [p.goAt, p.goAt + 80])];

// ── VanNames ─────────────────────────────────────────────────────────────────────────────────────────────
export type VanNamesProps = Band & { van: SwapAt; camper: SwapAt; screwsAt: number; engine: TextAtK; library: { at: number; langs: TextAtK[] } };
export const namesProblems = (p: VanNamesProps): string[] => {
  const out: string[] = []; for (const n of [p.van, p.camper]) { swapFits(out, n, 52, 800, 'under the vehicle'); if (!n.then) out.push(`"${n.name}" needs its real name`); } fits(out, p.engine.text, 46, 700, 'over the engine'); if (p.library.langs.length !== 2) out.push('two languages'); for (const l of p.library.langs) fits(out, l.text, 40, 230, 'on the book');
  order(out, 'VanNames', [['the van', p.van.at], ['its real name', p.van.then?.at], ['the screws', p.screwsAt], ['the real name of the camper', p.camper.then?.at], ['the engine', p.engine.at], ['the library', p.library.at], ...p.library.langs.map((l): [string, number] => [l.text, l.at])]); return [...out, ...bandProblems('VanNames', p.tags, p.chips)];
};
export const namesWindows = (p: VanNamesProps): ActivityWindow[] => frameWindows(p, 30);

// ── CamperInside ─────────────────────────────────────────────────────────────────────────────────────────
export type RackTool = 'read' | 'search' | 'edit' | 'run' | 'web' | 'files';
export type CamperInsideProps = Band & { at: number; openAt: number; tools: Array<TextAtK & { tool: RackTool }>; loop: TextAtK; permissions: TextAtK; hooks: TextAtK; subagents: TextAtK; sessions: TextAtK & { nextAt: number }; you: TextAtK; bring: TextAtK[] };
export const INSIDE = { L: 860, s: 1.4, x: 104, rack: { xs: [262, 476, 690], y: 326, label: 418 }, hooks: { x: 880, y: 300, label: 418 }, bed: 590, bots: [826, 946], band: 728, size: 40, bring: { x: 1756, w: 236, h: 74, ys: [196, 282, 368] } } as const;
export const insideProblems = (p: CamperInsideProps): string[] => {
  const out: string[] = [], G = INSIDE; if (p.tools.length !== 3 || p.bring.length !== 3) out.push('three tools, three things you bring'); for (const t of p.tools) fits(out, t.text, G.size, 220, 'under its tool'); for (const [t, w] of [[p.loop, 240], [p.permissions, 262], [p.hooks, 190], [p.subagents, 240], [p.sessions, 280], [p.you, 170]] as const) fits(out, t.text, G.size, w, 'in the camper'); for (const b of p.bring) fits(out, b.text, G.size, G.bring.w - 24, 'on its card');
  order(out, 'CamperInside', [['the camper', p.at], ['the open wall', p.openAt], ...[...p.tools, p.loop, p.permissions, p.hooks, p.subagents, p.sessions].map((t): [string, number] => [`"${t.text}"`, t.at]), ['tomorrow', p.sessions.nextAt], ['you', p.you.at], ...p.bring.map((t): [string, number] => [`"${t.text}"`, t.at])]); return [...out, ...bandProblems('CamperInside', p.tags, p.chips)];
};
export const insideWindows = (p: CamperInsideProps): ActivityWindow[] => frameWindows(p, 30);

// ── PileToCamper ─────────────────────────────────────────────────────────────────────────────────────────
export type PileToCamperProps = Band & {
  at: number; unit: string; /** `part` = what the block really was, `see_at` = this part lights up, `link_at` = a thread from the block to it */ blocks: Array<PileBlock & { part?: PartKind; seeAt?: number; linkAt?: number }>;
  usefulAt: number; same: TextAtK; camper: NameAt; go: { at: number; until: number }; stay: { at: number; growAt: number; lines: string[] };
};
export const SOLVE = { pile: { x: 96, w: 520 }, camper: { x: 776, s: 1.23 }, count: 178, big: { x: 96, w: 600, h: 236, size: 60 } } as const;
/** 0..1: how much of block i is still in the pile; the blocks leave from the top, one after the other, and "own" stays */
export const leftAt = (p: Pick<PileToCamperProps, 'blocks' | 'go'>, i: number, f: number): number => { if (p.blocks[i].icon === 'own') return 1; const movers = p.blocks.map((b, j) => (b.icon === 'own' ? -1 : j)).filter((j) => j >= 0).reverse(), n = movers.indexOf(i), step = (p.go.until - p.go.at) / movers.length; return 1 - clamp01((f - p.go.at - n * step) / step); };
export const pileLinesAt = (p: Pick<PileToCamperProps, 'blocks' | 'go'>, f: number): number => Math.round(p.blocks.reduce((a, b, i) => a + b.lines * leftAt(p, i, f), 0));
export const solveProblems = (p: PileToCamperProps, expect?: { lines?: number; left?: number }): string[] => {
  const out: string[] = [], own = p.blocks.filter((b) => b.icon === 'own'), linked = p.blocks.filter((b) => b.linkAt !== undefined); for (const b of p.blocks) blockFits(out, b, SOLVE.pile.w); if (own.length !== 1) out.push('exactly one block is your own'); if (own[0]?.part) out.push('your own block is no part of the camper'); for (const b of linked) if (!b.part || b.seeAt === undefined) out.push(`"${b.name}" needs its part and the word for it`); if (new Set(linked.map((b) => b.part)).size !== linked.length) out.push('two blocks are the same part');
  for (const l of p.stay.lines) fits(out, l, SOLVE.big.size, SOLVE.big.w - 60, 'on the last block'); fits(out, p.camper.name, 56, 900, 'over the camper'); fits(out, `${withComma(sumLines(p.blocks))} ${p.unit}`, 62, 640, 'over the pile'); if (p.go.until <= p.go.at) out.push('the pile needs time to go');
  const n = pileLinesAt(p, 0), left = pileLinesAt(p, p.stay.at + 9999); if (expect?.lines !== undefined && expect.lines !== n) out.push(`expect lines: ${expect.lines}, it is ${n}`); if (expect?.left !== undefined && expect.left !== left) out.push(`expect left: ${expect.left}, it is ${left}`);
  order(out, 'PileToCamper', [['the pile', p.at], ...[...linked].sort((a, b) => a.seeAt! - b.seeAt!).map((b): [string, number] => [`the ${b.part}`, b.seeAt!]), ...[...linked].sort((a, b) => a.linkAt! - b.linkAt!).map((b): [string, number] => [`"${b.name}"`, b.linkAt!]), ['the praise', p.usefulAt], ['the same bugs', p.same.at], ['the camper', p.camper.at], ['the pile goes', p.go.at], ['the pile is gone', p.go.until], ['what stays', p.stay.at], ['its text', p.stay.growAt]]); return [...out, ...bandProblems('PileToCamper', p.tags, p.chips)];
};
export const solveWindows = (p: PileToCamperProps): ActivityWindow[] => [...frameWindows(p, 30), { from: p.go.at, to: p.go.until + 20 }];

// ── CamperCode ───────────────────────────────────────────────────────────────────────────────────────────
export type CamperCodeProps = Band & {
  lines: string[]; /** the first line of the second part (the call), counted from 1 */ split: number; codeAt: number; focus: Array<{ at: number; lines: number[] }>; optionsAt: number; job: TextAtK; opts: TextAtK; tools: Array<{ tool: RackTool; name: string; code: string; at: number }>; away: { tool: RackTool; name: string; at: number };
  allowed: TextAtK; ask: { at: number; text: string; noAt: number }; dark: { at: number }; fences: Array<TextAtK>; call: { at: number }; ends: { doneAt: number; stopAt: number; done: string; stop: string }; note: TextAtK;
};
export const CCODE = { top: { x: 96, y: 160, w: 1130, pad: 26 }, call: { x: 96, y: 160, w: 1728, pad: 26 }, sizes: [44, 42, 40, 38], lineH: 1.42, van: { L: 400, s: 0.84, x: 1262 }, rack: { xs: [113, 287], ys: [-396, -240], s: 0.84 } } as const;
export const ccodeFit = (lines: string[], w: number, width: (t: string, s: number) => number) => CCODE.sizes.find((s) => lines.every((l) => width(l, s) <= w - 74));
const listIn = (lines: string[], key: string): string[] => { const l = lines.find((x) => new RegExp(`^\\s*${key}=`).test(x)); return l ? [...l.matchAll(/"([^"]+)"/g)].map((m) => m[1]) : []; };
const numberIn = (lines: string[], key: string): number | undefined => { const m = lines.join('\n').match(new RegExp(`\\b${key}=([\\d.]+)`)); return m ? Number(m[1]) : undefined; };
/** what the code says: the tools that are there, the ones that run without asking, the two limits */
export const readOptions = (lines: string[]) => ({ tools: listIn(lines, 'tools'), allowed: listIn(lines, 'allowed_tools'), turns: numberIn(lines, 'max_turns'), dollars: numberIn(lines, 'max_budget_usd') });
export const ccodeProblems = (p: CamperCodeProps, width: (t: string, s: number) => number): string[] => {
  const out: string[] = [], a = p.lines.slice(0, p.split - 1), b = p.lines.slice(p.split - 1), o = readOptions(p.lines); if (p.lines.length > 16 || a.length > 9 || b.length > 9) out.push('at most 9 lines in each part'); if (ccodeFit(a, CCODE.top.w, width) === undefined || ccodeFit(b, CCODE.call.w, width) === undefined) out.push('a line of code is too long for the panel'); for (const k of p.focus) for (const n of k.lines) if (!p.lines[n - 1]) out.push(`there is no line ${n}`);
  if (p.tools.map((t) => t.code).join() !== o.tools.join()) out.push(`the rack has ${p.tools.map((t) => t.code).join(', ')}, the code has ${o.tools.join(', ')}`); for (const t of p.tools) if (!o.allowed.includes(t.code)) out.push(`"${t.code}" is not in allowed_tools, so it does not run without asking`); if (!p.lines.some((l) => l.includes('permission_mode="dontAsk"'))) out.push('without permission_mode="dontAsk" nothing is refused');
  if (p.fences.length !== 2 || !p.fences[0].text.includes(String(o.turns)) || !p.fences[1].text.includes(`$${o.dollars}`)) out.push(`the fences must say ${o.turns} and $${o.dollars}`); for (const t of [...p.tools, p.away]) fits(out, t.name, 32, 156, 'under its tool'); fits(out, p.allowed.text, 44, 580, 'over the tools'); fits(out, p.ask.text, 42, 320, 'on the request'); for (const x of p.fences) fits(out, x.text, 42, 258, 'on its fence'); for (const t of [p.job.text, p.opts.text]) fits(out, t, 46, 300, 'on its card'); for (const t of [p.ends.done, p.ends.stop]) fits(out, t, 50, 300, 'on the sign'); fits(out, p.note.text, 40, 420, 'beside the code');
  order(out, 'CamperCode', p.focus.map((k, i): [string, number] => [`focus ${i + 1}`, k.at])); order(out, 'CamperCode', [['the code', p.codeAt], ['the job', p.job.at], ['the options', p.opts.at], ['the options in full', p.optionsAt], ...p.tools.map((t): [string, number] => [t.name, t.at]), [p.away.name, p.away.at], ['the allowed tools', p.allowed.at], ['the request', p.ask.at], ['its ✗', p.ask.noAt], ['the empty chair', p.dark.at], ...p.fences.map((x): [string, number] => [`"${x.text}"`, x.at]), ['the call', p.call.at], ['the good end', p.ends.doneAt], ['the early end', p.ends.stopAt], ['the note', p.note.at]]); return [...out, ...bandProblems('CamperCode', p.tags, p.chips)];
};
export const ccodeWindows = (p: CamperCodeProps): ActivityWindow[] => frameWindows(p, 30);

// ── ThreeRides ───────────────────────────────────────────────────────────────────────────────────────────
export type RideKind = 'van' | 'camper' | 'bus';
export type ThreeRidesProps = Band & { rides: Array<{ kind: RideKind; sign: string; at: number; name: string; nameAt: number; ask: { lines: string[]; at: number }; pickAt: number }>; relaxAt: number; runs: TextAtK[]; api: TextAtK; askAt: number; home: TextAtK; safe: TextAtK };
export const RIDES = { xs: [344, 960, 1576], y: 740, s: 0.76, L: 370, card: { w: 556, h: 152, y: 156, size: 44 }, sign: 48, name: 56 } as const;
export const ridesProblems = (p: ThreeRidesProps): string[] => {
  const out: string[] = [], G = RIDES; if (p.rides.map((r) => r.kind).join() !== 'van,camper,bus') out.push('three vehicles: van, camper, bus'); for (const r of p.rides) { fits(out, r.sign, G.sign, 400, 'under its vehicle'); fits(out, r.name, G.name, 560, 'under its vehicle'); if (r.ask.lines.length > 2) out.push('a question has at most two lines'); for (const l of r.ask.lines) fits(out, l, G.card.size, G.card.w - 40, 'on its card'); } if (p.runs.length !== 2) out.push('two things that run for you'); for (const t of p.runs) fits(out, t.text, 35, 260, 'over the bus'); fits(out, p.api.text, 40, 276, 'over the bus'); fits(out, p.home.text, 50, 560, 'under the screen'); fits(out, p.safe.text, 50, 340, 'on the sign');
  const bus = p.rides[2]; order(out, 'ThreeRides', [['the bus', bus?.at], ['the seat', p.relaxAt], ['its name', bus?.nameAt], ...p.runs.map((t): [string, number] => [`"${t.text}"`, t.at]), ['the API', p.api.at], ['the questions', p.askAt], ...p.rides.flatMap((r): Array<[string, number]> => [[`question "${r.ask.lines[0]}"`, r.ask.at], [`answer "${r.name}"`, r.pickAt]]), ['your computer', p.home.at], ['the fence', p.safe.at]]); return [...out, ...bandProblems('ThreeRides', p.tags, p.chips)];
};
export const ridesWindows = (p: ThreeRidesProps): ActivityWindow[] => frameWindows(p, 30);

// ── CamperSea ────────────────────────────────────────────────────────────────────────────────────────────
export type CamperSeaProps = Band & { at: number; count: { n: number; text: string; at: number; until: number }; you: { at: number }; okAt: number };
export const BEACH = { y: 470, beach: 700, van: 836, card: { x: 1000, y: 150, w: 760, h: 132 }, you: 600 } as const;
export const campProblems = (p: CamperSeaProps): string[] => { const out: string[] = []; if (interWidth(p.count.text, 56, 700) + interWidth(String(p.count.n), 96, 700) > BEACH.card.w - 200) out.push(`"${p.count.text}" does not fit on the card: shorten it`); order(out, 'CamperSea', [['the camper', p.at], ['the count', p.count.at], ['you', p.you.at], ['the ✓', p.okAt]]); order(out, 'CamperSea', [['the count', p.count.at], ['the end of the count', p.count.until]]); return [...out, ...bandProblems('CamperSea', p.tags, p.chips)]; };
export const campWindows = (p: CamperSeaProps): ActivityWindow[] => frameWindows(p, 30);
/** from a to b, with a soft start and a soft stop */
export const glide = (a: number, b: number, t: number) => { const u = clamp01(t); return lerp(a, b, u * u * (3 - 2 * u)); };
/** the head of the driver, in the van's coordinates */
export const cabX = (L: number) => L + 76;

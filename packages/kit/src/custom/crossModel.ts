// Lesson 5.5: hooks. A long sad letter and a rule in the prompt; a railroad crossing with a sign and one with a barrier; their real names; a scale that tips; the check in code; the place in front of the tool; three posts along a road; a dirt road around the barrier; a gift on a car.
// No React. Where a car is, where the train is, whether somebody stands on the rails, what the limit in the code is: all computed here.
import { bandProblems, lerp, type MemoryTag, type NameChip } from './flowShared';
import { clamp01, fits, frameWindows, mono, order, type TextAtK } from './keyModel';
import type { SwapAt } from './newsModel';
import { EASE, ramp } from '../fixtures/Polish';
import { monoWidth } from '../theme/textWidth';
import type { ActivityWindow } from './timeline';

type Band = { tags: MemoryTag[]; chips: NameChip[] };

// ── a crossing seen from behind the cars ─────────────────────────────────────────────────────────────────
/** the height of the rails in the frame */
export const RAIL = 547;
/** a crossing in its own coordinates: x = 0 is the middle of the road, y = 0 the rails; the road runs away from us up to the horizon */
export const XING = { horizon: -117, stop: 323, post: 268, pivot: 218, arm: 43, base: 176, len: 446, up: 62, plate: 0.86, sign: { x: 505, w: 400, y0: -240, y1: -64, base: 200, size: 48 }, box: { x: 336, y: -52, w: 300, h: 176, size: 50 } } as const;
/** half the width of the road at the height y */
export const roadHalf = (y: number) => 26 + 0.606 * (y - XING.horizon);
const NEAR = roadHalf(XING.stop);
/** a car has the size z: 1 at the stop line, smaller further away. Its wheels stand at this height */
export const depthY = (z: number) => (z * NEAR - 26) / 0.606 + XING.horizon;
export const RAILS_Z = roadHalf(0) / NEAR;
export type Drive = { at: number; until: number; to: 'stop' | 'over' };
const Z = { start: 3.6, stop: 1, over: 0.1 } as const;
/** the size of a car on frame f; it slows down in front of the line and starts softly */
export const driveZ = (moves: readonly Drive[], f: number): number => { let z: number = Z.start; for (const m of moves) { if (f <= m.at) break; const t = clamp01((f - m.at) / Math.max(1, m.until - m.at)), e = m.to === 'stop' ? 1 - (1 - t) ** 3 : t * t * (3 - 2 * t); z = Math.exp(lerp(Math.log(z), Math.log(Z[m.to]), e)); } return z; };
/** is any part of the car between the outer rails? */
export const onRails = (z: number) => z < RAILS_Z * 1.16 && z > RAILS_Z * 0.8;
export type TrainRun = { at: number; until: number };
export const TRAIN = { loco: 400, coach: 440, coaches: 5, gap: 10, h: 196 } as const;
export const TRAIN_LEN = TRAIN.loco + TRAIN.coaches * (TRAIN.coach + TRAIN.gap);
/** the nose of a train that goes from left to right through the frame */
export const trainNose = (t: TrainRun, f: number) => lerp(-260, 1920 + TRAIN_LEN + 60, (f - t.at) / Math.max(1, t.until - t.at));
/** does the train stand on the road at cx? */
export const trainOn = (t: TrainRun, cx: number, f: number, half = roadHalf(0)): boolean => { if (f < t.at || f > t.until) return false; const n = trainNose(t, f); return n > cx - half && n - TRAIN_LEN < cx + half; };
/** the first frame on which the train reaches the road at cx */
export const trainAt = (t: TrainRun, cx: number, half = roadHalf(0)): number => Math.ceil(t.at + ((cx - half + 260) / (1920 + TRAIN_LEN + 320)) * (t.until - t.at));
/** the last frame on which the car stands on the rails, or undefined */
export const leavesRails = (moves: readonly Drive[]): number | undefined => { let last: number | undefined; for (const m of moves) for (let f = m.at; f <= m.until; f++) if (onRails(driveZ(moves, f))) last = f; return last; };
/** nobody may stand on the rails when the train is there */
export const crash = (moves: readonly Drive[], trains: readonly TrainRun[], cx: number): number | undefined => { for (const t of trains) for (let f = t.at; f <= t.until; f++) if (trainOn(t, cx, f) && onRails(driveZ(moves, f))) return f; return undefined; };
/** "$900" → 900; "refund $900" → 900 */
export const dollarsIn = (t: string): number | undefined => { const m = /\$\s?([\d,]+)/.exec(t); return m ? Number(m[1].replace(/,/g, '')) : undefined; };
/** what the barrier says: no above the limit, yes up to it */
export const allowed = (amount: number, limit: number) => amount <= limit;
const windowsOf = (...xs: Array<[number, number]>): ActivityWindow[] => xs.map(([from, to]) => ({ from, to }));
const swapFits = (out: string[], n: SwapAt, size: number, max: number, where: string) => { fits(out, n.name, size, max, where); if (n.then) fits(out, n.then.name, size, max, where); };
const signFits = (out: string[], lines: readonly string[]) => { for (const l of lines) fits(out, l, XING.sign.size, XING.sign.w - 30, 'on the road sign'); };

// ── SadLetter ────────────────────────────────────────────────────────────────────────────────────────────
export type SadLetterProps = Band & {
  at: number; claude: { at: number }; person: { at: number }; rule: { title: string; lines: string[]; at: number; capsAt: number }; month: { at: number; until: number; text: string; textAt: number };
  letter: { at: number; giftAt: number; partyAt: number; party: string; said: string[]; saidAt: number }; paid: { text: string; at: number }; ruleAt: number; readAt: number; wonderAt: number;
};
export const LETTER = { floor: 876, rule: { x: 96, y: 150, w: 590, h: 330, title: 40, size: 58 }, month: { x: 740, y: 164, w: 440, h: 300, cols: 7, rows: 3 }, bot: { x: 724, s: 0.94 }, person: { x: 1056, s: 0.78 }, sheet: { x: 1248, y: 150, w: 560, h: 716, size: 44 }, paid: { x: 96, y: 674, w: 440, h: 150, size: 62 } } as const;
export const ticksAt = (m: { at: number; until: number }, f: number) => Math.floor(21 * clamp01((f - m.at) / Math.max(1, m.until - m.at)) + 1e-6);
export const sadProblems = (p: SadLetterProps): string[] => {
  const out: string[] = [], L = LETTER; fits(out, p.rule.title, L.rule.title, L.rule.w - 60, 'over the rule'); for (const l of p.rule.lines) { fits(out, l, L.rule.size, L.rule.w - 50, 'on the prompt sheet'); if (l !== l.toUpperCase()) out.push(`"${l}": the rule stands in capital letters`); } for (const l of p.letter.said) fits(out, l, L.sheet.size, L.sheet.w - 70, 'in the letter'); fits(out, p.letter.party, 40, 240, 'beside the cake'); fits(out, p.paid.text, L.paid.size, L.paid.w - 90, 'on the paid card'); fits(out, p.month.text, 36, L.month.w - 236, 'on top of the calendar');
  const max = dollarsIn(p.rule.lines.join(' ')), sum = dollarsIn(p.paid.text); if (max === undefined || sum === undefined || allowed(sum, max)) out.push('the amount must break the rule on the sheet');
  order(out, 'SadLetter', [['the shop', p.at], ['Claude', p.claude.at], ['the rule', p.rule.at], ['the person', p.person.at], ['the calendar', p.month.at], ['its last tick', p.month.until], ['the letter', p.letter.at], ['the gift', p.letter.giftAt], ['the party', p.letter.partyAt], ['the manager', p.letter.saidAt], ['the money', p.paid.at], ['the rule again', p.ruleAt], ['read', p.readAt], ['the question', p.wonderAt]]); return [...out, ...bandProblems('SadLetter', p.tags, p.chips)];
};
export const letterWindows = (p: SadLetterProps): ActivityWindow[] => [...frameWindows(p, 30), ...windowsOf([p.month.at, p.month.until], [p.paid.at, p.paid.at + 90])];

// ── TwoCrossings ─────────────────────────────────────────────────────────────────────────────────────────
export type DriverKind = 'late' | 'tired' | 'sure';
export type TwoCrossingsProps = Band & {
  at: number; railsAt: number; sign: { lines: string[]; at: number }; good: { at: number; stopAt: number; okAt: number; goAt: number }; drivers: Array<TextAtK & { kind: DriverKind }>; slip: { at: number; stopAt: number; goAt: number; failAt: number }; trains: TrainRun[];
  panAt: number; barrier: { at: number; lightAt: number; blinkAt: number; downAt: number }; car: { at: number; stopAt: number }; excuses: Array<TextAtK & { until: number }>; okAt: number; bothAt: number;
};
export const PAN = 54;
export const goodMoves = (p: Pick<TwoCrossingsProps, 'good'>): Drive[] => [{ at: p.good.at, until: p.good.stopAt, to: 'stop' }, { at: p.good.goAt, until: p.good.goAt + 46, to: 'over' }];
export const slipMoves = (p: Pick<TwoCrossingsProps, 'slip'>): Drive[] => [{ at: p.slip.at, until: p.slip.stopAt, to: 'stop' }, { at: p.slip.goAt, until: p.slip.goAt + 34, to: 'over' }];
export const crossingsProblems = (p: TwoCrossingsProps): string[] => {
  const out: string[] = []; signFits(out, p.sign.lines); for (const d of p.drivers) fits(out, d.text, 42, 300, 'under the driver'); for (const e of p.excuses) fits(out, e.text, 46, 440, 'in the bubble'); if (p.trains.length !== 3) return [...out, 'three trains: one for the good driver, one for the bad one, one at the barrier'];
  order(out, 'TwoCrossings', [['the road', p.at], ['the rails', p.railsAt], ['the sign', p.sign.at], ['the ✓', p.good.okAt], ...p.drivers.map((d): [string, number] => [`"${d.text}"`, d.at]), ['the start of the bad driver', p.slip.goAt], ['the ✗', p.slip.failAt], ['the next crossing', p.panAt], ['the barrier', p.barrier.at], ['the light of the train', p.barrier.lightAt], ['the lights', p.barrier.blinkAt], ['the arm', p.barrier.downAt], ...p.excuses.map((d): [string, number] => [`"${d.text}"`, d.at]), ['the comparison', p.bothAt]]);
  const [a, b, c] = p.trains, good = goodMoves(p), slip = slipMoves(p), hit = crash(good, [a, b], 960) ?? crash(slip, [a, b], 960); if (hit !== undefined) out.push(`a car stands on the rails when the train is there (f${hit})`);
  if (p.good.goAt < a.at) out.push('the good driver waits for the train'); const left = leavesRails(slip), nose = trainAt(b, 960); if (left !== undefined && nose - left > 50) out.push(`the bad driver has ${nose - left} frames left: that is not close`);
  if (p.barrier.downAt + 30 > trainAt(c, 960)) out.push('the arm must be down before the train is there'); if (p.panAt + PAN > c.at + 40) out.push('the third train comes while the camera still moves'); return [...out, ...bandProblems('TwoCrossings', p.tags, p.chips)];
};
export const crossingsWindows = (p: TwoCrossingsProps): ActivityWindow[] => [...frameWindows(p, 30), ...p.trains.map((t) => ({ from: t.at, to: t.until })), ...windowsOf([p.good.at, p.good.stopAt], [p.slip.at, p.slip.stopAt], [p.panAt, p.panAt + PAN])];

// ── SignOrGate ───────────────────────────────────────────────────────────────────────────────────────────
export type SignOrGateProps = Band & {
  at: number; sign: SwapAt & { lines: string[]; thenLines: string[] }; please: TextAtK; reader: { at: number; stopAt: number; okAt: number }; crowdAt: number; story: { at: number; pushAt: number };
  gate: SwapAt; own: TextAtK; tool: { name: string; at: number }; car: { text: string; at: number; stopAt: number }; beforeAt: number; look: { at: number; limit: string }; noAt: number; plea: TextAtK; holdAt: number;
};
export const NAMES = { s: 0.78, left: 462, right: 1318, plate: { y: 142, w: 400, h: 128, size: 60, gist: 40 }, car: 58 } as const;
export const namesProblems = (p: SignOrGateProps): string[] => {
  const out: string[] = []; signFits(out, p.sign.lines); signFits(out, p.sign.thenLines); for (const n of [p.sign, p.gate]) { swapFits(out, n, NAMES.plate.size, NAMES.plate.w - 40, 'on the plate'); if (!n.then) out.push(`"${n.name}" needs its real name`); } for (const g of [p.please, p.own]) fits(out, g.text, NAMES.plate.gist, NAMES.plate.w - 40, 'on the plate'); for (const w of p.car.text.split(' ')) fits(out, w, NAMES.car, 240, 'on the car'); fits(out, p.plea.text, 44, 260, 'in the bubble'); fits(out, p.tool.name, 40, 220, 'over the tool');
  const a = dollarsIn(p.car.text), l = dollarsIn(p.look.limit); if (a === undefined || l === undefined || allowed(a, l)) out.push('the barrier says no, so the amount must be above the limit'); const r = dollarsIn(p.sign.thenLines.join(' ')); if (r !== l) out.push(`the sign says ${r}, the barrier ${l}`);
  order(out, 'SignOrGate', [['the road', p.at], ['the prompt', p.sign.then?.at], ['the reader', p.reader.stopAt], ['the ✓', p.reader.okAt], ['the other signs', p.crowdAt], ['the story', p.story.at], ['the push', p.story.pushAt], ['the hook', p.gate.then?.at], ['your code', p.own.at], ['the tool', p.tool.at], ['before', p.beforeAt], ['the look', p.look.at], ['the no', p.noAt], ['the plea', p.plea.at], ['the end', p.holdAt]]); return [...out, ...bandProblems('SignOrGate', p.tags, p.chips)];
};
export const namesWindows = (p: SignOrGateProps): ActivityWindow[] => [...frameWindows(p, 30), ...windowsOf([p.reader.at, p.reader.stopAt], [p.car.at, p.car.stopAt])];

// ── StoryScale ───────────────────────────────────────────────────────────────────────────────────────────
export type StoryScaleProps = Band & {
  at: number; rule: { name: string; text: string; at: number }; story: { name: string; at: number }; words: TextAtK & { until: number }; tipAt: number; paid: TextAtK; move: { text: string; at: number; landAt: number };
  small: { text: string; at: number; stopAt: number; okAt: number }; sorry: TextAtK; big: { text: string; at: number; stopAt: number }; downAt: number; bell: { at: number };
};
export const SCALE = { floor: 876, x: 960, beam: 306, half: 470, hang: 176, tip: 13, cx: 800, desk: 1610, plate: 56 } as const;
/** degrees: small swings first, then it tips to the story */
export const tiltAt = (p: Pick<StoryScaleProps, 'rule' | 'story' | 'tipAt'>, f: number): number => { const r = clamp01((f - p.rule.at - 10) / 20), s = clamp01((f - p.story.at - 10) / 20), swing = Math.max(0, 1 - Math.max(0, f - p.story.at - 30) / 260); return -7 * r + 7 * s + (r > 0 && s >= 1 ? 2.2 * swing * Math.sin((f - p.story.at) / 11) : 0) + SCALE.tip * ramp(f, p.tipAt, 34, EASE.smooth); };
export const smallMoves = (p: Pick<StoryScaleProps, 'small'>): Drive[] => [{ at: p.small.at, until: p.small.stopAt, to: 'stop' }, { at: p.small.okAt, until: p.small.okAt + 44, to: 'over' }];
export const scaleProblems = (p: StoryScaleProps): string[] => {
  const out: string[] = []; for (const [t, w] of [[p.rule.name, 320], [p.story.name, 320], [p.words.text, 360]] as const) fits(out, t, 52, w, 'under the scale'); fits(out, p.rule.text, 56, 284, 'on the rule card'); fits(out, p.paid.text, 62, 300, 'over the story'); fits(out, p.move.text, SCALE.plate, 190, 'on the arm'); fits(out, p.sorry.text, 46, 380, 'in the bubble');
  const l = dollarsIn(p.move.text), s = dollarsIn(p.small.text), b = dollarsIn(p.big.text); if (l === undefined || s === undefined || b === undefined || !allowed(s, l) || allowed(b, l)) out.push('the small amount goes through, the large one does not'); if (dollarsIn(p.rule.text) !== l) out.push('the rule on the scale and the barrier have the same number');
  order(out, 'StoryScale', [['the scale', p.at], ['the rule', p.rule.at], ['the story', p.story.at], ['the words', p.words.at], ['the tip', p.tipAt], ['the money', p.paid.at], ['the number', p.move.at], ['the barrier', p.move.landAt], ['the small car', p.small.at], ['its ✓', p.small.okAt], ['the large car', p.big.at], ['the arm', p.downAt], ['the bell', p.bell.at]]); return [...out, ...bandProblems('StoryScale', p.tags, p.chips)];
};
export const scaleWindows = (p: StoryScaleProps): ActivityWindow[] => [...frameWindows(p, 30), ...windowsOf([p.story.at, p.words.at + 60], [p.small.at, p.small.stopAt], [p.big.at, p.big.stopAt])];

// ── HookCheck, HookHang: the code ────────────────────────────────────────────────────────────────────────
export type CodeFocus = { at: number; lines: number[] };
export const codeFit = (lines: readonly string[], w: number, sizes: readonly number[]) => sizes.find((s) => lines.every((l) => monoWidth(l, s) <= w - 76));
const focusProblems = (out: string[], lines: readonly string[], focus: readonly CodeFocus[]) => { for (const k of focus) for (const n of k.lines) if (!lines[n - 1]) out.push(`there is no line ${n}`); order(out, 'the light', focus.map((k): [string, number] => [`lines ${k.lines.join(', ')}`, k.at])); };
/** the limit, what happens above it, and the reason, read out of the code */
export const readCheck = (lines: readonly string[]) => { const t = lines.join('\n'), at = lines.findIndex((l) => /"permissionDecisionReason"/.test(l)), r = at < 0 ? undefined : /"([^"]+)",?\s*$/.exec(lines[at].replace(/.*"permissionDecisionReason":/, '')) ?? /"([^"]+)"/.exec(lines[at + 1] ?? ''); return { limit: Number(/<=\s*(\d+)/.exec(t)?.[1]), decision: /"permissionDecision":\s*"(\w+)"/.exec(t)?.[1], reason: r?.[1], empty: /return \{\}/.test(t) }; };
export type HookCheckProps = Band & { lines: string[]; at: number; focus: CodeFocus[]; limit: string; big: { text: string; at: number; stopAt: number }; readAt: number; noAt: number; reason: { text: string; at: number }; small: { text: string; at: number; stopAt: number; okAt: number } };
export const CHECK = { code: { x: 96, y: 158, w: 1250, pad: 26 }, sizes: [44, 42, 40, 38, 36], lineH: 1.9, view: { x: 1376, y: 158, w: 448, h: 736, cx: 1572, rail: 420, s: 0.72 } } as const;
export const checkMoves = (c: { at: number; stopAt: number; okAt?: number }): Drive[] => [{ at: c.at, until: c.stopAt, to: 'stop' }, ...(c.okAt !== undefined ? [{ at: c.okAt, until: c.okAt + 44, to: 'over' as const }] : [])];
export const checkProblems = (p: HookCheckProps): string[] => {
  const out: string[] = [], r = readCheck(p.lines); if (p.lines.length > 12) out.push('at most 12 lines'); if (codeFit(p.lines, CHECK.code.w, CHECK.sizes) === undefined) out.push('a line of code is too long for the panel'); focusProblems(out, p.lines, p.focus); fits(out, p.reason.text, 46, 360, 'in the note'); for (const t of [p.big.text, p.small.text]) fits(out, t, 84, 280, 'on the car');
  const l = dollarsIn(p.limit); if (l !== r.limit) out.push(`the picture says ${l}, the code ${r.limit}`); if (r.decision !== 'deny') out.push('the code must return "deny"'); if (!r.empty) out.push('the code needs an empty answer for every other case'); if (!r.reason) out.push('the code needs a reason'); const b = dollarsIn(p.big.text), s = dollarsIn(p.small.text); if (b === undefined || s === undefined || allowed(b, r.limit) || !allowed(s, r.limit)) out.push('the first car is above the limit, the second one is not');
  order(out, 'HookCheck', [['the code', p.at], ['the first car', p.big.at], ['the look', p.readAt], ['the no', p.noAt], ['the reason', p.reason.at], ['the second car', p.small.at], ['its ✓', p.small.okAt]]); return [...out, ...bandProblems('HookCheck', p.tags, p.chips)];
};
export const checkWindows = (p: HookCheckProps): ActivityWindow[] => [...frameWindows(p, 30), ...windowsOf([p.big.at, p.big.stopAt], [p.small.at, p.small.stopAt])];

export type HookHangProps = Band & { lines: string[]; at: number; focus: CodeFocus[]; tool: { name: string; at: number }; gate: { name: string; at: number }; before: TextAtK; car: { text: string; at: number; stopAt: number }; crash: TextAtK; downAt: number };
export const HANG = { code: { x: 96, y: 152, w: 1728, pad: 24 }, sizes: [50, 48, 46, 44], lineH: 1.36, ground: 890, gate: 900, tool: 1600, stop: 496, s: 0.88 } as const;
export const readMatcher = (lines: readonly string[]) => { const t = lines.join('\n'); return { event: /"(PreToolUse|PostToolUse|Stop)"/.exec(t)?.[1], matcher: /matcher="([^"]+)"/.exec(t)?.[1], failure: /on_failure="(\w+)"/.exec(t)?.[1] }; };
export const hangProblems = (p: HookHangProps): string[] => {
  const out: string[] = [], r = readMatcher(p.lines); if (p.lines.length > 5) out.push('at most 5 lines'); if (codeFit(p.lines, HANG.code.w, HANG.sizes) === undefined) out.push('a line of code is too long for the panel'); focusProblems(out, p.lines, p.focus); fits(out, p.tool.name, 46, 250, 'on the tool'); fits(out, p.gate.name, 42, 220, 'over the barrier'); fits(out, p.before.text, 46, 330, 'between barrier and tool'); for (const w of p.car.text.split(' ')) fits(out, w, 48, 210, 'on the car'); fits(out, p.crash.text, 46, 330, 'between barrier and tool');
  if (r.event !== 'PreToolUse') out.push('a barrier before the tool is a PreToolUse hook'); if (!r.matcher?.endsWith(`__${p.tool.name}`)) out.push(`the matcher is ${r.matcher}, the tool in the picture ${p.tool.name}`); if (r.failure !== 'block') out.push('the barrier only stays down with on_failure="block"');
  order(out, 'HookHang', [['the code', p.at], ['the tool', p.tool.at], ['the barrier', p.gate.at], ['before', p.before.at], ['the crash', p.crash.at], ['the arm', p.downAt]]); return [...out, ...bandProblems('HookHang', p.tags, p.chips)];
};
export const hangWindows = (p: HookHangProps): ActivityWindow[] => [...frameWindows(p, 30), ...windowsOf([p.car.at, p.car.stopAt])];

// ── HookPosts ────────────────────────────────────────────────────────────────────────────────────────────
export type PostName = { name: string; code: string; at: number };
export type HookPostsProps = Band & { at: number; car: { text: string }; before: PostName & { okAt: number }; tool: { name: string; goAt: number; doneAt: number }; after: PostName & { rows: string[]; rowAt: number[] }; end: PostName & { goAt: number; list: string[]; checkAt: number[]; openAt: number } };
export const POSTS = { ground: 850, xs: { before: 490, tool: 757, after: 1122, end: 1590 }, start: 185, log: 1082, wait: 1180, plate: { y: 158, w: 400, h: 128, size: 40, code: 36 }, s: 0.78 } as const;
/** the middle of the car: it stops at the barrier, in the tool, at the log, at the gate, and drives out */
export const postsX = (p: HookPostsProps, f: number): number => { const X = POSTS.xs, go = (at: number, len: number) => ramp(f, at, len, EASE.smooth); return POSTS.start + (X.tool - POSTS.start) * go(p.tool.goAt, 44) + (POSTS.log - X.tool) * go(p.tool.doneAt, 34) + (POSTS.wait - POSTS.log) * go(p.end.goAt, 34) + 1000 * go(p.end.openAt + 10, 50); };
export const postsProblems = (p: HookPostsProps): string[] => {
  const out: string[] = []; for (const q of [p.before, p.after, p.end]) { fits(out, q.name, POSTS.plate.size, POSTS.plate.w - 24, 'on the plate'); mono(out, q.code, POSTS.plate.code, POSTS.plate.w - 30, 'on the plate'); } if (p.before.code !== 'PreToolUse' || p.after.code !== 'PostToolUse' || p.end.code !== 'Stop') out.push('the three places are PreToolUse, PostToolUse and Stop'); if (p.after.rows.length !== p.after.rowAt.length || p.end.list.length !== p.end.checkAt.length) out.push('every row and every check needs its time'); for (const r of p.after.rows) fits(out, r, 38, 250, 'in the log'); for (const r of p.end.list) fits(out, r, 38, 200, 'on the list'); fits(out, p.tool.name, 44, 210, 'on the tool'); for (const w of p.car.text.split(' ')) fits(out, w, 48, 210, 'on the car');
  order(out, 'HookPosts', [['the road', p.at], ['before', p.before.at], ['its ✓', p.before.okAt], ['the way to the tool', p.tool.goAt], ['the end of the tool', p.tool.doneAt], ['after', p.after.at], ...p.after.rowAt.map((a, i): [string, number] => [`row ${i + 1}`, a]), ['the way to the end', p.end.goAt], ['the end', p.end.at], ...p.end.checkAt.map((a, i): [string, number] => [`check ${i + 1}`, a]), ['the open gate', p.end.openAt]]); return [...out, ...bandProblems('HookPosts', p.tags, p.chips)];
};
export const postsWindows = (p: HookPostsProps): ActivityWindow[] => frameWindows(p, 40);

// ── SideWay ──────────────────────────────────────────────────────────────────────────────────────────────
export type SideWayProps = Band & {
  at: number; limit: string; car: { text: string; stopAt: number }; ownAt: number; dirt: { name: string; at: number }; find: { at: number; until: number }; fine: TextAtK & { until: number }; failAt: number; second: { at: number; okAt: number }; sign: { lines: string[]; at: number }; why: TextAtK; sure: TextAtK;
};
/** the dirt road leaves the road before the barrier, goes around it on the left, over the rails, and comes back */
export const DIRT = [{ x: -40, y: 300 }, { x: -330, y: 262 }, { x: -470, y: 150 }, { x: -430, y: 0 }, { x: -180, y: -72 }, { x: -20, y: -92 }] as const;
export const SECOND = 0.42; // where the second barrier drops, as a part of the way
/** a point on the dirt road (Catmull-Rom through DIRT), t from 0 to 1 */
export const dirtAt = (t: number): { x: number; y: number } => { const n = DIRT.length - 1, u = clamp01(t) * n, i = Math.min(n - 1, Math.floor(u)), v = u - i, P = (j: number) => DIRT[Math.max(0, Math.min(n, j))], g = (k: 'x' | 'y') => { const [a, b, c, d] = [P(i - 1)[k], P(i)[k], P(i + 1)[k], P(i + 2)[k]]; return 0.5 * (2 * b + (c - a) * v + (2 * a - 5 * b + 4 * c - d) * v * v + (3 * b - a - 3 * c + d) * v ** 3); }; return { x: g('x'), y: g('y') }; };
export const sideProblems = (p: SideWayProps): string[] => {
  const out: string[] = []; signFits(out, p.sign.lines); fits(out, p.dirt.name, 44, 280, 'at the dirt road'); fits(out, p.fine.text, 46, 400, 'in the bubble'); fits(out, p.why.text, 44, 300, 'under the sign'); fits(out, p.sure.text, 44, 320, 'under the barrier'); fits(out, p.car.text, 84, 280, 'on the car'); const a = dollarsIn(p.car.text), l = dollarsIn(p.limit); if (a === undefined || l === undefined || allowed(a, l)) out.push('the car waits, so its amount must be above the limit'); if (dollarsIn(p.sign.lines.join(' ')) !== l) out.push('sign and barrier have the same number');
  order(out, 'SideWay', [['the road', p.at], ['its own road', p.ownAt], ['the dirt road', p.dirt.at], ['the way around', p.find.at], ['the ✗', p.failAt], ['the second barrier', p.second.at], ['its ✓', p.second.okAt], ['the sign', p.sign.at], ['why', p.why.at], ['sure', p.sure.at]]); return [...out, ...bandProblems('SideWay', p.tags, p.chips)];
};
export const sideWindows = (p: SideWayProps): ActivityWindow[] => [...frameWindows(p, 30), ...windowsOf([p.find.at, p.find.until])];

// ── GiftGate ─────────────────────────────────────────────────────────────────────────────────────────────
export type GiftGateProps = Band & { at: number; day: TextAtK; letterAt: number; car: { text: string; then: string; at: number; stopAt: number }; kind: TextAtK & { until: number }; limit: string; downAt: number; train: TrainRun; person: { at: number; smileAt: number }; gift: { at: number; okAt: number } };
/** it stops at the barrier; with the gift on its roof it may go on, slowly, into the distance */
export const giftMoves = (p: Pick<GiftGateProps, 'car' | 'gift'>): Drive[] => [{ at: p.car.at, until: p.car.stopAt, to: 'stop' }, { at: p.gift.okAt + 30, until: p.gift.okAt + 150, to: 'over' }];
export const giftProblems = (p: GiftGateProps): string[] => {
  const out: string[] = []; fits(out, p.day.text, 62, 240, 'on the calendar'); fits(out, p.kind.text, 46, 380, 'in the bubble'); fits(out, p.car.text, 72, 250, 'on the car'); for (const w of p.car.then.split(' ')) fits(out, w, 58, 250, 'on the car'); const a = dollarsIn(p.car.text), l = dollarsIn(p.limit); if (a === undefined || l === undefined || allowed(a, l)) out.push('the barrier comes down, so the amount must be above the limit'); if (p.downAt + 24 > trainAt(p.train, 960)) out.push('the arm must be down before the train is there'); if (crash(giftMoves(p), [p.train], 960) !== undefined) out.push('the car with the gift stands on the rails when the train is there');
  order(out, 'GiftGate', [['the road', p.at], ['the letter', p.letterAt], ['the day', p.day.at], ['the kind words', p.kind.at], ['the arm', p.downAt], ['the person', p.person.at], ['the smile', p.person.smileAt], ['the gift', p.gift.at], ['the ✓', p.gift.okAt]]); return [...out, ...bandProblems('GiftGate', p.tags, p.chips)];
};
export const giftWindows = (p: GiftGateProps): ActivityWindow[] => [...frameWindows(p, 30), ...windowsOf([p.car.at, p.car.stopAt], [p.train.at, p.train.until])];

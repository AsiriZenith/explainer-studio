// Night run, lesson 1.3: RoutePlan, ScratchPaper, PaperPiles, EffortDial, BudgetBar, EffortStairs. What follows from the numbers is computed, stories in the wrong order stop, everything fits.
import { describe, expect, it } from 'vitest';
import { BUDGET, DIAL, LEVELS, PILES, STAIRS, budgetX, dialAngle, dialValue, failing, pileCols, roomFor, sheetsAt, stairTop, stairX, type BudgetBarProps, type DialProps, type PaperPilesProps } from '../src/custom/effortModel';
import { CUSTOM_TIMELINES } from '../src/custom/registry';
import { BIG, HALF, LOW, MAP, PLANS, SHOP, SIDE, STOPS, TEN, clashVan, onRoute } from '../src/custom/routeModel';
import { ANSWER, NEAR, SHEET, WHO, nameLines, sheetType } from '../src/custom/scratchModel';
import { buildEpisode, type BuildInput } from '../src/spec/build';

const input = (spec: Record<string, any>, look = 'night'): BuildInput => ({
  episode: { id: 'claude-course-01-03-x', title: 'X', look: look as never, chapters: [{ no: '01', title: 'Models and cost' }] },
  script: [{ id: 'S01', title: 'S01', chapter: null, audioNone: true, words: 0 }], specs: { S01: { id: 'S01', type: 'custom', duration: 900, captions: 'off', ...spec } }, alignment: null as never, options: { draft: true },
});
const errorsOf = (spec: Record<string, any>, look?: string) => { const r = buildEpisode(input(spec, look)); return r.ok ? '' : r.errors.join('\n'); };
const propsOf = <T,>(spec: Record<string, any>): T => { const r = buildEpisode(input(spec)); if (!r.ok || !r.scenes) throw new Error(r.errors.join('\n')); return r.scenes.scenes[0].custom!.props as T; };
const at = (n: number) => `scene_start @+${n}`;

const P1 = { name: "Leo's plan", seconds: 2, ask_at: at(100), at: at(150), plan: 'clash', mark_at: at(240) }, P2 = { name: "Colleague's plan", seconds: 20, ask_at: at(300), at: at(400), plan: 'good', mark_at: at(450) };
const route = (x: Record<string, any> = {}, e?: any) => ({ custom: 'RoutePlan', ...(e ? { expect: e } : {}), props: { vans_at: at(20), stops_at: at(40), morning_at: at(70), panels: [P1, P2], ...x } });
describe('RoutePlan', () => {
  it('every plan visits all 12 stops once; only the quick one has a van with both 10:00 stops', () => {
    for (const r of Object.values(PLANS)) expect(r.flat().sort((a, b) => a - b)).toEqual(STOPS.map((_, i) => i));
    expect(clashVan(PLANS.clash)).toBe(1);
    expect(clashVan(PLANS.good)).toBe(-1);
    expect(errorsOf(route({}, { clash: [true, false] }))).toBe('');
    expect(errorsOf(route({}, { clash: [false, false] }))).toContain('expect clash: map 1 false, it is true');
  });
  it('a van starts at the shop and stands on its stops', () => {
    for (const r of PLANS.good) { expect(onRoute(r, 0)).toEqual(SHOP); r.forEach((s, i) => { const q = onRoute(r, i + 1); expect(q.x).toBeCloseTo(STOPS[s].x, 6); expect(q.y).toBeCloseTo(STOPS[s].y, 6); }); }
    expect(PLANS.good.filter((r) => r.some((s) => TEN.includes(s))).length).toBe(2);
  });
  it('the maps stay in the frame and above the band', () => {
    for (const m of [BIG, ...HALF, SIDE]) { expect(m.x + MAP.w * m.s).toBeLessThanOrEqual(1824); expect(m.x).toBeGreaterThanOrEqual(96); }
    for (const m of [...HALF, SIDE]) expect(m.y + (MAP.head + MAP.h) * m.s).toBeLessThan(870);
    expect(HALF[0].y + LOW + (MAP.head + MAP.h) * HALF[0].s).toBeLessThan(870);
    expect(HALF[0].x + MAP.w * HALF[0].s).toBeLessThan(HALF[1].x);
  });
  it('stops wrong orders', () => {
    expect(errorsOf(route({ panels: [{ ...P1, mark_at: at(160) }] }))).toContain('before the routes are drawn');
    expect(errorsOf(route({ settings: { at: at(500), values: [1] } }))).toContain('one value per map');
    expect(errorsOf(route({ redo: { from: 'low', to: 'high', turn_at: at(500), at: at(520), mark_at: at(560) } }))).toContain('one map only');
    expect(errorsOf(route(), 'crisp')).toContain('course looks only');
  });
});

const scratch = (x: Record<string, any> = {}) => ({ custom: 'ScratchPaper', props: { who: { kind: 'friend', name: 'A friend', then: { kind: 'model', name: 'Language model', at: at(300) } }, asks: [{ text: '17 × 24 = ?', at: at(10) }], sheets: [{ at: at(40), lines: [{ text: '10 × 24 = 240', at: at(60) }, { text: '7 × 24 = 168', at: at(80), strike_at: at(110) }] }], answers: [{ text: '408', at: at(140), is: 'ok' }], ...x } });
describe('ScratchPaper', () => {
  it('figure, paper and answer stand side by side', () => {
    expect(errorsOf(scratch())).toBe('');
    expect(WHO.x + 165).toBeLessThan(SHEET.x - 40);
    expect(SHEET.x + SHEET.w).toBeLessThan(ANSWER.x);
    expect(ANSWER.x + ANSWER.w).toBeLessThanOrEqual(1824);
    expect(ANSWER.x - NEAR).toBeGreaterThan(WHO.x + 165);
    expect(nameLines('Language model')).toEqual(['Language', 'model']);
  });
  it('short lines are written larger', () => {
    const S = (text: string, n: number) => sheetType({ at: 0, lines: Array.from({ length: n }, () => ({ text, at: 0 })) });
    expect(S('7 × 24', 2).size).toBe(SHEET.max);
    expect(S('a line of 22 letters..', 4).size).toBeLessThan(SHEET.max);
    for (const n of [3, 4]) expect(SHEET.top + (n - 1) * S('x', n).line).toBeLessThan(SHEET.h - 40);
  });
  it('stops text that does not fit and wrong orders', () => {
    expect(errorsOf(scratch({ sheets: [{ at: at(40), lines: [{ text: 'a line that is too wide!', at: at(60) }] }] }))).toContain('does not fit');
    expect(errorsOf(scratch({ sheets: [{ at: at(40), lines: [{ text: 'x', at: at(30) }] }] }))).toContain('before the paper is there');
    expect(errorsOf(scratch({ sheets: [{ at: at(40), lines: [{ text: 'x', at: at(60), strike_at: at(62) }] }] }))).toContain('crossed out before it is written');
    expect(errorsOf(scratch({ sheets: [{ at: at(40) }, { at: at(200) }] }))).toContain('before the sheet before it has gone');
    expect(errorsOf(scratch({ answers: [{ text: '4', at: at(20) }, { text: '5', at: at(60) }] }))).toContain('has gone');
    expect(errorsOf(scratch({ sheets: [{ at: at(40), summary: { at: at(90), lines: ['x'] } }] }))).toContain('after the empty block');
  });
});

const ROW = { q: '2 + 2', at: at(5), sheets: 0, sheets_at: at(60), over: 6, answer: '4', answer_at: at(80) }, ROW2 = { q: '3 vans, 12 stops', at: at(20), sheets: 14, sheets_at: at(100), over: 40, answer: 'Your plan', answer_at: at(150) };
const piles = (x: Record<string, any> = {}, e?: any) => ({ custom: 'PaperPiles', ...(e ? { expect: e } : {}), props: { rows: [ROW, ROW2], bot: { at: at(0) }, ...x } });
describe('PaperPiles', () => {
  it('the pile grows to its number and fits in its row', () => {
    const p = propsOf<PaperPilesProps>(piles());
    expect([90, 120, 140, 300].map((f) => sheetsAt(p.rows[1], f))).toEqual([0, 7, 14, 14]);
    expect(PILES.max * PILES.sheet).toBeLessThan(PILES.h - 62);
    const c = pileCols(p); expect(PILES.q.x + PILES.q.w).toBeLessThan(c.bot - 124); expect(c.bot + 124).toBeLessThan(c.pile - 20); expect(c.pile + PILES.w + 20).toBeLessThan(c.answer);
  });
  it('checks the answers and the order', () => {
    expect(errorsOf(piles({}, { same_answer: true }))).toContain('expect same_answer');
    expect(errorsOf(piles({ rows: [ROW, { ...ROW2, answer_at: at(110) }] }))).toContain('before the thinking has ended');
    expect(errorsOf(piles({ meters: { at: at(10) } }))).toContain('they share a column');
  });
});

const dial = (x: Record<string, any> = {}) => ({ custom: 'EffortDial', props: { name_at: at(20), steps: [30, 45, 60, 75, 90].map(at), moves: [{ to: 'max', at: at(90) }, { to: 'low', at: at(130) }], bars: [{ name: 'thinking', at: at(140) }], ...x } });
describe('EffortDial', () => {
  it('the needle stands on the level it was turned to', () => {
    const p = propsOf<DialProps>(dial());
    expect([0, 90, 90 + DIAL.turn, 130 + DIAL.turn].map((f) => Math.round(dialValue(p, f) * 100) / 100)).toEqual([0, 0, 4, 0]);
    for (let i = 1; i < LEVELS.length; i++) expect(dialAngle(i)).toBeLessThan(dialAngle(i - 1));
  });
  it('stops a needle on a level without a name, and levels out of order', () => {
    expect(errorsOf(dial({ moves: [{ to: 'max', at: at(40) }] }))).toContain('before that level has a name');
    expect(errorsOf(dial({ steps: [30, 45, 40, 75, 90].map(at) }))).toContain('does not come after');
    expect(errorsOf(dial({ not: { text: 'x', at: at(5), until: at(200) } }))).toContain('the bars come before');
  });
});

const budget = (x: Record<string, any> = {}, e?: any) => ({ custom: 'BudgetBar', ...(e ? { expect: e } : {}), props: { limit: 16000, limit_at: at(60), thinking: { tokens: 9000, at: at(5) }, answer: { tokens: 2500, at: at(40) }, paid: { text: 'output tokens', at: at(100) }, small: { limit: 6000, at: at(160), fill_at: at(200), lost_at: at(260) }, ...x } });
describe('BudgetBar', () => {
  it('both parts fit in the first limit, nothing is left in the small one', () => {
    const p = propsOf<BudgetBarProps>(budget({}, { output: 11500, room_small: 0 }));
    expect(budgetX(p, p.limit)).toBe(BUDGET.w);
    expect(roomFor(p, 16000)).toBe(7000);
  });
  it('stops stories that cannot be', () => {
    expect(errorsOf(budget({}, { output: 12000 }))).toContain('it is 11500');
    expect(errorsOf(budget({ small: { limit: 10000, at: at(160), fill_at: at(200), lost_at: at(260) } }))).toContain('still leaves 1000 tokens');
    expect(errorsOf(budget({ answer: { tokens: 8000, at: at(40) } }))).toContain('do not fit in 16000');
  });
});

const stairs = (x: Record<string, any> = {}) => ({ custom: 'EffortStairs', props: { jobs: [{ level: 'medium', text: 'customer chat', at: at(10) }], examples: { count: 30, text: '30 real examples', at: at(20) }, runs: [{ level: 'high', at: at(5), check_at: at(40), good: 30 }, { level: 'medium', at: at(90), check_at: at(120), good: 22 }], ...x } });
describe('EffortStairs', () => {
  it('exactly the examples that did not pass fail', () => {
    for (const good of [0, 22, 29, 30]) expect(failing(30, good).size).toBe(30 - good);
    expect([...failing(30, 22)].every((i) => i >= 0 && i < 30)).toBe(true);
  });
  it('the stairs fill the width and leave room for the examples', () => {
    expect(errorsOf(stairs())).toBe('');
    expect(stairX(4) + STAIRS.w).toBeLessThanOrEqual(1824);
    expect(STAIRS.grid.x + STAIRS.cols * STAIRS.cell).toBeLessThan(stairX(2));
    expect(stairTop(4)).toBeGreaterThan(150);
  });
  it('one step at a time, and every run can be read', () => {
    expect(errorsOf(stairs({ runs: [{ level: 'high', at: at(5) }, { level: 'low', at: at(90) }] }))).toContain('one step at a time');
    expect(errorsOf(stairs({ runs: [{ level: 'high', at: at(5), check_at: at(40), good: 30 }, { level: 'medium', at: at(50) }] }))).toContain('before run 1 can be read');
    expect(errorsOf(stairs({ runs: [{ level: 'high', at: at(5), check_at: at(40), good: 30 }, { level: 'medium', at: at(70) }] }))).toContain('before all examples are checked');
  });
});

it('all six tell the empty-stage lint when something moves', () => {
  for (const [n, s] of Object.entries({ RoutePlan: route(), ScratchPaper: scratch(), PaperPiles: piles(), EffortDial: dial(), BudgetBar: budget(), EffortStairs: stairs() })) expect(CUSTOM_TIMELINES[n](propsOf(s), 30, 900).length).toBeGreaterThan(5);
});

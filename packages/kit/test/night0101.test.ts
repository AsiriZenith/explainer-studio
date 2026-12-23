// Night run, lesson 1.1: TelegraphOffice, TokenSplit, BillStory. Sums are computed, stories in the wrong order stop, everything fits.
import { describe, expect, it } from 'vitest';
import { BILL, SHOP, billDiff } from '../src/custom/billModel';
import { LANE, OFFICE, PILE, SHOW, centsAt, dollarsPerDay, formCents, labelYs, laneTokens, pileOf, savedCents, wholeCents, type TelegraphOfficeProps } from '../src/custom/officeModel';
import { CUSTOM_TIMELINES } from '../src/custom/registry';
import { SPLIT, ratioLayout, splitLayout, tokenCount, wordCount, type TokenSplitProps } from '../src/custom/splitModel';
import { buildEpisode, type BuildInput } from '../src/spec/build';

const input = (spec: Record<string, any>, look = 'night'): BuildInput => ({
  episode: { id: 'claude-course-01-01-x', title: 'X', look: look as never, chapters: [{ no: '01', title: 'Models and cost' }] },
  script: [{ id: 'S01', title: 'S01', chapter: null, audioNone: true, words: 0 }], specs: { S01: { id: 'S01', type: 'custom', duration: 900, captions: 'off', ...spec } }, alignment: null as never, options: { draft: true },
});
const errorsOf = (spec: Record<string, any>, look?: string) => { const r = buildEpisode(input(spec, look)); return r.ok ? '' : r.errors.join('\n'); };
const propsOf = <T,>(spec: Record<string, any>): T => { const r = buildEpisode(input(spec)); if (!r.ok || !r.scenes) throw new Error(r.errors.join('\n')); return r.scenes.scenes[0].custom!.props as T; };
const at = (n: number) => `scene_start @+${n}`;

const PARTS = [{ id: 'question', name: 'question', tokens: 100, at: at(20) }, { id: 'history', name: 'history', tokens: 400, at: at(40) }, { id: 'handbook', name: 'handbook', tokens: 2500, at: at(60) }, { id: 'answer', name: 'answer', tokens: 200, lane: 'out', at: at(120) }];
const office = (x: Record<string, any> = {}, expect_?: any) => ({ custom: 'TelegraphOffice', ...(expect_ ? { expect: expect_ } : {}), props: { office: { sign: 'Claude', claude: true }, meters: { in: { name: 'Input', sub: 'what you send', at: at(5) }, out: { name: 'Output', sub: 'what Claude writes', at: at(8) } }, parts: PARTS, sums: { in: at(100), out: at(150) }, total: { at: at(160) }, day: { requests: 10000, at: at(200), total_at: at(230) },
  cuts: [{ part: 'answer', keep: 0.5, at: at(300), until: at(400), label: 'half the answer', cents_at: at(320), day_at: at(340) }, { part: 'handbook', keep: 0.5, at: at(450), label: 'half the handbook', day_at: at(480) }], ...x } });
describe('TelegraphOffice', () => {
  it('counts the lesson: 3¢ + 1¢ = 4¢, $400 a day, −$50 and −$125', () => {
    const p = propsOf<TelegraphOfficeProps>(office({}, { in_cents: 3, out_cents: 1, total_cents: 4, per_day: 400, saved_per_day: { answer: 50, handbook: 125 } }));
    expect(wholeCents(p)).toBeCloseTo(4, 9);
    expect(savedCents(p, p.cuts[0])).toBeCloseTo(0.5, 9);
    expect(savedCents(p, p.cuts[1])).toBeCloseTo(1.25, 9);
    expect(dollarsPerDay(p, centsAt(p, 370))).toBeCloseTo(350, 6);
    expect(dollarsPerDay(p, centsAt(p, 430))).toBeCloseTo(400, 6);
    expect(dollarsPerDay(p, centsAt(p, 600))).toBeCloseTo(275, 6);
    expect(laneTokens(p, 'in', 50)).toBe(500);
    expect(CUSTOM_TIMELINES.TelegraphOffice(p as never, 30).some((w) => w.from === 450)).toBe(true);
  });
  it('30 sheets fit under the meter, the names stand apart and beside their pile', () => {
    const p = propsOf<TelegraphOfficeProps>(office()), rows = pileOf(p, 'in'), ys = labelYs(p, 'in');
    expect(rows.reduce((s, r) => s + r.n, 0)).toBe(30);
    expect(OFFICE.ground - 30 * PILE.pitch).toBeGreaterThan(SHOW.y + SHOW.h);
    ys.forEach((y, i) => { if (i) expect(ys[i - 1].y - y.y).toBeGreaterThanOrEqual(50); });
    expect(LANE.in.label + PILE.labelW).toBeLessThan(OFFICE.x - 24);
    expect(LANE.out.label + PILE.labelW).toBeLessThanOrEqual(1824);
  });
  it('stops wrong sums, wrong orders and full places', () => {
    expect(errorsOf(office({}, { total_cents: 5 }))).toContain('expect total_cents: 5, it is 4');
    expect(errorsOf(office({}, { saved_per_day: { answer: 60 } }))).toContain('expect saved_per_day answer: 60, it is 50');
    expect(errorsOf(office({ cuts: [{ part: 'question', keep: 0.5, at: at(300), label: 'x' }] }))).toContain('only the last part of a pile');
    expect(errorsOf(office({ cuts: [{ part: 'nobody', keep: 0.5, at: at(300), label: 'x' }] }))).toContain('there is no part "nobody"');
    expect(errorsOf(office({ sheet: 50 }))).toContain('60 sheets, 30 fit');
    expect(errorsOf(office({ wire: true }))).toContain('the wire and the pile');
    expect(errorsOf(office({ office: { sign: 'A very long office name' } }))).toContain('wider than the office');
    expect(errorsOf(office(), 'crisp')).toContain('course looks only');
  });
  const form = (x: Record<string, any> = {}) => ({ custom: 'TelegraphOffice', props: { office: { sign: 'Telegraph office' }, form: { words: ['PLEASE', 'SEND', 'MORE', 'SORBET', 'VERY', 'SOON'], at: at(0), pay_at: at(50), pay_every: 6, strike: { words: [1, 5], at: at(120) }, ...x }, display: { label: 'pay per word', at: at(40) }, wire: true, sends: [at(10)] } });
  it('the form pays word by word, and a word that is struck out is not paid', () => {
    const p = propsOf<TelegraphOfficeProps>(form());
    expect([40, 50, 62, 100, 121, 140].map((f) => formCents(p, f))).toEqual([0, 10, 30, 60, 50, 40]);
    expect(errorsOf(form({ strike: { words: [1], at: at(70) } }))).toContain('before all are paid');
    expect(errorsOf(form({ words: ['TELEGRAPHS', 'EVERYWHERE'], strike: undefined }))).toContain('wider than the form');
    expect(errorsOf(form({ words: ['ONE', 'TWO', 'THREE'], strike: undefined }))).toContain('even number');
  });
});

const PIECES = [{ word: 'Unbelievable', parts: ['Un', 'believ', 'able'], at: at(60) }, { word: '!', glue: true, at: at(90) }, { word: 'The', at: at(30) }, { word: 'sorbet', parts: ['sor', 'bet'], at: at(70) }, { word: 'arrived', at: at(40) }, { word: '.', glue: true, at: at(95) }];
const split = (x: Record<string, any> = {}, e: any = { words: 4, tokens: 9 }) => ({ custom: 'TokenSplit', expect: e, props: { pieces: PIECES, ratio: { at: at(200), words: 100, tokens: 180, tokens_at: at(250), more: { text: 'other languages, code', at: at(330) } }, tags: [{ text: 'a rough guide', at: at(300) }], ...x } });
describe('TokenSplit', () => {
  it('counts words and tokens, and stays inside the frame', () => {
    const p = propsOf<TokenSplitProps>(split()), l = splitLayout(p), all = l.split.flatMap((q) => q.parts);
    expect([wordCount(p), tokenCount(p)]).toEqual([4, 9]);
    all.forEach((t, i) => { if (i) expect(t.x).toBeGreaterThanOrEqual(all[i - 1].x + all[i - 1].w + SPLIT.gap - 0.01); });
    expect(all[0].x).toBeGreaterThanOrEqual(96);
    expect(all.at(-1)!.x + all.at(-1)!.w).toBeLessThanOrEqual(1824);
    const y = ratioLayout(p);
    expect(y.bottom).toBeLessThanOrEqual(y.room);
    expect(y.yB).toBeGreaterThanOrEqual(y.yA + y.hA + SPLIT.rowGap);
  });
  it('stops wrong counts, wrong parts and long sentences', () => {
    expect(errorsOf(split({}, { tokens: 8 }))).toContain('expect tokens: 8, the sentence has 9');
    expect(errorsOf(split({ pieces: [{ word: 'sorbet', parts: ['sor', 'bat'], at: at(20) }] }, undefined))).toContain('its parts are "sorbat"');
    expect(errorsOf(split({ pieces: [...PIECES, { word: 'yesterday', at: at(99) }] }, undefined))).toContain('shorten it');
    expect(errorsOf(split({ ratio: { at: at(200), words: 100, tokens: 180, tokens_at: at(190) } }))).toContain('the tokens come before the words');
  });
});

const bill = (x: Record<string, any> = {}, e: any = { diff: -50 }) => ({ custom: 'BillStory', expect: e, props: { shop: "Maya's shop", chats: [{ at: at(5) }, { at: at(25) }], note: { text: 'Keep it short.', at: at(150) }, shrink: { at: at(200), text: 'half as long' }, bills: [{ title: 'Day 1', dollars: 400, at: at(80) }, { title: 'Day 2', dollars: 350, at: at(260) }], diff: { at: at(320) }, ...x } });
describe('BillStory', () => {
  it('counts the difference and keeps the bills beside the shop', () => {
    expect(billDiff(propsOf<any>(bill()))).toBe(-50);
    expect(BILL.x[0] - 26).toBeGreaterThan(SHOP.x + SHOP.w + 20);
    expect(BILL.x[1] + BILL.w + 26).toBeLessThan(1860);
  });
  it('stops a wrong difference and wrong orders', () => {
    expect(errorsOf(bill({}, { diff: -200 }))).toContain('expect diff: -200, the bills differ by -50');
    expect(errorsOf(bill({ diff: { at: at(261) } }))).toContain('before the second amount');
    expect(errorsOf(bill({ shop: 'WWWWWWWWWWWWWWWWWWWWWWWW' }))).toContain('shorten it');
  });
});

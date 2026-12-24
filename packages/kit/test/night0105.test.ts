// Night run, lesson 1.5: PromptBill, GradeDesk, CacheCoins, PromptMatch, CacheClock, UsageMeter, BatchTray, BatchMatch. Amounts, matches, counts and places are computed, stories in the wrong order stop, everything fits.
import { describe, expect, it } from 'vitest';
import {
  BILLS, COINS, DIAL2, GRADE, MATCH, PAIR, TRAY, USAGE, billRows, cacheCost, clockText, coinTotals, coinsOf, gradeState, hoursX, matchTops, minutesLeft, mmss, money, num, pairY, prefix, resultY, slipCents, slipHeight, slipX, usageOf,
  type BatchMatchProps, type ClockProps, type CoinsProps, type GradeDeskProps, type MatchProps, type PromptBillProps, type TrayProps, type UsageProps,
} from '../src/custom/cachingModel';
import { CUSTOM_COMPONENTS, CUSTOM_TIMELINES } from '../src/custom/registry';
import { buildEpisode, type BuildInput } from '../src/spec/build';
import { COURSE_ONLY, WHITE_READY } from '../src/theme/palette';

const input = (spec: Record<string, any>, look = 'night'): BuildInput => ({
  episode: { id: 'claude-course-01-05-x', title: 'X', look: look as never, chapters: [{ no: '01', title: 'Models and cost' }] },
  script: [{ id: 'S01', title: 'S01', chapter: null, audioNone: true, words: 0 }], specs: { S01: { id: 'S01', type: 'custom', duration: 900, captions: 'off', ...spec } }, alignment: null as never, options: { draft: true },
});
const errorsOf = (spec: Record<string, any>, look?: string) => { const r = buildEpisode(input(spec, look)); return r.ok ? '' : r.errors.join('\n'); };
const propsOf = <T,>(spec: Record<string, any>): T => { const r = buildEpisode(input(spec)); if (!r.ok || !r.scenes) throw new Error(r.errors.join('\n')); return r.scenes.scenes[0].custom!.props as T; };
const at = (n: number) => `scene_start @+${n}`;
const make = (custom: string, base: Record<string, any>) => (x: Record<string, any> = {}, e?: any) => ({ custom, ...(e ? { expect: e } : {}), props: { ...base, ...x } });
const NAMES = ['PromptBill', 'GradeDesk', 'CacheCoins', 'PromptMatch', 'CacheClock', 'UsageMeter', 'BatchTray', 'BatchMatch'];

it('all eight are registered, with activity windows, for the course looks only', () => { for (const n of NAMES) { expect(CUSTOM_COMPONENTS[n]).toBeTruthy(); expect(CUSTOM_TIMELINES[n]).toBeTruthy(); expect(COURSE_ONLY.has(n)).toBe(true); expect(WHITE_READY.has(n)).toBe(true); } });
it('money and numbers are written as they are said', () => { expect([100, 125, 21.5, 10, 12.5, 1].map(money)).toEqual(['$1.00', '$1.25', '21.5¢', '10¢', '12.5¢', '1¢']); expect([800, 10000, 1234567].map(num)).toEqual(['800', '10,000', '1,234,567']); });

const bill = make('PromptBill', {
  sheet_at: at(0), line: { cover_until: at(300), hot_at: at(250), fail_at: at(320) }, handbook: { text: 'handbook', ok_at: at(230), ok_text: 'not changed' }, questions: [{ text: 'How many days off?', at: at(6) }], sends: [at(40)], claude: { at: at(8), until: at(120) },
  toggle: { at: at(100), on_at: at(110) }, slips: [{ name: 'yesterday', cents: 100, at: at(130) }, { name: 'today', cents: 125, from: 100, at: at(160), count_at: at(190), is: 'fail' }],
});
describe('PromptBill', () => {
  it('the bill counts up, and a higher bill is a longer bill', () => {
    const p = propsOf<PromptBillProps>(bill({}, { factor: 1.25 }));
    expect([189, 230].map((f) => slipCents(p.slips[1], f))).toEqual([100, 125]);
    expect(slipHeight(125) / slipHeight(100)).toBeCloseTo(1.25, 6);
    expect([300, 330, 390].map((f) => clockText(p, f))).toEqual(['It is 09:00:01', 'It is 09:00:02', 'It is 09:00:04']);
  });
  it('the line travels from the top to the end, inside the sheet', () => {
    const a = billRows(0), b = billRows(1), end = BILLS.sheet.y + BILLS.sheet.h;
    expect(a.line).toBeLessThan(a.book); expect(b.book).toBeLessThan(b.ask); expect(b.ask).toBeLessThan(b.line);
    expect(a.ask + BILLS.row.ask).toBeLessThanOrEqual(end - 20); expect(b.line + BILLS.row.line).toBeLessThanOrEqual(end - 20);
    expect(slipX(1, 2) + BILLS.slip.w).toBeLessThanOrEqual(1824);
    expect(BILLS.slip.base - slipHeight(125)).toBeGreaterThan(BILLS.toggle.y + BILLS.toggle.h);
  });
  it('stops wrong stories', () => {
    expect(errorsOf(bill({}, { factor: 2 }))).toContain('expect factor: 2, it is 1.25');
    expect(errorsOf(bill({ sends: [at(100)] }))).toContain('while Claude is there');
    expect(errorsOf(bill({ toggle: { at: at(100), on_at: at(90) } }))).toContain('the switch moves before');
    expect(errorsOf(bill({ smile: { at: at(1), happy_at: at(2) } }))).toContain('one bill and a face');
    expect(errorsOf(bill({ slips: [{ name: 'a', cents: 1, from: 2, at: at(130) }] }))).toContain('belong together');
    expect(errorsOf(bill(), 'crisp')).toContain('course looks only');
  });
});

const grade = make('GradeDesk', {
  count: 30, helper: { name: 'Teacher', at: at(5) }, pile: { name: 'Essays', at: at(20) }, book: { name: 'Rule book', at: at(40) }, first: { open_at: at(60), read_at: at(80), read_to: at(120), grade_at: at(130), close_at: at(175) }, again: { at: at(200), over: 74 }, no_at: at(300),
  once: { open_at: at(350), read_at: at(370), read_to: at(410), grade_at: at(420), every: 3 }, next: { at: at(530), same_at: at(560), go_at: at(590) },
});
describe('GradeDesk', () => {
  it('reads the book once per essay, then once for all', () => {
    const p = propsOf<GradeDeskProps>(grade());
    expect([70, 90, 199, 274, 349].map((f) => gradeState(p, f).read)).toEqual([0, 1, 1, 30, 0]);
    expect(gradeState(p, 280).done).toBe(30);
    expect([380, 450, 520].map((f) => gradeState(p, f)).map((s) => [s.read, s.done])).toEqual([[1, 0], [1, 10], [1, 29]]);
    expect(gradeState(p, 500).open).toBe(1);
    for (let f = 201; f <= 274; f++) expect(gradeState(p, f).done).toBeGreaterThanOrEqual(gradeState(p, f - 1).done);
  });
  it('pile, open book, essay and finished pile stand side by side on the desk', () => {
    const G = GRADE, e = G.essay.w / 2; expect(G.pile.x + e).toBeLessThan(G.book.x - G.book.w); expect(G.book.x + G.book.w).toBeLessThan(G.slot.x - e); expect(G.slot.x + e).toBeLessThan(G.done.x - e); expect(G.done.x + e).toBeLessThan(G.desk.x + G.desk.w);
  });
  it('stops wrong orders', () => { expect(errorsOf(grade({ no_at: at(210) }))).toContain('the story goes'); expect(errorsOf(grade({ next: { at: at(450), same_at: at(560), go_at: at(590) } }))).toContain('before the others are done'); expect(errorsOf(grade({ gains: [{ text: 'cheaper', at: at(700) }], chips: [{ text: 'x', at: at(600), until: at(720) }] }))).toContain('the chip must be gone'); });
});

const coins = make('CacheCoins', { price: 10, write: 1.25, read: 0.1, count: 10, one_at: at(10), rest_at: at(40), total_at: at(100), cache_at: at(130), write_at: at(150), extra_at: at(190), read_at: at(220), read_rest_at: at(260), cached_at: at(320), alone: { at: at(400), worse_at: at(440) } });
describe('CacheCoins', () => {
  it('ten requests cost $1.00 or 21.5 cents; one alone costs more with a cache', () => {
    const p = propsOf<CoinsProps>(coins({}, { plain: 100, cached: 21.5, alone: [10, 12.5] }));
    expect(money(coinTotals(p).cached)).toBe('21.5¢');
    expect(cacheCost(p, 10).writesOnly).toBeCloseTo(125, 6);
    expect(coinsOf(12.5)).toHaveLength(13); expect(coinsOf(12.5).at(-1)).toBeCloseTo(0.5, 6); expect(coinsOf(1)).toEqual([1]);
  });
  it('ten stacks and the total fit in the row', () => expect(COINS.x + 9 * COINS.step + COINS.w).toBeLessThan(1440));
  it('stops wrong sums and orders', () => {
    expect(errorsOf(coins({}, { plain: 90 }))).toContain('expect plain'); expect(errorsOf(coins({}, { cached: 20 }))).toContain('expect cached'); expect(errorsOf(coins({}, { alone: [10, 10] }))).toContain('expect alone');
    expect(errorsOf(coins({ read_at: at(140) }))).toContain('first the row without a cache'); expect(errorsOf(coins({ price: 12, write: 2 }))).toContain('too high');
  });
});

const rows = [{ id: 'time', icon: 'clock', a: 'It is 09:00:01', b: 'It is 09:00:02' }, { id: 'tools', icon: 'tools', a: 'tools', ok_at: at(460) }, { id: 'book', icon: 'book', a: 'handbook', tall: true, ok_at: at(480) }, { id: 'ask', icon: 'chat', a: 'How many days off?', b: 'Who fixes my laptop?' }];
const match = make('PromptMatch', { rows, after: ['tools', 'book', 'ask', 'time'], start_at: at(30), diff_at: at(100), dead_at: at(140), copies: { at: [at(200), at(230)], extra: { text: '1.25×', at: at(260) }, read: { text: 'nobody reads', at: at(300) } }, move_at: at(400), good: { text: 'read again', at: at(500) } });
describe('PromptMatch', () => {
  it('the cache stops at the first difference', () => {
    const p = propsOf<MatchProps>(match({}, { before: 0, after: 2 }));
    expect(prefix(p.rows, p.rows.map((r) => r.id))).toBe(0); expect(prefix(p.rows, p.after)).toBe(2);
    for (const order of [p.rows.map((r) => r.id), p.after]) { const y = matchTops(p.rows, order); order.slice(1).forEach((id, i) => expect(y[id]).toBeGreaterThanOrEqual(y[order[i]] + MATCH.h + MATCH.gap)); }
  });
  it('two sheets and the cache fill the width', () => { expect(MATCH.x[0] + MATCH.w).toBeLessThan(MATCH.x[1]); expect(MATCH.x[1] + MATCH.w).toBeLessThan(MATCH.cache.x); expect(MATCH.cache.x + MATCH.cache.w).toBeLessThanOrEqual(1824); });
  it('stops a tick that is not true, a missing row and wrong orders', () => {
    expect(errorsOf(match({}, { after: 3 }))).toContain('expect after: 3, 2 rows match');
    expect(errorsOf(match({ after: ['time', 'tools', 'book', 'ask'] }))).toContain('it does not match');
    expect(errorsOf(match({ after: ['tools', 'book', 'ask', 'ask'] }))).toContain('exactly once');
    expect(errorsOf(match({ move_at: at(250) }))).toContain('first the difference');
  });
});

const clock = make('CacheClock', { book: 'handbook', at: at(0), run_at: at(30), speed: 1, uses: [at(90), at(180)], long: { text: '1 hour', at: at(220) }, cost: { values: [1.25, 2], at: at(260) } });
describe('CacheClock', () => {
  it('runs down, and every use puts it back to five minutes', () => {
    const p = propsOf<ClockProps>(make('CacheClock', { ...clock().props, speed: 0.2 })());
    expect(minutesLeft(p, 30)).toBe(5); expect(minutesLeft(p, 90)).toBeCloseTo(4.6, 6); expect(minutesLeft(p, 90 + DIAL2.refill)).toBeCloseTo(5, 6); expect(minutesLeft(p, 180)).toBeLessThan(5);
    expect([5, 4.5, 0.05].map(mmss)).toEqual(['5:00', '4:30', '0:03']);
  });
  it('two clocks stand in the frame; the cache must live until the end', () => {
    expect(DIAL2.a.x + DIAL2.a.r).toBeLessThan(DIAL2.b.x - DIAL2.b.r); expect(DIAL2.b.x + DIAL2.b.r).toBeLessThan(1824);
    expect(errorsOf(clock())).toContain('reaches zero before the scene ends'); expect(errorsOf(clock({ speed: 4 }))).toContain('already gone at use 1'); expect(errorsOf(clock({ speed: 0.2, cost: { values: [1.25, 2], at: at(200) } }))).toContain('the prices come after');
  });
});

const usage = make('UsageMeter', { title_at: at(5), cols: [{ field: 'cache_creation_input_tokens', name: 'written', at: at(20) }, { field: 'cache_read_input_tokens', name: 'read', at: at(40) }], tokens: 8000, requests: ['request 1', 'request 2', 'request 3'], write_at: at(60), read_at: at(100), stuck: { at: at(200), fail_at: at(230), text: 'read stays at zero', text_at: at(240) } });
describe('UsageMeter', () => {
  it('the first request writes, the others read; stuck: every request writes', () => { const p = propsOf<UsageProps>(usage()); expect([0, 1, 2].map((i) => usageOf(p, i, false).read)).toEqual([0, 8000, 8000]); expect([0, 1, 2].map((i) => usageOf(p, i, true))).toEqual(Array(3).fill({ written: 8000, read: 0 })); });
  it('fits, and stops wrong orders', () => { expect(USAGE.col[1] + USAGE.w).toBeLessThanOrEqual(1824); expect(USAGE.col[0] + USAGE.w).toBeLessThan(USAGE.col[1]); expect(errorsOf(usage({ read_at: at(50) }))).toContain('first written, then read'); });
});

const tray = make('BatchTray', { sky: { at: at(0) }, hurry: { text: 'no hurry', at: at(30) }, chair: { text: 'nobody is waiting', at: at(60) }, pile: { count: 10000, text: 'reviews', at: at(100) }, due: { text: 'ready tomorrow', at: at(160) }, tray: { text: 'message batch', at: at(200) }, drop_at: at(250), later: { text: 'pick up results', at: at(320) }, half: { at: at(380) }, hours: { at: at(440), most: { hours: 1, text: 'most: under 1 hour', at: at(460) }, max: { hours: 24, text: 'up to 24 hours', at: at(500) } } });
describe('BatchTray', () => {
  it('the hours are at true scale', () => { const p = propsOf<TrayProps>(tray()); expect((hoursX(p, 1) - TRAY.bar.x) * 24).toBeCloseTo(TRAY.bar.w, 6); expect(hoursX(p, 24)).toBe(1824); });
  it('stops long words, wrong orders and a full band', () => { expect(errorsOf(tray({ half: { at: at(380), batch: 'WWWWWWWWWW' } }))).toContain('on the half bar'); expect(errorsOf(tray({ drop_at: at(180) }))).toContain('first work that can wait'); expect(errorsOf(tray({ chips: [{ text: 'x', at: at(10), until: at(20) }] }))).toContain('no tags, no chips'); });
});

const items = [1, 2, 3, 4].map((i) => ({ id: `review-${i}`, ask: 'Broke in a week', answer: 'negative' }));
const pair = make('BatchMatch', { items, back: [3, 1, 4, 2], back_at: at(30), id_at: at(120), match_at: at(180), home_at: at(240), wait: { at: at(330), now: { text: 'a person is waiting', then: 'normal request', at: at(350) }, later: { text: 'it can wait', then: 'batch, half price', at: at(400) } } });
describe('BatchMatch', () => {
  it('every result goes home beside its own request', () => { const p = propsOf<BatchMatchProps>(pair()); expect([0, 1, 2, 3].map((i) => resultY(p, i, 100))).toEqual([1, 3, 0, 2].map(pairY)); expect([0, 1, 2, 3].map((i) => resultY(p, i, 240 + PAIR.go))).toEqual([0, 1, 2, 3].map(pairY)); expect(pairY(3) + PAIR.h).toBeLessThan(880); expect(PAIR.x[1] + PAIR.w).toBeLessThanOrEqual(1824); });
  it('stops an order that shows nothing, double ids and early cards', () => { expect(errorsOf(pair({ back: [1, 2, 3, 4] }))).toContain('shows nothing'); expect(errorsOf(pair({ back: [1, 1, 3, 4] }))).toContain('exactly once'); expect(errorsOf(pair({ items: items.map((x) => ({ ...x, id: 'same' })) }))).toContain('its own id'); expect(errorsOf(pair({ home_at: at(320) }))).toContain('first the mixed results'); });
});

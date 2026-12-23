// TASK-A04: module 0. CarStory, RoadMap, NextToken, BarList, FactCard, LibraryStory; ChatWindow with two bots and a door; FlipCards with tags; module number 0.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { PLATES, carProblems, plateW, type CarStoryProps } from '../src/custom/carModel';
import { barLayout, keptSum } from '../src/custom/barModel';
import { chatLayout, pairLayout, type ChatWindowProps } from '../src/custom/chatModel';
import { FACT, valueSize, type FactCardProps } from '../src/custom/factModel';
import { BOOKS, LIB, bookOf, runLayout } from '../src/custom/libraryModel';
import { allTokens, pathLayout, requestLayout, requestText, roundEnd, textLayout, type NextTokenProps } from '../src/custom/nextTokenModel';
import { CUSTOM_TIMELINES } from '../src/custom/registry';
import { ROAD, ROAD_LENGTH, roadLayout } from '../src/custom/roadModel';
import { freeArea } from '../src/custom/whiteArea';
import { buildEpisode, type BuildInput } from '../src/spec/build';
import { COURSE_STOPS } from '../src/spec/schema';

const input = (spec: Record<string, any>, look = 'night'): BuildInput => ({
  episode: { id: 'claude-course-00-01-x', title: 'X', look: look as never, chapters: [{ no: '00', title: 'Start here' }] },
  script: [{ id: 'S01', title: 'S01', chapter: spec.chapter ?? null, audioNone: true, words: 0 }], specs: { S01: { id: 'S01', type: 'custom', duration: 900, captions: 'off', ...spec } }, alignment: null as never, options: { draft: true },
});
const errorsOf = (spec: Record<string, any>, look?: string) => { const r = buildEpisode(input(spec, look)); return r.ok ? '' : r.errors.join('\n'); };
const propsOf = <T,>(spec: Record<string, any>): T => { const r = buildEpisode(input(spec)); if (!r.ok || !r.scenes) throw new Error(r.errors.join('\n')); return r.scenes.scenes[0].custom!.props as T; };
const at = (n: number) => `scene_start @+${n}`;

const PARTS = [['steering', 'steering wheel', 'Prompts'], ['wheels', 'wheels', 'Tools'], ['gauge', 'fuel gauge', 'Tokens'], ['test', 'test drive', 'Evals'], ['brakes', 'brakes', 'Safety']];
const car = (x: Record<string, any> = {}) => ({ custom: 'CarStory', props: { engine: { at: at(60) }, body_at: at(30), parts: PARTS.map(([part, label, name], i) => ({ part, label, name, at: at(100 + i * 60), name_at: at(120 + i * 60) })), missing: { part: 'brakes', text: 'no brakes', at: at(500) }, ...x } });
describe('CarStory', () => {
  it('builds with the five parts, their names after them, in order', () => {
    const p = propsOf<CarStoryProps>(car());
    expect(p.parts.map((x) => x.name)).toEqual(['Prompts', 'Tools', 'Tokens', 'Evals', 'Safety']);
    expect(p.parts.every((x) => x.nameAt > x.at)).toBe(true);
    expect(carProblems(p)).toEqual([]);
    expect(CUSTOM_TIMELINES.CarStory(p as never, 30).some((w) => w.from === 500)).toBe(true);
  });
  it('the signs do not touch each other', () => {
    const p = propsOf<CarStoryProps>(car());
    const box = [{ id: 'engine' as const, w: plateW('engine', 'Claude') }, ...p.parts.map((x) => ({ id: x.part, w: plateW(x.label, x.name) }))].map(({ id, w }) => ({ id, x0: PLATES[id].x - w / 2, x1: PLATES[id].x + w / 2, y: PLATES[id].y }));
    for (const a of box) { expect(a.x0).toBeGreaterThan(96); expect(a.x1).toBeLessThan(1824); for (const b of box) if (a !== b && Math.abs(a.y - b.y) < 130) expect(Math.max(a.x0, b.x0) - Math.min(a.x1, b.x1), `${a.id} ${b.id}`).toBeGreaterThan(12); }
  });
  it('stops wrong orders, doubles and long names', () => {
    expect(errorsOf(car({ body_at: at(110) }))).toContain('steering (f100) comes before the car (f110)');
    expect(errorsOf(car({ parts: [{ part: 'wheels', label: 'wheels', name: 'Tools', at: at(60), name_at: at(40) }], missing: undefined }))).toContain('its name (f40) comes before the part');
    expect(errorsOf(car({ missing: { part: 'gauge', text: 'x', at: at(100) } }))).toContain('fails (f100) before it has its name');
    expect(errorsOf(car({ parts: [{ part: 'test', label: 'a very long test drive', name: 'Evals', at: at(60) }], missing: undefined }))).toContain('shorten it');
    expect(errorsOf(car(), 'crisp')).toContain('course looks only');
  });
});

describe('RoadMap', () => {
  const road = (x: Record<string, any> = {}) => ({ custom: 'RoadMap', chapter: 0, props: { lit: COURSE_STOPS.map((_, i) => ({ stop: i, at: at(20 + i * 30) })), current: { stop: 0, at: at(20) }, skip: { stop: 3, at: at(400) }, ...x } });
  it('has the ten stops of the course, in a free area, each further along the road than the one before', () => {
    const p = propsOf<any>(road()), l = roadLayout(p), a = freeArea(p);
    expect(l.stops.map((s) => s.name)).toEqual(['Start here', 'Models and cost', 'Messages API', 'Prompts and context', 'Tools and MCP', 'Agents', 'Claude Code', 'Evals', 'Security', 'Practice']);
    l.stops.forEach((s, i) => { if (i) expect(s.d).toBeGreaterThan(l.stops[i - 1].d); expect(s.lines.length).toBeLessThanOrEqual(2); expect(s.y - 110).toBeGreaterThanOrEqual(a.top - 10); expect(s.y + ROAD.nameY + 6 + (s.lines.length - 0.5) * ROAD.line).toBeLessThan(a.bottom); });
    expect(l.stops[9].d).toBeCloseTo(ROAD_LENGTH, 5);
  });
  it('checks the order, the number of stops and the hop', () => {
    expect(errorsOf(road({ lit: [{ stop: 2, at: at(50) }, { stop: 1, at: at(80) }] }))).toContain('out of order');
    expect(errorsOf(road({ stops: ['a', 'b'] }))).toContain('10 stops');
    expect(errorsOf(road({ skip: { stop: 4, at: at(400) } }))).toContain('no neighbours');
  });
});

const ROWS = [['Applications', 20], ['Agents', 17], ['Prompts and context', 15], ['Models and cost', 12], ['Tools and MCP', 10], ['Evals', 10], ['Claude Code', 8], ['Security', 8]] as const;
describe('BarList', () => {
  const bars = (x: Record<string, any> = {}, expect_: any = { sum: 100, kept: 52 }) => ({ custom: 'BarList', expect: expect_, props: { rows: ROWS.map(([label, value], i) => ({ label, value, at: at(20 + i * 20) })), keep: { rows: [1, 2, 3], at: at(300), text: 'of the score' }, ...x } });
  it('the eight weights are 100, the top three 52, and the 52 is counted', () => {
    const p = propsOf<any>(bars());
    expect(keptSum(p)).toBe(52);
    const l = barLayout(p);
    expect(l.rows[0].w / l.rows[7].w).toBeCloseTo(20 / 8, 5);
    expect(errorsOf(bars({}, { sum: 99 }))).toContain('expect sum: 99, the rows add up to 100');
    expect(errorsOf(bars({ keep: { rows: [1, 2], at: at(300), text: 'x' } }))).toContain('expect kept: 52, the kept rows add up to 37');
    expect(errorsOf(bars({ keep: { rows: [1, 9], at: at(300), text: 'x' } }))).toContain('there is no row 9');
  });
});

describe('FactCard', () => {
  const facts = (x: Record<string, any> = {}) => ({ custom: 'FactCard', props: { eyebrow: 'The exam', title: 'Claude Certified Developer – Foundations', date: { text: 'December 2026', at: at(30) }, facts: [['70', 'questions'], ['60', 'of them are scored'], ['2 hours', 'to answer'], ['720 / 1,000', 'to pass']].map(([value, label], i) => ({ value, label, at: at(40 + i * 20) })), notes: [{ text: 'Unofficial course', at: at(200), strong: true }], ...x } });
  it('numbers share one size that fits, and the strong line is larger than the others', () => {
    const p = propsOf<FactCardProps>(facts());
    expect(valueSize(p)).toBeGreaterThan(60);
    expect(FACT.strong).toBeGreaterThan(FACT.note);
    expect(FACT.noteY + 3 * FACT.noteH + 2 * FACT.noteGap).toBeLessThanOrEqual(970);
  });
  it('needs a date, and says what is too long', () => {
    expect(errorsOf(facts({ date: undefined }))).toMatch(/date/);
    expect(errorsOf(facts({ notes: [{ text: 'M'.repeat(70), at: at(200) }] }))).toContain('does not fit on one line');
  });
});

describe('LibraryStory', () => {
  const lib = (x: Record<string, any> = {}) => ({ custom: 'LibraryStory', props: { shelves: ['books', 'articles', 'code', 'conversations'].map((name, i) => ({ name, at: at(20 + i * 20) })), books: { name: 'Books', then: { name: 'Training', at: at(300) } }, reader: { at: at(10), then: { name: 'Model', at: at(260) } }, runs: [{ text: 'any text', at: at(120), next: 'next', next_at: at(150) }], ...x } });
  it('builds, and the shelf is the same on every run', () => {
    expect(errorsOf(lib())).toBe('');
    expect(bookOf(2, 5)).toEqual(bookOf(2, 5));
    for (let s = 0; s < 4; s++) { let w = 0; for (let b = 0; b < BOOKS; b++) w += bookOf(s, b).w + 4; expect(LIB.books + w).toBeLessThan(LIB.w); }
    expect(runLayout({ text: 'x'.repeat(40), next: 'y' }).fits).toBe(false);
    expect(errorsOf(lib({ runs: [{ text: 'a', at: at(120), next: 'b', next_at: at(110) }] }))).toContain('comes before its text');
  });
});

const round = (scores: number[], x: Record<string, any> = {}) => ({ at: at(60), options: [['mat', false], ['sofa', false], ['roof', false], ['others', true]].map(([token, rest], i) => ({ token, score: scores[i], at: at(80 + i * 20), rest })), pick: 'mat', pick_at: at(200), ...x });
const TEXT = ['The', 'cat', 'sat', 'on', 'the'];
const next = (x: Record<string, any> = {}, extra: Record<string, any> = {}) => ({ custom: 'NextToken', ...extra, props: { text: TEXT, label: 'toy numbers', rounds: [round([60, 25, 10, 5])], ...x } });
describe('NextToken: text', () => {
  it('the scores add up to 100, or the build stops', () => {
    expect(errorsOf(next())).toBe('');
    expect(errorsOf(next({ rounds: [round([60, 25, 10, 6])] }))).toContain('the scores add up to 101, not to 100');
    expect(errorsOf(next({ label: undefined }))).toContain('scores are invented');
  });
  it('only a real option can be picked, after all of them are there', () => {
    expect(errorsOf(next({ rounds: [round([60, 25, 10, 5], { pick: 'dog' })] }))).toContain('pick "dog" is not one of the options');
    expect(errorsOf(next({ rounds: [round([60, 25, 10, 5], { pick: 'others' })] }))).toContain('is not one of the options');
    expect(errorsOf(next({ rounds: [round([60, 25, 10, 5], { pick_at: at(90) })] }))).toContain('picked before every option is there');
  });
  it('picked tokens join the text one after the other; nothing overlaps; every block has its place from the start', () => {
    const p = propsOf<NextTokenProps>(next({ rounds: [round([60, 25, 10, 5]), { at: at(260), options: [{ token: 'and', score: 70 }, { token: 'others', score: 30, rest: true }], pick: 'and', pick_at: at(300) }] }));
    expect(allTokens(p).map((t) => t.t)).toEqual([...TEXT, 'mat', 'and']);
    const l = textLayout(p);
    l.blocks.forEach((b, i) => { if (i) expect(b.x).toBeGreaterThan(l.blocks[i - 1].x + l.blocks[i - 1].w); });
    expect(roundEnd(p, 0)).toBeLessThan(p.rounds[1].at + 1);
    expect(roundEnd(p, 1)).toBe(Infinity);
    expect(errorsOf(next({ rounds: [round([60, 25, 10, 5]), { ...round([60, 25, 10, 5]), at: at(210), pick_at: at(400) }] }))).toContain('before the token of the round before has joined');
  });
  it('the parts of a token word spell the word', () => {
    const pieces = (parts: string[]) => next({ pieces: { items: [{ word: 'sunflower', parts, at: at(5) }], until: at(40) }, text_at: at(50) });
    expect(errorsOf(pieces(['sun', 'flower']))).toBe('');
    expect(errorsOf(pieces(['sun', 'flour']))).toContain('must spell the word');
  });
});
describe('NextToken: two ways from one start', () => {
  const paths = (then: string[], token = 'sofa') => next({ rounds: [{ ...round([60, 25, 10, 5]), pick: undefined, pick_at: undefined }], paths: { fork_at: at(20), items: [{ token: 'mat', at: at(100), then: ['and', 'slept.'], then_at: at(160) }, { token, at: at(130), then, then_at: at(170) }] }, checks: [{ text: 'right fact?', at: at(200), is: 'ok' }] });
  it('both begin with an option of the same scores and stay on the page', () => {
    const p = propsOf<NextTokenProps>(paths(['and', 'looked', 'out', 'of', 'the', 'window.'])), l = pathLayout(p);
    expect(l.rows[0].blocks[0].x).toBe(l.rows[1].blocks[0].x);
    expect(l.rows[0].y).toBeLessThan(l.rows[1].y);
    expect(errorsOf(paths(['and'], 'dog'))).toContain('path "dog" is not one of the options');
    expect(errorsOf(paths(['and', 'looked', 'out', 'of', 'the', 'big', 'open', 'window.']))).toContain('too long');
  });
});
describe('NextToken: the request', () => {
  const HOURS = 'Closed on Sunday.';
  const ask = (given: boolean, x: Record<string, any> = {}, want = given) => next({
    text: [], rounds: [{ at: at(100), options: [{ token: 'We close at five', score: 70 }, { token: 'We close at six', score: 20 }, { token: "We're closed", score: 5 }, { token: 'others', score: 5, rest: true }] }],
    request: { parts: [{ who: 'Opening hours', empty: { text: 'opening hours?', at: at(20) }, lines: given ? [{ text: HOURS, at: at(200) }] : [] }, { who: 'Customer', lines: [{ text: 'When do you close on Sunday?', at: at(0) }] }] },
    answer: { text: "We're closed on Sunday.", at: at(400), is: 'ok', mark_at: at(420) }, ...x,
  }, { expect: { request: [{ text: 'closed on sunday', at: at(100), is: false }, { text: 'closed on sunday', at: at(300), is: want }] } });
  it('knows what is in the request on a word: the hours are missing first, and there later', () => {
    expect(errorsOf(ask(false))).toBe('');
    expect(errorsOf(ask(true))).toBe('');
    expect(errorsOf(ask(false, {}, true))).toContain('is not in the request, expected in');
    expect(errorsOf(ask(true, {}, false))).toContain('is in the request, expected not in');
    const p = propsOf<NextTokenProps>(ask(true));
    expect(requestText(p, 199)).not.toContain(HOURS);
    expect(requestText(p, 200)).toContain(HOURS);
  });
  it('changed scores add up to 100 too, one for each option', () => {
    expect(errorsOf(ask(true, { rescore: { at: at(300), scores: [4, 2, 92, 2] } }))).toBe('');
    expect(errorsOf(ask(true, { rescore: { at: at(300), scores: [4, 2, 92, 3] } }))).toContain('rescore: the scores add up to 101');
    expect(errorsOf(ask(true, { rescore: { at: at(300), scores: [4, 96] } }))).toContain('2 scores for 4 options');
  });
  it('an empty place and the note that fills it have the same place, above the question', () => {
    const l = requestLayout(propsOf<NextTokenProps>(ask(true)));
    expect(l.parts[0].y + l.parts[0].h).toBeLessThan(l.parts[1].y);
    expect(l.h).toBeLessThanOrEqual(l.room);
  });
});

describe('ChatWindow: two bots, a door', () => {
  const row = (text: string, n: number, is = 'plain', past?: number) => ({ text, at: at(n), is, ...(past ? { past_at: at(past) } : {}) });
  const pair = (rows = 4) => ({ custom: 'ChatWindow', props: { pair: [{ title: 'Bot A', rows: [row('same model', 20)] }, { title: 'Bot B', rows: [row('same model', 20), row('Monday: works', 40, 'ok', 60), ...Array.from({ length: rows }, (_, i) => row(`failure ${i}`, 70 + i * 10, 'fail'))] }] } });
  it('two windows of the same size; an old good row steps back', () => {
    const p = propsOf<ChatWindowProps>(pair());
    expect(p.pair![1].rows[1]).toMatchObject({ is: 'ok', pastAt: 60 });
    expect(pairLayout(p).h).toBeLessThanOrEqual(pairLayout(p).room);
    expect(errorsOf({ custom: 'ChatWindow', props: { pair: [{ title: 'A', rows: [row('x'.repeat(60), 20)] }, { title: 'B', rows: [row('y', 20)] }] } })).toContain('does not fit on one line');
    expect(errorsOf({ custom: 'ChatWindow', props: { title: 'x', pair: pair().props.pair } })).toContain('or `pair`');
  });
  it('the door is optional and a chat without the new props is exactly as before', () => {
    const chat = { title: 'Cooking app', messages: [{ from: 'app', text: 'Got it.', at: at(20) }] };
    expect(Object.keys(propsOf<any>({ custom: 'ChatWindow', props: chat })).sort()).toEqual(['chips', 'messages', 'tags', 'title']);
    const d = propsOf<ChatWindowProps>({ custom: 'ChatWindow', props: { ...chat, bot: 'other', door: { at: at(60), lines: ['Closed', 'on Sunday'] } } });
    expect(d).toMatchObject({ bot: 'other', door: { at: 60 } });
    expect(chatLayout(d).rows).toHaveLength(1);
    expect(errorsOf({ custom: 'ChatWindow', props: { ...chat, door: { at: at(60), lines: ['WWWWWWWWWWWW'] } } })).toContain('the sign on the door is too wide');
  });
});

describe('small changes to shared parts', () => {
  const cards = { cards: [{ eyebrow: 'Q1', question: 'Why?', answer: 'So.', focus: at(10), flip: at(40) }] };
  it('FlipCards: old scenes get no new keys; `back` and `tags` when asked for', () => {
    const old = propsOf<any>({ custom: 'FlipCards', props: cards });
    expect(Object.keys(old).sort()).toEqual(['cards', 'cueText']);
    expect(Object.keys(old.cards[0]).sort()).toEqual(['answer', 'eyebrow', 'flip', 'focus', 'question']);
    const p = propsOf<any>({ custom: 'FlipCards', props: { cards: [{ ...cards.cards[0], back: 'Private' }], tags: [{ text: 'your app brings the facts', at: at(60) }] } });
    expect(p.cards[0].back).toBe('Private');
    expect(p.tags).toHaveLength(1);
  });
  it('module 0 is a module: title card and label', () => {
    expect(errorsOf({ custom: 'LessonCard', chapter: 0, duration: 120, props: { title: 'Start here', module: { no: 0, name: 'Start here' } } })).toBe('');
    const r = buildEpisode(input({ custom: 'StepList', chapter: 0, props: { items: [{ title: 'A', at: at(10) }, { title: 'B', at: at(60) }] } }));
    expect(r.scenes!.scenes[0].chapter).toMatchObject({ no: '00', title: 'Start here' });
  });
  it('orange stays with Claude: only CarStory uses it among the new components', () => {
    for (const n of ['RoadMap', 'NextToken', 'BarList', 'FactCard', 'LibraryStory']) expect(fs.readFileSync(path.resolve(__dirname, `../src/custom/${n}.tsx`), 'utf8'), n).not.toMatch(/c\.claude/);
  });
});

describe('after the fresh-eyes check', () => {
  it('BarList: the title has its own room above the bars; without one nothing moves', () => {
    const rows = Array.from({ length: 8 }, (_, i) => ({ label: 'x', value: 10, at: i })), base = { rows, unit: '%', tags: [{ text: 'a', at: 0 }], chips: [] } as any;
    const l = barLayout({ ...base, title: 'share of the exam score' });
    expect(l.titleY).toBeGreaterThanOrEqual(freeArea(base).top - 1);
    expect(l.rows[0].y - 25).toBeGreaterThan(l.titleY + 50);
    expect(l.rowH).toBeGreaterThan(70);
    expect(barLayout(base).rowH).toBeGreaterThan(l.rowH);
  });
  it('RoadMap: the hop says what it means', () => {
    const p = propsOf<any>({ custom: 'RoadMap', props: { lit: [{ stop: 0, at: at(20) }], skip: { stop: 3, at: at(400) } } });
    expect(p.skip.text).toBe('know it? skip it');
  });
});

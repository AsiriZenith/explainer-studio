// Night run, lesson 3.3: the belt with a hundred invoices, letters and a form, polite nights, the schema, the empty box, shape and truth, the total that is checked. And the six pictures beside code.
import { describe, expect, it } from 'vitest';
import { beltArrivals, beltJams, follows, goodRuns, invoiceSum, passes, rawAnswer, readable, savedAt, sumText, type InvoiceBeltProps, type SchemaFormProps } from '../src/custom/formModel';
import { isExamplePic, isFormPic } from '../src/custom/codeModel';
import { CUSTOM_COMPONENTS, CUSTOM_TIMELINES } from '../src/custom/registry';
import { buildEpisode, type BuildInput } from '../src/spec/build';
import { COURSE_ONLY, WHITE_READY } from '../src/theme/palette';

const input = (spec: Record<string, any>, look = 'night'): BuildInput => ({
  episode: { id: 'claude-course-03-03-x', title: 'X', look: look as never, chapters: [{ no: '03', title: 'Prompts and context' }] },
  script: [{ id: 'S01', title: 'S01', chapter: null, audioNone: true, words: 0 }], specs: { S01: { id: 'S01', type: 'custom', duration: 1500, captions: 'off', ...spec } }, alignment: null as never, options: { draft: true },
});
const errorsOf = (spec: Record<string, any>, look?: string) => { const r = buildEpisode(input(spec, look)); return r.ok ? '' : r.errors.join('\n'); };
const propsOf = <T,>(spec: Record<string, any>): T => { const r = buildEpisode(input(spec)); if (!r.ok || !r.scenes) throw new Error(r.errors.join('\n')); return r.scenes.scenes[0].custom!.props as T; };
const at = (n: number) => `scene_start @+${n}`, name = (n: string, f: number) => ({ name: n, at: at(f) }), text = (t: string, f: number) => ({ text: t, at: at(f) });
const make = (custom: string, base: Record<string, any>) => (x: Record<string, any> = {}, e?: any) => ({ custom, ...(e ? { expect: e } : {}), props: { ...base, ...x } });
const NAMES = ['InvoiceBelt', 'LetterOrForm', 'PoliteRuns', 'SchemaForm', 'EmptyBox', 'ShapeTruth', 'TotalCheck'];

it('all seven are registered, with activity windows, for the course looks only', () => { for (const n of NAMES) { expect(CUSTOM_COMPONENTS[n]).toBeTruthy(); expect(CUSTOM_TIMELINES[n]).toBeTruthy(); expect(COURSE_ONLY.has(n)).toBe(true); expect(WHITE_READY.has(n)).toBe(true); } });

describe('what a program can read, and what follows a form', () => {
  const xs = [{ name: 'total', value: 120 }, { name: 'due_date', value: null }];
  it('JSON alone can be read; a greeting in front of it breaks it', () => { expect(readable(rawAnswer(undefined, xs))).toBe(true); expect(readable(rawAnswer("Sure! Here's your JSON:", xs))).toBe(false); expect(JSON.parse(rawAnswer(undefined, xs))).toEqual({ total: 120, due_date: null }); });
  it('a number is a number, a text is not; empty only when the form allows it', () => { expect(follows('number', 120)).toBe(true); expect(follows('number', 'a lot')).toBe(false); expect(follows('number', '120')).toBe(false); expect(follows('date', 'Mar 3')).toBe(true); expect(follows('text', null)).toBe(false); expect(follows('text', null, true)).toBe(true); expect(follows('text', undefined, true)).toBe(false); });
});

const field = (n: string, value: any, f: number) => ({ name: n, value, at: at(f) }), F3 = [field('company', 'Hill Paper', 420), field('total', 120, 440), field('due_date', 'Mar 3', 460)];
const last = (x: Record<string, any> = {}) => ({ at: at(330), lead: "Sure! Here's your JSON:", fields: F3, go_at: at(500), lead_at: at(600), ...x });
const belt = make('InvoiceBelt', { told: { at: at(40), text: 'Answer only with JSON' }, flow: { until: at(300), every: 50 }, counter_at: at(20), last: last(), morning: { at: at(540), look_at: at(560) } });
describe('InvoiceBelt', () => {
  it('the greeting stops the program at 99; without it all 100 are saved', () => { expect(errorsOf(belt({}, { saved: 99, jams: true }))).toBe(''); expect(errorsOf(belt({ last: last({ lead: undefined, lead_at: undefined }) }, { saved: 100, jams: false }))).toBe(''); expect(errorsOf(belt({}, { saved: 100 }))).toContain('it is 99'); });
  it('the counter follows the cards that arrive', () => { const p = propsOf<InvoiceBeltProps>(belt()); expect(beltArrivals(p)).toEqual([0, 50, 100, 150, 200, 250, 300]); expect([0, 49, 50, 299, 300, 9999].map((f) => savedAt(p, f))).toEqual([93, 93, 94, 98, 99, 99]); expect(beltJams(p)).toBe(true); });
  it('a person gets the last one: 99 saved, nothing jams; a jammed answer goes to nobody', () => { const person = { at: at(470), name: 'a person checks', count: '1 to check' }, l = last({ lead: undefined, lead_at: undefined, fields: [F3[0], F3[1], field('due_date', null, 480)] }); expect(errorsOf(belt({ last: l, person }, { saved: 99, jams: false, person: 1 }))).toBe(''); expect(errorsOf(belt({ last: last({ fields: [F3[0], F3[1], field('due_date', 'Mar 3', 480)] }), person }))).toContain('does not go to the tray'); });
  it('order, length, note or form, look', () => { expect(errorsOf(belt({ last: last({ go_at: at(430) }) }))).toContain('its way into the program'); expect(errorsOf(belt({ last: last({ lead_at: undefined }) }))).toContain('last.lead_at'); expect(errorsOf(belt({ told: { at: at(0) } }))).toContain('a text or a form'); expect(errorsOf(belt({ last: last({ fields: [field('company', 'Hill Paper and Sons', 420), F3[1], F3[2]] }) }))).toContain('does not fit'); expect(errorsOf(belt(), 'crisp')).toContain('course looks only'); });
});

const letters = { at: at(100), found: [{ row: 1, at: at(120) }, { row: 9, at: at(140) }, { row: 5, at: at(160) }], person_at: at(190), bot_at: at(220) }, box = (n: string, value: string, f: number) => ({ name: n, value, at: at(f) });
const letter = make('LetterOrForm', { person: { at: at(0) }, need: [name('name', 20), name('birthday', 40)], ask: text('Please write us a letter.', 70), fact: 'born on May 4', letters, form: { title: 'Form', at: at(300), boxes: [box('name', 'Mia Stone', 320), box('date', 'May 4', 350)], read_at: at(400) }, ends: { letter_at: at(470), form_at: at(500), pulse_at: at(530) } });
it('LetterOrForm: the fact stands in another row of every letter, and one box holds it', () => { expect(errorsOf(letter())).toBe(''); expect(errorsOf(letter({ letters: { ...letters, found: letters.found.map((x) => ({ ...x, row: 1 })) } }))).toContain('another row'); expect(errorsOf(letter({ fact: 'born on June 1' }))).toContain('no box holds it'); expect(errorsOf(letter({ letters: { ...letters, bot_at: at(320) } }))).toContain('the form'); });

const nights = { count: 30, bad: 23, title: 'imagine: 30 nights', at: at(60), fill_at: at(80), bad_at: at(200) }, polite = make('PoliteRuns', { lines: ['Answer only', 'with JSON'], at: at(0), stamp: text('a letter', 20), please: text('please', 40), runs: nights, most: text('most of the time', 90), every: text('every night', 220) });
it('PoliteRuns: 29 of 30', () => { expect(errorsOf(polite({}, { good: 29 }))).toBe(''); expect(goodRuns({ runs: nights } as never)).toBe(29); expect(errorsOf(polite({ runs: { ...nights, bad: 31 } }))).toContain('does not exist'); expect(errorsOf(polite({}, { good: 30 }))).toContain('it is 29'); });

const sf = (n: string, kind: string, value: any, f: number) => ({ name: n, kind, kind_text: kind, value, at: at(f) }), FS = [sf('company', 'text', 'Hill Paper', 60), sf('total', 'number', 120, 80), sf('due_date', 'date', 'Mar 3', 100)];
const T3 = [{ what: 'greeting', text: "Sure! Here's your JSON:", at: at(220) }, { what: 'missing', text: 'no due_date', at: at(260) }, { what: 'type', text: 'total: "a lot"', field: 'total', value: 'a lot', at: at(300) }];
const schema = make('SchemaForm', { title: 'Form', at: at(0), then: name('Schema', 30), names_at: at(40), fields: FS, send_at: at(130), api: name('API', 170), fill_at: at(190), tries: T3 });
it('SchemaForm: what follows the form goes in, everything else bounces off, and the build checks it', () => {
  expect(errorsOf(schema())).toBe(''); const p = propsOf<SchemaFormProps>(schema()); expect(p.tries.map((t) => passes(p, t))).toEqual([false, false, false]); expect(passes(p, { what: 'type', text: 'total: 90', field: 'total', value: 90, at: 0 })).toBe(true);
  expect(errorsOf(schema({ tries: [{ ...T3[2], value: 90 }] }))).toContain('cannot bounce off'); expect(errorsOf(schema({ fields: [FS[0], sf('total', 'number', 'a lot', 80), FS[2]] }))).toContain('is not a number'); expect(errorsOf(schema({ tries: [{ ...T3[2], field: 'price' }] }))).toContain('no field "price"');
});

const EF = [{ name: 'company', value: 'Hill Paper' }, { name: 'total', value: 120 }, { name: 'due date', value: null }], empty = make('EmptyBox', { code: { text: 'due_date: str | None', at: at(0), part: 'None', part_at: at(20), until: at(60) }, fields: EF, form: { at: at(60), box_at: at(80), star_at: at(100), must: 'must fill in' }, paper: { at: at(130), empty_at: at(150) }, writer: { at: at(170), ask_at: at(180), write_at: at(200), text: '1 / 1', claude_at: at(250) }, made: { text: 'March 14', at: at(280), fine_at: at(310), fine: 'looks normal', fail_at: at(340) }, fix: { at: at(380), may: 'may be empty', keep_at: at(400), empty_at: at(430) }, ends: { good_at: at(480), bad_at: at(520) } });
it('EmptyBox: only the last field is missing on the invoice', () => { expect(errorsOf(empty())).toBe(''); expect(errorsOf(empty({ fields: [EF[0], EF[1], { name: 'due date', value: 'Mar 3' }] }))).toContain('only the last one is missing'); expect(errorsOf(empty({ fix: { at: at(300), may: 'may be empty', keep_at: at(400), empty_at: at(430) } }))).toContain('the new rule'); });

const truth = make('ShapeTruth', { at: at(0), shape: { name: 'shape', at: at(20), ok_at: at(30) }, truth: { name: 'truth', at: at(60), ask_at: at(70) }, box: 'birthday', written: text('May 4', 100), real: text('May 14', 150), wrong_at: at(170) });
it('ShapeTruth: the written value must be wrong', () => { expect(errorsOf(truth())).toBe(''); expect(errorsOf(truth({ real: text('May 4', 150) }))).toContain('nothing is wrong'); });

const items = [{ name: 'paper', price: 60 }, { name: 'ink', price: 40 }], total = make('TotalCheck', { at: at(0), items, tax: 20, words: { before: 'before tax', tax: 'tax', after: 'after tax' }, before_at: at(20), after_at: at(40), pick: { value: 100, at: at(80) }, shape: text('shape', 120), wrong: text('number', 150), check: { name: 'your code', at: at(180), sum_at: at(200), total_at: at(250) }, year: { value: 2026, from: 2020, to: 2030, at: at(280), date: 'Mar 3, 2026' }, code: { at: at(320) }, find_at: at(360) });
it('TotalCheck: the sum is calculated, and the picked price must be the wrong one on the invoice', () => {
  expect(errorsOf(total({}, { total: 120, right: false }))).toBe(''); expect(invoiceSum({ items, tax: 20 })).toEqual({ before: 100, after: 120 }); expect(sumText({ items, tax: 20 })).toBe('60 + 40 + 20 = 120');
  expect(errorsOf(total({ pick: { value: 120, at: at(80) } }))).toContain('is the right one'); expect(errorsOf(total({ pick: { value: 90, at: at(80) } }))).toContain('is not on the invoice'); expect(errorsOf(total({ tax: 25 }, { total: 120 }))).toContain('it is 125'); expect(errorsOf(total({ year: { value: 2126, from: 2020, to: 2030, at: at(280), date: 'Mar 3, 2126' } }))).toContain('is not between'); expect(errorsOf(total({ year: { value: 2025, from: 2020, to: 2030, at: at(280), date: 'Mar 3, 2026' } }))).toContain('the check reads');
});

it('CodePanel: the six pictures of a form', () => { for (const q of ['classform', 'sendform', 'filled', 'realnumber', 'cutform', 'halfjson']) { expect(isFormPic(q)).toBe(true); expect(isExamplePic(q)).toBe(false); expect(errorsOf({ custom: 'CodePanel', props: { code: 'x = 1', pics: [{ at: at(0), place: q, text: 'form' }] } })).toBe(''); } });

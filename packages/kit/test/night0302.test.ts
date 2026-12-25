// Night run, lesson 3.2: the clinic that sorts, three red apples, a tone in fog, the magnet, loud and quiet, four corners, tags around examples. And code panels with `lang: text`.
import { describe, expect, it } from 'vitest';
import { cardWords, cornerOf, isLoud, landsIn, landing, loudDecides, loudWord, pileCount, sortFlights, type ClinicSortProps, type LabelledMessage } from '../src/custom/exampleModel';
import { isCakePic, isExamplePic, tokenizeCode } from '../src/custom/codeModel';
import { CUSTOM_COMPONENTS, CUSTOM_TIMELINES } from '../src/custom/registry';
import { buildEpisode, type BuildInput } from '../src/spec/build';
import { COURSE_ONLY, WHITE_READY } from '../src/theme/palette';

const input = (spec: Record<string, any>, look = 'night'): BuildInput => ({
  episode: { id: 'claude-course-03-02-x', title: 'X', look: look as never, chapters: [{ no: '03', title: 'Prompts and context' }] },
  script: [{ id: 'S01', title: 'S01', chapter: null, audioNone: true, words: 0 }], specs: { S01: { id: 'S01', type: 'custom', duration: 1500, captions: 'off', ...spec } }, alignment: null as never, options: { draft: true },
});
const errorsOf = (spec: Record<string, any>, look?: string) => { const r = buildEpisode(input(spec, look)); return r.ok ? '' : r.errors.join('\n'); };
const propsOf = <T,>(spec: Record<string, any>): T => { const r = buildEpisode(input(spec)); if (!r.ok || !r.scenes) throw new Error(r.errors.join('\n')); return r.scenes.scenes[0].custom!.props as T; };
const at = (n: number) => `scene_start @+${n}`, name = (n: string, f: number) => ({ name: n, at: at(f) }), text = (t: string, f: number) => ({ text: t, at: at(f) });
const make = (custom: string, base: Record<string, any>) => (x: Record<string, any> = {}, e?: any) => ({ custom, ...(e ? { expect: e } : {}), props: { ...base, ...x } });
const NAMES = ['ClinicSort', 'RipeApples', 'ToneFog', 'ExamplePull', 'LoudQuiet', 'FourCorners', 'TagWrap'];

it('all seven are registered, with activity windows, for the course looks only', () => { for (const n of NAMES) { expect(CUSTOM_COMPONENTS[n]).toBeTruthy(); expect(CUSTOM_TIMELINES[n]).toBeTruthy(); expect(COURSE_ONLY.has(n)).toBe(true); expect(WHITE_READY.has(n)).toBe(true); } });

const OLD: LabelledMessage[] = [{ text: 'HELP! My tooth is KILLING me!', label: 'urgent' }, { text: "This is the THIRD time I'm calling!", label: 'urgent' }, { text: 'I need an answer NOW!', label: 'urgent' }];
const NEW: LabelledMessage[] = [{ text: 'Sorry to bother you. My mother has chest pain.', label: 'urgent' }, { text: 'WHY is there NEVER a parking space?!', label: 'normal' }, { text: "My son can't breathe well! Please call me NOW!", label: 'urgent' }];
const POLITE = "Good morning. My father can't move his left arm.";
describe('loud, quiet and what the examples teach', () => {
  it('capital letters and exclamation marks are loud; "I", "I\'m" and a name are not', () => { expect(['HELP!', 'KILLING', 'NOW', 'me!', 'space?!'].map(loudWord)).toEqual([true, true, true, true, true]); expect(['I', "I'm", 'Sam', 'morning.', '3'].map(loudWord)).toEqual([false, false, false, false, false]); expect(isLoud(POLITE)).toBe(false); });
  it('in the old examples loudness gives the label, in the new ones it does not', () => { expect(loudDecides(OLD)).toBe(true); expect(loudDecides(NEW)).toBe(false); expect(loudDecides([...OLD, { text: 'hello', label: 'normal' }])).toBe(true); expect(loudDecides([...OLD, { text: 'hello', label: 'urgent' }])).toBe(false); });
  it('so the polite message lands on normal first, and on urgent later', () => { expect(landsIn(OLD, { text: POLITE, means: 'urgent' })).toBe('normal'); expect(landsIn(NEW, { text: POLITE, means: 'urgent' })).toBe('urgent'); expect(landsIn(OLD, { text: 'WHERE do I park?!', means: 'normal' })).toBe('urgent'); });
  it('every word of a card keeps its place in the text', () => { const w = cardWords(NEW[0].text, 40, 432); expect(w.map((q) => q.word).join(' ')).toBe(NEW[0].text); for (const q of w) { expect(NEW[0].text.slice(q.from, q.from + q.word.length)).toBe(q.word); expect(q.x + q.w).toBeLessThanOrEqual(432); } });
});

const ex = (x: LabelledMessage, f: number, more = {}) => ({ ...x, at: at(f), ...more });
const clinic = make('ClinicSort', { sort_at: at(0), trays: { urgent: name('urgent', 5), normal: name('normal', 10) }, flow: { at: at(12), until: at(72), every: 12 }, examples: OLD.map((x, i) => ex(x, 80 + 10 * i, { ok_at: at(120 + 10 * i) })), message: { parts: [text(POLITE, 210)], means: 'urgent', at: at(200), land_at: at(300) }, read_at: at(400), ask_at: at(460) });
describe('ClinicSort', () => {
  it('where the message lands is computed from the examples of that moment', () => { expect(errorsOf(clinic({}, { lands: 'normal', right: false }))).toBe(''); expect(errorsOf(clinic({}, { lands: 'urgent' }))).toContain('it is normal'); const turned = OLD.map((x, i) => ex(x, 80, { then: ex(NEW[i], 150) })); expect(errorsOf(clinic({ examples: turned }, { lands: 'urgent', right: true }))).toBe(''); expect(landing(propsOf<ClinicSortProps>(clinic({ examples: OLD.map((x, i) => ex(x, 80, { then: ex(NEW[i], 150) })) })))).toBe('urgent'); });
  it('a pile grows by one for every message that arrives', () => { const p = propsOf<ClinicSortProps>(clinic({ start: { urgent: 2, normal: 3 } })); expect(sortFlights(p).length).toBe(5); expect([0, 5000].map((f) => pileCount(p, 'urgent', f) + pileCount(p, 'normal', f))).toEqual([5, 10]); });
  it('order, length and look are checked', () => { expect(errorsOf(clinic({ ask_at: at(350) }))).toContain('the question'); expect(errorsOf(clinic({ examples: OLD.map((x, i) => ex({ ...x, text: 'Please call me back when you have a little time for my very long question' }, 80 + i)) }))).not.toBe(''); expect(errorsOf(clinic(), 'crisp')).toContain('course looks only'); });
});

const apple = (f: number) => ({ at: at(f), ok_at: at(f + 15) }), ripe = make('RipeApples', { word: 'ripe', learned: 'red', child: { at: at(0) }, word_at: at(10), apples: [apple(30), apple(60), apple(90)], pear: { at: at(130), soft_at: at(140), ask_at: at(170), no_at: at(200) }, drain_at: at(230), learned_at: at(280), share_at: at(320), stuck_at: at(360) });
it('RipeApples: three apples, then the pear, then the red', () => { expect(errorsOf(ripe())).toBe(''); expect(errorsOf(ripe({ apples: [apple(30), apple(60)] }))).not.toBe(''); expect(errorsOf(ripe({ drain_at: at(190) }))).toContain('the red drops'); });

const fog = make('ToneFog', { doubt: { at: at(0), no_at: at(20), steer_at: at(40), until: at(60) }, words: { title: 'the tone in words', at: at(66), lines: [text('Friendly, but not too friendly.', 80), text('Short, but not cold.', 110)], fog_at: at(130), lost_at: at(140) }, title: 'two replies', replies: [text('Hi Sam, your bike is ready.', 170), text('Hi Ana, it ships today.', 190)], done: { at: at(220), text: 'Hi Ben, it is on its way.' } });
it('ToneFog: words, fog, replies, answer', () => { expect(errorsOf(fog())).toBe(''); expect(errorsOf(fog({ done: { at: at(180), text: 'Hi' } }))).toContain('the answer'); expect(errorsOf(fog({ title: 'two very friendly long replies' }))).not.toBe(''); });

const tile = (kind: string, f: number) => ({ kind, ...text(kind, f) }), pull = make('ExamplePull', { tiles: [tile('format', 0), tile('tone', 30), tile('line', 60)], magnet: { at: at(100), cards: 'example', cards_at: at(110) }, answer: { name: 'answer', at: at(150), pull_at: at(170) }, extra: { text: 'red', at: at(210) } });
it('ExamplePull: three different pictures, then the magnet', () => { expect(errorsOf(pull())).toBe(''); expect(errorsOf(pull({ tiles: [tile('format', 0), tile('tone', 30), tile('tone', 60)] }))).toContain('three different pictures'); expect(errorsOf(pull({ extra: { text: 'red', at: at(160) } }))).toContain('the other things'); });

const loud = make('LoudQuiet', { note: 'simplified example', clinic: { name: 'Clinic', until: at(20) }, cards_at: at(20), examples: OLD.map((x, i) => ex(x, 60 + 30 * i)), ask_at: at(150), loud_at: at(180), learned: text('urgent = loud', 210), message: { text: `${POLITE} Thank you.`, at: at(250), polite: { part: 'Thank you.', at: at(280) }, danger: { part: "can't move his left arm.", at: at(360) } }, pear_at: at(310), quiet_at: at(340) });
it('LoudQuiet: three loud examples, one quiet message; a lit part must be in the message', () => { expect(errorsOf(loud({}, { loud: 3, message_loud: false, decides: true }))).toBe(''); expect(errorsOf(loud({}, { loud: 2 }))).toContain('it is 3'); const m = { text: POLITE, at: at(250), polite: { part: 'Thank you.', at: at(280) }, danger: { part: 'left arm.', at: at(360) } }; expect(errorsOf(loud({ message: m }))).toContain('is not in'); });

const cards = [ex(NEW[2], 100), ex(NEW[0], 130), ex(NEW[1], 160), ex({ text: 'Thank you. See you on Tuesday.', label: 'normal' }, 190)], field = make('FourCorners', { first: { at: at(0), real: text('hi, my mom has a fever', 20), perfect: text('Dear Clinic, I would like to report a matter.', 40), name: 'like the real ones', perfect_name: 'too perfect', until: at(80) }, field: { at: at(84) }, cards, clue: { text: 'urgent = loud', at: at(220), no_at: at(240) } });
it('FourCorners: the corner comes from the text and the label, and every corner is used once', () => { expect(errorsOf(field({}, { corners: 4, decides: false }))).toBe(''); expect(NEW.map(cornerOf)).toEqual([{ col: 1, row: 0 }, { col: 0, row: 1 }, { col: 0, row: 0 }]); expect(errorsOf(field({ cards: [cards[0], { ...ex(OLD[0], 130) }, cards[2]] }))).toContain('same corner'); });

const wrap = make('TagWrap', { at: at(0), examples: ['one', 'two', 'three'].map((t) => ({ text: t, label: 'urgent' })), message: 'four', wrap_at: at(30), end_at: at(80), box_at: at(100), count: { from: 3, to: 5, at: at(130), text: 'are usually enough' }, ask: { at: at(170), text: 'What do my examples have in common?' } });
it('TagWrap: tags, box, numbers, question', () => { expect(errorsOf(wrap())).toBe(''); expect(errorsOf(wrap({ count: { from: 5, to: 3, at: at(130), text: 'x' } }))).toContain('the count'); expect(errorsOf(wrap({ box_at: at(60) }))).toContain('the box of the message'); });

it('CodePanel `lang: text`: tags have their own colour, words like "is" and "in" are no keywords; its five pictures', () => {
  const lines = ['<examples>', 'WHY is there NEVER a parking space?!', '</examples>']; const t = tokenizeCode(lines, 'text'); expect(t[0]).toEqual([{ t: '<examples>', k: 'keyword' }]); expect(t[1]).toEqual([{ t: lines[1], k: 'string' }]); t.forEach((l, i) => expect(l.map((q) => q.t).join('')).toBe(lines[i]));
  for (const q of ['pair', 'quieturgent', 'loudnormal', 'health', 'ownbox']) { expect(isExamplePic(q)).toBe(true); expect(isCakePic(q)).toBe(false); expect(errorsOf({ custom: 'CodePanel', props: { code: lines.join('\n'), lang: 'text', pics: [{ at: at(0), place: q, text: 'quiet' }] } })).toBe(''); }
});

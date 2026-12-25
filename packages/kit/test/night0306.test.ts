// Night run, lesson 3.6: a washing machine with a code, a thin cookbook, a library, two ways, a pile under a line, three reasons, a map of meaning, a piece without its title. And the three pictures beside code.
import { describe, expect, it } from 'vitest';
import { barLayout, BARS, BARS_LARGE, type BarListProps } from '../src/custom/barModel';
import { isGroundPic, isSearchPic } from '../src/custom/codeModel';
import { CUSTOM_COMPONENTS, CUSTOM_TIMELINES } from '../src/custom/registry';
import { LINE, MAP, RIGHT_BOOK, RIGHT_CELL, TAKEN_BOOKS, TAKEN_CELLS, boxW, exactHit, group, pileHeight, placeXY, rightOnTable, sameWords, wayFor, type LibraryTripProps, type PageLineProps } from '../src/custom/searchModel';
import { buildEpisode, type BuildInput } from '../src/spec/build';
import { COURSE_ONLY, WHITE_READY } from '../src/theme/palette';

const input = (spec: Record<string, any>, look = 'night'): BuildInput => ({
  episode: { id: 'claude-course-03-06-x', title: 'X', look: look as never, chapters: [{ no: '03', title: 'Prompts and context' }] },
  script: [{ id: 'S01', title: 'S01', chapter: null, audioNone: true, words: 0 }], specs: { S01: { id: 'S01', type: 'custom', duration: 1500, captions: 'off', ...spec } }, alignment: null as never, options: { draft: true },
});
const errorsOf = (spec: Record<string, any>, look?: string) => { const r = buildEpisode(input(spec, look)); return r.ok ? '' : r.errors.join('\n'); };
const propsOf = <T,>(spec: Record<string, any>): T => { const r = buildEpisode(input(spec)); if (!r.ok || !r.scenes) throw new Error(r.errors.join('\n')); return r.scenes.scenes[0].custom!.props as T; };
const at = (n: number) => `scene_start @+${n}`, name = (n: string, f: number) => ({ name: n, at: at(f) }), text = (t: string, f: number) => ({ text: t, at: at(f) });
const make = (custom: string, base: Record<string, any>) => (x: Record<string, any> = {}, e?: any) => ({ custom, ...(e ? { expect: e } : {}), props: { ...base, ...x } });
const NAMES = ['WasherHelp', 'ThinCookbook', 'LibraryTrip', 'TwoWays', 'PageLine', 'WhenSearch', 'MeaningMap', 'CutPiece'];

it('all eight are registered, with activity windows, for the course looks only', () => { for (const n of NAMES) { expect(CUSTOM_COMPONENTS[n]).toBeTruthy(); expect(CUSTOM_TIMELINES[n]).toBeTruthy(); expect(COURSE_ONLY.has(n)).toBe(true); expect(WHITE_READY.has(n)).toBe(true); } });
it('exact words: a code is found with other marks and cases, a part of a code is not', () => { expect(exactHit("E18: the water can't drain.", 'e18')).toBe(true); expect(exactHit('E180: the door', 'E18')).toBe(false); expect(exactHit('error codes', 'E18')).toBe(false); expect(exactHit('anything', '')).toBe(false); expect(group(4000)).toBe('4,000'); expect(group(300)).toBe('300'); });

const page = { no: 2006, at: at(200), lines: [text("E18: the water can't drain.", 220), text('Clean the filter.', 260)] }, manual = { count: 4000, unit: 'pages', at: at(20), page };
const washer = { at: at(0), code: 'E18', code_at: at(60) }, customer = { at: at(40), hair: 'short', lines: [text('My machine shows E18.', 60)] }, answer = { at: at(100), lines: [text("I'm sorry, there's", 110)], is: 'fail', mark_at: at(150) };
const hook = make('WasherHelp', { washer, claude: { at: at(10) }, manual, customer, answer, tries: [{ text: 'new prompt', at: at(300), fail_at: at(330) }] });
describe('WasherHelp', () => {
  it('the page names the code, the answer is wrong', () => { expect(errorsOf(hook())).toBe(''); expect(errorsOf(hook(), 'crisp')).toContain('course looks only'); });
  it('a page without the code, a page after the last one, a message without the code', () => { expect(errorsOf(hook({ manual: { ...manual, page: { ...page, lines: [text('The water runs off.', 220)] } } }))).toContain('then the answer was right'); expect(errorsOf(hook({ manual: { ...manual, page: { ...page, no: 4001 } } }))).toContain('no such page'); expect(errorsOf(hook({ customer: { ...customer, lines: [text('It is loud.', 60)] } }))).toContain('does not name "E18"'); });
  it('the machine runs again only after a good answer', () => { const fixed = { ...washer, fixed: { drain_at: at(200), run_at: at(240), time: '0:45' } }, good = { ...answer, is: 'ok', lines: [text("The water can't", 110), text('drain.', 120)] }, two = { ...customer, lines: [text('My machine', 60), text('shows E18.', 70)] }; expect(errorsOf(hook({ washer: fixed, manual: undefined, tries: [], answer: good }))).toContain('does not fit in the message'); expect(errorsOf(hook({ washer: fixed, manual: undefined, tries: [], customer: two, answer: good }))).toBe(''); expect(errorsOf(hook({ washer: fixed, manual: undefined, tries: [] }))).toContain('runs after a wrong answer'); });
});

const fan = make('ThinCookbook', { wish: { dish: 'rice', at: at(0), ask_at: at(20) }, book: name('Cookbook', 50), dishes: ['egg', 'fish', 'rice', 'bread', 'pear'], fan_at: at(100), look_at: at(140), until: at(200), found_at: at(205) });
it('ThinCookbook: the wish stands in the book, every dish once', () => { expect(errorsOf(fan())).toBe(''); expect(errorsOf(fan({ dishes: ['egg', 'fish', 'pot', 'bread', 'pear'] }))).toContain('no page is about rice'); expect(errorsOf(fan({ dishes: ['egg', 'egg', 'rice', 'bread', 'pear'] }))).toContain('two pages'); });

const shelf = { at: at(0) }, helper = { name: 'by meaning', at: at(20), go_at: at(60), land_at: at(140), brings: 5, text: 'error codes' }, exact = { name: 'exact words', at: at(200), go_at: at(230), land_at: at(300), brings: 1, hit: true };
const trip = make('LibraryTrip', { kind: 'pieces', shelf, reader: { kind: 'claude', at: at(10) }, ask: { text: 'E18?', at: at(30), go_at: at(50) }, helpers: [helper], table: name('Prompt', 10), right: { at: at(150), label: 'E18' } });
describe('LibraryTrip', () => {
  it('without the second helper the right one stays on the shelf', () => { expect(errorsOf(trip({}, { found: false }))).toBe(''); expect(rightOnTable(propsOf<LibraryTripProps>(trip()))).toBe(false); expect(errorsOf(trip({}, { found: true }))).toContain('it is false'); expect(errorsOf(trip({ merge_at: at(320) }))).toContain('the end cannot be good'); });
  it('with it the right one is found, and nobody says it is not there', () => { const both = { helpers: [helper, exact], merge_at: at(330) }; expect(errorsOf(trip(both, { found: true }))).toBe(''); expect(errorsOf(trip({ ...both, none_at: at(400) }))).toContain('then the answer is there'); });
  it('a way that is too short, two librarians', () => { expect(errorsOf(trip({ helpers: [{ ...helper, land_at: at(80) }] }))).toContain('too short'); expect(errorsOf(trip({ kind: 'books', helpers: [helper, exact], ask: { dish: 'rice', at: at(30), go_at: at(50) } }))).toContain('one librarian'); });
  it('words under the table and over the reader must fit', () => { const reader = { kind: 'claude', at: at(10), ok_at: at(320), ok_text: 'model OK' }, both = { helpers: [helper, exact], merge_at: at(330) }; expect(propsOf<LibraryTripProps>(trip({ ...both, reader })).reader.okText).toBe('model OK'); expect(errorsOf(trip({ ...both, reader: { ...reader, ok_text: 'WWWWWWWWWWWW' } }))).toContain('over the reader'); expect(errorsOf(trip({ maybe: { at: at(160), until: at(200), text: "if it's there", other: "if it isn't" } }))).toBe(''); });
  it('nobody takes the right one by accident', () => { expect(TAKEN_BOOKS.some((b) => b.row === RIGHT_BOOK.row && (b.i as number) === RIGHT_BOOK.i)).toBe(false); expect(TAKEN_CELLS.some((q) => (q.col as number) === RIGHT_CELL.col && (q.row as number) === RIGHT_CELL.row)).toBe(false); });
});

const ways = make('TwoWays', { at: at(0), left: { name: 'a thin cookbook', hot_at: at(40), then: name('full context', 80) }, right: name('a huge library', 10), pour: { at: at(120), until: at(170), name: 'Prompt', pages: 12 }, claude_at: at(110) });
it('TwoWays: the name comes after its picture, not too many pages', () => { expect(errorsOf(ways())).toBe(''); expect(errorsOf(ways({ pour: { at: at(120), until: at(170), name: 'Prompt', pages: 40 } }))).toContain('8 to 20 pages'); });

const rule = { at: at(80), tokens: 200000, pages: 500, tokens_at: at(120), pages_at: at(150) }, pile = { name: 'your pages', pages: 300, at: at(90), until: at(140) };
const line = make('PageLine', { at: at(0), low: name('put it all in', 10), high: name('search first', 20), ask_at: at(40), simple_at: at(60), line: rule, pile, put_at: at(200), free: { at: at(250), ok_at: at(270) } });
it('PageLine: true scale, and a pile over the line does not go in', () => { expect(errorsOf(line({}, { way: 'all', tokens_per_page: 400 }))).toBe(''); const p = propsOf<PageLineProps>(line()); expect(pileHeight(p, 500)).toBeCloseTo(LINE.floor - LINE.y); expect(pileHeight(p, 300) / pileHeight(p, 500)).toBeCloseTo(0.6); expect(wayFor(p)).toBe('all'); expect(errorsOf(line({ pile: { ...pile, pages: 4000 } }))).toContain('does not go in as a whole'); expect(errorsOf(line({}, { tokens_per_page: 500 }))).toContain('it is 400'); });

const cards = [{ sign: 'much', ...name('too much', 20) }, { sign: 'change', ...name('changes often', 60) }, { sign: 'private', ...name('private files', 100) }], when = make('WhenSearch', { at: at(0), cards });
it('WhenSearch: three different signs, in their order', () => { expect(errorsOf(when())).toBe(''); expect(errorsOf(when({ cards: [cards[0], cards[1], { ...cards[2], sign: 'much' }] }))).toContain('three different signs'); expect(errorsOf(when({ cards: [cards[1], cards[0], cards[2]] }))).toContain('comes before'); });

const places = [{ text: 'noise while spinning', u: 0.78, v: 0.2 }, { text: "the door won't open", u: 0.19, v: 0.36 }], first = { text: 'my machine is loud', at: at(100), land_at: at(130), to: 1, word: 'loud', to_word: 'noise', words_at: at(170), ok_at: at(200) }, brings = { text: 'error codes', count: 5, at: at(330), bad_at: at(370) }, second = { at: at(230), ask_at: at(250), nothing_at: at(280), code_at: at(300), brings };
const map = make('MeaningMap', { start: { code: 'E18', at: at(0), count: 4000, unit: 'pages', count_at: at(20) }, map: { at: at(70), name: 'close together = similar meaning' }, places, first, second });
describe('MeaningMap', () => {
  it('other words, the same meaning; the code stands on no page it finds', () => { expect(errorsOf(map())).toBe(''); expect(sameWords('my machine is loud', 'noise while spinning')).toEqual([]); });
  it('the same word in both, a page that names the code, a place beside the map', () => { expect(errorsOf(map({ first: { ...first, text: 'loud noise' } }))).toContain('stands in both'); expect(errorsOf(map({ second: { ...second, brings: { ...brings, text: 'the code E18' } } }))).toContain('then the search was right'); expect(errorsOf(map({ places: [{ ...places[0], u: 0.98 }, places[1]] }))).toContain('not wholly on the map'); });
  it('the question under its place does not touch the code', () => { const x = placeXY(places[0]).x - boxW(first.text) / 2; expect(x).toBeGreaterThan(MAP.code.x + 200); });
});

const piece = { text: 'It must be replaced after two years.', at: at(0), text_at: at(40) }, label = { text: 'Model A, water filter', at: at(300), glue_at: at(330), ok_at: at(360) };
const cut = make('CutPiece', { piece, ask_at: at(80), guesses: [{ sign: 'filter', ...name('the filter?', 110) }, { sign: 'hose', ...name('the hose?', 130) }], page: { at: at(170), title: 'Model A: water filter', title_at: at(200) }, cut: { at: at(230), until: at(270) }, label, meant: 'filter' });
it('CutPiece: the piece alone does not say it, the title and the label do', () => { expect(errorsOf(cut())).toBe(''); expect(errorsOf(cut({ piece: { ...piece, text_at: undefined } }))).toBe(''); expect(errorsOf(cut({ piece: { ...piece, text: 'The filter must be replaced.' } }))).toContain('there is no trap'); expect(errorsOf(cut({ label: { ...label, text: 'Model A' } }))).toContain('it does not help'); expect(errorsOf(cut({ piece: { ...piece, text_at: at(90) } }))).toContain('comes before'); });

const rows = [{ label: 'small pieces only', value: 5.7, at: at(10) }, { label: 'plus a second look', value: 1.9, at: at(50) }], bars = make('BarList', { rows });
it('BarList large: bigger, still true, only for a few rows; without it nothing changes', () => {
  const small = propsOf<BarListProps>(bars()), big = propsOf<BarListProps>(bars({ large: true })); expect('large' in small).toBe(false); expect(barLayout(small).rows[0].w).toBe(BARS.barW); expect(barLayout(small).rowH).toBe(BARS.maxRow); const l = barLayout(big); expect(l.rows[0].w).toBe(BARS_LARGE.barW); expect(l.rows[1].w / l.rows[0].w).toBeCloseTo(1.9 / 5.7);
  expect(errorsOf(bars({ large: true, keep: { rows: [1], at: at(90), text: 'kept' } }))).toContain('without keep');
});

it('CodePanel: the three pictures of a cached document', () => { for (const q of ['cachedblock', 'newquestion', 'cacheline']) { expect(isSearchPic(q)).toBe(true); expect(isGroundPic(q)).toBe(false); expect(errorsOf({ custom: 'CodePanel', props: { code: 'x = 1', pics: [{ at: at(0), place: q, text: 'cached' }] } })).toBe(''); } });

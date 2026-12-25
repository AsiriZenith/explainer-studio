// Night run, lesson 3.5: a dog in an office, two guides, words that fit, a way out, quotes first, threads to the sentences, two limits. And the six pictures beside code.
import { describe, expect, it } from 'vitest';
import { hasWord, onPage, pieceSpots, placeFor, type CiteThreadsProps, type DogOfficeProps, type FitWordsProps } from '../src/custom/groundModel';
import { isGroundPic, isSessionPic } from '../src/custom/codeModel';
import { CUSTOM_COMPONENTS, CUSTOM_TIMELINES } from '../src/custom/registry';
import { buildEpisode, type BuildInput } from '../src/spec/build';
import { COURSE_ONLY, WHITE_READY } from '../src/theme/palette';

const input = (spec: Record<string, any>, look = 'night'): BuildInput => ({
  episode: { id: 'claude-course-03-05-x', title: 'X', look: look as never, chapters: [{ no: '03', title: 'Prompts and context' }] },
  script: [{ id: 'S01', title: 'S01', chapter: null, audioNone: true, words: 0 }], specs: { S01: { id: 'S01', type: 'custom', duration: 1500, captions: 'off', ...spec } }, alignment: null as never, options: { draft: true },
});
const errorsOf = (spec: Record<string, any>, look?: string) => { const r = buildEpisode(input(spec, look)); return r.ok ? '' : r.errors.join('\n'); };
const propsOf = <T,>(spec: Record<string, any>): T => { const r = buildEpisode(input(spec)); if (!r.ok || !r.scenes) throw new Error(r.errors.join('\n')); return r.scenes.scenes[0].custom!.props as T; };
const at = (n: number) => `scene_start @+${n}`, name = (n: string, f: number) => ({ name: n, at: at(f) }), text = (t: string, f: number) => ({ text: t, at: at(f) });
const make = (custom: string, base: Record<string, any>) => (x: Record<string, any> = {}, e?: any) => ({ custom, ...(e ? { expect: e } : {}), props: { ...base, ...x } });
const GROUND_NAMES = ['DogOffice', 'TwoGuides', 'FitWords', 'WayOut', 'QuotesFirst', 'CiteThreads', 'CiteLimits'];
const DOC = ['Work starts at nine.', 'Visitors sign in at the desk.', 'Lunch is free on Mondays.', 'Visitors wear a badge.', 'Parking is behind the office.'];

it('all seven are registered, with activity windows, for the course looks only', () => { for (const n of GROUND_NAMES) { expect(CUSTOM_COMPONENTS[n]).toBeTruthy(); expect(CUSTOM_TIMELINES[n]).toBeTruthy(); expect(COURSE_ONLY.has(n)).toBe(true); expect(WHITE_READY.has(n)).toBe(true); } });
it('a word and its plural are the same word, a part of a word is not', () => { expect(hasWord('Dogs at work', 'dog')).toBe(true); expect(hasWord('Your dog', 'dogs')).toBe(true); expect(hasWord('Hotdog stand', 'dogs')).toBe(false); });

const answer = { at: at(40), lines: [text('Yes, dogs are allowed', 50), text('on Fridays.', 70), text('See page 14.', 90)], page: 'page 14', sure_at: at(110), page_at: at(130), up_at: at(150) }, book = { name: 'Handbook', at: at(220), open_at: at(240), page: 14, head: text('Parking', 270), flip_at: at(300), none: text('“dogs”: 0', 340) };
const dog = make('DogOffice', { about: 'dogs', at: at(0), wish: { at: at(10), until: at(36) }, answer, calendar: { day: 'Friday', at: at(160) }, dog: { at: at(170) }, boss: { at: at(210) }, book, ask_at: at(400) });
describe('DogOffice', () => {
  it('page 14 is not about dogs', () => { expect(errorsOf(dog({}, { on_page: false }))).toBe(''); expect(onPage(propsOf<DogOfficeProps>(dog()))).toBe(false); });
  it('a page about dogs, another page number, no room for the book, a wrong expectation', () => { expect(errorsOf(dog({ book: { ...book, head: text('Dogs', 270) } }))).toContain('then the answer was right'); expect(errorsOf(dog({ book: { ...book, page: 15 } }))).toContain('opens at page 15'); const { up_at: _, ...low } = answer; expect(errorsOf(dog({ answer: low }))).toContain('give the answer an up_at'); expect(errorsOf(dog({}, { on_page: true }))).toContain('it is false'); expect(errorsOf(dog(), 'crisp')).toContain('course looks only'); });
  it('without a book somebody says yes', () => { expect(errorsOf(make('DogOffice', { about: 'dogs', at: at(0), answer: { at: at(10), lines: [text('Please ask the team.', 20)], ok_at: at(60) }, boss: { at: at(70), says: text('Yes!', 90) }, calendar: { day: 'Friday', at: at(120) }, dog: { at: at(120) } })())).toBe(''); expect(errorsOf(dog({ boss: { at: at(210), says: text('Yes!', 230) } }))).toContain('one of them'); });
});

const sign = { top: 'Built', big: '1410', at: at(160), read_at: at(240) }, right = { at: at(100), walk_at: at(100), point_at: at(140) }, guides = make('TwoGuides', { at: at(0), left: { at: at(10), says: text('600 years!', 40) }, right, sign });
it('TwoGuides: a sign or a document, the finger before the reading', () => { expect(errorsOf(guides())).toBe(''); const doc = { name: 'Handbook', at: at(200), only: 'only this', only_at: at(230), ok_at: at(260) }; expect(errorsOf(guides({ sign: undefined, doc }))).toBe(''); expect(errorsOf(guides({ doc }))).toContain('give one of them'); expect(errorsOf(guides({ sign: undefined }))).toContain('give one of them'); expect(errorsOf(guides({ right: { ...right, point_at: at(180) } }))).toContain('comes before'); });

const pieces = [text('Dogs at work?', 20), text('allowed on Fridays', 60), text('page 14', 160)], fit = make('FitWords', { at: at(0), pieces, firms: { at: at(90) }, shine_at: at(130), born_at: at(200), book: { name: 'Handbook', at: at(6), text: 'never opened', closed_at: at(240) } });
it('FitWords: the pieces stand side by side and in the picture', () => { expect(errorsOf(fit())).toBe(''); const s = pieceSpots(propsOf<FitWordsProps>(fit())); expect(s[1].x).toBeCloseTo(s[0].x + s[0].w); expect(s[0].x).toBeGreaterThanOrEqual(96); expect(s[2].x + s[2].w).toBeLessThanOrEqual(1824); expect(errorsOf(fit({ pieces: pieces.map((p) => ({ ...p, text: 'WWWWWWWWWWWWWWWW' })) }))).toContain('wider than the picture'); });

const way = make('WayOut', { question: { text: 'Can I bring my dog?', at: at(20), no_at: at(50), ask_at: at(80) }, book: 'Handbook', first: { name: 'An answer', at: at(120), say: 'Answer the question.', go_at: at(150), out: 'page 14', out_at: at(190) }, second: { name: 'Not found', at: at(230), open_at: at(360), go_at: at(400), ok_at: at(440) }, prompt: { at: at(260), lines: [text("Use only the handbook. If the answer isn't there,", 265), text("say that you couldn't find it.", 320)] } });
it('WayOut: the second door opens after the prompt', () => { expect(errorsOf(way())).toBe(''); expect(errorsOf(way({ second: { name: 'Not found', at: at(230), open_at: at(300), go_at: at(400), ok_at: at(440) } }))).toContain('comes before'); });

const quotes = make('QuotesFirst', { doc: { name: 'A long handbook', at: at(0), until: at(90), lines: DOC }, ask: text('What do\nvisitors need?', 60), quotes: { name: 'Quotes', at: at(100), items: [{ no: 2, at: at(120) }, { no: 4, at: at(150) }], pulse_at: at(260) }, answer: { name: 'Answer', at: at(190), lines: [text('Sign in first.', 200), text('Wear a badge.', 220)], pulse_at: at(290) } });
it('QuotesFirst: a quote is a sentence of the document', () => { expect(errorsOf(quotes())).toBe(''); expect(errorsOf(quotes({ quotes: { name: 'Quotes', at: at(100), items: [{ no: 2, at: at(120) }, { no: 9, at: at(150) }], pulse_at: at(260) } }))).toContain('there is no sentence 9'); });

const claims = [{ text: 'Sign in first.', no: 2, at: at(200), thread_at: at(220), quote_at: at(300) }, { text: 'Wear a badge.', no: 4, at: at(240), thread_at: at(260), quote_at: at(330) }], ghost = { text: 'page 14: dogs', at: at(420), no_at: at(460) };
const cite = make('CiteThreads', { typed: { text: 'See page 14', at: at(0), wrong_at: at(20), out_at: at(50) }, toggle: { name: 'Citations', at: at(80), on_at: at(140) }, doc: { name: 'Handbook', at: at(110), cut_at: at(160), lines: DOC }, answer: { name: 'Answer', at: at(190), claims }, real_at: at(380), ghost });
it('CiteThreads: a page about dogs has no place, a page about parking has one', () => {
  expect(errorsOf(cite({}, { ghost_place: 0 }))).toBe(''); const p = propsOf<CiteThreadsProps>(cite()); expect(placeFor(p.doc.lines, 'page 14: dogs')).toBe(0); expect(placeFor(p.doc.lines, 'page 14: parking')).toBe(5);
  expect(errorsOf(cite({ ghost: { ...ghost, text: 'page 14: parking' } }))).toContain('then it could happen'); expect(errorsOf(cite({ answer: { name: 'Answer', at: at(190), claims: [claims[0], { ...claims[1], no: 6 }] } }))).toContain('there is no sentence 6');
});

const limit = make('CiteLimits', { at: at(0), quote: { name: 'Real quote', text: 'Lunch is free on Mondays.', at: at(20), missed: 'on Mondays' }, claim: { text: 'Lunch is always free.', at: at(60), fail_at: at(100) }, person: { at: at(130), find_at: at(150) }, pair: { name: 'Not together', at: at(200), a: 'citations', b: 'JSON schema', b_at: at(230), box: 'one request', box_at: at(250), meet_at: at(270), code: 'error 400', fail_at: at(310) } });
it('CiteLimits: the answer really leaves something out', () => { expect(errorsOf(limit())).toBe(''); expect(errorsOf(limit({ claim: { text: 'Lunch: free on Mondays', at: at(60), fail_at: at(100) } }))).toContain('nothing was misunderstood'); expect(errorsOf(limit({ quote: { name: 'Real quote', text: 'Lunch is free on Mondays.', at: at(20), missed: 'on Sundays' } }))).toContain('is not in the quote'); });

it('CodePanel: the six pictures of a document with citations', () => { for (const q of ['docblock', 'citeon', 'asksecond', 'citeblocks', 'quoteunder', 'oneclick']) { expect(isGroundPic(q)).toBe(true); expect(isSessionPic(q)).toBe(false); expect(errorsOf({ custom: 'CodePanel', props: { code: 'x = 1', pics: [{ at: at(0), place: q, text: 'citations' }] } })).toBe(''); } });

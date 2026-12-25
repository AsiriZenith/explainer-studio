// Night run, lesson 4.4: a kitchen with a new cook, three wrong Monday reports, an empty place on a shelf, a prompt with a hundred recipes, a shelf that is read step by step, a path with three signs, one page on a desk. And the pictures beside a SKILL.md.
import { describe, expect, it } from 'vitest';
import { isPlugPic, isSkillPic } from '../src/custom/codeModel';
import { recipesAt, SHELF, slotX, titleTokens, type ReadAloudProps, type SkillShelfProps } from '../src/custom/cookModel';
import { CUSTOM_COMPONENTS, CUSTOM_TIMELINES } from '../src/custom/registry';
import { buildEpisode, type BuildInput } from '../src/spec/build';
import { COURSE_ONLY, WHITE_READY } from '../src/theme/palette';

const input = (spec: Record<string, any>, look = 'night'): BuildInput => ({
  episode: { id: 'claude-course-04-04-x', title: 'X', look: look as never, chapters: [{ no: '04', title: 'Tools and MCP' }] },
  script: [{ id: 'S01', title: 'S01', chapter: null, audioNone: true, words: 0 }], specs: { S01: { id: 'S01', type: 'custom', duration: 1500, captions: 'off', ...spec } }, alignment: null as never, options: { draft: true },
});
const errorsOf = (spec: Record<string, any>, look?: string) => { const r = buildEpisode(input(spec, look)); return r.ok ? '' : r.errors.join('\n'); };
const propsOf = <T,>(spec: Record<string, any>): T => { const r = buildEpisode(input(spec)); if (!r.ok || !r.scenes) throw new Error(r.errors.join('\n')); return r.scenes.scenes[0].custom!.props as T; };
const at = (n: number) => `scene_start @+${n}`, name = (n: string, f: number) => ({ name: n, at: at(f) }), text = (t: string, f: number) => ({ text: t, at: at(f) });
const make = (custom: string, base: Record<string, any>) => (x: Record<string, any> = {}, e?: any) => ({ custom, ...(e ? { expect: e } : {}), props: { ...base, ...x } });
const NAMES = ['NewCook', 'MondayReports', 'RecipeGap', 'ReadAloud', 'SkillShelf', 'ThreeSigns', 'OnePage'];

it('all seven are registered, with activity windows, for the course looks only', () => { for (const n of NAMES) { expect(CUSTOM_COMPONENTS[n]).toBeTruthy(); expect(CUSTOM_TIMELINES[n]).toBeTruthy(); expect(COURSE_ONLY.has(n)).toBe(true); expect(WHITE_READY.has(n)).toBe(true); } });

const guest = (is: string, t = 'Nice, but not ours') => ({ at: at(150), order: text('Soup of the house!', 170), verdict: { ...text(t, 320), is } });
const cook = make('NewCook', { cook: { at: at(0), walk_at: at(0) }, tools: { oven_at: at(10), knife_at: at(20), mixer_at: at(30) }, door: { open_at: at(60), crate_at: at(80), what: 'food' }, gap_at: at(400), soup: { at: at(220), serve_at: at(280) }, guest: guest('fail'), names: [{ place: 'tools', ...name('oven, knife, mixer', 40) }, { place: 'door', ...name('back door', 70) }] });
describe('NewCook', () => {
  it('the soup is only right with the recipe book', () => {
    expect(errorsOf(cook())).toBe(''); expect(errorsOf(cook({ guest: guest('ok', "That's our soup!") }))).toContain('without the recipe book');
    expect(errorsOf(cook({ gap_at: undefined, book: { at: at(5) }, guest: guest('ok', "That's our soup!") }))).toBe(''); expect(errorsOf(cook({ gap_at: undefined, book: { at: at(5) } }))).toContain('can not be wrong');
  });
  it('nobody judges a soup that was not made; every place has one name', () => { expect(errorsOf(cook({ soup: undefined }))).toContain('a soup nobody made'); expect(errorsOf(cook({ names: [{ place: 'door', ...name('a', 40) }, { place: 'door', ...name('b', 70) }] }))).toContain('two names'); });
  it('only the name of the book moves up', () => { const book = { gap_at: undefined, book: { at: at(5) }, guest: guest('ok', "That's our soup!") }; expect(errorsOf(cook({ ...book, names: [{ place: 'book', ...name('Skill', 40), up_at: at(140) }] }))).toBe(''); expect(errorsOf(cook({ names: [{ place: 'door', ...name('MCP', 40), up_at: at(140) }] }))).toContain('only the name of the book'); });
  it('the crate waits for the open door; course looks only', () => { expect(errorsOf(cook({ door: { open_at: at(90), crate_at: at(80), what: 'food' } }))).not.toBe(''); expect(errorsOf(cook(), 'crisp')).toContain('course looks only'); });
});

const weeks = [{ at: at(150), wrong: 'pages', count: 11, label: '11 pages', bad_at: at(180) }, { at: at(220), wrong: 'euros', label: 'in euros', bad_at: at(250) }, { at: at(290), wrong: 'returns', label: 'no returns', bad_at: at(320) }];
const mondays = make('MondayReports', { assistant: name('assistant', 0), systems: [['Sales database', 'database'], ['Calendar', 'calendar'], ['Shared files', 'files']].map(([n, kind], i) => ({ ...name(n, 20 + 20 * i), kind })), reach_at: at(90), boss: { at: at(0) }, wish: { ...text('My report, please!', 5), until: at(140) }, weeks, chat: { title: 'chat', at: at(380), lines: [text('One page, please!', 390), text('Dollars, please!', 410)], gone_at: at(460) }, idea: { ...text('One more connection!', 500), no_at: at(540) } });
it('MondayReports: the label says how many pages; the wish is gone when the report comes', () => {
  expect(errorsOf(mondays({}, { pages: 11 }))).toBe(''); expect(errorsOf(mondays({}, { pages: 12 }))).toContain('expect pages: 12'); expect(errorsOf(mondays({ weeks: [{ ...weeks[0], label: '12 pages' }, weeks[1], weeks[2]] }))).toContain('does not say 11'); expect(errorsOf(mondays({ weeks: [weeks[0], { ...weeks[1], count: 3 }, weeks[2]] }))).toContain('the others have none');
  expect(errorsOf(mondays({ wish: { ...text('My report, please!', 5), until: at(170) } }))).toContain('the wish still stands'); expect(errorsOf(mondays({ weeks: [weeks[1], { ...weeks[0], at: at(150), bad_at: at(180) }, weeks[2]] }))).not.toBe('');
});

const wishes = [text('One page!', 160), text('In dollars!', 190), text('With the returns!', 220)], gap = make('RecipeGap', { rows: { tools: { ...name('Tools', 10), ok_at: at(30) }, doors: { ...name('Connections', 50), ok_at: at(70) }, recipe: { ...name('Recipe', 90), empty_at: at(120) } }, chat: { title: "last week's chat", at: at(90), wishes, fresh: name('new chat', 280), blank_at: at(300) }, plug: { at: at(350) }, folder: name('monday-report', 420) });
it('RecipeGap: the wishes are counted, the folder comes last', () => { expect(errorsOf(gap({}, { wishes: 3 }))).toBe(''); expect(errorsOf(gap({}, { wishes: 4 }))).toContain('it is 3'); expect(errorsOf(gap({ folder: name('monday-report', 340) }))).not.toBe(''); });

const aloud = make('ReadAloud', { cook: { at: at(0) }, idea: { ...text('Put it into the system prompt!', 20), until: at(110) }, paper: name('system prompt', 40), one_at: at(120), ok_at: at(150), many: { count: 100, at: at(200), until: at(280) }, unit: { one: 'recipe', many: 'recipes' }, read_at: at(320), soup: { at: at(200), cold_at: at(400) } });
it('ReadAloud: from one recipe to a hundred', () => { expect(errorsOf(aloud({}, { recipes: 100 }))).toBe(''); expect(errorsOf(aloud({}, { recipes: 90 }))).toContain('it is 100'); const p = propsOf<ReadAloudProps>(aloud()); expect([119, 120, 199, 280, 900].map((f) => recipesAt(p, f))).toEqual([0, 1, 1, 100, 100]); expect(errorsOf(aloud({ idea: { ...text('Put it there!', 20), until: at(140) } }))).toContain('the idea still stands'); });

const skills = ['code-review', 'brand-voice', 'monday-report', 'sql-style', 'bug-report', 'price-list', 'slide-deck', 'test-plan'], shelf = make('SkillShelf', { claude: name('Claude', 0), skills, start: 4, right: 3, titles: { ...text('First: only the titles', 20), about: 'Writes the report. Use it when …', name_at: at(60), when_at: at(80), tokens: 100, cost_at: at(110) }, ask: text('The Monday report, please!', 160), pull: { at: at(200), text: 'Then: the steps', steps: 4, read_at: at(240) }, extra: { line: 'example-report.md', at: at(300), open_at: at(330), text: 'Last: only if needed' }, clean_at: at(400), grow_at: at(440) });
describe('SkillShelf', () => {
  it('the tokens of the titles are calculated', () => { expect(errorsOf(shelf({}, { title_tokens: 400 }))).toBe(''); expect(errorsOf(shelf({}, { title_tokens: 1000 }))).toContain('it is 400'); expect(titleTokens(propsOf<SkillShelfProps>(shelf()))).toBe(400); });
  it('a Skill name is lowercase with hyphens, and stands there once', () => { for (const bad of ['Monday-Report', 'monday_report', 'monday report', '-monday']) expect(errorsOf(shelf({ skills: [bad, ...skills.slice(1)] }))).toContain('lowercase letters'); expect(errorsOf(shelf({ skills: ['sql-style', ...skills.slice(1)] }))).toContain('twice'); });
  it('the right book is there from the start, and some come later', () => { expect(errorsOf(shelf({ right: 5 }))).toContain('not on the shelf'); expect(errorsOf(shelf({ start: 8 }))).toContain('nothing is left'); });
  it('all places stand on the board', () => { for (let i = 0; i < SHELF.slots; i++) { expect(slotX(i) - SHELF.spine.w / 2).toBeGreaterThan(SHELF.x); expect(slotX(i) + SHELF.spine.w / 2).toBeLessThan(SHELF.x + SHELF.w); } });
});

const signs = [['oven', 'Tool'], ['door', 'MCP server'], ['book', 'Skill']].map(([art, n], i) => ({ lines: ['One thing in', 'my own app?'], at: at(60 + 80 * i), art, name: n, yes_at: at(100 + 80 * i) })), path = make('ThreeSigns', { walk_at: at(0), signs_at: at(20), signs });
it('ThreeSigns: three different signs, the answer after its question', () => { expect(errorsOf(path())).toBe(''); expect(errorsOf(path({ signs: [signs[0], signs[1], { ...signs[2], art: 'door' }] }))).toContain('three different signs'); expect(errorsOf(path({ signs: [{ ...signs[0], yes_at: at(50) }, signs[1], signs[2]] }))).not.toBe(''); });

const page = make('OnePage', { page: { at: at(10) }, checks: [text('One page', 40), text('In dollars', 70), text('With the returns', 100)], boss: { ...name('boss', 0), smile_at: at(150) }, quiet_at: at(180) });
it('OnePage: first the three ticks, then the smile, then nothing to say', () => { expect(errorsOf(page())).toBe(''); expect(errorsOf(page({ quiet_at: at(140) }))).not.toBe(''); expect(errorsOf(page({ checks: [text('One page', 40)] }))).not.toBe(''); });

it('CodePanel: the pictures of a SKILL.md', () => { for (const q of ['skillfolder', 'skillwhen', 'skillsteps', 'skillresult']) { expect(isSkillPic(q)).toBe(true); expect(isPlugPic(q)).toBe(false); } expect(isSkillPic('servername')).toBe(false); });

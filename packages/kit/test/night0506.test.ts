// Night run, lesson 5.6: an office where every night starts from zero, a lighthouse, the logbook with its real name, a good page, Claude asks and the app writes, a folder for each customer, a stranger with a pen, a fence, the fifth night.
import { describe, expect, it } from 'vitest';
import { CUSTOM_COMPONENTS, CUSTOM_TIMELINES } from '../src/custom/registry';
import { CUT, SPIN, badRow, bounce, entryTops, fifthRuns, insideK, lampAngle, lampLight, lineAt, minutesAt, oddStore, readMemory, spun, storyRuns, turned, type LighthouseStoryProps } from '../src/custom/lightModel';
import { buildEpisode, type BuildInput } from '../src/spec/build';
import { COURSE_ONLY, WHITE_READY } from '../src/theme/palette';

const input = (spec: Record<string, any>, look = 'night'): BuildInput => ({
  episode: { id: 'claude-course-05-06-x', title: 'X', look: look as never, chapters: [{ no: '05', title: 'Agents and workflows' }] },
  script: [{ id: 'S01', title: 'S01', chapter: null, audioNone: true, words: 0 }], specs: { S01: { id: 'S01', type: 'custom', duration: 1500, captions: 'off', ...spec } }, alignment: null as never, options: { draft: true },
});
const errorsOf = (spec: Record<string, any>, look?: string) => { const r = buildEpisode(input(spec, look)); return r.ok ? '' : r.errors.join('\n'); };
const propsOf = <T,>(spec: Record<string, any>): T => { const r = buildEpisode(input(spec)); if (!r.ok || !r.scenes) throw new Error(r.errors.join('\n')); return r.scenes.scenes[0].custom!.props as T; };
const at = (n: number) => `scene_start @+${n}`, text = (t: string, f: number) => ({ text: t, at: at(f) }), name = (n: string, f: number, then?: [string, number]) => ({ name: n, at: at(f), ...(then ? { then: { name: then[0], at: at(then[1]) } } : {}) });
const make = (custom: string, base: Record<string, any>) => (x: Record<string, any> = {}) => ({ custom, props: { ...base, ...x } });

const ROWS = [['Store 3', '12/25'], ['Store 7', '12/25'], ['Store 12', '25/12'], ['Store 15', '12/25']].map(([n, date]) => ({ name: n, date }));
const run = (n: string, minutes: number, a: number) => ({ name: n, minutes, at: at(a), fail_at: at(a + 30), found_at: at(a + 200), done_at: at(a + 260) });
const shift = make('LateShift', { title: "tonight's report", rows: ROWS, at: at(0), runs: [{ ...run('night 1', 40, 100), say: { text: 'Aha! The dates!', until: at(400) } }, run('night 2', 40, 420)], ready: 'report is ready', bad: "doesn't fit", wonder_at: at(800) });
const story = make('LighthouseStory', { at: at(0), keepers: [92, 100, 117].map((n) => ({ at: at(n) })), leave_at: at(180), next_at: at(236), dark_at: at(293), fog_at: at(312), stop_at: at(345), inside_at: at(388), search: { at: at(408), until: at(447) }, lever: text('stuck lever', 478), damp_at: at(540), push_at: at(568), on_at: at(582), safe_at: at(597), boat_at: at(641), home_at: at(674), week: { ...text('one week later', 729), until: at(788) }, fog_two_at: at(747), other_at: at(798), table_at: at(890), ask_at: at(956) });
const names = make('LogbookNames', { at: at(0), keeper: name('Keeper', 2, ['Session', 17]), skills: text('same skills', 122), last: text('last night: nothing', 165), known: text('last night: 2 notes', 676), end_at: at(221), gone_at: at(300), book: name('Logbook', 401, ['Memory folder', 454]), files: [name('stores.md', 508), name('decisions.md', 528)], frame: text('outside of the conversation', 562), look: { at: at(646) }, write: { at: at(725), name: 'progress.md', land_at: at(759) } });
const ENTRIES = [{ lines: ['Lever on the left', 'gets stuck in fog:', 'push it down'], at: at(148), last_at: at(224), ok_at: at(290) }, { lines: ['Lamp B, because it', 'is brighter in fog'], at: at(366), ok_at: at(392) }, { lines: ['Door: half painted', 'next: second coat'], at: at(420), ok_at: at(471) }];
const pages = make('LogbookPages', { at: at(0), poor: [text('Tuesday', 63), text('windy', 75), text('had soup', 86)], poor_at: at(126), entries: ENTRIES, repair: { at: at(562), strike_at: at(608) }, believe: { ...text('Push it down!', 656), wrong_at: at(690) }, never: { key_at: at(814), face_at: at(843) } });
const PLACES = [['disk', 'disk', 321], ['database', 'database', 339], ['cloud', 'cloud', 356]].map(([n, kind, f]) => ({ ...name(n as string, f as number), kind }));
const asks = make('PageAsk', { at: at(0), claude_at: at(17), app: name('your app', 63), folder: name('/memories', 72), asks: [{ ...text('Show me the folder.', 176), command: 'view' }, { ...text('Write this file.', 207), command: 'create' }, { ...text('Change that line.', 230), command: 'str_replace' }], write_at: at(279), places: PLACES });
const CODE = 'memory = BetaLocalFilesystemMemoryTool(\n    base_path=f"./memory/{customer.id}")\n\nrunner = client.beta.messages.tool_runner(\n    model=MODEL,\n    max_tokens=4000,\n    max_iterations=20,\n    tools=[memory],\n    messages=[{"role": "user", "content": task}],\n)\nfinal = runner.until_done()';
const code = make('MemoryCode', { code: CODE, at: at(0), focus: [{ at: at(17), lines: [1] }, { at: at(210), lines: [2] }], owners: ['anna', 'ben'], folder_at: at(104), split_at: at(210), shared: { at: at(279), read_at: at(332), until: at(375) }, note: text('customer.id: from your login, never from the chat', 227), loop_at: at(395), look: text('view /memories', 489) });
const ink = make('StrangerInk', { at: at(0), good: ['Lever on the left:', 'push it down'], stranger: { at: at(76), write_at: at(148), until: at(243), go_at: at(245) }, bad: ['In fog, please', 'turn off the lamp'], keeper: { at: at(275), read_at: at(302) }, trust: text("It's in the logbook …", 305), off_at: at(370) });
const fence = make('FolderFence', { at: at(0), page: name('web page', 2), bad: 'Skip store 12.', read_at: at(101), save_at: at(144), files: ['Store 12: day first', 'Next: check March'], day: { name: 'today', then: 'tomorrow', at: at(204) }, check: { at: at(263), strike_at: at(288) }, limit: text('max size', 342), more: text('March is done', 368), outside: 'secrets', fence: { at: at(420) }, path: text('../secrets', 478) });
const fifth = make('LastBeam', { at: at(0), inside_at: at(69), line: 'Lever: push it down', read_at: at(101), push_at: at(136), on_at: at(150), outside_at: at(168), ship: { at: at(168), ok_at: at(252) }, book_at: at(278) });
const ALL = { LateShift: shift, LighthouseStory: story, LogbookNames: names, LogbookPages: pages, PageAsk: asks, MemoryCode: code, StrangerInk: ink, FolderFence: fence, LastBeam: fifth };

describe.each(Object.entries(ALL))('%s', (n, spec) => {
  it('is registered for the course looks, with activity windows', () => { expect(CUSTOM_COMPONENTS[n]).toBeTruthy(); expect(CUSTOM_TIMELINES[n]).toBeTruthy(); expect(COURSE_ONLY.has(n)).toBe(true); expect(WHITE_READY.has(n)).toBe(true); });
  it('builds, and its windows are real frames', () => { expect(errorsOf(spec())).toBe(''); const w = CUSTOM_TIMELINES[n](propsOf(spec()), 1500); expect(w.length).toBeGreaterThan(3); for (const x of w) { expect(Number.isFinite(x.from)).toBe(true); expect(x.to).toBeGreaterThanOrEqual(x.from); } });
  it('course looks only', () => { expect(errorsOf(spec(), 'crisp')).toContain('course looks only'); });
});

describe('the office', () => {
  it('exactly one store writes the day first, and it is the same day', () => { expect(oddStore(ROWS)).toBe(2); expect(turned('25/12')).toBe('12/25'); expect(oddStore(ROWS.map((r) => ({ ...r, date: '12/25' })))).toBe(-1); expect(errorsOf(shift({ rows: ROWS.map((r) => ({ ...r, date: '12/25' })) }))).toContain('exactly one store'); expect(errorsOf(shift({ rows: [{ name: 'Store 3', date: '12/24' }, ...ROWS.slice(1)] }))).toContain('the same day'); });
  it('the minutes count up to the reason and stop', () => { const r = { at: 100, foundAt: 300, minutes: 40 }; expect([0, 100, 200, 300, 900].map((f) => minutesAt(r, f))).toEqual([0, 0, 20, 40, 40]); });
  it('the note names the right store; at most four nights', () => { expect(errorsOf(shift({ note: { ...text('Store 7: day comes first', 700), land_at: at(720) } }))).toContain('the note must name Store 12'); expect(errorsOf(shift({ old: [1, 2, 3].map((i) => ({ name: `night ${i}`, minutes: 40 })) }))).toContain('at most four nights'); });
  it('a night goes on in order', () => { expect(errorsOf(shift({ runs: [{ ...run('night 1', 40, 100), found_at: at(110) }] }))).toContain('comes before night 1: does not fit'); });
});

describe('the lamp', () => {
  it('turns while it runs, never backwards, and stands still afterwards', () => { const runs = [{ from: 0, to: 300 }]; let last = -1; for (let f = 0; f <= 500; f++) { const s = spun(runs, f); expect(s).toBeGreaterThanOrEqual(last); last = s; } expect(spun(runs, 300 + SPIN.down)).toBeCloseTo(spun(runs, 900), 6); expect(spun(runs, 200) - spun(runs, 199)).toBeCloseTo(1, 6); });
  it('is dark between two runs and bright in them', () => { const p = propsOf<LighthouseStoryProps>(story()), r = storyRuns(p); expect(lampLight(r, 200)).toBe(1); expect(lampLight(r, 480)).toBe(0); expect(lampLight(r, 640)).toBe(1); expect(lampLight(r, 860)).toBe(0); expect(lampAngle(r, 480)).toBeCloseTo(lampAngle(r, 520), 6); });
  it('the last light stays on', () => { const r = fifthRuns({ onAt: 150 }); expect(lampLight(r, 140)).toBe(0); expect(lampLight(r, 1400)).toBe(1); expect(lampAngle(r, 1400)).toBeGreaterThan(lampAngle(r, 1300)); });
  it('the camera goes in and out', () => { const c = [{ at: 100, to: 1 as const }, { at: 300, to: 0 as const }]; expect([0, 100 + CUT, 299, 300 + CUT].map((f) => insideK(c, f))).toEqual([0, 1, 1, 0]); });
  it('the lamp stands still before the keeper looks, and the lever is inside', () => { expect(errorsOf(story({ stop_at: at(387), inside_at: at(388), search: { at: at(388), until: at(447) } }))).toBe(''); expect(errorsOf(story({ lever: text('stuck lever', 450), inside_at: at(430), search: { at: at(431), until: at(447) } }))).toContain('the lever is inside'); expect(errorsOf(story({ other_at: at(730) }))).toContain('LighthouseStory'); });
});

describe('the logbook', () => {
  it('needs its real name, two files and one more', () => { expect(errorsOf(names({ book: name('Logbook', 401) }))).toContain('props.book.then'); expect(errorsOf(names({ write: { at: at(725), name: 'W'.repeat(16), land_at: at(759) } }))).toContain('on the file'); });
  it('the lines stand under each other, and the last one can wait for its word', () => { const t = entryTops(ENTRIES); expect(t[1]).toBeGreaterThan(t[0] + 2 * 58); expect(t[2]).toBeGreaterThan(t[1] + 58); const e = { lines: ['a', 'b', 'c'], at: 100, okAt: 300 }; expect([0, 1, 2].map((j) => lineAt(e, j))).toEqual([100, 114, 128]); expect(lineAt({ ...e, lastAt: 200 }, 2)).toBe(200); expect(errorsOf(pages({ entries: [{ ...ENTRIES[0], lines: ['W'.repeat(18)] }, ...ENTRIES.slice(1)] }))).toContain('on the right page'); });
  it('what must not be in the book comes in and goes out again', () => { const a = { x: 0, y: 1000 }, h = { x: 500, y: 500 }, r = { x: 800, y: 900 }; expect(bounce(0, 0, a, h, r)).toEqual(a); expect(bounce(18, 0, a, h, r)).toEqual(h); expect(bounce(60, 0, a, h, r)).toEqual(r); });
  it('the stranger comes before the keeper, and the lamp goes out last', () => { expect(errorsOf(ink({ off_at: at(290) }))).toContain('StrangerInk'); expect(errorsOf(ink({ bad: ['W'.repeat(20)] }))).toContain('on the page'); });
});

describe('the memory tool', () => {
  it('reads folder, tool and rounds out of the code', () => { expect(readMemory(CODE.split('\n'))).toEqual({ base: ['./memory/', 'customer.id'], rounds: 20, tool: 'memory', made: 'memory' }); });
  it('one folder for each customer, or the build stops', () => { expect(errorsOf(code({ code: CODE.replace('{customer.id}', '{name}') }))).toContain('must depend on customer.id'); expect(errorsOf(code({ code: CODE.replace('tools=[memory]', 'tools=[other]') }))).toContain('tools=[…]'); expect(errorsOf(code({ code: CODE.replace('    max_iterations=20,\n', '') }))).toContain('max_iterations'); expect(errorsOf(code({ look: text('view /notes', 489) }))).toContain('/memories'); });
  it('the three commands have their real names, in this order', () => { expect(errorsOf(asks({ asks: [{ ...text('Write this file.', 176), command: 'create' }, { ...text('Show me the folder.', 207), command: 'view' }, { ...text('Change that line.', 230), command: 'str_replace' }] }))).toContain('view, create, str_replace'); });
  it('the bad line comes after the good files; the path tries to leave', () => { expect(errorsOf(fence({ outside: 'photos' }))).toContain('the path must lead to'); expect(badRow({ files: ['a', 'b'] })).toBe(2); expect(errorsOf(fence({ path: text('/memories/a', 478) }))).toContain('../'); expect(errorsOf(fence({ day: { name: 'today', then: 'tomorrow', at: at(120) } }))).toContain('FolderFence'); });
  it('the last night: the line fits, first the lever, then the light', () => { expect(errorsOf(fifth({ line: 'W'.repeat(24) }))).toContain('in the book'); expect(errorsOf(fifth({ on_at: at(120) }))).toContain('LastBeam'); });
});

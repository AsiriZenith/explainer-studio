// Night run, lesson 2.8: the key in a public file, the house key, the photo album, the changed lock, three boxes, where a key comes from, the robot and its pass, the calm Friday.
import { describe, expect, it } from 'vitest';
import { isKeyPic, isBankPic } from '../src/custom/codeModel';
import { ALBUM, BOXES, CI, placed, HOUSE, LEAK, LOCK, MASKED, PASS, copyAt, daysLeft, liveCopies, pageHasKey, passLeft, spentAt, topPage, type ChangeLockProps, type KeyLeakProps, type PhotoAlbumProps, type RobotPassProps } from '../src/custom/keyModel';
import { CUSTOM_COMPONENTS, CUSTOM_TIMELINES } from '../src/custom/registry';
import { buildEpisode, type BuildInput } from '../src/spec/build';
import { COURSE_ONLY, WHITE_READY } from '../src/theme/palette';

const input = (spec: Record<string, any>, look = 'night'): BuildInput => ({
  episode: { id: 'claude-course-02-08-x', title: 'X', look: look as never, chapters: [{ no: '02', title: 'Messages API' }] },
  script: [{ id: 'S01', title: 'S01', chapter: null, audioNone: true, words: 0 }], specs: { S01: { id: 'S01', type: 'custom', duration: 1500, captions: 'off', ...spec } }, alignment: null as never, options: { draft: true },
});
const errorsOf = (spec: Record<string, any>, look?: string) => { const r = buildEpisode(input(spec, look)); return r.ok ? '' : r.errors.join('\n'); };
const propsOf = <T,>(spec: Record<string, any>): T => { const r = buildEpisode(input(spec)); if (!r.ok || !r.scenes) throw new Error(r.errors.join('\n')); return r.scenes.scenes[0].custom!.props as T; };
const at = (n: number) => `scene_start @+${n}`, name = (n: string, f: number) => ({ name: n, at: at(f) }), text = (t: string, f: number) => ({ text: t, at: at(f) });
const make = (custom: string, base: Record<string, any>) => (x: Record<string, any> = {}, e?: any) => ({ custom, ...(e ? { expect: e } : {}), props: { ...base, ...x } });

it('all nine are registered, with activity windows, for the course looks only', () => { for (const n of ['KeyLeak', 'HouseKey', 'PhotoAlbum', 'ChangeLock', 'ThreeBoxes', 'KeySources', 'CiRobot', 'RobotPass', 'CalmFriday']) { expect(CUSTOM_COMPONENTS[n]).toBeTruthy(); expect(CUSTOM_TIMELINES[n]).toBeTruthy(); expect(COURSE_ONLY.has(n)).toBe(true); expect(WHITE_READY.has(n)).toBe(true); } });

const file = { at: at(0), paste_at: at(50), works_at: at(100), cut_at: at(300) }, page = (a: number, b: number) => ({ at: at(110), sends: [at(a), at(b)], look_at: at(420) });
const leak = make('KeyLeak', { day: { name: 'Friday night', at: at(0), then: name('Sunday', 500) }, who: { at: at(0), oops_at: at(250), bed_at: at(400), back_at: at(500) }, file, page: page(150, 350), gone: text('key deleted', 410), message: text('Limit reached', 520), meter: { name: 'Spending', at: at(530), fill_at: at(540), full_at: at(600) }, thief: { at: at(620) }, ask: { at: at(700) } });
describe('KeyLeak', () => {
  it('a public page shows the file as it was when it was sent', () => {
    expect(errorsOf(leak({}, { public: [true, false] }))).toBe(''); expect(errorsOf(leak({}, { public: [true, true] }))).toContain('it is true, false'); expect(errorsOf(leak({ page: page(150, 280) }))).toContain('comes before the deleted line'); expect(errorsOf(leak(), 'crisp')).toContain('course looks only');
    const p = propsOf<KeyLeakProps>(leak()); expect([149, 150 + LEAK.fly, 349, 350 + LEAK.fly].map((f) => pageHasKey(p, f))).toEqual([false, true, true, false]);
  });
  it('the meter is full exactly at its word and stays full', () => { const p = propsOf<KeyLeakProps>(leak()); expect([0, 540, 570, 600, 900].map((f) => spentAt(p.meter, f))).toEqual([0, 0, 0.5, 1, 1]); });
});

const house = make('HouseKey', { key: name('API key', 0), house: { at: at(0) }, tag: text('no name', 60), stranger: { at: at(100), take_at: at(130), walk_at: at(160), in_at: at(210) }, bill: { ...name('Your bill', 260), pulses: [] } });
it('HouseKey: first the key, then the open door, then the bill; the dotted line is optional and comes first', () => { expect(errorsOf(house())).toBe(''); expect(errorsOf(house({ house: { at: at(0), fits_at: at(30) } }))).toBe(''); expect(errorsOf(house({ house: { at: at(0), fits_at: at(90) } }))).toContain('comes before the dotted line'); expect(errorsOf(house({ bill: { ...name('Your bill', 200), pulses: [] } }))).toContain('the bill'); expect(HOUSE.bill.x + HOUSE.bill.w).toBeLessThan(HOUSE.x - 390 * HOUSE.s); });

const pages = [{ caption: 'last night', key: true, at: at(40) }, { caption: 'today', key: false, turn_at: at(100), at: at(122) }];
const album = make('PhotoAlbum', { file: { at: at(0) }, name: name('Album', 0), pages, empty_at: at(160), back_at: at(220), found_at: at(260), bots: [at(300)], copy_at: at(340) });
it('PhotoAlbum: the old picture stays in the album, and the key is found on it', () => {
  expect(errorsOf(album({}, { key: [true, false] }))).toBe(''); expect(errorsOf(album({ pages: [pages[0], { ...pages[1], key: true }] }))).toContain('nothing was deleted'); expect(errorsOf(album({ pages: [{ ...pages[0], key: false }, pages[1]] }))).toContain('not on that picture'); expect(errorsOf(album({ pages: [pages[0], { ...pages[1], at: at(104) }] }))).toContain('before its page is there');
  const p = propsOf<PhotoAlbumProps>(album()); expect([0, 99, 100, 219, 220].map((f) => topPage(p, f))).toEqual([0, 0, 1, 1, 0]); expect(ALBUM.x + ALBUM.w).toBeLessThanOrEqual(1824);
});

const lockBase = { tries: [{ what: 'file', ...text('line deleted', 0), no_at: at(30) }], copies: { at: at(60), dead_at: at(220) }, door: { at: at(100), out_at: at(120), in_at: at(140) }, console: { at: at(180), old: { name: 'old key', off_at: at(200) }, fresh: { name: 'new key', at: at(300), go_at: at(340) }, safe: name('right place', 320) }, order: { first: text('disable the key', 380), then: text('look for the reason', 400) }, date: { days: 30, at: at(440), run_at: at(480), forgotten_at: at(500), end_at: at(540) } };
const lock = make('ChangeLock', lockBase);
describe('ChangeLock', () => {
  it('no copy works after the old key is disabled, and none turns grey before', () => {
    expect(errorsOf(lock({}, { copies_left: 0 }))).toBe(''); expect(errorsOf(lock({}, { copies_left: 9 }))).toContain('it is 0'); expect(errorsOf(lock({ copies: { at: at(60), dead_at: at(150) } }))).toContain('the grey copies'); const p = propsOf<ChangeLockProps>(lock()); expect([199, 200].map((f) => liveCopies(p, f))).toEqual([9, 0]);
    expect(errorsOf(lock({ order: { first: text('look for the reason', 400), then: text('disable the key', 380) } }))).toContain('comes before');
  });
  it('the days run out exactly at the last day', () => { const p = propsOf<ChangeLockProps>(lock()); expect([0, 480, 510, 540, 900].map((f) => daysLeft(p.date, f))).toEqual([30, 30, 15, 0, 0]); });
  it('nine copies do not lie on each other, and stay left of the Console', () => { const xs = Array.from({ length: 9 }, (_, i) => copyAt(i)); xs.forEach((a, i) => xs.slice(i + 1).forEach((b) => expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(110))); expect(Math.max(...xs.map((a) => a.x)) + 100).toBeLessThan(LOCK.right.x); });
});

const box = (kind: string, n: string, f: number) => ({ kind, ...name(n, f), gist: text('the same everywhere', f + 20), pulses: [] }), thing = (kind: string, b: string, t: string, f: number) => ({ kind, box: b, ...text(t, f) });
const items = [thing('code', 'code', 'def answer():', 30), thing('setting', 'setting', 'MODEL=opus', 130), thing('secret', 'secret', MASKED, 230)];
const boxes = make('ThreeBoxes', { boxes: [box('code', 'Code', 20), box('setting', 'Settings', 120), box('secret', 'Secrets', 220)], items, seen_at: at(60), lock_at: at(280), never: [name('code', 300)], phone: { at: at(360), open_at: at(400), fall_at: at(440) } });
it('ThreeBoxes: a place changes the value of its own setting only', () => { const ps = [{ name: 'test', at: 10, sets: 'URL=test.shop' }, { name: 'real', at: 20, sets: 'URL=my.shop' }]; expect([0, 10, 25].map((f) => placed(ps, 'URL=localhost', f))).toEqual(['URL=localhost', 'URL=test.shop', 'URL=my.shop']); expect(placed(ps, 'MODEL=opus', 25)).toBe('MODEL=opus'); expect(errorsOf(boxes({ places: [{ ...name('test', 160), sets: 'PORT=80' }] }))).toContain('no such setting'); });
it('ThreeBoxes: a thing in the wrong box and a text like a real key stop the build', () => {
  expect(errorsOf(boxes())).toBe(''); expect(errorsOf(boxes({ items: [items[0], items[1], thing('secret', 'setting', MASKED, 230)] }))).toContain('is a secret: it must not go into the box "setting"'); expect(errorsOf(boxes({ items: [items[0], items[1], thing('secret', 'secret', 'sk-ant-' + 'a1b2', 230)] }))).toContain('looks like a real key'); expect(errorsOf(boxes({ items: [items[0], thing('setting', 'setting', 'MODEL=opus', 100), items[2]] }))).toContain('comes before its box'); expect(BOXES.x[2] + BOXES.w).toBe(1824);
});

const sources = make('KeySources', { program: { at: at(0), asks: [at(20)] }, variable: { ...name('environment variable', 40), text: 'ANTHROPIC_API_KEY' }, env: { at: at(80), give_at: at(110), note: 'via python-dotenv' }, ignore: { at: at(160), line_at: at(180) }, photo: { at: at(220), files: ['app.py'], ok_at: at(250) }, server: { ...name('real server', 300), safe: 'secrets manager', give_at: at(340) } });
it('KeySources: the file with the key is never on the picture', () => { expect(errorsOf(sources())).toBe(''); expect(errorsOf(sources({ photo: { at: at(220), files: ['app.py', '.env'], ok_at: at(250) } }))).toContain('cannot be on the picture'); });

const sheet = { name: 'CI instructions', at: at(120), lines: ['- run: pytest', '  env:', '    ANTHROPIC_API_KEY: ${{ secrets.ANTHROPIC_API_KEY }}'], raw: `    ANTHROPIC_API_KEY: ${MASKED}`, bad_at: at(140), photo_at: at(180), name_at: at(300) }, safe = { ...name('GitHub Secrets', 220), fill_at: at(250), give_at: at(340) };
const ci = make('CiRobot', { robot: { at: at(0), long: text('continuous integration', 30), pulses: [] }, asks: { ...text('a key?', 20), until: at(60) }, belt: { at: at(70) }, sheet, safe });
it('CiRobot: at the end only the name of the key is in the instructions, and the safe is filled before the robot gets it', () => { expect(errorsOf(ci())).toBe(''); expect(errorsOf(ci({ sheet: { ...sheet, lines: [...sheet.lines.slice(0, 2), sheet.raw] } }))).toContain('must take the key from the safe'); expect(errorsOf(ci({ safe: { ...safe, fill_at: at(320) } }))).toContain('comes before the key in the safe'); expect(CI.sheet.y + CI.sheet.h).toBeLessThan(CI.safe.y); });

const gains = ['free', 'fast', 'same'].map((icon, i) => ({ icon, ...text(icon, 440 + 20 * i) }));
const pass = make('RobotPass', { robot: { at: at(0) }, key: { at: at(0), gone_at: at(30) }, desk: name('Reception', 60), id: text('Robot', 80), pass: { ...text('VISITOR', 120), valid: 'valid for a short time', run_at: at(150), end_at: at(250) }, tests: { at: at(300), rest_at: at(330) }, saved: text('saved reply', 380), gains });
it('RobotPass: the pass runs out; the gain cards stay between the robot and Claude', () => { expect(errorsOf(pass())).toBe(''); expect(errorsOf(pass({ gains: gains.slice(0, 2) }))).not.toBe(''); const p = propsOf<RobotPassProps>(pass()); expect([0, 150, 200, 250, 900].map((f) => passLeft(p.pass, f))).toEqual([1, 1, 0.5, 0, 0]); expect(PASS.gain.x + 3 * PASS.gain.w + 2 * PASS.gain.gap).toBeLessThan(PASS.claude.x - 130 * PASS.claude.s); });

const calm = make('CalmFriday', { day: name('Friday night', 0), file: { line: 'client = Anthropic()', at: at(0), ok_at: at(80) }, safe: { ...name('secrets', 0), key_at: at(40) }, date: text('end date', 120), cup_at: at(160) });
it('CalmFriday: no key in the file at the end', () => { expect(errorsOf(calm())).toBe(''); expect(errorsOf(calm({ file: { line: 'key = "sk-ant-' + 'x9"', at: at(0), ok_at: at(80) } }))).toContain('looks like a real key'); });

it('CodePanel: pictures of the key', () => { expect(['nothing', 'findskey', 'dials', 'nokey', 'form'].map(isKeyPic)).toEqual([true, true, true, true, false]); expect(isBankPic('findskey')).toBe(false); });

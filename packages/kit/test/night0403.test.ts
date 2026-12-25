// Night run, lesson 4.3: a web of lines and one shared standard, a wall before and after the shared plug, the plug with its real name, three pins, two places, a strange box, a gate for rights, a wall with fifty switches. And the pictures beside the server code.
import { describe, expect, it } from 'vitest';
import { isPlugPic, isSwitchPic } from '../src/custom/codeModel';
import { CUSTOM_COMPONENTS, CUSTOM_TIMELINES } from '../src/custom/registry';
import { CROWD, crowdAt, linesShown, repairsOf, stops, toolsAt, type AppWebProps, type SwitchCrowdProps } from '../src/custom/plugModel';
import { buildEpisode, type BuildInput } from '../src/spec/build';
import { COURSE_ONLY, WHITE_READY } from '../src/theme/palette';

const input = (spec: Record<string, any>, look = 'night'): BuildInput => ({
  episode: { id: 'claude-course-04-03-x', title: 'X', look: look as never, chapters: [{ no: '04', title: 'Tools and MCP' }] },
  script: [{ id: 'S01', title: 'S01', chapter: null, audioNone: true, words: 0 }], specs: { S01: { id: 'S01', type: 'custom', duration: 1500, captions: 'off', ...spec } }, alignment: null as never, options: { draft: true },
});
const errorsOf = (spec: Record<string, any>, look?: string) => { const r = buildEpisode(input(spec, look)); return r.ok ? '' : r.errors.join('\n'); };
const propsOf = <T,>(spec: Record<string, any>): T => { const r = buildEpisode(input(spec)); if (!r.ok || !r.scenes) throw new Error(r.errors.join('\n')); return r.scenes.scenes[0].custom!.props as T; };
const at = (n: number) => `scene_start @+${n}`, name = (n: string, f: number) => ({ name: n, at: at(f) }), text = (t: string, f: number) => ({ text: t, at: at(f) });
const make = (custom: string, base: Record<string, any>) => (x: Record<string, any> = {}, e?: any) => ({ custom, ...(e ? { expect: e } : {}), props: { ...base, ...x } });
const NAMES = ['AppWeb', 'PlugHouse', 'NamedPlug', 'ThreePins', 'TwoPlaces', 'StrangeBox', 'RightsGate', 'SwitchCrowd'];

it('all eight are registered, with activity windows, for the course looks only', () => { for (const n of NAMES) { expect(CUSTOM_COMPONENTS[n]).toBeTruthy(); expect(CUSTOM_TIMELINES[n]).toBeTruthy(); expect(COURSE_ONLY.has(n)).toBe(true); expect(WHITE_READY.has(n)).toBe(true); } });

const apps = (breaks: boolean) => [['Support', 'support'], ['Sales', 'sales'], ['Office', 'office']].map(([n, sign], i) => ({ ...name(n, 10 * i), sign, ...(breaks ? { break_at: at(300 + 40 * i) } : {}) }));
const services = [['Calendar', 'calendar'], ['Files', 'files'], ['Customers', 'people'], ['Tickets', 'tickets']].map(([n, kind], i) => ({ ...name(n, 40 + 10 * i), kind }));
const change = { service: 1, was: 'start', now: 'starts_at', at: at(200) }, hub = { name: 'MCP', at: at(100), servers_at: at(120), apps_at: at(140) }, web = make('AppWeb', { apps: apps(true), services, sky: { start: 'day', dark_at: at(150), morning_at: at(280) }, change });
describe('AppWeb', () => {
  it('by hand every app must be repaired, with one standard only the server', () => {
    expect(errorsOf(web({}, { repairs: 3, connections: [12, 7] }))).toBe(''); expect(errorsOf(web({}, { repairs: 1 }))).toContain('it is 3'); expect(repairsOf(propsOf<AppWebProps>(web()))).toBe(3);
    const calm = { apps: apps(false), hub, repair: { at: at(230), ok_at: at(260) } }; expect(errorsOf(web(calm, { repairs: 1 }))).toBe(''); expect(errorsOf(web({ hub }))).toContain('3 apps break, but none');
    expect(errorsOf(web({ apps: apps(false) }))).toContain('0 apps break, but every one'); expect(errorsOf(web({ repair: { at: at(400), ok_at: at(420) } }))).toContain('one wrench is not enough');
  });
  it('a standard that comes after the change does not help', () => { expect(errorsOf(web({ apps: apps(false), hub: { ...hub, at: at(210), servers_at: at(220), apps_at: at(230) } }))).toContain('0 apps break, but every one'); });
  it('nothing breaks before the change; the sums are calculated', () => {
    expect(errorsOf(web({ change: { ...change, at: at(310) } }))).toContain('Support breaks before'); expect(errorsOf(web({}, { connections: [12, 8] }))).toContain('it is 12 → 7');
    const p = propsOf<AppWebProps>(web({ lines: { at: at(80), every: 5 } })); expect(linesShown(p, 79)).toBe(0); expect(linesShown(p, 80)).toBe(1); expect(linesShown(p, 135)).toBe(12); expect(linesShown(p, 900)).toBe(12);
  });
  it('course looks only', () => { expect(errorsOf(web(), 'crisp')).toContain('course looks only'); });
});

const devices = ['lamp', 'kettle', 'radio'].map((k, i) => ({ ...name(k, 20 + 60 * i), kind: k, end_at: at(50 + 60 * i) })), wall = make('PlugHouse', { devices, missing_at: at(4), electrician: { at: at(220), done_at: at(340) }, move: { at: at(380), again_at: at(410) }, shape_at: at(480), plug_at: at(520), socket_at: at(560), fit_at: at(600), behind_at: at(660) });
it('PlugHouse: three different things, time for the electrician, first the plug and then it fits', () => {
  expect(errorsOf(wall())).toBe(''); expect(errorsOf(wall({ devices: [devices[0], devices[1], { ...devices[2], kind: 'lamp' }] }))).toContain('stands there twice'); expect(errorsOf(wall({ electrician: { at: at(300), done_at: at(340) } }))).toContain('three stops'); expect(errorsOf(wall({ fit_at: at(540) }))).toContain('it fits');
  expect(errorsOf(wall({ move: { at: at(380), again_at: at(460) } }))).toContain('no time to do everything again'); expect(stops(100, 190)).toEqual([130, 160, 190]);
});

const three = [{ name: 'Support', sign: 'support' }, { name: 'Sales', sign: 'sales' }, { name: 'Office', sign: 'office' }], ats = [{ at: at(20) }, { at: at(30) }, { at: at(40) }];
const plug = make('NamedPlug', { short: { name: 'MCP', at: at(10), words: ['Model', 'Context', 'Protocol'], ats }, notes: [text('an open standard', 60)], service: name('Calendar', 90), people_at: at(95), plug: { name: 'MCP server', at: at(120), was: 'the plug', was_at: at(150) }, apps: three, apps_at: at(180), speak_at: at(200), use_at: at(220), socket: { name: 'MCP client', at: at(220), was: 'the socket', was_at: at(260) } });
it('NamedPlug: the long name gives the short one', () => { expect(errorsOf(plug())).toBe(''); expect(errorsOf(plug({ short: { name: 'MCP', at: at(10), words: ['Model', 'Common', 'Plug'], ats } }))).toBe(''); expect(errorsOf(plug({ short: { name: 'MCP', at: at(10), words: ['Model', 'Protocol'], ats: ats.slice(0, 2) } }))).toContain('is not MCP'); });

const pins = [['tool', 'Tools'], ['resource', 'Resources'], ['prompt', 'Prompts']].map(([kind, n], i) => ({ ...name(n, 60 + 60 * i), kind, who: 'you pick', who_at: at(75 + 60 * i), example: 'Plan my week', example_at: at(90 + 60 * i) })), pinned = make('ThreePins', { plug: name('MCP server', 0), pins_at: at(30), pins, start_at: at(300) });
it('ThreePins: three different kinds, in order', () => { expect(errorsOf(pinned())).toBe(''); expect(errorsOf(pinned({ pins: [pins[0], pins[1], { ...pins[2], kind: 'tool' }] }))).toContain('three different pins'); expect(errorsOf(pinned({ pins_at: at(80) }))).toContain('comes before'); });

const places = make('TwoPlaces', { home: name('On your computer', 0), app: name('app', 20), near: name('server', 40), talk_at: at(70), no_net: text('no network', 100), far: name('On the internet', 140), reach_at: at(170), address: text('https://mcp.example.com/calendar', 210), key: text('sign-in', 240), near_how: 'stdio', far_how: 'HTTP' });
it('TwoPlaces: only an example address may stand there', () => { expect(errorsOf(places())).toBe(''); for (const t of ['https://calendar.com', 'http://mcp.example.com', 'https://notexample.com/x']) expect(errorsOf(places({ address: text(t, 210) }))).toContain('is not an example address'); });

const strange = make('StrangeBox', { box: { at: at(0), name: 'A bad MCP server', name_at: at(200) }, plug_at: at(30), safe_at: at(60), person: { at: at(90) }, no_at: at(150), app: name('Claude', 200), data: text('your data', 230), text: text('text for Claude', 270), steal_at: at(320), hidden: text('a hidden instruction', 370) });
it('StrangeBox: the bad things come after the good ones', () => { expect(errorsOf(strange())).toBe(''); expect(errorsOf(strange({ steal_at: at(210) }))).toContain('the thief'); });

const asks = [{ ...text('read', 120), allowed: true }, { ...text('delete', 170), allowed: false }], rights = make('RightsGate', { service: name('Calendar', 0), who: { at: at(0), badge: 'Calendar team', known_at: at(40) }, gate_at: at(80), gate: 'only these rights', asks });
it('RightsGate: one right is given, one is not', () => { expect(errorsOf(rights())).toBe(''); expect(errorsOf(rights({ asks: asks.map((a) => ({ ...a, allowed: true })) }))).toContain('one right is given'); });

const crowd = make('SwitchCrowd', { claude: name('Claude', 0), count: 50, unit: 'tools', fill_at: at(20), labels_at: at(80), bar: 'their labels take up space', lost_at: at(130), keep: [24, 7, 18, 35, 41], keep_at: at(220), find_at: at(250) });
describe('SwitchCrowd', () => {
  it('counts up to fifty, then down to those that stay', () => { expect(errorsOf(crowd({}, { tools: [50, 5] }))).toBe(''); expect(errorsOf(crowd({}, { tools: [50, 4] }))).toContain('it is 50 → 5'); const p = propsOf<SwitchCrowdProps>(crowd()); expect(toolsAt(p, 19)).toBe(0); expect(toolsAt(p, 80)).toBe(50); expect(toolsAt(p, 240)).toBe(5); });
  it('a switch that is not on the wall can not stay; labels wait for the last switch', () => { expect(errorsOf(crowd({ count: 30 }))).toContain('is not on the wall'); expect(errorsOf(crowd({ labels_at: at(30) }))).toContain('before the last switch'); });
  it('all fifty stand inside the wall', () => { for (let i = 0; i < 50; i++) { const q = crowdAt(i, 50); expect(q.x).toBeGreaterThan(CROWD.x); expect(q.x).toBeLessThan(CROWD.x + CROWD.w); expect(q.y).toBeLessThan(CROWD.y + CROWD.h); } });
});

it('CodePanel: the pictures of a server and of a request that uses one', () => { for (const q of ['servername', 'onelineabove', 'becomeslabel', 'writewithcare', 'addressin', 'theyconnect', 'nolooping']) { expect(isPlugPic(q)).toBe(true); expect(isSwitchPic(q)).toBe(false); } expect(isPlugPic('freetable')).toBe(false); });

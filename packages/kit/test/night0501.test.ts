// Night run, lesson 5.1: a mountain with a railway and a guide, one invoice with 3 or 41 steps, rails under a wandering trail, code over the ground it stands for, a path with four signs.
import { describe, expect, it } from 'vitest';
import { DETOUR, LONG_WAY, PATH_WAY, PLACES, RAIL, onWay, placeU, railX, railY, roundsAt, savedAt, signGround, stepsAt, trainTime, walkU, wayPath, waysCamera, guideAlong, trainStop, type CodeRouteProps, type LongWalkProps, type MountainWaysProps, type RailsLaidProps } from '../src/custom/mountainModel';
import { CUSTOM_COMPONENTS, CUSTOM_TIMELINES } from '../src/custom/registry';
import { buildEpisode, type BuildInput } from '../src/spec/build';
import { COURSE_ONLY, WHITE_READY } from '../src/theme/palette';

const input = (spec: Record<string, any>, look = 'night'): BuildInput => ({
  episode: { id: 'claude-course-05-01-x', title: 'X', look: look as never, chapters: [{ no: '05', title: 'Agents and workflows' }] },
  script: [{ id: 'S01', title: 'S01', chapter: null, audioNone: true, words: 0 }], specs: { S01: { id: 'S01', type: 'custom', duration: 1500, captions: 'off', ...spec } }, alignment: null as never, options: { draft: true },
});
const errorsOf = (spec: Record<string, any>, look?: string) => { const r = buildEpisode(input(spec, look)); return r.ok ? '' : r.errors.join('\n'); };
const propsOf = <T,>(spec: Record<string, any>): T => { const r = buildEpisode(input(spec)); if (!r.ok || !r.scenes) throw new Error(r.errors.join('\n')); return r.scenes.scenes[0].custom!.props as T; };
const at = (n: number) => `scene_start @+${n}`, name = (n: string, f: number) => ({ name: n, at: at(f) }), text = (t: string, f: number) => ({ text: t, at: at(f) }), move = (a: number, b: number, to: unknown) => ({ at: at(a), until: at(b), to });
const make = (custom: string, base: Record<string, any>) => (x: Record<string, any> = {}, e?: any) => ({ custom, ...(e ? { expect: e } : {}), props: { ...base, ...x } });
const NAMES = ['MountainWays', 'LongWalk', 'RailsLaid', 'CodeRoute', 'RouteSigns'];

it('all five are registered, with activity windows, for the course looks only', () => { for (const n of NAMES) { expect(CUSTOM_COMPONENTS[n]).toBeTruthy(); expect(CUSTOM_TIMELINES[n]).toBeTruthy(); expect(COURSE_ONLY.has(n)).toBe(true); expect(WHITE_READY.has(n)).toBe(true); } });

describe('the ways', () => {
  it('a walk is even: half the way is half the length, and it ends where it should', () => { for (const w of [PATH_WAY, LONG_WAY, DETOUR]) { expect(w.at[0]).toBe(0); expect(w.at[w.at.length - 1]).toBeCloseTo(1); const a = onWay(w, 1), b = w.pts[w.pts.length - 1]; expect(a.x).toBeCloseTo(b.x); expect(a.y).toBeCloseTo(b.y); expect(wayPath(w, 0.4, 0.3)).toBe(''); for (let u = 0; u < 1; u += 0.05) { const p = onWay(w, u), q = onWay(w, u + 0.05); expect(Math.hypot(p.x - q.x, p.y - q.y)).toBeLessThanOrEqual(w.total * 0.05 + 1); } } });
  it('the guide passes the places in order', () => { const u = PLACES.map(placeU); u.slice(1).forEach((x, i) => expect(x).toBeGreaterThan(u[i])); });
  it('the rails are flat at every station and climb the same between them', () => { RAIL.stations.forEach((x, i) => { expect(railY(x)).toBeCloseTo(RAIL.y0 - RAIL.rise * (i + 1)); expect(railY(x + 8)).toBeCloseTo(railY(x - 8)); }); expect(railX(0)).toBe(RAIL.stops[0]); expect(railX(4)).toBe(RAIL.stops[4]); });
  it('the train leaves at eight and arrives at nine twenty', () => { expect([0, 1, 2, 3, 4].map(trainTime)).toEqual(['8:00', '8:20', '8:40', '9:00', '9:20']); });
  it('the four signs stand on ground that climbs', () => { expect([270, 730, 1190, 1650].map(signGround)).toEqual([842, 806, 734, 600]); });
});

const ways = make('MountainWays', {
  focus: [{ at: at(0), on: 'all' }, { at: at(50), on: 'rails' }, { at: at(300), on: 'path' }], train: { at: at(0), clock: { at: at(60), caption: 'arrives', done_at: at(260) }, moves: [move(60, 90, 1), move(100, 130, 2), move(140, 180, 3), move(190, 250, 4)] }, stations: { at: at(40) },
  guide: { at: at(0), moves: [move(300, 340, 'snow'), move(360, 420, 'around'), move(430, 470, 'gap'), move(500, 540, 'over'), move(550, 620, 'top')] }, snow_at: at(340), bridge: { at: at(0), break_at: at(460), second_at: at(490) }, names: { rails: { ...name('Train', 50), gist: text('same time, every day', 260) }, path: name('Mountain guide', 300) },
});
describe('MountainWays', () => {
  it('builds, and the arrival is calculated', () => { expect(errorsOf(ways({}, { arrives: '9:20', stops: 3 }))).toBe(''); expect(errorsOf(ways({}, { arrives: '9:30' }))).toContain('it is 9:20'); });
  it('nobody crosses a bridge that is not there', () => { expect(errorsOf(ways({ bridge: { at: at(0), break_at: at(460), second_at: at(520) } }))).toContain('before the second bridge'); });
  it('train and guide only go forward, one move after the other', () => { expect(errorsOf(ways({ guide: { at: at(0), moves: [move(300, 340, 'around'), move(360, 420, 'snow')] } }))).toContain('only walks forward'); expect(errorsOf(ways({ train: { at: at(0), moves: [move(60, 90, 2), move(80, 130, 3)] } }))).toContain('before move 1 has ended'); expect(errorsOf(ways({ train: { at: at(0), moves: [move(60, 90, 2), move(100, 130, 1)] } }))).toContain('only drives forward'); });
  it('no tick before the train is there; nothing is found below the top', () => { expect(errorsOf(ways({ train: { at: at(0), clock: { at: at(60), caption: 'arrives', done_at: at(100) }, moves: [move(60, 160, 4)] } }))).toContain('ticked before'); expect(errorsOf(ways({ find: text('paid twice!', 640) }))).toBe(''); expect(errorsOf(ways({ find: text('paid twice!', 560) }))).toContain('before reaching the top'); });
  it('Claude works in all three stations, or only in the named ones', () => { expect(propsOf<MountainWaysProps>(ways()).stations.claudeIn).toEqual([1, 2, 3]); expect(propsOf<MountainWaysProps>(ways({ stations: { at: at(40), claude_at: at(60), claude_in: [1] } })).stations.claudeIn).toEqual([1]); expect(errorsOf(ways({ stations: { at: at(40), claude_in: [4] } }))).not.toBe(''); });
  it('course looks only', () => { expect(errorsOf(ways(), 'crisp')).toContain('course looks only'); });
  it('train, guide and camera rest where the last move ended', () => { const p = propsOf<MountainWaysProps>(ways()); expect(trainStop(p, 95)).toEqual({ v: 1, moving: false }); expect(trainStop(p, 900).v).toBe(4); expect(guideAlong(p, 0).v).toBe(0); expect(guideAlong(p, 900).v).toBeCloseTo(1); const lin = (f: number, a: number, n: number) => Math.min(1, Math.max(0, (f - a) / n)); expect(waysCamera(p.focus, 0, lin).z).toBe(1); expect(waysCamera(p.focus, 200, lin).x).toBeLessThan(960); expect(waysCamera(p.focus, 400, lin).x).toBeGreaterThan(960); });
});

const day2 = { ...name('Tuesday', 300), steps: 41, moves: [move(340, 380, 'archive'), move(400, 440, 'emails'), move(450, 480, 'calendar'), move(490, 530, 'back')], ok_at: at(550), time: text('9', 570), cost: { times: 14, at: at(600) } };
const walk = make('LongWalk', { start: name('by email', 0), agent: name('agent', 120), jobs: [text('read', 30), text('check', 50), text('save', 70)], day1: { ...name('Monday', 150), steps: 3, steps_at: [at(170), at(190), at(210)], ok_at: at(240) }, day2, bug: text('no bug', 650), note: 'example' });
describe('LongWalk', () => {
  it('counts one footprint for each step', () => { expect(errorsOf(walk({}, { steps: [3, 41], times: 14 }))).toBe(''); expect(errorsOf(walk({}, { steps: [3, 40] }))).toContain('it is 3, 41'); const p = propsOf<LongWalkProps>(walk()); expect(stepsAt(p, 300)).toBe(0); expect(stepsAt(p, 530)).toBe(41); expect(stepsAt(p, 440)).toBe(Math.floor(walkU('emails') * 41)); });
  it('the agent comes back before the result is there', () => { expect(errorsOf(walk({ day2: { ...day2, ok_at: at(500) } }))).toContain('before the agent is back'); expect(errorsOf(walk({ day1: { ...name('Monday', 150), steps: 4, steps_at: [at(170), at(190), at(210)], ok_at: at(240) } }))).toContain('4 steps on Monday'); });
});

const laid = make('RailsLaid', { invoice: { at: at(0), company: 'Norvik Ltd?', odd_at: at(300), until: at(420) }, steps: [name('read', 30), name('check', 40), name('save', 50)], ghost_at: at(80), guide: { ...name('agent', 120), look_at: at(150), walk_at: at(200), walk_until_at: at(380), away_at: at(440) }, thought: { ...text('Let me look into that.', 330), until: at(400) }, grey_at: at(420), lay: { at: at(480), stations_at: [at(490), at(500), at(510)] }, ride: { at: at(520), until: at(620), count: 5 }, odd: { at: at(630), fail_at: at(670), person: name('person', 720), agent: name('agent', 750) } });
describe('RailsLaid', () => {
  it('five invoices are saved, counted at the last station', () => { expect(errorsOf(laid({}, { saved: 5 }))).toBe(''); expect(errorsOf(laid({}, { saved: 6 }))).toContain('it is 5'); const p = propsOf<RailsLaidProps>(laid()), n = [520, 560, 580, 600, 620].map((f) => savedAt(p, f)); expect(n[0]).toBe(0); expect(n[4]).toBe(5); n.slice(1).forEach((x, i) => expect(x).toBeGreaterThanOrEqual(n[i])); });
  it('the guide has gone when the rails come', () => { expect(errorsOf(laid({ lay: { at: at(430), stations_at: [at(490), at(500), at(510)] } }))).toContain('where the rails come'); });
});

const code2 = 'answer = run_agent(\n    max_rounds=20,\n)', trail = { at: at(10), goal_at: at(30), tools_at: at(50), loop_at: at(70), loop_until_at: at(130), max: 20, hidden_at: at(150), fence_at: at(200), count_at: at(220), count_until_at: at(280), bag_at: at(290), pad_at: at(330) };
const rails = { at: at(20), names: ['read_invoice', 'check_invoice', 'finish'], rides_at: [at(60), at(90), at(120)], route_at: at(160), tests_at: [at(200), at(214), at(228)] };
describe('CodeRoute', () => {
  const route = make('CodeRoute', { code: 'a = 1\nb = 2\nc = 3\n', note: 'our own functions', code_at: at(0) });
  it('rails or a trail, never both, never none', () => { expect(errorsOf(route({ rails }))).toBe(''); expect(errorsOf(route())).toContain('either rails or a trail'); expect(errorsOf(route({ rails, trail }))).toContain('either rails or a trail'); });
  it('the limit is the one in the code, and the counter stops there', () => { expect(errorsOf(route({ code: code2, trail }, { rounds: 20 }))).toBe(''); expect(errorsOf(route({ trail }))).toContain('does not say 20'); const t = propsOf<CodeRouteProps>(route({ code: code2, trail })).trail!; expect([60, 70, 219, 280, 900].map((f) => roundsAt(t, f))).toEqual([0, 1, 3, 20, 20]); });
  it('no line that does not exist, no line that is too long', () => { expect(errorsOf(route({ rails, focus: [{ at: at(5), lines: [4] }] }))).toContain('no line 4'); expect(errorsOf(route({ rails, code: 'x'.repeat(90) }))).toContain('too long'); });
});

const sign = (lines: string[], f: number, art: string, n: string) => ({ lines, at: at(f), art, name: n, yes_at: at(f + 40) }), signs = [sign(['One request', 'enough?'], 30, 'letter', 'One request'), { ...sign(['Can you list', 'the steps?'], 120, 'train', 'Workflow'), yes_at: at(200) }, sign(['Steps', 'unknown?'], 220, 'guide', 'Agent'), sign(['Can you check', 'the result?'], 320, 'summit', 'Then go')];
it('RouteSigns: four different signs, in order, the lost guide last', () => { const s = make('RouteSigns', { walk_at: at(0), signs_at: at(10), signs, paper: { at: at(125) }, lost: { at: at(400) } }); expect(errorsOf(s())).toBe(''); expect(errorsOf(s({ signs: [signs[0], signs[0], signs[2], signs[3]] }))).toContain('four different signs'); expect(errorsOf(s({ lost: { at: at(300) } }))).not.toBe(''); expect(errorsOf(s({ paper: { at: at(190) } }))).toContain('the paper is written between'); });

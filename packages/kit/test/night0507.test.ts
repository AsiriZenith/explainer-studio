// Lesson 5.7: a hotel with twelve free rooms that says "fully booked", a parcel on the wrong road, the tracking page with its real name, the trace of the hotel, a function that prints it, who may read it, the way up, typical signs, one window lights up.
import { describe, expect, it } from 'vitest';
import { CUSTOM_COMPONENTS, CUSTOM_TIMELINES } from '../src/custom/registry';
import { MAP, ROADS, ROOMS, climbAt, firstWrong, freeCount, freeFrame, onRoad, printsOf, rollLength, roomsLeft, timesAt, tripK, tripsOf, truckAt, windowAt, type ParcelMapProps, type TraceClimbProps, type TraceCodeProps } from '../src/custom/traceModel';
import { buildEpisode, type BuildInput } from '../src/spec/build';
import { COURSE_ONLY, WHITE_READY } from '../src/theme/palette';

const input = (spec: Record<string, any>, look = 'night'): BuildInput => ({
  episode: { id: 'claude-course-05-07-x', title: 'X', look: look as never, chapters: [{ no: '05', title: 'Agents and workflows' }] },
  script: [{ id: 'S01', title: 'S01', chapter: null, audioNone: true, words: 0 }], specs: { S01: { id: 'S01', type: 'custom', duration: 1500, captions: 'off', ...spec } }, alignment: null as never, options: { draft: true },
});
const errorsOf = (spec: Record<string, any>, look?: string) => { const r = buildEpisode(input(spec, look)); return r.ok ? '' : r.errors.join('\n'); };
const propsOf = <T,>(spec: Record<string, any>): T => { const r = buildEpisode(input(spec)); if (!r.ok || !r.scenes) throw new Error(r.errors.join('\n')); return r.scenes.scenes[0].custom!.props as T; };
const at = (n: number) => `scene_start @+${n}`, text = (t: string, f: number) => ({ text: t, at: at(f) });
const make = (custom: string, base: Record<string, any>) => (x: Record<string, any> = {}) => ({ custom, props: { ...base, ...x } });

const free = make('RoomsFree', { sign: 'HOTEL', at: at(0), agent_at: at(60), ask: text('A room on May 10?', 120), answer: text('Sorry, fully booked.', 230), leave_at: at(320), manager_at: at(390), plan: 'May 10', free: text('free', 440), count: 'rooms free', team_at: at(540), knobs: [text('model?', 590), text('prompt?', 640)], tries: [text('Be helpful.', 700), text('Please be very helpful!', 750)], same_at: at(800), way_at: at(870), unseen: text('Where did it go wrong?', 940) });
const STOPS = [['Mon', 'picked up', 400], ['Mon', 'sorting center', 460], ['Tue', 'city in the north', 540], ['Wed', 'sent back fast', 800], ['Fri', 'with the driver', 900]].map(([day, t, f]) => ({ day, ...text(t as string, f as number) }));
const parcel = make('ParcelMap', { at: at(0), due: text('Tue', 60), today: text('Fri', 120), call: text('Where is my package?', 180), driver: text('I got it this morning.', 260), open_at: at(350), title: 'Tracking', stops: STOPS, cities: { center: 'sorting center', north: 'far north', home: 'you' }, south_at: at(640), wrong_at: at(720) });
const KINDS = ['message', 'write', 'call', 'result', 'answer'];
const names = make('TraceNames', { at: at(0), title: { name: 'Tracking page', at: at(2), then: { name: 'Trace', at: at(60) } }, unit: { name: 'stations', then: 'steps', at: at(130) }, rows: KINDS.map((kind, i) => ({ from: `Mon · stop ${i}`, to: `Step ${i}`, kind, at: at([200, 260, 320, 380, 540][i]) })), time: { at: at(430), values: ['', '1.4 s', '0.1 s', '0.6 s', '1.1 s'] }, cost: { at: at(480), values: ['', '$0.01', '', '', '$0.01'] }, toy: 'toy numbers', door_at: at(570), blame: text('Your fault!', 620), up_at: at(700), stop_row: 3 });
const LINES = [{ kind: 'message', ...text('A room on May 10?', 60) }, { kind: 'call', ...text('find_rooms(May 10, last year)', 120), then: 'find_rooms(May 10, this year)' }, { kind: 'result', ...text('[ ]', 330), then: '[12 rooms]' }, { kind: 'answer', ...text('Sorry, fully booked.', 460), then: 'Yes, we have a room.' }];
const lens = make('TraceLens', { at: at(0), lines: LINES, lens: { text: 'last year', ask: 'date?', at: at(200), show_at: at(260) }, empty_at: at(400), guess: text('Nothing? So: full.', 560), first_at: at(640), why_at: at(740), prompt: 'System prompt', date: { ...text('Today is …', 840), land_at: at(870) }, fix_at: at(900) });
const CODE = 'def show_step(message):\n    for block in message.content:\n        if isinstance(block, ToolUseBlock):\n            print("CALL  ", block.name, block.input)\n    print("END   ", message.subtype, message.num_turns,\n          message.total_cost_usd)';
const SLIPS = [{ label: 'CALL', at: at(200), rows: [text('find_rooms', 220), text('May 10, …', 240)] }, { label: 'END', at: at(300), rows: [text('success', 310), { ...text('2', 320), note: 'rounds' }, { ...text('0.01', 340), note: 'dollars' }] }];
const code = make('TraceCode', { code: CODE, at: at(0), pass_at: at(40), focus: [{ at: at(60), lines: [1] }], slips: SLIPS, count: text('6 lines', 400), note: text('The price is an estimate.', 345) });
const lock = make('TraceLock', { at: at(0), service: 'your service', wire: text('OpenTelemetry', 40), monitor: text('monitoring system', 80), care_at: at(150), inside: [{ ...text('Name', 200), kind: 'name' }, { ...text('Address', 230), kind: 'address' }, { ...text('Whole conversation', 260), kind: 'chat' }], lock: { at: at(310), ok_at: at(330), no_at: at(360) }, store: { at: at(400), keep: 0 } });
const CLIMB = [{ kind: 'message', text: 'A room on May 10?' }, { kind: 'call', text: 'find_rooms(May 10, last year)', then: 'find_rooms(May 10, this year)', at: at(300), is: 'fail', is_at: at(340) }, { kind: 'result', text: '[ ]', then: '[12 rooms]', at: at(200), is: 'ok', is_at: at(240) }, { kind: 'answer', text: 'Sorry, fully booked.', then: 'Yes, we have a room.', at: at(60), is: 'ok', is_at: at(140) }];
const climb = make('TraceClimb', { at: at(0), lines: CLIMB, question: text('Was this step reasonable?', 100), yes: 'yes', no: 'no!', place_at: at(380), repair_at: at(430), not_at: at(480) });
const SIGNS = [{ kind: 'empty', ...text('empty = an answer?', 40) }, { kind: 'again', ...text('the same call again', 140) }, { kind: 'rug', ...text('a hidden error', 240) }];
const signs = make('TraceSigns', { at: at(0), signs: SIGNS, times: 5, home_at: at(340), repairs: { prompt: { name: 'System prompt', ...text('Today is …', 380) }, tool: { name: 'find_rooms', lines: ['This date is', 'in the past.'], at: at(440) } }, ok_at: at(520) });
const last = make('LastWindow', { sign: 'HOTEL', at: at(0), ask: text('A room on May 10?', 40), call: text('May 10, this year', 90), ok_at: at(140), answer: text('Yes, we have a room.', 170), view_at: at(220), in_at: at(260), left: text('still free', 300), truck_at: at(314) });
const ALL = { RoomsFree: free, ParcelMap: parcel, TraceNames: names, TraceLens: lens, TraceCode: code, TraceLock: lock, TraceClimb: climb, TraceSigns: signs, LastWindow: last };

describe.each(Object.entries(ALL))('%s', (n, spec) => {
  it('is registered for the course looks, with activity windows', () => { expect(CUSTOM_COMPONENTS[n]).toBeTruthy(); expect(CUSTOM_TIMELINES[n]).toBeTruthy(); expect(COURSE_ONLY.has(n)).toBe(true); expect(WHITE_READY.has(n)).toBe(true); });
  it('builds, and its windows are real frames', () => { expect(errorsOf(spec())).toBe(''); const w = CUSTOM_TIMELINES[n](propsOf(spec()), 1500); expect(w.length).toBeGreaterThan(3); for (const x of w) { expect(Number.isFinite(x.from)).toBe(true); expect(x.to).toBeGreaterThanOrEqual(x.from); } });
  it('course looks only', () => { expect(errorsOf(spec(), 'crisp')).toContain('course looks only'); });
});

describe('the hotel', () => {
  it('counts from zero to twelve, one window after the other', () => { let q = -1; for (let f = 90; f < 200; f++) { const n = freeCount(100, f); expect(n).toBeGreaterThanOrEqual(q); expect(n - Math.max(0, q)).toBeLessThanOrEqual(1); q = n; } expect(freeCount(100, 99)).toBe(0); expect(freeCount(100, freeFrame(100, ROOMS - 1))).toBe(12); });
  it('twelve windows, none on top of another', () => { const s = new Set(Array.from({ length: ROOMS }, (_, i) => JSON.stringify(windowAt(i)))); expect(s.size).toBe(12); });
  it('one guest moves in: eleven are left', () => { expect(roomsLeft({ left: { text: 'x', at: 50 } }, 49)).toBe(12); expect(roomsLeft({ left: { text: 'x', at: 50 } }, 50)).toBe(11); });
  it('text fits, the order holds, no real year', () => { expect(errorsOf(free({ unseen: text('W'.repeat(30), 940) }))).toContain('beside the paper'); expect(errorsOf(free({ manager_at: at(100) }))).toContain('RoomsFree'); expect(errorsOf(last({ call: text('2027-05-10', 90) }))).toContain('no real year'); });
});

describe('the way of the parcel', () => {
  it('never jumps, and ends at the end of the last road', () => { const p = propsOf<ParcelMapProps>(parcel()); let q = truckAt(p, 0); for (let f = 1; f < 1200; f++) { const t = truckAt(p, f); expect(Math.hypot(t.x - q.x, t.y - q.y)).toBeLessThan(40); q = t; } const e = ROADS.back[ROADS.back.length - 1]; expect(q.x).toBeCloseTo(e.x, 3); expect(q.y).toBeCloseTo(e.y, 3); expect(q.road).toBe('back'); });
  it('the wrong road goes to the north, the right one goes home', () => { expect(onRoad(ROADS.wrong, 1).x).toBeCloseTo(MAP.north.x, 6); expect(onRoad(ROADS.wrong, 1).y).toBeLessThan(MAP.center.y); expect(onRoad(ROADS.right, 1).y).toBeCloseTo(MAP.home.y, 6); expect(onRoad(ROADS.back, 0).x).toBeCloseTo(MAP.north.x, 6); });
  it('a trip begins at 0 and ends at 1; two trips cannot run at once', () => { const p = propsOf<ParcelMapProps>(parcel()); for (const t of tripsOf(p)) { expect(tripK(t, t.from)).toBe(0); expect(tripK(t, t.to)).toBe(1); } expect(errorsOf(parcel({ stops: STOPS.map((s, i) => (i === 3 ? { ...s, at: at(545) } : s)), south_at: at(541), wrong_at: at(542) }))).toContain('starts before trip'); expect(errorsOf(parcel({ stops: STOPS.slice(0, 4) }))).not.toBe(''); });
});

describe('the trace', () => {
  it('the last line is the answer, and the reason is further up', () => { expect(errorsOf(names({ stop_row: 5 }))).toContain('further up than the answer'); expect(errorsOf(names({ time: { at: at(430), values: ['1 s'] } }))).toContain('for every line'); });
  it('the first wrong step is the first "fail"', () => { expect(firstWrong(['ok', 'fail', 'ok', 'fail'])).toBe(1); expect(firstWrong(['ok', 'ok'])).toBe(-1); });
  it('line 2 is a call that says the lens text; the list is empty; no real year', () => { expect(errorsOf(lens({ lines: [LINES[0], { ...LINES[1], text: 'find_rooms(May 10)' }, LINES[2], LINES[3]] }))).toContain('line 2 must say'); expect(errorsOf(lens({ lines: [LINES[0], LINES[1], { ...LINES[2], text: '[1 room]' }, LINES[3]] }))).toContain('empty list'); expect(errorsOf(lens({ lines: [LINES[0], { ...LINES[1], then: 'find_rooms(May 10, 2027)' }, LINES[2], LINES[3]] }))).toContain('no real year'); });
  it('the paper prints what the code prints', () => { expect(printsOf(CODE.split('\n'))).toEqual([{ label: 'CALL', args: ['name', 'input'] }, { label: 'END', args: ['subtype', 'num_turns', 'total_cost_usd'] }]); expect(errorsOf(code({ slips: [...SLIPS].reverse() }))).toContain('the code prints CALL, END'); expect(errorsOf(code({ slips: [{ ...SLIPS[0], rows: SLIPS[0].rows.slice(0, 1) }, SLIPS[1]] }))).toContain('CALL prints 2 values'); });
  it('the paper only gets longer', () => { const p = propsOf<TraceCodeProps>(code()); let q = 0; for (let f = 0; f < 500; f++) { const n = rollLength(p, f); expect(n).toBeGreaterThanOrEqual(q); q = n; } expect(rollLength(p, 0)).toBe(0); });
  it('private things: three of them, and one at least is not stored', () => { expect(errorsOf(lock({ store: { at: at(400), keep: 3 } }))).not.toBe(''); expect(errorsOf(lock({ lock: { at: at(310), ok_at: at(300), no_at: at(360) } }))).toContain('TraceLock'); });
});

describe('the way up', () => {
  it('goes from the last line to the first wrong one, never down again', () => { const p = propsOf<TraceClimbProps>(climb()); let q = 3; for (let f = 0; f < 600; f++) { const y = climbAt(p, f); expect(y).toBeLessThanOrEqual(q + 1e-9); q = y; } expect(climbAt(p, 0)).toBe(3); expect(q).toBe(1); });
  it('exactly one wrong line; the way stops there; the repair reaches the lines after it, not those above', () => { expect(errorsOf(climb({ lines: CLIMB.map((l, i) => (i === 2 ? { ...l, is: 'fail' } : l)) }))).toContain('exactly one line'); expect(errorsOf(climb({ lines: CLIMB.map((l, i) => (i === 0 ? { ...l, at: at(360), is: 'ok', is_at: at(370) } : l)) }))).toContain('the way stops'); expect(errorsOf(climb({ lines: CLIMB.map((l, i) => (i === 0 ? { ...l, then: 'x' } : l)) }))).toContain('does not change'); expect(errorsOf(climb({ lines: CLIMB.map((l, i) => (i === 2 ? { ...l, then: undefined } : l)) }))).toContain('changes the lines after it too'); });
  it('the loop counts from one to its number and stops', () => { expect(timesAt(100, 5, 0)).toBe(0); expect(timesAt(100, 5, 106)).toBe(1); expect(timesAt(100, 5, 900)).toBe(5); expect(errorsOf(signs({ signs: [...SIGNS].reverse() }))).toContain('empty, again, rug'); });
});

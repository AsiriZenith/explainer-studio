// Night run, lesson 4.2: four switches without labels, the same switches as tools, a label that is written, names with a front part, three tools that become one, a long and a short answer, a test with ten questions, a hotel where the wrong thing is canceled. And the pictures beside the tool code.
import { describe, expect, it } from 'vitest';
import { isSwitchPic, isToolPic } from '../src/custom/codeModel';
import { CUSTOM_COMPONENTS, CUSTOM_TIMELINES } from '../src/custom/registry';
import { TEN, TRIP, boxAt, canceledBy, coinsOf, rightAt, roundsAt, type HotelMixupProps, type OneTripProps, type SwitchHouseProps, type TenQuestionsProps } from '../src/custom/switchModel';
import { buildEpisode, type BuildInput } from '../src/spec/build';
import { COURSE_ONLY, WHITE_READY } from '../src/theme/palette';

const input = (spec: Record<string, any>, look = 'night'): BuildInput => ({
  episode: { id: 'claude-course-04-02-x', title: 'X', look: look as never, chapters: [{ no: '04', title: 'Tools and MCP' }] },
  script: [{ id: 'S01', title: 'S01', chapter: null, audioNone: true, words: 0 }], specs: { S01: { id: 'S01', type: 'custom', duration: 1500, captions: 'off', ...spec } }, alignment: null as never, options: { draft: true },
});
const errorsOf = (spec: Record<string, any>, look?: string) => { const r = buildEpisode(input(spec, look)); return r.ok ? '' : r.errors.join('\n'); };
const propsOf = <T,>(spec: Record<string, any>): T => { const r = buildEpisode(input(spec)); if (!r.ok || !r.scenes) throw new Error(r.errors.join('\n')); return r.scenes.scenes[0].custom!.props as T; };
const at = (n: number) => `scene_start @+${n}`, name = (n: string, f: number) => ({ name: n, at: at(f) }), text = (t: string, f: number) => ({ text: t, at: at(f) });
const make = (custom: string, base: Record<string, any>) => (x: Record<string, any> = {}, e?: any) => ({ custom, ...(e ? { expect: e } : {}), props: { ...base, ...x } });
const NAMES = ['SwitchHouse', 'ToolWall', 'LabelMaker', 'FrontNames', 'OneTrip', 'AnswerDesk', 'TenQuestions', 'HotelMixup'];

it('all eight are registered, with activity windows, for the course looks only', () => { for (const n of NAMES) { expect(CUSTOM_COMPONENTS[n]).toBeTruthy(); expect(CUSTOM_TIMELINES[n]).toBeTruthy(); expect(COURSE_ONLY.has(n)).toBe(true); expect(WHITE_READY.has(n)).toBe(true); } });

const presses = [{ n: 1, at: at(60), is: 'hum', show_at: at(80) }, { n: 2, at: at(120), is: 'nothing', show_at: at(140) }, { n: 3, at: at(180), is: 'light', show_at: at(200) }], shower = { at: at(310), cold_at: at(360), trace_at: at(420), from: 2 };
const house = make('SwitchHouse', { person: name('You', 0), switches_at: at(20), presses, day_at: at(300), shower });
describe('SwitchHouse', () => {
  it('the cold shower comes from a switch that was pressed and seemed to do nothing', () => {
    expect(errorsOf(house({}, { cold_from: 2 }))).toBe(''); expect(errorsOf(house({}, { cold_from: 3 }))).toContain('it is 2');
    expect(errorsOf(house({ shower: { ...shower, from: 4 } }))).toContain('was never pressed'); expect(errorsOf(house({ shower: { ...shower, from: 3 } }))).toContain('did something you could see');
  });
  it('no result before the press, no switch twice, time for the hand', () => {
    expect(errorsOf(house({ presses: [{ ...presses[0], show_at: at(50) }, ...presses.slice(1)] }))).toContain('before it is pressed'); expect(errorsOf(house({ presses: [presses[0], presses[1], { ...presses[2], n: 1 }] }))).toContain('pressed twice');
    expect(errorsOf(house({ presses: [presses[0], { ...presses[1], at: at(70) }, presses[2]] }))).toContain('frames after the one before');
  });
  it('empty label frames before the first press are an option', () => { expect(propsOf<SwitchHouseProps>(house()).emptyAt).toBeUndefined(); expect(propsOf<SwitchHouseProps>(house({ empty_at: at(30) })).emptyAt).toBe(30); });
  it('course looks only', () => { expect(errorsOf(house(), 'crisp')).toContain('course looks only'); });
});

const front = { claude: name('Claude', 0), wall: name('your tools', 10), code: { name: 'hotel.py', at: at(20), hidden_at: at(50) } }, rows = [{ label: 'name', text: 'cancel', code: true, at: at(100) }, { label: 'description', text: 'Cancels a booking.', at: at(130) }, { label: 'values', text: 'id: string', code: true, at: at(150) }];
const list = [{ ...name('cancel', 30), text: 'cancels a booking' }, { ...name('remove', 60), text: 'removes a reservation' }, name('update', 90), name('process', 100)], wall = make('ToolWall', front);
describe('ToolWall', () => {
  it('one large label or the list of four', () => { const card = { at: at(80), rows, all_at: at(170) }; expect(errorsOf(wall({ card }))).toBe(''); expect(errorsOf(wall({ list }))).toBe(''); expect(errorsOf(wall({ card, list }))).toContain('one of them'); expect(errorsOf(wall({ list: list.slice(0, 3) }))).not.toBe(''); });
  it('the builders know only switches that are there; without labels there is no question', () => {
    const builders = (n: number) => ({ at: at(200), knows: [{ n: 1, icon: 'room', at: at(220) }, { n, icon: 'table', at: at(240) }], missing_at: at(300) }); expect(errorsOf(wall({ list, builders: builders(2) }))).toBe('');
    expect(errorsOf(wall({ ask: { icon: 'table', at: at(150), between: [1, 2] } }))).toContain('nothing to choose from');
  });
});

const label = make('LabelMaker', { switch_at: at(0), small: text('Cancels a booking.', 5), grow_at: at(40), lines: { n: 4, ...text('3 to 4 full sentences', 80) }, rows: [{ icon: 'does', ...text('What does it do?', 140) }, { icon: 'when', ...text('When should it be used?', 190) }, { icon: 'whennot', ...text('And when not?', 230) }] });
it('LabelMaker: the questions come in order and fit', () => { expect(errorsOf(label())).toBe(''); expect(errorsOf(label({ grow_at: at(100) }))).not.toBe(''); });

const houses = [{ sign: 'Restaurant', icon: 'table', at: at(60), prefix: 'restaurant_', name: 'cancel_table', prefix_at: at(130), say_at: at(180) }, { sign: 'Hotel', icon: 'room', at: at(80), prefix: 'hotel_', name: 'cancel_room', prefix_at: at(140), say_at: at(220) }];
const names = make('FrontNames', { houses, names_at: at(10), sure_at: at(280) });
it('FrontNames: the front part is the sign over the door, and the whole is an allowed tool name', () => {
  expect(errorsOf(names())).toBe(''); expect(errorsOf(names({ houses: [houses[0], { ...houses[1], prefix: 'room_' }] }))).toContain('is not the sign "Hotel"'); expect(errorsOf(names({ houses: [houses[0], { ...houses[1], name: 'cancel room' }] }))).toContain('is no tool name');
});

const steps = [{ name: 'find_guest', icon: 'guest', at: at(60) }, { name: 'find_stay', icon: 'stay', at: at(110) }, { name: 'find_invoice', icon: 'invoice', at: at(160) }], trip = make('OneTrip', { claude: name('Claude', 0), steps_at: at(20), steps, melt_at: at(220), one: { name: 'guest_overview', at: at(240), go_at: at(280) } });
it('OneTrip: the counter counts finished rounds, three and then one', () => {
  expect(errorsOf(trip({}, { rounds: [3, 1] }))).toBe(''); expect(errorsOf(trip({}, { rounds: [3, 2] }))).toContain('it is 3 → 1'); const p = propsOf<OneTripProps>(trip());
  expect(roundsAt(p, 60 + TRIP.turn - 1)).toBe(0); expect(roundsAt(p, 60 + TRIP.turn)).toBe(1); expect(roundsAt(p, 279)).toBe(3); expect(roundsAt(p, 280)).toBe(0); expect(roundsAt(p, 280 + TRIP.turn)).toBe(1);
  expect(errorsOf(trip({ steps: [steps[0], { ...steps[1], at: at(75) }, steps[2]] }))).toContain('a trip needs');
});

const short = { at: at(200), lines: ['Table for 2', '7:30'], ats: [{ at: at(210) }, { at: at(230) }], label: 'facts' };
const desk = make('AnswerDesk', { claude: { at: at(0) }, ask: text('When is my dinner?', 60), long: { at: at(100), fields: 40, label: 'fields', count_at: at(130), codes_at: at(150) }, short, needed: [6, 15], short_at: at(260), next_at: at(290), land_at: at(330), pay: text('you pay for it', 380) });
describe('AnswerDesk', () => {
  it('every short fact stands somewhere in the long row, and the price follows the size', () => { expect(errorsOf(desk({}, { fields: [40, 2] }))).toBe(''); expect(errorsOf(desk({ needed: [6, 15, 20] }))).toContain('3 fields are marked'); expect(errorsOf(desk({ needed: [6, 41] }))).toContain('not in the row'); expect(coinsOf(40)).toBe(10); expect(coinsOf(4)).toBe(1); expect(coinsOf(1)).toBe(1); });
  it('codes for the needed fields, and a first card that arrives before the question', () => { expect(errorsOf(desk({ needed_codes: ['pax 2', 'tm 1930'], gives: { at: at(15) } }))).toBe(''); expect(errorsOf(desk({ needed_codes: ['a', 'b', 'c'] }))).toContain('needs its code'); expect(errorsOf(desk({ gives: { at: at(40) } }))).toContain('still on its way'); });
});

const T = 'table', R = 'room', tools = [{ icon: R, before: 'cancel', after: 'hotel_cancel_room' }, { icon: T, before: 'remove', after: 'restaurant_cancel_table' }];
const ten = make('TenQuestions', { title: '10 questions', wants: [T, R, T, T, R, R, T, R, T, R], wrong: [3, 7], claude: name('Claude', 0), tools, questions_at: at(20), pick_at: at(90), mark_at: at(180), fix_at: at(240), again_at: at(290) });
describe('TenQuestions', () => {
  it('counts the right answers: 8, and 10 after the new label', () => { expect(errorsOf(ten({}, { right: [8, 10] }))).toBe(''); expect(errorsOf(ten({}, { right: [7, 10] }))).toContain('it is 8 → 10'); const p = propsOf<TenQuestionsProps>(ten()); expect(rightAt(p, 179)).toBe(0); expect(rightAt(p, 180 + 10 * TEN.every)).toBe(8); expect(rightAt(p, 600)).toBe(10); });
  it('an unchanged label can not explain a better result', () => { expect(errorsOf(ten({ tools: [tools[0], { ...tools[1], after: 'remove' }] }))).toContain('its label stays "remove"'); });
  it('the ten boxes stand on the floor and do not overlap', () => { for (let i = 0; i < 10; i++) for (let j = 0; j < i; j++) { const a = boxAt(i), b = boxAt(j); expect(Math.abs(a.x - b.x) >= TEN.box.w || Math.abs(a.y - b.y) >= TEN.box.h).toBe(true); } expect(boxAt(9).y + TEN.box.h / 2).toBeLessThanOrEqual(TEN.floor); });
});

const cards = [{ name: 'cancel', cancels: R }, { name: 'remove', cancels: T }, { name: 'update' }, { name: 'process' }];
const hotel = make('HotelMixup', { hotel: { sign: 'HOTEL', room: 'Room 12', restaurant: 'Restaurant', at: at(0) }, claude: name('Claude', 20), guest: name('Guest', 100), tools: { at: at(40), every: 7, cards }, says: [{ from: 'guest', lines: ['Please cancel my', 'dinner tonight.'], at: at(120) }], press: { tool: 1, at: at(200) }, table_at: at(330), room_at: at(380) });
it('HotelMixup: what is gone is what the pressed tool cancels, not what the guest asked for', () => {
  expect(errorsOf(hotel({}, { canceled: R }))).toBe(''); expect(errorsOf(hotel({}, { canceled: T }))).toContain('it is the room'); expect(errorsOf(hotel({ press: { tool: 3, at: at(200) } }))).toContain('cancels nothing');
  expect(errorsOf(hotel({ guest: { ...name('Next guest', 100), look: 'short' } }))).toBe('');
  expect(canceledBy(propsOf<HotelMixupProps>(hotel({ press: { tool: 2, at: at(200) } })))).toBe(T);
});

it('CodePanel: the pictures of a tool label and of strict values', () => {
  const pics = ['freetable', 'staysaway', 'roomstays', 'otherswitch', 'notheating', 'wrongshape', 'dateslot', 'numberslot']; for (const q of pics) { expect(isSwitchPic(q)).toBe(true); expect(isToolPic(q)).toBe(false); } expect(isSwitchPic('ringask')).toBe(false);
});

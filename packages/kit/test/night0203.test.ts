// Night run, lesson 2.3: StreamChat, MatchRadio, TwoScreens, EventLine, and words that arrive one after the other in ReplyCards.
import { describe, expect, it } from 'vitest';
import { LINE, MATCH, SCHAT, SCREENS, charsAt, heardAt, heartAt, landsAt, pieceOn, pieceX, runAt, screenAt, secondsAt, slotAt, type EventLineProps, type MatchRadioProps, type StreamChatProps, type TwoScreensProps } from '../src/custom/radioModel';
import { arrivedLines } from '../src/custom/replyModel';
import { CUSTOM_COMPONENTS, CUSTOM_TIMELINES } from '../src/custom/registry';
import { buildEpisode, type BuildInput } from '../src/spec/build';
import { COURSE_ONLY, WHITE_READY } from '../src/theme/palette';

const input = (spec: Record<string, any>, look = 'night'): BuildInput => ({
  episode: { id: 'claude-course-02-03-x', title: 'X', look: look as never, chapters: [{ no: '02', title: 'Messages API' }] },
  script: [{ id: 'S01', title: 'S01', chapter: null, audioNone: true, words: 0 }], specs: { S01: { id: 'S01', type: 'custom', duration: 1500, captions: 'off', ...spec } }, alignment: null as never, options: { draft: true },
});
const errorsOf = (spec: Record<string, any>, look?: string) => { const r = buildEpisode(input(spec, look)); return r.ok ? '' : r.errors.join('\n'); };
const propsOf = <T,>(spec: Record<string, any>): T => { const r = buildEpisode(input(spec)); if (!r.ok || !r.scenes) throw new Error(r.errors.join('\n')); return r.scenes.scenes[0].custom!.props as T; };
const at = (n: number) => `scene_start @+${n}`;
const make = (custom: string, base: Record<string, any>) => (x: Record<string, any> = {}, e?: any) => ({ custom, ...(e ? { expect: e } : {}), props: { ...base, ...x } });
const NAMES = ['StreamChat', 'MatchRadio', 'TwoScreens', 'EventLine'];
const T = 'The heart has four chambers. It pumps blood to the lungs, and then to the whole body.', CUT = 'The heart has four cham';

it('all four are registered, with activity windows, for the course looks only', () => { for (const n of NAMES) { expect(CUSTOM_COMPONENTS[n]).toBeTruthy(); expect(CUSTOM_TIMELINES[n]).toBeTruthy(); expect(COURSE_ONLY.has(n)).toBe(true); expect(WHITE_READY.has(n)).toBe(true); } });

const half = { at: at(0), ask: { text: 'How does the heart work?', at: at(5) }, answer: { text: T, at: at(20), over: 46, cut: CUT, fail_at: at(100) }, label: { text: 'unfinished', at: at(120) }, button: { text: 'Try again', at: at(140), press_at: at(170) }, again: { at: at(180), over: 85 }, ok: { text: 'complete', at: at(280) } };
const chat = make('StreamChat', { title: 'Study helper', claude: 'with Claude', people: [{ name: 'Mia', hair: 'long', tone: 'b', at: at(0) }], acts: [half] });
describe('StreamChat', () => {
  it('half the answer is half the heart; the second run makes both whole', () => {
    const a = propsOf<StreamChatProps>(chat()).acts[0]; expect(T.slice(0, charsAt(a, 90))).toBe(CUT); expect(heartAt(a, charsAt(a, 90))).toBe(0.5); expect(charsAt(a, 180)).toBe(0); expect(charsAt(a, 265)).toBe(T.length); expect(heartAt(a, T.length)).toBe(1);
    expect(SCHAT.left.x + SCHAT.left.w).toBeLessThan(SCHAT.panel.x); expect(SCHAT.panel.y + SCHAT.panel.bar + 26 + SCHAT.askH + 26 + SCHAT.answer.h + SCHAT.foot).toBeLessThan(SCHAT.panel.y + SCHAT.panel.h);
  });
  it('the clock says exactly the seconds of the voice, on their words', () => { const c = { at: 0, marks: [{ s: 5, at: 50 }, { s: 10, at: 80 }, { s: 20, at: 120 }] }; expect([0, 25, 50, 80, 100, 120, 500].map((f) => secondsAt(c, f))).toEqual([0, 2.5, 5, 10, 15, 20, 20]); });
  it('stops wrong stories', () => {
    expect(errorsOf(chat({ acts: [{ ...half, answer: { ...half.answer, cut: 'The lungs' } }] }))).toContain('cut must be the beginning');
    expect(errorsOf(chat({ acts: [{ ...half, again: undefined }] }))).toContain('half an answer is not complete');
    expect(errorsOf(chat({ acts: [{ ...half, ok: { text: 'complete', at: at(200) } }] }))).toContain('in this order');
    expect(errorsOf(chat({ acts: [half, { ...half, at: at(300) }] }))).toContain('needs an until');
    expect(errorsOf(chat({ toggle: { text: 'streaming', at: at(0), on_at: at(5), until: at(100) }, card: { at: at(50), rows: [{ key: 'status', value: '200 OK', at: at(60) }] } }))).toContain('before the switch has gone');
    expect(errorsOf(chat(), 'crisp')).toContain('course looks only');
  });
});

const match = make('MatchRadio', { news: { name: 'Newspaper', at: at(50), then: { name: 'create', at: at(500) } }, radio: { name: 'Radio', at: at(200), then: { name: 'stream', at: at(600) } }, result: '2 : 1', calls: ['kick-off', 'goal!', 'half-time', 'goal!', 'goal!'], pieces: ['The heart', 'has four', 'chambers.', 'It pumps', 'blood'], runs: [{ at: at(10), until: at(150) }, { at: at(250), until: at(400) }, { at: at(620), until: at(700), claude: true }], waiting: { text: 'waiting', at: at(60) }, listening: { text: 'listening', at: at(420) } });
describe('MatchRadio', () => {
  it('a word is heard when the ball has reached its place; the end is the same for both', () => {
    const p = propsOf<MatchRadioProps>(match()); expect(runAt(p, 325)).toEqual({ i: 1, u: 0.5 }); expect([0, 1, 2, 3, 4].map((i) => pieceOn(i, 5, 0.5))).toEqual([true, true, true, false, false]); expect(runAt(p, 400).u).toBe(1);
    expect(pieceX(4, 5)).toBeLessThan(MATCH.x1); expect(MATCH.lanes[0].y + MATCH.lanes[0].h).toBeLessThan(MATCH.lanes[1].y); expect(MATCH.lanes[1].y + MATCH.lanes[1].h).toBeLessThanOrEqual(870);
  });
  it('stops overlapping runs and long words', () => { expect(errorsOf(match({ runs: [{ at: at(10), until: at(150) }, { at: at(140), until: at(300) }] }))).toContain('before run 1 is over'); expect(errorsOf(match({ calls: ['MMMMMMMMMMMM', 'goal!', 'goal!'].concat(['a', 'b', 'c']) }))).toContain('in its place on the lane'); });
});

const scr = (name: string, a: number, first: number, fa: number, la: number, last = 20) => ({ name, at: at(a), first, first_at: at(fa), last, last_at: at(la) });
const screens = make('TwoScreens', { left: scr('without streaming', 20, 20, 80, 80), right: scr('with streaming', 100, 1, 130, 200), price: { at: at(220), text: '300 in · 900 out', in_at: at(230), out_at: at(240) }, think: { at: at(300), first: 4, first_at: at(350), last_at: at(400), show_at: at(410), words_at: at(470) } });
describe('TwoScreens', () => {
  it('nothing for 20 s against the first word after 1 s; both end at 20 s', () => {
    const p = propsOf<TwoScreensProps>(screens({}, { first: [20, 1], same_end: true }));
    expect(screenAt(p, 0, 79).lines).toBe(0); expect(screenAt(p, 0, 80)).toMatchObject({ sec: 20, lines: 6, first: 20, last: 20 }); expect(screenAt(p, 1, 130)).toMatchObject({ sec: 1, first: 1, last: null }); expect(screenAt(p, 1, 200)).toMatchObject({ sec: 20, lines: 6, last: 20 });
    expect(screenAt(p, 1, 320)).toMatchObject({ lines: 0, thinking: false }); expect(screenAt(p, 1, 350)).toMatchObject({ first: 4, sec: 4 }); expect(screenAt(p, 1, 320).first).toBe(null); expect(screenAt(p, 1, 440)).toMatchObject({ lines: 0, thinking: true, first: null }); expect(screenAt(p, 1, 470).thinking).toBe(false);
    expect(SCREENS.y + SCREENS.h).toBeLessThan(SCREENS.rows[0] - 34); expect(SCREENS.lineY + 5 * SCREENS.step).toBeLessThan(SCREENS.y + SCREENS.h); expect(SCREENS.rows[2] + 34).toBeLessThanOrEqual(870);
  });
  it('stops wrong numbers', () => { expect(errorsOf(screens({ right: scr('with streaming', 100, 1, 130, 200, 15) }, { same_end: true }))).toContain('20 s and 15 s'); expect(errorsOf(screens({}, { first: [20, 2] }))).toContain('it is 20,1'); });
});

const slot = (name: string, a: number, x: Record<string, any> = {}) => ({ name, gist: 'a few letters', at: at(a), ...x });
const line = make('EventLine', { slots: [slot('message_start', 10), slot('content_block_delta', 80, { many: { parts: ['The ', 'heart ', 'has'], every: 10 } }), slot('overloaded_error', 200, { is: 'fail' })], silent_at: at(250) });
describe('EventLine', () => {
  it('the radio says a word when its card has landed', () => {
    const p = propsOf<EventLineProps>(line({}, { order: ['message_start', 'content_block_delta', 'overloaded_error'] })); expect([119, 120, 130, 140].map((f) => heardAt(p, f))).toEqual(['', 'The ', 'The heart ', 'The heart has']); expect(landsAt(p.slots[1])).toBe(140); const m = { ...p, missing: { slot: 2, from: 1, at: 300, text: 'never came?' } }; expect(heardAt(m, 299)).toBe('The heart has'); expect(heardAt(m, 300)).toBe('The heart '); expect(heardAt({ ...m, missing: { ...m.missing, from: 2 } }, 300)).toBe('The heart has');
    expect(slotAt(2).x + LINE.slot.w).toBeLessThanOrEqual(1824); expect(slotAt(5).y + LINE.slot.h).toBeLessThanOrEqual(870); expect(LINE.radio.x + LINE.radio.w / 2).toBeLessThanOrEqual(1824);
  });
  it('stops a wrong order and too many words', () => {
    expect(errorsOf(line({}, { order: ['message_start'] }))).toContain('expect order'); expect(errorsOf(line({ slots: [slot('b', 100), slot('a', 50)] }))).toContain('comes before');
    expect(errorsOf(line({ slots: [slot('a', 0), slot('b', 50, { many: { parts: Array(8).fill('chambers '), every: 10 } })] }))).toContain('do not fit on the radio');
  });
});

it('ReplyCards: words arrive with `over`; without it nothing changes', () => {
  const l = ['The heart', 'has four']; expect(arrivedLines(l, { at: 10 }, 0)).toBe(l); expect(arrivedLines(l, { at: 10, over: 17 }, 10)).toEqual(['', '']); expect(arrivedLines(l, { at: 10, over: 17 }, 21)).toEqual(['The heart', 'ha']); expect(arrivedLines(l, { at: 10, over: 17 }, 27)).toEqual(l);
});

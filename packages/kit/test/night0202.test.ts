// Night run, lesson 2.2: HotelChat, FrontDesk, TurnLoop, WholeReply, SharedFolder, PageStacks, PageTrain. Places, pages and tokens are computed, stories in the wrong order stop, everything fits.
import { describe, expect, it } from 'vitest';
import {
  FDESK, HOTEL, LOOP, SHARED, STACK, TRAIN, WHOLE, bubbleOf, cellAt, folderState, hotelChat, keptPages, loopPages, noteH, noteTops, sheetAt, sheetsOf, slotY, stackTotals, thousands, trainX, wholeY, winAt,
  type FrontDeskProps, type HotelChatProps, type PageStacksProps, type SharedFolderProps, type TurnLoopProps,
} from '../src/custom/hotelModel';
import { CUSTOM_COMPONENTS, CUSTOM_TIMELINES } from '../src/custom/registry';
import { buildEpisode, type BuildInput } from '../src/spec/build';
import { COURSE_ONLY, WHITE_READY } from '../src/theme/palette';

const input = (spec: Record<string, any>, look = 'night'): BuildInput => ({
  episode: { id: 'claude-course-02-02-x', title: 'X', look: look as never, chapters: [{ no: '02', title: 'Messages API' }] },
  script: [{ id: 'S01', title: 'S01', chapter: null, audioNone: true, words: 0 }], specs: { S01: { id: 'S01', type: 'custom', duration: 1500, captions: 'off', ...spec } }, alignment: null as never, options: { draft: true },
});
const errorsOf = (spec: Record<string, any>, look?: string) => { const r = buildEpisode(input(spec, look)); return r.ok ? '' : r.errors.join('\n'); };
const propsOf = <T,>(spec: Record<string, any>): T => { const r = buildEpisode(input(spec)); if (!r.ok || !r.scenes) throw new Error(r.errors.join('\n')); return r.scenes.scenes[0].custom!.props as T; };
const at = (n: number) => `scene_start @+${n}`;
const make = (custom: string, base: Record<string, any>) => (x: Record<string, any> = {}, e?: any) => ({ custom, ...(e ? { expect: e } : {}), props: { ...base, ...x } });
const NAMES = ['HotelChat', 'FrontDesk', 'TurnLoop', 'WholeReply', 'SharedFolder', 'PageStacks', 'PageTrain'];

it('all seven are registered, with activity windows, for the course looks only', () => { for (const n of NAMES) { expect(CUSTOM_COMPONENTS[n]).toBeTruthy(); expect(CUSTOM_TIMELINES[n]).toBeTruthy(); expect(COURSE_ONLY.has(n)).toBe(true); expect(WHITE_READY.has(n)).toBe(true); } });

const omar = { name: 'Omar', hair: 'short', tone: 'a', room: 2, at: at(260), plate: { text: 'Omar, 12', at: at(260) } }, lena = { name: 'Lena', hair: 'long', tone: 'b', room: 6, at: at(150) };
const hotel = make('HotelChat', {
  title: 'Hotel assistant', week: { title: 'one week of tests', at: at(20), over: 50, checks: [{ text: 'remembers names', at: at(80) }], until: at(120) }, dark_at: at(110), guests: [omar, lena],
  messages: [{ from: 'guest', text: 'What time is my breakfast?', at: at(170) }, { from: 'app', text: 'Good evening, Omar. Your breakfast in room 12 is at seven.', at: at(210), fail_at: at(250) }], leak: { message: 2, guest: 1, at: at(300) },
});
describe('HotelChat', () => {
  it('messages stay in the window, windows stay in the house', () => {
    const p = propsOf<HotelChatProps>(hotel()), P = HOTEL.panel, H = HOTEL.house;
    for (const r of hotelChat(p)) { expect(r.x).toBeGreaterThanOrEqual(P.x + P.pad); expect(r.x + r.w).toBeLessThanOrEqual(P.x + P.w - P.pad); expect(r.y + r.h).toBeLessThan(P.y + P.h); }
    expect(p.guests[0].room).toBe(1); expect(winAt(5).x + HOTEL.win.w).toBeLessThan(H.x + H.w); expect(winAt(5).y + HOTEL.win.h).toBeLessThan(HOTEL.door.y); expect(HOTEL.sky.x + HOTEL.sky.w).toBeLessThan(P.x);
  });
  it('stops wrong stories', () => {
    expect(errorsOf(hotel({ guests: [omar, { ...lena, room: 2 }] }))).toContain('two guests in one room');
    expect(errorsOf(hotel({ guests: [{ ...omar, plate: undefined }, lena] }))).toContain('a plate on the window');
    expect(errorsOf(hotel({ morning_at: at(120) }))).toContain('first the night');
    expect(errorsOf(hotel({ fix: { was: 'x', now: 'a_very_long_line_of_code = with_many(words)', at: at(5) } }))).toContain('does not fit in the code box');
    expect(errorsOf(hotel(), 'crisp')).toContain('course looks only');
  });
});

const visit = { folder: 1, at: at(100), ask: { text: 'When is breakfast?', at: at(120) }, take_at: at(140), open_at: at(170), read_at: at(180), answer: { text: 'At eight, Lena.', at: at(220) }, write_at: at(240), back_at: at(280), leave_at: at(300) };
const desk = make('FrontDesk', { clerk: { name: 'Clerk', at: at(5), then: { name: 'Claude', at: at(500) } }, shelf: { name: 'Shelf', at: at(30) }, paper: { name: 'Folder', at: at(140) }, memory: { text: 'no memory', shows: [{ at: at(20), until: at(90) }] }, folders: [{ name: 'Lena', tone: 'b', hair: 'long', at: at(40) }, { name: 'Omar', tone: 'a', hair: 'short', at: at(45) }], visits: [visit] });
describe('FrontDesk', () => {
  it('the folder leaves the shelf, opens, gets one line more, and goes back', () => {
    const p = propsOf<FrontDeskProps>(desk()), s = (f: number) => folderState(p, 0, f);
    expect([130, 170, 200, 330].map((f) => Math.round(s(f).out))).toEqual([0, 1, 1, 0]); expect(s(200).open).toBe(1); expect(s(300).open).toBe(0);
    expect(s(330).lines).toBe(s(130).lines + 1); expect(folderState(p, 1, 300).out).toBe(0);
  });
  it('six folders fit on the shelf; clerk, open folder and guest stand side by side', () => {
    const S = FDESK.shelf, c = cellAt(5); expect(c.x + FDESK.cell.w / 2).toBeLessThanOrEqual(S.x + S.w); expect(c.y + FDESK.cell.h / 2).toBeLessThanOrEqual(S.y + S.h); expect(S.y + S.h).toBeLessThan(FDESK.counter.y);
    expect(FDESK.clerk.x + 132 * FDESK.clerk.s).toBeLessThan(FDESK.open.x - FDESK.open.w + 10); expect(FDESK.open.x + FDESK.open.w).toBeLessThan(FDESK.guest.x); expect(bubbleOf('When is breakfast?').w).toBeLessThan(500);
  });
  it('stops wrong orders', () => {
    expect(errorsOf(desk({ visits: [{ ...visit, open_at: at(130) }] }))).toContain('come, take, open');
    expect(errorsOf(desk({ visits: [visit, { ...visit, folder: 2, at: at(250) }] }))).toContain('the folder goes back first');
    expect(errorsOf(desk({ memory: { text: 'no memory', shows: [{ at: at(200), until: at(260) }] } }))).toContain('cannot share one bubble');
  });
});

const loop = make('TurnLoop', { at: at(0), pages: 3, steps: [{ icon: 'shelf', text: 'load the folder', at: at(40) }, { icon: 'ask', text: 'add the new question', at: at(80) }, { icon: 'claude', text: 'send everything', at: at(120) }, { icon: 'save', text: 'add the reply, save', at: at(160) }], next: { text: 'next turn', at: at(200) } });
describe('TurnLoop', () => {
  it('one turn adds two pages: the question and the reply', () => { const p = propsOf<TurnLoopProps>(loop()); expect([50, 110, 150, 190].map((f) => loopPages(p, f))).toEqual([3, 4, 4, 5]); expect(LOOP.x[3] + LOOP.r).toBeLessThan(1824); });
  it('stops steps in the wrong order', () => expect(errorsOf(loop({ next: { text: 'next turn', at: at(100) } }))).toContain('in their order'));
});

const blocks = [{ type: 'thinking', text: 'how it got there' }, { type: 'text', text: 'At eight, Lena.' }, { type: 'tool_use', text: 'look up the booking' }];
const whole = make('WholeReply', { blocks, only: { block: 2, at: at(10), fail_at: at(40) }, all: { at: at(80), ok_at: at(120) } });
describe('WholeReply', () => {
  it('three blocks fit in the reply and in the folder', () => { expect(wholeY(2) + WHOLE.block.h).toBeLessThan(WHOLE.y + WHOLE.h); expect(slotY(2) - WHOLE.folder.tab + 20 + WHOLE.block.h).toBeLessThan(WHOLE.folder.y + WHOLE.folder.h); expect(errorsOf(whole())).toBe(''); });
  it('first the wrong way, then the right one', () => expect(errorsOf(whole({ all: { at: at(20), ok_at: at(120) } }))).toContain('first only the text'));
});

const notes = [{ who: 1, text: "I'm Omar, room 12.", at: at(200) }, { who: 1, text: 'Breakfast at seven, please.', at: at(230) }, { who: 2, text: 'What time is my breakfast?', at: at(260) }];
const shared = make('SharedFolder', {
  code: { text: 'messages = []', at: at(20) }, people: [{ name: 'Omar', hair: 'short', tone: 'a', at: at(180) }, { name: 'Lena', hair: 'long', tone: 'b', at: at(190) }], first: { at: at(0), until: at(60) }, alone: { name: 'Developer', at: at(70), note: { text: 'What time is breakfast?', at: at(90) }, ok_at: at(120), until: at(170) }, notes,
  read: { at: at(300), over: 40 }, answer: { text: 'Good evening, Omar!', at: at(350), fail_at: at(380), until: at(420) }, split_at: at(450), check: { text: 'belongs to Lena?', at: at(500), ok_at: at(540) },
});
describe('SharedFolder', () => {
  it('all notes fit in one folder, and nothing overlaps', () => {
    const p = propsOf<SharedFolderProps>(shared({}, { mixed: 2 })), t = p.notes.map((n) => n.text), y = noteTops(t); y.slice(1).forEach((v, i) => expect(v).toBeGreaterThanOrEqual(y[i] + noteH(t[i])));
    expect(SHARED.own.x[0] + SHARED.own.w / 2).toBeLessThan(SHARED.own.x[1] - SHARED.own.w / 2); expect(SHARED.person.x[0] + 132).toBeLessThan(SHARED.own.x[0] - SHARED.own.w / 2); expect(SHARED.note.w).toBeLessThan(SHARED.own.w);
  });
  it('stops a story without a mix, and wrong orders', () => {
    expect(errorsOf(shared({ notes: notes.slice(0, 2) }))).toContain('both guests need a note'); expect(errorsOf(shared({}, { mixed: 1 }))).toContain('expect mixed');
    expect(errorsOf(shared({ split_at: at(400) }))).toContain('leaves before the folder splits'); expect(errorsOf(shared({ check: { text: 'belongs to Lena?', at: at(430), ok_at: at(540) } }))).toContain('the story goes');
  });
});

const stacks = make('PageStacks', { count: 10, each: 100, at: at(0), first_at: at(20), second: { q: at(40), a: at(50), next: at(60), sum_at: at(70) }, third: { at: at(90), sum_at: at(100) }, rest_at: at(120), over: 60, typed: { text: 'the guest typed', at: at(200) }, read: { text: 'Claude read', at: at(250) }, fold: { at: at(400), keep: 5, old_at: at(450), news: 'stay as they are', news_at: at(500) } });
describe('PageStacks', () => {
  it('ten questions: typed 1,000, read 10,000, the last request 1,900', () => {
    const p = propsOf<PageStacksProps>(stacks({}, { typed: 1000, read: 10000, last: 1900 })); expect(stackTotals(p)).toEqual({ typed: 1000, read: 10000, last: 1900 }); expect([1, 2, 3, 10].map(sheetsOf)).toEqual([1, 3, 5, 19]);
    expect([100, 1900, 10000].map(thousands)).toEqual(['100', '1,900', '10,000']); expect(STACK.base - 19 * STACK.pitch).toBeGreaterThan(300); expect(STACK.base - 19 * STACK.big.pitch).toBeGreaterThan(150);
    for (let n = 4; n < 10; n++) expect(sheetAt(p, n + 1, 0)).toBeGreaterThan(sheetAt(p, n, 0));
  });
  it('stops wrong sums and orders', () => { expect(errorsOf(stacks({}, { read: 9000 }))).toContain('expect read: 9000, it is 10000'); expect(errorsOf(stacks({ read: { text: 'Claude read', at: at(190) } }))).toContain('requests 1, 2, 3'); expect(errorsOf(stacks({ fold: { at: at(400), keep: 10, old_at: at(450), news: 'x', news_at: at(420) } }))).toContain('then cache and summary'); });
  it('keep 0: every page goes into the note, nothing is said to stay', () => {
    const fold = { at: at(400), keep: 0, part: 'old pages', old_at: at(450), by: { text: 'the API can write it', at: at(500) } }, p = propsOf<PageStacksProps>(stacks({ fold }));
    expect(p.fold).toMatchObject({ keep: 0, part: 'old pages', oldAt: 450, by: { at: 500 } }); expect(p.fold).not.toHaveProperty('news'); expect(propsOf<PageStacksProps>(stacks()).fold).toMatchObject({ keep: 5, part: 'old part', news: 'stay as they are' });
    expect(errorsOf(stacks({ fold: { ...fold, news: 'x', news_at: at(520) } }))).toContain('with keep 0 no page stays'); expect(errorsOf(stacks({ fold: { at: at(400), keep: 5, old_at: at(450) } }))).toContain('need `news`');
  });
});

const train = make('PageTrain', { pages: 6, first: 'the rules', add_at: at(30), keep_at: at(50), edit: { page: 2, at: at(80) }, erase: { page: 4, at: at(110) }, cache: { at: at(150), break_at: at(170) }, think: { page: 5, at: at(220), link_at: at(240), fail: 'the request can fail', fail_at: at(280) }, rewind_at: at(330), no_edit: { at: at(360) }, news: { text: 'new rules', at: at(400) }, cut: { at: at(460), text_at: at(500) } });
describe('PageTrain', () => {
  it('a change on page 2 leaves one page in the cache; seven pages fit in the row', () => { expect(errorsOf(train({}, { kept: 1 }))).toBe(''); expect(keptPages(6)).toBe(6); expect(keptPages(6, 4)).toBe(3); expect(trainX(6) + TRAIN.w).toBeLessThanOrEqual(1824); });
  it('stops wrong changes', () => { expect(errorsOf(train({}, { kept: 3 }))).toContain('expect kept: 3, 1 pages'); expect(errorsOf(train({ edit: { page: 6, at: at(80) } }))).toContain('before the page with the thinking block'); expect(errorsOf(train({ rewind_at: at(200) }))).toContain('the story goes'); });
});

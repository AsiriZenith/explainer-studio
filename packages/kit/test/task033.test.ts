// TASK-033 (EP02 v4): HashClock (12-hour clock on ring/simulate.ts with fixed positions), CountOff (hash mod N as counting off), StepList fire icon.
import { describe, expect, it } from 'vitest';
import { simulateRing, toyHash } from '../src/ring';
import { checkRing } from '../src/ring/checks';
import { buildClock, clockWindows, hourPos, hoursCw, hoursOf, movedOn, shownOwner, walkFrames, type HashClockProps } from '../src/custom/clockModel';
import { checkCountOff, countOffWindows, kidsMoved, modOwner, movedBetween, teamOf, teamServer, type CountOffProps } from '../src/custom/countOffModel';
import { buildEpisode, type BuildInput } from '../src/spec/build';
import { HashClockPropsSchema, StepListPropsSchema } from '../src/spec/schema';

const PEOPLE = [{ name: 'Alice', hour: 1, at: 0 }, { name: 'Bob', hour: 3, at: 0 }, { name: 'Chen', hour: 5, at: 0 }, { name: 'Dina', hour: 8, at: 0 }, { name: 'Farah', hour: 9, at: 0 }, { name: 'Eli', hour: 11, at: 0 }];
const ABC = [{ id: 'A', label: 'A', hours: [2], active: true, at: 0 }, { id: 'B', label: 'B', hours: [6], active: true, at: 0 }, { id: 'C', label: 'C', hours: [10], active: true, at: 0 }];
const clock = (over: Partial<HashClockProps> = {}): HashClockProps => ({ servers: ABC, people: PEOPLE, events: [], walks: [], tags: [], notes: [], pulses: [], ...over });
const owners = (p: HashClockProps, state = -1) => { const m = buildClock(p); const st = m.sim.states.at(state)!; return Object.fromEntries(PEOPLE.map((x) => [x.name, st.owner[x.name]])); };

describe('ring/simulate with a fixed 12-hour clock (size 12, explicit positions)', () => {
  it('the toy-hash ring is unchanged (size 100 by default)', () => {
    const sim = simulateRing({ servers: [{ id: 's1', label: 'Server 1' }, { id: 's2', label: 'Server 2' }], keys: ['k1'], events: [] });
    expect(sim.size).toBe(100);
    expect(sim.keyHash.k1).toBe(toyHash('k1'));
  });
  it('hour 12 is position 0; walking clockwise wraps past 12', () => {
    expect(hourPos(12)).toBe(0);
    expect(hoursCw(11, 2)).toBe(3);
  });
  it('S06: A 2, B 6, C 10 → Alice A, Bob B, Chen B, Dina C, Farah C, Eli A (Eli wraps past 12)', () => {
    expect(owners(clock())).toEqual({ Alice: 'A', Bob: 'B', Chen: 'B', Dina: 'C', Farah: 'C', Eli: 'A' });
    const st = buildClock(clock()).sim.states[0];
    expect([hoursOf(st, 'A'), hoursOf(st, 'B'), hoursOf(st, 'C')]).toEqual([4, 4, 4]);
  });
  it('S07: D joins at 4 → only Bob moves (B → D): 1 of 6', () => {
    const p = clock({ servers: [...ABC, { id: 'D', label: 'D', hours: [4], active: false, at: 0 }], events: [{ id: 'addD', at: 100, kind: 'join', server: 'D' }] });
    const m = buildClock(p);
    expect(movedOn(m, 'addD')).toBe(1);
    expect(m.sim.states[1].moved).toEqual([{ key: 'Bob', from: 'B', to: 'D' }]);
  });
  it('S08: back to A B C, B goes down → Bob and Chen walk on to C, nobody else moves', () => {
    const p = clock({ servers: [...ABC, { id: 'D', label: 'D', hours: [4], active: true, at: 0 }], events: [{ id: 'dropD', at: 50, kind: 'leave', server: 'D' }, { id: 'downB', at: 150, kind: 'crash', server: 'B' }] });
    const m = buildClock(p);
    expect(movedOn(m, 'dropD')).toBe(1);
    expect(m.sim.states[2].moved.map((x) => `${x.key}:${x.to}`).sort()).toEqual(['Bob:C', 'Chen:C']);
    expect(m.sim.states[2].crashed).toEqual(['B']);
  });
  it('S10: A 1, B 2, C 3 → B looks after 1 hour, C 1 hour, A 10', () => {
    const p = clock({ events: [{ id: 'mA', at: 10, kind: 'move', server: 'A', hours: [1] }, { id: 'mB', at: 40, kind: 'move', server: 'B', hours: [2] }, { id: 'mC', at: 70, kind: 'move', server: 'C', hours: [3] }] });
    const st = buildClock(p).sim.states[3];
    expect([hoursOf(st, 'A'), hoursOf(st, 'B'), hoursOf(st, 'C')]).toEqual([10, 1, 1]);
    expect(Object.values(owners(p)).filter((o) => o === 'A')).toHaveLength(5);
  });
  it('S11: 9 stickers (guide 5-virtual.svg) → 4 h each, two people per server', () => {
    const base = [{ id: 'A', label: 'A', hours: [1], active: true, at: 0 }, { id: 'B', label: 'B', hours: [2], active: true, at: 0 }, { id: 'C', label: 'C', hours: [3], active: true, at: 0 }];
    const p = clock({ servers: base, events: [{ id: 'vA', at: 10, kind: 'move', server: 'A', hours: [1, 4, 8] }, { id: 'vB', at: 40, kind: 'move', server: 'B', hours: [2, 6, 9] }, { id: 'vC', at: 70, kind: 'move', server: 'C', hours: [3, 7, 11] }] });
    const m = buildClock(p);
    const st = m.sim.states[3];
    expect(st.points).toHaveLength(9);
    expect([hoursOf(st, 'A'), hoursOf(st, 'B'), hoursOf(st, 'C')]).toEqual([4, 4, 4]);
    expect(owners(p)).toEqual({ Alice: 'A', Bob: 'C', Chen: 'B', Dina: 'A', Farah: 'B', Eli: 'C' });
  });
  it('the hours check fails when the clock would teach the wrong share', () => {
    const m = buildClock(clock());
    expect(checkRing(m.sim, m.eventFrames, 300, { hours: [{ server: 'A', min: 4, max: 4 }] })).toEqual([]);
    expect(checkRing(m.sim, m.eventFrames, 300, { hours: [{ server: 'A', min: 10 }] })[0]).toMatch(/looks after 4 hour/);
  });
  it('rejects a position outside the clock and a move without hours', () => {
    expect(() => simulateRing({ size: 12, servers: [{ id: 'A', pos: [12] }], keys: [], events: [] })).toThrow(/outside 0..11/);
    expect(() => simulateRing({ size: 12, servers: [{ id: 'A', pos: [1] }], keys: [], events: [{ id: 'm', kind: 'move', server: 'A' }] })).toThrow(/move needs pos/);
  });
});

describe('HashClock dots and walks', () => {
  it('a dot is neutral until its walk ends, then shows the server it met', () => {
    const p = clock({ walks: [{ who: ['Eli'], at: 100 }] });
    const m = buildClock(p);
    const d = walkFrames(3);
    expect(m.walks[0].legs[0]).toMatchObject({ who: 'Eli', from: 11, to: 2, server: 'A', frames: d });
    expect(shownOwner(m, 'Eli', 100 + d - 1).owner).toBeUndefined();
    expect(shownOwner(m, 'Eli', 100 + d).owner).toBe('A');
  });
  it('resolved dots keep their owner until they walk again (S08: Bob stays B-coloured until he keeps walking)', () => {
    const p = clock({ events: [{ id: 'downB', at: 100, kind: 'crash', server: 'B' }], resolveAt: 0, walks: [{ who: ['Bob'], at: 200 }] });
    const m = buildClock(p);
    expect(shownOwner(m, 'Bob', 150).owner).toBe('B');
    expect(shownOwner(m, 'Bob', 300)).toMatchObject({ owner: 'C', prev: 'B' });
  });
  it('`follow` dots change with the events (S10)', () => {
    const p = clock({ events: [{ id: 'mB', at: 100, kind: 'move', server: 'B', hours: [2] }], resolveAt: 0, follow: true });
    const m = buildClock(p);
    expect(shownOwner(m, 'Bob', 90).owner).toBe('B');
    expect(shownOwner(m, 'Bob', 200).owner).toBe('C');
  });
  it('the lint sees the walks, events and tags', () => {
    const w = clockWindows(clock({ walks: [{ who: ['Bob'], at: 100 }], tags: [{ text: 'walk clockwise', at: 300 }] }));
    expect(w.some((x) => x.from === 100)).toBe(true);
    expect(w.some((x) => x.from === 300)).toBe(true);
  });
});

describe('CountOff (hash mod N = counting off)', () => {
  const P: Pick<CountOffProps, 'people' | 'servers'> = {
    people: [{ name: 'Alice', hash: 1 }, { name: 'Bob', hash: 3 }, { name: 'Chen', hash: 5 }, { name: 'Dina', hash: 8 }, { name: 'Eli', hash: 11 }, { name: 'Farah', hash: 9 }],
    servers: [{ id: 'A', label: 'A' }, { id: 'B', label: 'B' }, { id: 'C', label: 'C' }, { id: 'D', label: 'D' }],
  };
  const own = (n: number) => Object.fromEntries(P.people.map((x) => [x.name, modOwner(P.servers, x.hash, n)]));
  it('÷3: Alice B, Bob A, Chen C, Dina C, Farah A, Eli C', () => expect(own(3)).toEqual({ Alice: 'B', Bob: 'A', Chen: 'C', Dina: 'C', Farah: 'A', Eli: 'C' }));
  it('÷4: Alice B, Bob D, Chen B, Dina A, Farah B, Eli D', () => expect(own(4)).toEqual({ Alice: 'B', Bob: 'D', Chen: 'B', Dina: 'A', Farah: 'B', Eli: 'D' }));
  it('5 of 6 move from ÷3 to ÷4: only Alice stays', () => {
    expect(movedBetween(P, 3, 4)).toEqual(['Bob', 'Chen', 'Dina', 'Eli', 'Farah']);
    expect(checkCountOff(P, { moved: [{ from: 3, to: 4, min: 5, max: 5 }], owner: [{ n: 3, who: 'Bob', server: 'A' }] })).toEqual([]);
    expect(checkCountOff(P, { moved: [{ from: 3, to: 4, max: 1 }] })[0]).toMatch(/5 of 6 move/);
    expect(checkCountOff(P, { owner: [{ n: 4, who: 'Bob', server: 'A' }] })[0]).toMatch(/Bob \(3\) → D/);
  });
  it('the gym: kids call 1-2-3, but the colour is count mod N (the "3" dot is A, like 3 ÷ 3 → remainder 0 → A); 7 of 9 change team', () => {
    expect([1, 2, 3, 4, 5].map((i) => teamOf(i, 3))).toEqual([1, 2, 3, 1, 2]);
    expect([1, 2, 3, 4, 5].map((i) => P.servers[teamServer(i, 3)].id)).toEqual(['B', 'C', 'A', 'B', 'C']);
    expect(P.servers[teamServer(3, 3)].id).toBe(modOwner(P.servers, 3, 3));
    expect(kidsMoved(9, 3, 4)).toBe(7);
  });
  it('mod N needs N servers', () => expect(() => modOwner(P.servers.slice(0, 3), 3, 4)).toThrow(/needs 4 servers/));
  it('the lint sees the rule change and the flood', () => {
    const w = countOffWindows({ ...P, pills: [], tags: [], system: { at: 0, names: true, peopleAt: [0, 0, 0, 0, 0, 0], serversAt: { A: 0 }, subs: false, db: { at: 0, label: 'Database' }, rule: [{ at: 200, n: 3 }], flood: { at: 400 } } });
    expect(w.some((x) => x.from === 200)).toBe(true);
    expect(w.some((x) => x.from === 400 && x.to === 490)).toBe(true);
  });
});

describe('build: HashClock / CountOff specs', () => {
  const words = (text: string) => text.split(/\s+/).map((w, i) => ({ w, start: 0.2 + i * 0.3, end: 0.45 + i * 0.3 }));
  const TEXT = 'We add server D and it lands at four. Everyone walks again. One person moved out of six.';
  const input = (props: Record<string, unknown>, expect?: Record<string, unknown>): BuildInput => ({
    episode: { id: 'ep99-test', title: 'T', series: 'S', chapters: [] },
    script: [{ id: 'S01', title: 'Clock', chapter: null, audioNone: false, words: TEXT.split(' ').length }],
    specs: { S01: { id: 'S01', type: 'custom', custom: 'HashClock', props, ...(expect ? { expect } : {}) } },
    alignment: { scenes: [{ id: 'S01', duration: 6, words: words(TEXT) }] },
    options: { draft: true },
  });
  const props = {
    servers: [{ id: 'A', hours: [2] }, { id: 'B', hours: [6] }, { id: 'C', hours: [10] }, { id: 'D', hours: [4], active: false }],
    people: [{ name: 'Alice', hour: 1 }, { name: 'Bob', hour: 3 }, { name: 'Chen', hour: 5 }],
    events: [{ id: 'addD', at: 'it lands at four', kind: 'join', server: 'D' }],
    walks: [{ who: 'all', at: 'Everyone walks again' }],
    resolve_at: 'scene_start', tint: true,
    counter: { at: 'One person moved', event: 'addD', ghost: 'counting off: 5 of 6' },
  };
  it('resolves anchors to frames and passes the story checks', () => {
    const r = buildEpisode(input(props, { keys_moved: [{ event: 'addD', min: 1, max: 1 }], owner_of: [{ key: 'Bob', server: 'D', window: ['Everyone walks again', 'One person moved'] }] }));
    expect(r.errors).toEqual([]);
    const c = r.scenes!.scenes[0].custom!.props as unknown as HashClockProps;
    expect(c.walks[0].who).toEqual(['Alice', 'Bob', 'Chen']);
    expect(c.events[0].at).toBeGreaterThan(0);
    expect(c.tintAt).toBe(0);
  });
  it('fails the build when the narration and the clock disagree', () => {
    const r = buildEpisode(input(props, { keys_moved: [{ event: 'addD', min: 2 }] }));
    expect(r.errors.join('\n')).toMatch(/STORY CHECK failed: 1 key\(s\) move on "addD"/);
  });
  it('refuses more than 9 pins and unknown people', () => {
    expect(HashClockPropsSchema.safeParse({ servers: [{ id: 'A', hours: [1, 2, 3, 4] }] }).success).toBe(false);
    const r = buildEpisode(input({ ...props, walks: [{ who: ['Zed'], at: 'Everyone walks again' }] }));
    expect(r.errors.join('\n')).toMatch(/no person "Zed"/);
  });
});

describe('StepList icon: fire (S12 "Not fixed: hot keys")', () => {
  it('schema accepts it per item', () => {
    const p = StepListPropsSchema.parse({ items: [{ title: 'Caches', at: 'a' }, { title: 'Not fixed: hot keys', at: 'b', icon: 'fire' }] });
    expect(p.items[1].icon).toBe('fire');
    expect(StepListPropsSchema.safeParse({ items: [{ title: 'x', at: 'a', icon: 'flame' }, { title: 'y', at: 'b' }] }).success).toBe(false);
  });
});

describe('StepList list drift is capped (EP02 S12: a 43 s list ran into the chapter label)', () => {
  it('row 1 never rises more than LIST_MAX_RISE', async () => {
    const { LIST_MAX_RISE, CHECKLIST_MAX_RISE } = await import('../src/custom/StepList');
    expect(LIST_MAX_RISE).toBeGreaterThan(CHECKLIST_MAX_RISE);
    expect(232 - LIST_MAX_RISE).toBeGreaterThanOrEqual(160); // the chapter label ends at y ≈ 110
  });
});

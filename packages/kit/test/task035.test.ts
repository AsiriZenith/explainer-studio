// TASK-035 (EP04): the replication simulation, ReplicaFlow and NotebookStory.
import { describe, expect, it } from 'vitest';
import { CUSTOM_COMPONENTS, CUSTOM_TIMELINES } from '../src/custom/registry';
import { COPY_F, lineAt, linesHeld, notebookProblems, notebookWindows, type NotebookStoryProps } from '../src/custom/notebookModel';
import { appStatus, buildReplica, cardInfo, cellsAt, copyLane, pageAt, replicaProblems, replicaWindows, writeLane, type ReplicaFlowProps } from '../src/custom/replicaModel';
import { HOP, checkReplication, primariesOf, rowsText, simulateReplication, stateAt, type RepEvent } from '../src/replication';
import { buildEpisode, type BuildInput } from '../src/spec/build';
import { SceneSpecSchema } from '../src/spec/schema';

const NINE = { p: 9, r1: 9, r2: 9 };
const sim = (events: RepEvent[], init = NINE) => simulateReplication({ init, events });
const held = (s: ReturnType<typeof sim>, f: number) => { const n = stateAt(s, f).nodes; return [n.p, n.r1, n.r2].map((x) => rowsText(x.rows)); };

describe('replication simulation', () => {
  it('a write lands on the primary first, then on each replica at its own time', () => {
    const s = sim([{ id: 'w', at: 100, kind: 'write', n: 10, ack: 'async', arrive: { r1: 200, r2: 300 } }]);
    expect(held(s, 119)).toEqual(['1-9', '1-9', '1-9']);
    expect(held(s, 120)).toEqual(['1-10', '1-9', '1-9']);
    expect(held(s, 200)).toEqual(['1-10', '1-10', '1-9']);
    expect(held(s, 300)).toEqual(['1-10', '1-10', '1-10']);
    expect(s.problems).toEqual([]);
  });
  it('async says saved with 0 copies, wait-for-one with 1, sync with 2', () => {
    const run = (ack: 'async' | 'sync' | 'one') => sim([{ id: 'w', at: 0, kind: 'write', n: 10, ack, arrive: { r2: 200 } }]).saved.w;
    expect(run('async')).toMatchObject({ at: HOP.app, copies: 0 });
    expect(run('one')).toMatchObject({ at: HOP.app + HOP.copy + HOP.ack, copies: 1 });
    expect(run('sync')).toMatchObject({ at: 200 + HOP.ack, copies: 2 });
  });
  it('a quiet replica: sync never says saved, wait-for-one still does', () => {
    const run = (ack: 'sync' | 'one') => sim([{ id: 'q', at: 0, kind: 'quiet', node: 'r2' }, { id: 'w', at: 10, kind: 'write', n: 10, ack }]);
    expect(run('sync').saved.w).toBeUndefined();
    expect(run('one').saved.w).toBeTruthy();
    expect(held(run('sync'), 500)).toEqual(['1-10', '1-10', '1-9']);
  });
  it('a read finds an order only when that database already has it', () => {
    const s = sim([{ id: 'w', at: 0, kind: 'write', n: 10, ack: 'async', arrive: { r1: 200 } }, { id: 'a', at: 100, kind: 'read', from: 'r1', n: 10 }, { id: 'b', at: 220, kind: 'read', from: 'r1', n: 10 }, { id: 'c', at: 100, kind: 'read', from: 'p', n: 10 }]);
    expect([s.reads.a.found, s.reads.b.found, s.reads.c.found]).toEqual([false, true, true]);
  });
  it('failover: order 10 dies with the primary; the promoted replica fills the other one up to 9', () => {
    const s = sim([{ id: 'x', at: 50, kind: 'crash', node: 'p' }, { id: 'up', at: 100, kind: 'promote', node: 'r1' }, { id: 'cu', at: 150, kind: 'catchup', node: 'r2' }], { p: 10, r1: 9, r2: 8 });
    expect(held(s, 49)).toEqual(['1-10', '1-9', '1-8']);
    expect(held(s, 400)).toEqual(['1-10', '1-9', '1-9']);
    expect(primariesOf(stateAt(s, 60))).toEqual([]);
    expect(primariesOf(stateAt(s, 400))).toEqual(['r1']);
    expect(cardInfo(stateAt(s, 400), 'p')).toMatchObject({ title: 'Old primary', tone: 'dead' });
    expect(cardInfo(stateAt(s, 400), 'r1').title).toBe('Primary');
  });
  it('a copy never leaves a primary that has died', () => {
    expect(held(sim([{ id: 'w', at: 0, kind: 'write', n: 10, ack: 'async', arrive: { r1: 100, r2: 100 } }, { id: 'x', at: 40, kind: 'crash', node: 'p' }]), 500)).toEqual(['1-10', '1-9', '1-9']);
  });
  const SPLIT: RepEvent[] = [
    { id: 'cut', at: 10, kind: 'cut' }, { id: 'up', at: 20, kind: 'promote', node: 'r1' },
    { id: 'shoe', at: 40, kind: 'write', n: 10, value: 'shoe', to: 'p', ack: 'async' }, { id: 'hat', at: 60, kind: 'write', n: 10, value: 'hat', to: 'r1', ack: 'async' },
    { id: 'z', at: 200, kind: 'reset', to: 'cut' }, { id: 'v', at: 220, kind: 'vote', node: 'r1', voters: ['r1', 'r2'] }, { id: 'out', at: 260, kind: 'fence', node: 'p' }, { id: 'up2', at: 280, kind: 'promote', node: 'r1' },
    { id: 'w', at: 300, kind: 'write', n: 10, ack: 'async' }, { id: 'back', at: 400, kind: 'heal' }, { id: 'cu', at: 420, kind: 'catchup', node: 'p' },
  ];
  it('split brain: two primaries only between the cut and the vote; the old one returns as a replica', () => {
    const s = sim(SPLIT), n = (f: number) => primariesOf(stateAt(s, f)).length;
    expect(s.problems).toEqual([]);
    expect([5, 100, 210, 255, 265, 290, 500].map(n)).toEqual([1, 2, 1, 1, 0, 1, 1]);
    expect(stateAt(s, 150).nodes.p.rows[9].value).toBe('shoe');
    expect(stateAt(s, 150).nodes.r2.rows[9].value).toBe('hat'); // the cut-off primary cannot copy to anyone
    expect(stateAt(s, 245).votes).toEqual(['r1', 'r2']);
    expect(stateAt(s, 500).nodes.p).toMatchObject({ role: 'replica', alive: true });
    expect(held(s, 500)).toEqual(['1-10', '1-10', '1-10']);
  });
  it('delete-all is copied too', () => {
    const s = sim([{ id: 'd', at: 0, kind: 'delete_all', arrive: { r1: 60, r2: 80 } }]);
    expect([held(s, 30), held(s, 70), held(s, 80)]).toEqual([['none', '1-9', '1-9'], ['none', 'none', '1-9'], ['none', 'none', 'none']]);
  });
  it('reset wipes what is still on its way', () => {
    const s = sim([{ id: 'w', at: 0, kind: 'write', n: 10, ack: 'async', arrive: { r1: 90, r2: 200 } }, { id: 'z', at: 80, kind: 'reset' }]);
    expect(held(s, 500)).toEqual(['1-9', '1-9', '1-9']);
    expect(s.moves.filter((m) => m.kind === 'copy').every((m) => m.end <= 80)).toBe(true);
  });
  it('reports impossible stories', () => {
    expect(sim([{ id: 'w', at: 0, kind: 'write', n: 10, ack: 'async', arrive: { r1: 30 } }]).problems[0]).toMatch(/earliest landing f44/);
    expect(sim([{ id: 'x', at: 0, kind: 'crash', node: 'p' }, { id: 'w', at: 10, kind: 'write', n: 10, ack: 'async' }]).problems[0]).toMatch(/no primary/);
    expect(sim([{ id: 'c', at: 0, kind: 'cut' }, { id: 'v', at: 5, kind: 'vote', node: 'r1', voters: ['p'] }]).problems[0]).toMatch(/cannot reach/);
    expect(sim([{ id: 'z', at: 5, kind: 'reset', to: 'nope' }]).problems[0]).toMatch(/no earlier event/);
  });
  it('checks say what is wrong', () => {
    const s = sim(SPLIT);
    expect(checkReplication(s, { primaries: [{ count: 2, from: 20, to: 190 }, { count: 1, from: 290, to: 500 }], values: [{ node: 'p', order: 10, value: 'shoe', at: 150 }], saved: [{ event: 'w', is: true, copies: 0 }] })).toEqual([]);
    expect(checkReplication(s, { rows: [{ node: 'r1', orders: '1-8', at: 0 }] })[0]).toMatch(/r1 holds 1-9, expected 1-8/);
    expect(checkReplication(s, { primaries: [{ count: 1, from: 0, to: 100 }] })[0]).toMatch(/2 primaries after "up"/);
    expect(rowsText([1, 2, 4].map((n) => ({ n })))).toBe('1-2,4');
  });
});

const flow = (events: RepEvent[], extra: Partial<ReplicaFlowProps> = {}): ReplicaFlowProps => ({ init: NINE, events, traffic: [], rates: [], showSaved: true, steps: [], facts: [], focus: [], pulses: [], pills: [], tags: [], chips: [], ...extra });
describe('ReplicaFlow model', () => {
  it('is registered with a timeline hook', () => { expect(CUSTOM_COMPONENTS.ReplicaFlow).toBeTruthy(); expect(CUSTOM_TIMELINES.ReplicaFlow).toBeTruthy(); });
  it('a missing row is a gap only while another database has it; same number, other value = conflict', () => {
    const m = buildReplica(flow([{ id: 'w', at: 0, kind: 'write', n: 10, ack: 'async', arrive: { r1: 100, r2: 200 } }]));
    expect(cellsAt(m.sim, 'r1', 10)[9].state).toBe('empty');
    expect(cellsAt(m.sim, 'r1', 50)[9].state).toBe('missing');
    expect(cellsAt(m.sim, 'r1', 120)[9]).toMatchObject({ state: 'has', since: 100, conflict: false });
    const c = buildReplica(flow([{ id: 'c', at: 0, kind: 'cut' }, { id: 'u', at: 5, kind: 'promote', node: 'r1' }, { id: 'a', at: 10, kind: 'write', n: 10, value: 'shoe', to: 'p', ack: 'async' }, { id: 'b', at: 10, kind: 'write', n: 10, value: 'hat', to: 'r1', ack: 'async' }]));
    expect(cellsAt(c.sim, 'p', 100)[9].conflict).toBe(true);
  });
  it('the App says "waiting" until "saved" has arrived, and a reset clears it', () => {
    const m = buildReplica(flow([{ id: 'w', at: 0, kind: 'write', n: 10, ack: 'one' }, { id: 'z', at: 300, kind: 'reset' }]));
    expect(appStatus(m, 30)).toMatchObject({ saved: false });
    expect(appStatus(m, m.sim.saved.w.shownAt)).toMatchObject({ saved: true, n: 10 });
    expect(appStatus(m, 310)).toBeNull();
  });
  it('the page shows what its last read found', () => {
    const m = buildReplica(flow([{ id: 'w', at: 0, kind: 'write', n: 10, ack: 'async', arrive: { r1: 200 } }, { id: 'a', at: 100, kind: 'read', from: 'r1', n: 10 }, { id: 'b', at: 210, kind: 'read', from: 'r1', n: 10 }], { page: { title: 'my orders', at: 50, reads: ['a', 'b'] } }));
    expect(pageAt(m, 60)).toBeNull();
    expect(pageAt(m, 150)).toMatchObject({ found: false });
    expect(pageAt(m, 260)).toMatchObject({ found: true, n: 10 });
    expect(replicaProblems(m)).toEqual([]);
    expect(replicaProblems(buildReplica(flow([], { page: { title: 'x', at: 0, reads: ['w'] } })))[0]).toMatch(/not a read event/);
  });
  it('one write arrow, and copies only between machines that can talk', () => {
    const s = simulateReplication({ init: NINE, events: [{ id: 'c', at: 10, kind: 'cut' }, { id: 'u', at: 20, kind: 'promote', node: 'r1' }] });
    expect([copyLane('p', 'r1')(stateAt(s, 0)), copyLane('p', 'r1')(stateAt(s, 15)), copyLane('r1', 'r2')(stateAt(s, 25)), copyLane('r1', 'p')(stateAt(s, 25))]).toEqual([true, false, true, false]);
    expect((['p', 'r1', 'r2'] as const).map((n) => writeLane(n)(stateAt(s, 0)))).toEqual([true, false, false]);
  });
  it('the bottom band holds one thing at a time; the lint sees every beat', () => {
    expect(replicaProblems(buildReplica(flow([], { tags: [{ text: 'a', at: 10 }], chips: [{ text: 'b', at: 50, until: 90 }] })))[0]).toMatch(/appears before "a" has gone/);
    const w = replicaWindows(flow([{ id: 'w', at: 40, kind: 'write', n: 10, ack: 'async' }], { steps: [{ no: 1, text: 'notice', at: 300 }], backup: { at: 400, rows: 8 }, tags: [{ text: 'a', at: 500 }] }));
    for (const at of [40, 300, 400, 500]) expect(w.some((x) => x.from === at)).toBe(true);
    expect(w.every((x) => x.from >= 0)).toBe(true);
  });
});

const note = (x: Partial<NotebookStoryProps>): NotebookStoryProps => ({ pulses: [], pills: [], tags: [], chips: [], ...x });
describe('NotebookStory model', () => {
  const copy = { at: 0, othersAt: 40, lines: [100, 150], pageAt: 220, rename: { p: 230, r1: 260, r2: 260 }, orders: [300, 350, 400], penAt: 500, crossAt: 540 };
  it('is registered with a timeline hook', () => { expect(CUSTOM_COMPONENTS.NotebookStory).toBeTruthy(); expect(CUSTOM_TIMELINES.NotebookStory).toBeTruthy(); });
  it('a line is written, travels, and only then is in the copies', () => {
    expect(lineAt(100, 107)).toMatchObject({ copy: 0, travel: null });
    expect(lineAt(100, 125).travel).toBeCloseTo(0.5);
    expect(lineAt(100, 100 + COPY_F)).toMatchObject({ source: 1, copy: 1, travel: null });
  });
  it('the copies always hold a prefix of the original', () => {
    for (let f = 280; f < 480; f += 5) { const h = linesHeld(copy.orders, f); expect(h.copy).toBeLessThanOrEqual(h.source); }
    expect(linesHeld(copy.orders, 480)).toEqual({ source: 3, copy: 3 });
  });
  it('rejects beats out of order', () => {
    expect(notebookProblems(note({ copy }))).toEqual([]);
    expect(notebookProblems(note({ copy: { ...copy, orders: [300, 310] } }))[0]).toMatch(/before line 1 has arrived/);
    expect(notebookProblems(note({ copy: { ...copy, pageAt: 160 } }))[0]).toMatch(/before the last line is copied/);
    const hook = { orders: 10, back: 9, dbAt: 0, crashAt: 50, goneAt: 90, clock: { from: '2:00', to: '2:01', at: 120 }, backAt: 150, missingAt: 200, messageAt: 240, questionAt: 280, notebookAt: 400 };
    expect(notebookProblems(note({ hook }))).toEqual([]);
    expect(notebookProblems(note({ hook: { ...hook, back: 10 } }))[0]).toMatch(/at least one must be missing/);
    expect(notebookProblems(note({ hook: { ...hook, backAt: 60 } }))[0]).toMatch(/before/);
    for (const at of [50, 400]) expect(notebookWindows(note({ hook })).some((x) => x.from === at)).toBe(true);
  });
});

describe('build: ReplicaFlow / NotebookStory specs', () => {
  const words = 'You place an order and it is saved but the page is empty then you refresh and now it is there again today my friend'.split(' ').map((w, i) => ({ w, start: 0.2 + i * 0.6, end: 0.6 + i * 0.6 }));
  const input = (custom: string, props: Record<string, unknown>, ex?: Record<string, unknown>): BuildInput => ({
    episode: { id: 'ep99-test', title: 'T', series: 'S', chapters: [] }, script: [{ id: 'S01', title: 'Lag', chapter: null, audioNone: false, words: words.length }],
    specs: { S01: { id: 'S01', type: 'custom', custom, props, ...(ex ? { expect: ex } : {}) } }, alignment: { scenes: [{ id: 'S01', duration: 17, words }] }, options: { draft: true },
  } as unknown as BuildInput);
  const events = [{ id: 'w', at: 'place an order', kind: 'write', n: 10, arrive: { r1: 'then you refresh', r2: 'then you refresh' } }, { id: 'a', at: 'the page', kind: 'read', from: 'r1', n: 10 }, { id: 'b', at: 'now it is there', kind: 'read', from: 'r1', n: 10 }];
  it('resolves anchors (also inside arrive) and runs the story checks', () => {
    const ok = { rows: [{ node: 'p', orders: '1-10', at: 'empty' }, { node: 'r1', orders: '1-9', at: 'empty' }], read: [{ event: 'a', found: false }, { event: 'b', found: true }], saved: [{ event: 'w', is: true, copies: 0 }], primaries: [{ count: 1, from: 'scene_start', to: 'scene_end' }] };
    expect(buildEpisode(input('ReplicaFlow', { init: NINE, events }, ok)).errors).toEqual([]);
    expect(buildEpisode(input('ReplicaFlow', { init: NINE, events }, { read: [{ event: 'a', found: true }] })).errors.join()).toMatch(/STORY CHECK failed: read "a" does not find/);
  });
  it('typos and empty scenes are rejected', () => {
    const ok = (custom: string, props: unknown) => SceneSpecSchema.safeParse({ id: 'S01', type: 'custom', custom, props }).success;
    expect(ok('ReplicaFlow', { init: NINE })).toBe(true);
    expect(ok('ReplicaFlow', { init: NINE, events: [{ id: 'w', at: 'x', kind: 'write', n: 10, ackk: 'sync' }] })).toBe(false);
    expect(ok('ReplicaFlow', { init: NINE, events: [{ id: 'w', at: 'x', kind: 'crash', node: 'r3' }] })).toBe(false);
    expect(ok('NotebookStory', {})).toBe(false);
  });
});

import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { CUSTOM_TIMELINES } from '../src/custom/registry';
import {
  FLASH, NCELL, SWEEP, buildZones, changedRuns, counterAt, curlPoints, curlT, keyFlashAt, keyOwnerAt, lookupArrow, modNAt, stateIndexOf, viewAt, zonesWindows, type ZonesProps,
} from '../src/custom/zonesModel';
import { EP02_KEYS8, EP02_V_S09_EVENTS, ep02ServersV } from '../src/dev/ringScenarios';
import { anchor, sceneProps } from '../src/dev/ep02Preview';
import { simulateRing } from '../src/ring';
import { buildEpisode } from '../src/spec/build';
import { SceneSpecSchema } from '../src/spec/schema';
import { labelMids } from '../src/custom/zonesModel';
import { CUSTOM_COMPONENTS } from '../src/custom/registry';
import { emptyStageWarnings } from '../src/spec/lint';
import type { BuiltScene } from '../src/spec/build';

const sv = (s4 = false) => ep02ServersV().map((s) => ({ id: s.id, label: s.label!, hashName: s.hashName, hashSep: s.hashSep, vnodes: 1, weight: 1, active: s.id !== 's4' || s4, at: 0 }));
const S06: ZonesProps = { servers: sv(), keys: EP02_KEYS8, areasAt: 0, restAt: 0, lookups: [], events: [{ id: 'crash', kind: 'crash', server: 's3', at: 100, pointAt: 110, sweepAt: 160 }], counter: { at: 220, event: 'crash' }, modN: { at: 300, event: 'crash' } };
const S07: ZonesProps = { servers: sv(), keys: EP02_KEYS8, areasAt: 0, restAt: 0, lookups: [], events: [{ id: 'join', kind: 'join', server: 's4', at: 100, sweepAt: 150 }] };

describe('EP02 8-key toy scenario (numbers the scripts speak)', () => {
  it('crash of Server 3 moves 3 of 8 (all to Server 1), mod N 6; join of Server 4 moves 2 (from Server 3), mod N 5', () => {
    const c = simulateRing({ servers: ep02ServersV(), keys: EP02_KEYS8, events: [{ id: 'c', kind: 'crash', server: 's3' }] }).states[1];
    expect(c.moved.map((m) => m.to)).toEqual(['s1', 's1', 's1']);
    expect([c.moved.length, c.modN.moved.length]).toEqual([3, 6]);
    const j = simulateRing({ servers: ep02ServersV(), keys: EP02_KEYS8, events: [{ id: 'j', kind: 'join', server: 's4' }] }).states[1];
    expect(j.moved.map((m) => `${m.from}>${m.to}`)).toEqual(['s3>s4', 's3>s4']);
    expect([j.moved.length, j.modN.moved.length]).toEqual([2, 5]);
  });
  it('S08/S09 shares: 48/19/33 with one point, 28/38/34 with 4 points each, 26/27/47 with Server 3 at weight 2', () => {
    const sim = simulateRing({ servers: ep02ServersV(), keys: EP02_KEYS8, events: EP02_V_S09_EVENTS });
    const pc = (i: number) => ['s1', 's2', 's3'].map((s) => Math.round(sim.states[i].share[s] * 100));
    expect([pc(0), pc(1), pc(2)]).toEqual([[48, 19, 33], [28, 38, 34], [26, 27, 47]]);
    expect(sim.states[1].points.length).toBe(12);
    expect(sim.states[2].points.length).toBe(16);
    expect(new Set(sim.states[3].moved.map((m) => m.to)).size).toBeGreaterThan(1); // its slices go to more than one neighbour
  });
  it('the default hash suffix is unchanged: one point per server hashes the plain host id', () => {
    const a = simulateRing({ servers: ep02ServersV(), keys: [], events: [] }).states[0].points.map((p) => p.hash);
    const b = simulateRing({ servers: ep02ServersV().map((s) => ({ ...s, hashSep: undefined })), keys: [], events: [] }).states[0].points.map((p) => p.hash);
    expect(a).toEqual(b);
  });
});

describe('Zones model', () => {
  const m = buildZones(S06);
  it('areas: a crash flashes, the sweep grows the next slice over the dead one, keys take the new owner when the sweep reaches them', () => {
    expect(stateIndexOf(m, 159)).toBe(0);
    expect(stateIndexOf(m, 160)).toBe(1);
    const before = viewAt(m, 99), flash = viewAt(m, 100 + FLASH - 1), mid = viewAt(m, 160 + SWEEP / 2), after = viewAt(m, 160 + SWEEP);
    expect(before.dead.some(Boolean)).toBe(false);
    expect(flash.dead.some(Boolean)).toBe(true);
    expect(flash.owner.filter((o) => o === 's3').length).toBeGreaterThan(0);
    const dead = mid.dead.filter(Boolean).length;
    expect(dead).toBeGreaterThan(0);
    expect(dead).toBeLessThan(flash.dead.filter(Boolean).length);
    expect(after.dead.some(Boolean)).toBe(false);
    expect(after.owner.every((o) => o !== 's3')).toBe(true);
    expect(after.shares.s1).toBeCloseTo(81, 5);
    expect(after.runs.reduce((a, r) => a + (r.b - r.a), 0)).toBeCloseTo(100, 5);
    expect(new Set(after.runs.map((r) => r.server))).toEqual(new Set(['s1', 's2']));
  });
  it('the sweep reveals cells from the end of the changed run backwards (the neighbour grows counter-clockwise over the dead slice)', () => {
    const early = viewAt(m, 160 + 8);
    const j = (h: number) => Math.round(h * 4) - 1;
    expect(early.owner[j(21)]).toBe('s1'); // the end of the dead run (hash 21) is taken first
    expect(early.owner[j(90)]).toBe('s3'); // its far start (hash 88..) is still dead
  });
  it('moved keys: 3, each one flashes when the sweep reaches it, then shows Server 1', () => {
    expect(m.moves.length).toBe(3);
    for (const mv of m.moves) {
      expect(mv.to).toBe('s1');
      expect(keyOwnerAt(m, viewAt(m, mv.at - 7), mv.key).server).toBe('s3');
      expect(keyOwnerAt(m, viewAt(m, mv.at + 1), mv.key).server).toBe('s1');
      expect(keyFlashAt(m, mv.key, mv.at)).not.toBeNull();
      expect(keyFlashAt(m, mv.key, mv.at + 80)).toBeNull();
    }
    expect(keyFlashAt(m, 'a34', 170)).toBeNull(); // a key that stays does nothing
  });
  it('counter shows the final number at once when the voice says it; only the pips fill after', () => {
    expect(counterAt(m, 219)).toBeNull();
    expect(counterAt(m, 220)).toEqual({ n: 3, total: 8, pips: 1 });
    expect(counterAt(m, 600)).toEqual({ n: 3, total: 8, pips: 3 });
    expect(modNAt(m, 600)).toEqual({ n: 6, total: 8, pips: 6 });
  });
  it('join: the new points pop, the new slice sweeps in from its own point backwards; 2 keys move', () => {
    const j = buildZones(S07);
    expect(j.points.some((p) => p.server === 's4' && p.from === 100)).toBe(true);
    expect(j.moves.length).toBe(2);
    expect(viewAt(j, 150 + SWEEP).shares.s4).toBeCloseTo(21, 5);
  });
  it('lookup arrow: clockwise from the key to its owner, the distance comes from the sim', () => {
    const P: ZonesProps = { ...S06, events: [], lookups: [{ key: 'a40', showAt: 10, at: 20 }, { key: 'a35', at: 90 }] };
    const mm = buildZones(P);
    expect(lookupArrow(mm, P.lookups[0], 19)).toBeNull();
    expect(lookupArrow(mm, P.lookups[0], 200)).toMatchObject({ from: 35, to: 69, dist: 34, p: 1 });
    expect(lookupArrow(mm, P.lookups[1], 200)).toMatchObject({ from: 92, to: 21, dist: 29 }); // wraps past 100
    expect(mm.shownFrom.a40).toBe(10);
    expect(mm.ownedFrom.a40).toBe(20 + 38);
    expect(mm.ownedFrom.a35).toBe(0); // landed with the rest (restAt) and only re-walks
  });
  it('changedRuns handles a run that wraps past the end', () => {
    const from = Array.from({ length: 10 }, (_, i) => (i < 2 || i >= 8 ? 'x' : 'y'));
    const to = from.map((o) => (o === 'x' ? 'z' : o));
    const r = changedRuns(from, to);
    expect(r.len[0]).toBe(4);
    expect(r.dist[1]).toBe(0); // the clockwise end of the run is cell 1
    expect(r.dist[8]).toBe(3); expect(r.dist[9]).toBe(2);
    expect(r.dist[4]).toBe(-1);
    expect(NCELL).toBe(400);
  });
});

describe('curl', () => {
  it('t = 1 is a closed ring with hash 0 at the top and the numbers running clockwise', () => {
    const R = (1000) / (2 * Math.PI);
    const p = curlPoints(1000, 1, { x: 500, y: 100 }, 101);
    expect(p[0].x).toBeCloseTo(500, 4); expect(p[0].y).toBeCloseTo(100, 4); // hash 0 at the top
    expect(p[25].x).toBeGreaterThan(500); expect(p[25].y).toBeCloseTo(100 + R, 3); // hash 25 on the right (clockwise)
    expect(p[50].y).toBeCloseTo(100 + 2 * R, 3); // hash 50 at the bottom
    expect(p[100].x).toBeCloseTo(500, 3); // the end meets the start
  });
  it('t = 0 is the straight line centred on mid; the curl rises and unrolls', () => {
    const p = curlPoints(1000, 0, { x: 500, y: 100 });
    expect(p[0]).toEqual({ x: 0, y: 100 }); expect(p[96].x).toBeCloseTo(1000, 6);
    const c = { lineAt: 0, at: 10, dur: 50, unrollAt: 100, unrollDur: 40 };
    expect([curlT(c, 0), curlT(c, 60), curlT(c, 140)]).toEqual([0, 1, 0]);
  });
});

describe('preview beats are anchored to aligned words', () => {
  const words = 'Now let us break something. A server crashes. Its point disappears from the ring.'.split(' ').map((w, i) => ({ w, f: i * 10 }));
  it('anchor() finds a phrase (punctuation and case ignored) and throws when it is missing', () => {
    expect(anchor(words, 'a server crashes')).toBe(50);
    expect(anchor(words, 'point disappears', 1)).toBe(100);
    expect(() => anchor(words, 'a server leaves')).toThrow(/not found/);
  });
  it('sceneProps needs every anchor phrase (a re-written script breaks loudly)', () => {
    expect(() => sceneProps('S06', words, 'A')).toThrow(/not found/);
  });
  it('windows for the empty-stage lint: both views read the same timeline, registered per component', () => {
    expect(CUSTOM_TIMELINES.HashZones(S06 as unknown as Record<string, unknown>, 30)).toEqual(zonesWindows(S06));
    expect(CUSTOM_TIMELINES.HashRoad(S06 as unknown as Record<string, unknown>, 30)).toEqual(zonesWindows(S06));
    expect(zonesWindows(S06)).toContainEqual({ from: 160, to: 160 + SWEEP + 26 });
  });
});

// Real run on the episode's aligned words (only when EP02_PREVIEW_DIR points at renders/dev/<dir> holding preview-props.json): prints the empty-stage lint for both variants.
describe.runIf(!!process.env.EP02_PREVIEW_DIR)('empty-stage lint on the EP02 preview scenes', () => {
  it('prints findings', () => {
    const props = JSON.parse(fs.readFileSync(path.join(process.env.EP02_PREVIEW_DIR as string, 'preview-props.json'), 'utf8')) as { scenes: Array<{ id: string; frames: number; start: number; words: Array<{ w: string; f: number }> }> };
    const out: string[] = [];
    for (const variant of ['A', 'B'] as const) for (const s of props.scenes) {
      const p = sceneProps(s.id, s.words, variant);
      const built = { id: s.id, type: 'custom', transitionOut: { type: 'cut' }, start: s.start, frames: s.frames, words: s.words, custom: { component: variant === 'A' ? 'HashZones' : 'HashRoad', props: p } } as unknown as BuiltScene;
      for (const w of emptyStageWarnings(built, 30)) out.push(`[${variant}] ${w}`);
    }
    fs.writeFileSync(path.join(process.env.EP02_PREVIEW_DIR as string, 'lint.txt'), out.join('\n') + '\n');
    expect(true).toBe(true);
  });
});

// ── TASK-022: HashZones as a spec scene ──────────────────────────────────────────────────────────────────
const TZ = 'Now a server crashes. Its point disappears. Three of eight keys moved. Everyone else stayed put. With mod N, six of the same eight would have moved.';
const alZ = { scenes: [{ id: 'S06', duration: 16, words: TZ.split(' ').map((w, i) => ({ w, start: 0.4 + i * 0.5, end: 0.4 + i * 0.5 + 0.4 })) }] };
const zspec = (over: any = {}, expectOver: any = {}) => ({
  id: 'S06', type: 'custom', custom: 'HashZones', chapter: 1, lead: 15, tail: 30,
  props: {
    servers: [1, 2, 3, 4].map((i) => ({ id: `s${i}`, label: `Server ${i}`, hash_name: `Server: ${i}`, hash_sep: '.', active: i < 4 })),
    keys: EP02_KEYS8, areas: { at: 'scene_start' }, rest_at: 'scene_start', key_label: true,
    events: [{ id: 'crash', at: 'a server crashes', kind: 'crash', server: 's3' }],
    counter: { at: 'Three of eight', event: 'crash' }, mod_n: { at: 'six of the same', event: 'crash' }, ...over,
  },
  expect: { keys_moved: [{ event: 'crash', min: 3, max: 3 }], mod_n_moved: [{ event: 'crash', min: 6 }], owner_of: [{ key: 'a34', server: 's1', window: ['Three of eight', 'scene_end'] }], arc_share: [{ server: 's1', min: 40, max: 50, window: ['scene_start', 'a server crashes @-1'] }], ...expectOver },
});
const mkz = (spec: any) => buildEpisode({
  episode: { id: 'ep99-test', title: 'Test', series: 'S', chapters: [{ no: '01', title: 'One' }] },
  script: [{ id: 'S06', title: 'T', chapter: 1, audioNone: false, words: TZ.split(' ').length }], specs: { S06: spec }, alignment: alZ, options: { draft: true },
});
describe('HashZones spec (TASK-022)', () => {
  it('is a registered component with a strict schema', () => {
    expect(CUSTOM_COMPONENTS.HashZones).toBeTypeOf('function');
    expect(SceneSpecSchema.safeParse(zspec()).success).toBe(true);
    expect(SceneSpecSchema.safeParse(zspec({ nope: 1 })).success).toBe(false);
  });
  it('resolves anchors to frames, injects the hue, and the story checks pass for the true story', () => {
    const r = mkz(zspec());
    expect(r.errors).toEqual([]);
    const s = r.scenes!.scenes[0];
    const p = s.custom!.props as unknown as ZonesProps & { hue: string };
    expect(s.custom!.component).toBe('HashZones');
    expect(p.hue).toBe(s.hue);
    expect(p.counter!.at).toBeGreaterThan(p.events[0].at);
    expect(p.keyLabel).toBe(true);
    expect(r.pending ?? []).toEqual([]);
  });
  it('story checks fail the build for a wrong story (keys moved, mod N, owner, share)', () => {
    expect(mkz(zspec({}, { keys_moved: [{ event: 'crash', max: 2 }] })).errors.join()).toMatch(/3 key\(s\) move on "crash".*at most 2/);
    expect(mkz(zspec({}, { mod_n_moved: [{ event: 'crash', max: 3 }] })).errors.join()).toMatch(/mod N would move 6/);
    expect(mkz(zspec({}, { owner_of: [{ key: 'a34', server: 's2' }] })).errors.join()).toMatch(/a34 is owned by s1/);
    expect(mkz(zspec({}, { arc_share: [{ server: 's1', min: 60 }] })).errors.join()).toMatch(/s1 owns 48%/);
  });
  it('catches an unknown server, a missing key and a counter for a missing event', () => {
    expect(mkz(zspec({ events: [{ id: 'crash', at: 'a server crashes', kind: 'crash', server: 's9' }] })).errors.join()).toMatch(/unknown server "s9"/);
    expect(mkz(zspec({ lookups: [{ key: 'zz', at: 'Now a server' }] })).errors.join()).toMatch(/no key "zz"/);
    expect(mkz(zspec({ counter: { at: 'Three of eight', event: 'nope' } })).errors.join()).toMatch(/no event "nope"/);
  });
});
describe('HashZones review fixes (TASK-022)', () => {
  it('server names stay in place after a crash (no jump) and only a join moves the split slice name', () => {
    const mc = buildZones(S06);
    const before = labelMids(mc, 0), after = labelMids(mc, 1);
    expect(after.s1).toBe(before.s1);
    expect(after.s2).toBe(before.s2);
    const mj = buildZones(S07);
    const b = labelMids(mj, 0), a = labelMids(mj, 1);
    expect(a.s1).toBe(b.s1);
    expect(a.s2).toBe(b.s2);
    expect(a.s4).toBeDefined();
  });
  it('trace pulses and seam / key labels extend the registered timeline windows', () => {
    const p: ZonesProps = { ...S06, seamLabel: 40, pulses: [{ at: 200, server: 's1', dur: 40 }] };
    const w = CUSTOM_TIMELINES.HashZones(p as unknown as Record<string, unknown>, 30);
    expect(w).toContainEqual({ from: 40, to: 70 });
    expect(w.some((x) => x.from === 200 && x.to >= 240)).toBe(true);
  });
});

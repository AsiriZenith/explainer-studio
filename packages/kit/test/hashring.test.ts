import { describe, expect, it } from 'vitest';
import { CUSTOM_COMPONENTS, CUSTOM_TIMELINES } from '../src/custom/registry';
import { HASHRING_DEFAULTS } from '../src/custom/HashRing';
import { MIN_EVENT_GAP, buildRingModel, cellOwners, labelBox, layoutLabels, movedSoFar, ringXY, ringWindows, shownOwner, stateAt, barValue, type HashRingProps } from '../src/custom/hashRingModel';
import { buildEpisode } from '../src/spec/build';
import { SceneSpecSchema } from '../src/spec/schema';

const P: HashRingProps = HASHRING_DEFAULTS; // S06: Server 3 crashes at f150, 12 keys land from f20
const M = buildRingModel(P);

describe('HashRing model', () => {
  it('is registered with a timeline() hook that lists the beats', () => {
    expect(CUSTOM_COMPONENTS.HashRing).toBeTypeOf('function');
    const w = CUSTOM_TIMELINES.HashRing(P as unknown as Record<string, unknown>, 30);
    expect(w).toContainEqual({ from: 150, to: M.timings[0].end });
    expect(w).toEqual(ringWindows(P));
    expect(w.some((x) => x.from === 20)).toBe(true); // keys land
  });
  it('the crash moves 4 keys; each one changes owner only when its token lands', () => {
    const t = M.timings[0];
    expect(t.glide.map((g) => g.key)).toEqual(['a11', 'a9', 'a10', 'a12'].sort((a, b) => M.sim.keyHash[a] - M.sim.keyHash[b]));
    const g = t.glide[0];
    expect(shownOwner(M, g.key, g.land - 1)).toBe('s3');
    expect(shownOwner(M, g.key, g.land)).toBe('s1');
    expect(movedSoFar(M, 100)).toEqual({ n: 0 });
    expect(movedSoFar(M, t.glide[3].land)).toEqual({ n: 4, event: 'crash' });
    expect(stateAt(M, 149)).toBe(0);
    expect(stateAt(M, 150)).toBe(1);
  });
  it('bars: keys step as tokens land; share eases with the recolor', () => {
    const after = M.timings[0].glide[3].land;
    expect(barValue(M, 's3', 140, 'keys')).toBe(4);
    expect(barValue(M, 's3', after, 'keys')).toBe(0);
    expect(barValue(M, 's1', after, 'keys')).toBe(10);
    expect(Math.round(barValue(M, 's3', 140, 'share'))).toBe(33);
    expect(Math.round(barValue(M, 's3', 400, 'share'))).toBe(0);
  });
  it('the arc recolors as a wave clockwise from the dead point', () => {
    const t = M.timings[0];
    const early = cellOwners(M, t.recolorAt + 2), late = cellOwners(M, t.recolorAt + 80);
    expect(late[90].b).toBe('s1');                         // the dead arc (88, 21] now belongs to Server 1
    expect(late[90].p).toBe(1);
    const origin = 21;
    expect(early[(origin + 1) % 100].p).toBeGreaterThan(early[(origin + 20) % 100].p); // cells just clockwise of the dead point change first
  });
  it('points: a crashed point is coral-flagged and goes at the fade; keys keep their hash', () => {
    const dead = M.lives.find((l) => l.server === 's3')!;
    expect(dead.crashed).toBe(true);
    expect(dead.goneAt).toBe(150);
    expect(dead.to).toBeGreaterThan(150);
  });
  it('geometry: curl t=0 is a line, t=1 a ring (hash 0 at the top, 25 at the right)', () => {
    expect(ringXY(0, 0, 1).y).toBeCloseTo(500 - 235, 5);
    expect(ringXY(25, 0, 1).x).toBeCloseTo(620 + 235, 5);
    expect(ringXY(0, 0, 0).y).toBeCloseTo(ringXY(99, 0, 0).y, 5);
    expect(ringXY(99, 0, 0).x - ringXY(0, 0, 0).x).toBeGreaterThan(900);
    expect(ringXY(50, 0, 0.5).y).toBeGreaterThan(ringXY(0, 0, 0.5).y); // mid-curl: the ends have risen above hash 50
    for (const tt of [0, 0.25, 0.5, 0.75, 1]) for (const h of [0, 50, 99]) { const q = ringXY(h, 0, tt); expect(q.x).toBeGreaterThan(40); expect(q.x).toBeLessThan(1880); expect(q.y).toBeGreaterThan(120); expect(q.y).toBeLessThan(860); }
  });
  it('label layout pushes overlapping labels apart and keeps all of them clear of each other', () => {
    const items = [0.1, 0.12, 0.14, 3.0, 3.02].map((a, i) => ({ id: `K${i}`, angle: a, w: 100, h: 40, edge: 24 }));
    const out = layoutLabels(items);
    const boxes = items.map((it) => labelBox({ ...it, angle: out[it.id] }));
    for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i], b = boxes[j];
      expect(a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y, `${i}/${j}`).toBe(false);
    }
  });
  it('EP02 key labels fit without overlap on the finished ring (all states)', () => {
    // 12 keys + 3 server labels: the layout used by the view is built from the same function
    const keys = M.sim.keyHash;
    const items = Object.entries(keys).map(([k, h]) => ({ id: k, angle: (h / 100) * Math.PI * 2, w: 2 * 19.5 + 62, h: 40, edge: 24 }));
    const out = layoutLabels(items);
    const boxes = items.map((it) => labelBox({ ...it, angle: out[it.id] }));
    for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i], b = boxes[j];
      expect(a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y, `${items[i].id}/${items[j].id}`).toBe(false);
    }
  });
});

// ── spec: schema, resolve, story checks ───────────────────────────────────────────────────────────────────
const T = 'Now a server crashes. Its point disappears from the ring. The keys on its arc keep walking clockwise. Compare that with mod N where most of them moved.';
const al = { scenes: [{ id: 'S06', duration: 14, words: T.split(' ').map((w, i) => ({ w, start: 0.4 + i * 0.5, end: 0.4 + i * 0.5 + 0.4 })) }] };
const ring = (over: any = {}, expectOver: any = {}) => ({
  id: 'S06', type: 'custom', custom: 'HashRing', chapter: 1, lead: 15, tail: 30,
  props: {
    servers: [1, 2, 3, 4].map((i) => ({ id: `s${i}`, label: `Server ${i}`, hash_name: `Server: ${i}`, active: i < 4 })),
    keys: { prefix: 'a', count: 12 }, keys_at: 'Now a server',
    events: [{ id: 'crash', at: 'a server crashes', kind: 'crash', server: 's3' }],
    bars: { at: 'Now a server', metric: 'keys' }, moved: { at: 'a server crashes' }, mod_n: { at: 'Compare that', event: 'crash' }, ...over,
  },
  expect: { keys_moved: [{ event: 'crash', min: 3, max: 5 }], mod_n_moved: [{ event: 'crash', min: 7 }], owner_of: [{ key: 'a9', server: 's3', window: ['scene_start', 'a server crashes @-1'] }, { key: 'a9', server: 's1', window: ['scene_end @-30', 'scene_end'] }], ...expectOver },
});
const mk = (spec: any) => buildEpisode({
  episode: { id: 'ep99-test', title: 'Test', series: 'S', chapters: [{ no: '01', title: 'One' }] },
  script: [{ id: 'S06', title: 'T', chapter: 1, audioNone: false, words: T.split(' ').length }], specs: { S06: spec }, alignment: al, options: { draft: true },
});

describe('HashRing spec', () => {
  it('validates strictly and resolves anchors to frames; the hue is injected', () => {
    expect(SceneSpecSchema.safeParse(ring()).success).toBe(true);
    expect(SceneSpecSchema.safeParse(ring({ nope: 1 })).success).toBe(false);
    const r = mk(ring());
    expect(r.errors).toEqual([]);
    const s = r.scenes!.scenes[0];
    const p = s.custom!.props as unknown as HashRingProps & { hue: string };
    expect(s.custom!.component).toBe('HashRing');
    expect(p.hue).toBe(s.hue);
    expect(p.keys).toHaveLength(12);
    expect(p.arcsAt).toBe(0);
    expect(p.modN).toMatchObject({ event: 'crash' });
    expect(r.pending ?? []).toEqual([]);
  });
  it('story checks pass for the true story and fail the build for a wrong one', () => {
    expect(mk(ring()).errors).toEqual([]);
    const bad = mk(ring({}, { keys_moved: [{ event: 'crash', max: 2 }] }));
    expect(bad.ok).toBe(false);
    expect(bad.errors.join()).toMatch(/4 key\(s\) move on "crash".*at most 2/);
    expect(mk(ring({}, { mod_n_moved: [{ event: 'crash', max: 3 }] })).errors.join()).toMatch(/mod N would move 8/);
    expect(mk(ring({}, { owner_of: [{ key: 'a9', server: 's2' }] })).errors.join()).toMatch(/a9 is owned by s3/);
    expect(mk(ring({}, { arc_share: [{ server: 's1', min: 60 }] })).errors.join()).toMatch(/s1 owns 48%/);
  });
  it('catches an unknown server, a lookup of a missing key, events that are too close, and a strip before its event', () => {
    expect(mk(ring({ events: [{ id: 'crash', at: 'a server crashes', kind: 'crash', server: 's9' }] })).errors.join()).toMatch(/unknown server "s9"/);
    expect(mk(ring({ lookups: [{ key: 'zz', at: 'Now a server' }] })).errors.join()).toMatch(/no key "zz"/);
    expect(mk(ring({ events: [{ id: 'a', at: 'a server crashes', kind: 'crash', server: 's3' }, { id: 'b', at: 'a server crashes @+10', kind: 'join', server: 's3' }] })).errors.join()).toMatch(new RegExp(`at least ${MIN_EVENT_GAP} frames`));
    expect(mk(ring({ mod_n: { at: 'Now a server', event: 'crash' } })).errors.join()).toMatch(/strip .* comes before its event/);
  });
});

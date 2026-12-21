import { describe, expect, it } from 'vitest';
import { findPhrase, normTokens, parseAnchor, resolveAnchor, type AnchorCtx, type SceneWord } from '../src/spec/anchors';
import { buildEpisode, INTRO_FRAMES, INTRO_STING_FRAMES, type BuildInput } from '../src/spec/build';
import { SceneSpecSchema, specJsonSchema } from '../src/spec/schema';
import { GLOW_ORB_INTRO_DURATION } from '../src/intro/GlowOrbIntro';
import { MASK_WIPE_FRAMES } from '../src/transitions/MaskWipe';

const mkWords = (text: string, step = 10): SceneWord[] => text.split(' ').map((w, i) => ({ w, f: 15 + i * step, fEnd: 15 + i * step + step - 2 }));
const ctx = (text: string, extra: Partial<AnchorCtx> = {}): AnchorCtx => ({ sceneId: 'S99', frames: 500, words: mkWords(text), ...extra });

describe('anchors', () => {
  const text = 'Round robin is simple. Round robin wins, again and again.';
  it('normalises punctuation, case and curly apostrophes', () => {
    expect(normTokens('That’s the “Load” balancer — job.')).toEqual(["that's", 'the', 'load', 'balancer', 'job']);
  });
  it('finds the first occurrence, the n-th occurrence, and offsets', () => {
    const w = mkWords(text);
    expect(findPhrase(w, 'round robin')).toBe(0);
    expect(findPhrase(w, 'round robin', 2)).toBe(4);
    expect(findPhrase(w, 'robin wins')).toBe(5);
    expect(findPhrase(w, 'nothing here')).toBe(-1);
    expect(resolveAnchor('round robin', ctx(text))).toBe(15);
    expect(resolveAnchor({ phrase: 'round robin', occurrence: 2, offset: -6 }, ctx(text))).toBe(15 + 40 - 6);
    expect(resolveAnchor('robin wins @+12', ctx(text))).toBe(15 + 50 + 12);
  });
  it('resolves scene anchors and sim facts, with inline offsets', () => {
    const c = ctx(text, { sim: { report: { start: 100, decision: 118, arrival: 136, done: 500 } }, transitionOutAt: 430, demoteAt: 46 });
    expect(resolveAnchor('scene_end @-68', c)).toBe(432);
    expect(resolveAnchor('scene_start', c)).toBe(0);
    expect(resolveAnchor('sim:report_done-14', c)).toBe(486);
    expect(resolveAnchor('sim:report.decision', c)).toBe(118);
    expect(resolveAnchor('demote', c)).toBe(46);
    expect(resolveAnchor('transition_out', c)).toBe(430);
    expect(parseAnchor('sim:report_done-14')).toMatchObject({ kind: 'sim', req: 'report', field: 'done', offset: -14 });
  });
  it('fails loudly: unknown phrase (shows the narration), bad occurrence, missing sim, silent scene', () => {
    expect(() => resolveAnchor('banana split', ctx(text))).toThrow(/phrase not found.*Round robin is simple/);
    expect(() => resolveAnchor({ phrase: 'round robin', occurrence: 3 }, ctx(text))).toThrow(/occurs 2×/);
    expect(() => resolveAnchor('sim:r1.done', ctx(text))).toThrow(/sim anchor/);
    expect(() => resolveAnchor('hello', { sceneId: 'S02', frames: 170, words: [] })).toThrow(/no narration/);
    expect(() => resolveAnchor('demote', ctx(text))).toThrow(/chapter-intro/);
  });
});

describe('schema', () => {
  const ok = { id: 'S08', type: 'graph', algorithm: 'leastConnections' };
  it('accepts a minimal graph spec and fills defaults', () => {
    const s: any = SceneSpecSchema.parse(ok);
    expect(s.captions).toBe('on');
    expect(s.nodes).toBe('base');
    expect(s.transition_out).toBe('cut');
  });
  it('rejects typos, frame numbers as anchors, wrong types and unknown scene types', () => {
    expect(SceneSpecSchema.safeParse({ ...ok, camra: [] }).success).toBe(false);
    expect(SceneSpecSchema.safeParse({ ...ok, traffic: [{ client: 'c1', at: 120 }] }).success).toBe(false);
    expect(SceneSpecSchema.safeParse({ ...ok, camera: [{ at: 'x', focus: 'all', zoom: 2 }] }).success).toBe(false);
    expect(SceneSpecSchema.safeParse({ ...ok, type: 'banana' }).success).toBe(false);
    // TASK-032: empty topics are valid for the clip intro (a card intro without topics fails in the build, see task032.test.ts); five are too many
    expect(SceneSpecSchema.safeParse({ id: 'S02', type: 'intro', props: { subtitle: 's', topics: ['a', 'b', 'c', 'd', 'e'] } }).success).toBe(false);
  });
  it('treats YAML on/off booleans as words', () => {
    expect((SceneSpecSchema.parse({ ...ok, captions: false }) as any).captions).toBe('off');
  });
  it('exports a JSON Schema', () => {
    expect(JSON.stringify(specJsonSchema())).toContain('leastConnections');
  });
  it('keeps its constants in step with the components', () => {
    expect(INTRO_FRAMES).toBe(GLOW_ORB_INTRO_DURATION);
    expect(MASK_WIPE_FRAMES).toBe(52);
  });
});

// ── build ─────────────────────────────────────────────────────────────────────────────────────────────────
const TEXT = 'Request one is a slow report. New requests go to two. When it frees up it gets traffic.';
const alignment = (id = 'S08') => ({
  scenes: [{ id, duration: 10, words: TEXT.split(' ').map((w, i) => ({ w, start: 0.4 + i * 0.5, end: 0.4 + i * 0.5 + 0.4 })) }],
});
const specGraph = (over: any = {}) => ({
  id: 'S08', type: 'graph', chapter: 1, algorithm: 'leastConnections', lead: 15, tail: 30,
  traffic: [
    { id: 'r1', tag: 'report', client: 'c1', at: 'slow report', service_until: 'When it frees up @-12' },
    { id: 'r2', client: 'c2', at: 'New requests', service: 60 },
    { id: 'r3', client: 'c3', at: 'go to two', service: 60 },
    { id: 'r4', client: 'c2', at: 'When it frees up', service: 60 },
  ],
  camera: [{ at: 'slow report', focus: ['s1'], zoom: 1.3 }, { at: 'sim:report_done-14', focus: 'all' }],
  sfx: [{ at: 'landings', first: 3, sound: 'tick', vol: 0.7 }, { at: 'sim:report_done', sound: 'pop', vol: 0.6 }],
  expect: { request_to: [{ request: 'r1', server: 's1' }, { request: 'r4', server: 's1' }], no_request_to: [{ server: 's1', between: ['sim:report.decision', 'sim:report.done'] }] },
  ...over,
});
const input = (spec: any, extra: Partial<BuildInput> = {}): BuildInput => ({
  episode: { id: 'ep99-test', title: 'Test', series: 'S', chapters: [{ no: '01', title: 'One' }] },
  script: [{ id: 'S08', title: 'Least', chapter: 1, audioNone: false, words: 16 }],
  specs: { S08: spec }, alignment: alignment(), options: { draft: true }, ...extra,
});

describe('buildEpisode', () => {
  it('resolves anchors from the alignment, runs the sim, passes the story checks', () => {
    const r = buildEpisode(input(specGraph()));
    expect(r.errors).toEqual([]);
    const s = r.scenes!.scenes[0];
    const t0 = Math.round(0.4 * 30) + 15;                       // first word frame: lead + start
    expect(s.words[0].f).toBe(t0);
    expect(s.frames).toBe(15 + Math.ceil(10 * 30) + 30);
    const r1 = s.graph!.sim!.requests[0];
    expect(r1.startFrame).toBe(s.words[4].f);                    // "slow report" starts at the word "slow"
    expect(s.graph!.camera[1].at).toBe(s.graph!.sim!.requests[0].startFrame! + 36 + r1.serviceFrames! - 14);
    expect(s.sfx.filter((p) => p.sound === 'tick')).toHaveLength(3);
    expect(r.timeline).toContain('slow report');
  });
  it('is deterministic', () => {
    expect(JSON.stringify(buildEpisode(input(specGraph())).scenes)).toBe(JSON.stringify(buildEpisode(input(specGraph())).scenes));
  });
  it('FAILS the build when the story check is violated', () => {
    // round robin ignores load: a 4th request while the report pins s1 wraps round to s1 → violation
    const g: any = specGraph({ algorithm: 'roundRobin' });
    g.traffic.splice(3, 0, { id: 'r9', client: 'c1', at: 'go to two @+20', service: 60 });
    const r = buildEpisode(input(g));
    expect(r.ok).toBe(false);
    expect(r.errors.join('\n')).toMatch(/STORY CHECK/);
  });
  it('reports a missing phrase, a missing spec and a missing alignment precisely', () => {
    expect(buildEpisode(input(specGraph({ camera: [{ at: 'no such words', focus: 'all' }] }))).errors.join()).toMatch(/phrase not found/);
    expect(buildEpisode(input(undefined as any)).errors.join()).toMatch(/S08: no .*scene spec/);
    expect(buildEpisode(input(specGraph(), { alignment: null })).errors.join()).toMatch(/no alignment/);
  });
  it('reports schema errors with their path', () => {
    const r = buildEpisode(input(specGraph({ camra: [] })));
    expect(r.errors.join()).toMatch(/S08:.*camra/);
  });
  it('mask-wipe starts 68f before the end by default and needs a next scene', () => {
    const r = buildEpisode(input(specGraph({ transition_out: { type: 'mask-wipe', target: 'lb' } })));
    expect(r.ok).toBe(false);
    expect(r.errors.join()).toMatch(/needs a next scene/);
  });
  it('silent scenes need no alignment; intro runtime is estimated', () => {
    const r = buildEpisode({
      episode: { id: 'ep99-test', title: 'Test', series: 'S', chapters: [{ no: '01', title: 'One' }] },
      script: [{ id: 'S01', title: 'Intro', chapter: null, audioNone: true, words: 0 }],
      specs: { S01: { id: 'S01', type: 'intro', props: { subtitle: 'sub', topics: ['a'] } } }, alignment: null, options: { draft: true },
    });
    expect(r.errors).toEqual([]);
    expect(r.scenes!.scenes[0].frames).toBe(INTRO_STING_FRAMES); // TASK-016: no `channel` → branding defaults (sting)
    expect(r.scenes!.scenes[0].intro!.title).toBe('Test');
    expect(r.scenes!.scenes[0].intro!.episode).toBe('Episode 99');
  });
});

// ── TASK-010: holds, custom specs, pending features ──────────────────────────────────────────────────────
describe('think-holds, custom scenes, pending features', () => {
  const T = 'Question one is hard. Layer four routes by port. Question two is next.';
  const al = { scenes: [{ id: 'S13', duration: 10, words: T.split(' ').map((w, i) => ({ w, start: 0.4 + i * 0.5, end: 0.4 + i * 0.5 + 0.4 })) }] };
  const mk = (spec: any, a: any = al, id = 'S13') => buildEpisode({
    episode: { id: 'ep99-test', title: 'Test', series: 'S', chapters: [{ no: '01', title: 'One' }] },
    script: [{ id, title: 'T', chapter: 1, audioNone: false, words: 12 }], specs: { [id]: spec }, alignment: a, options: { draft: true },
  });
  const flip = (over: any = {}) => ({
    id: 'S13', type: 'custom', custom: 'FlipCards', chapter: 1, lead: 15, tail: 30,
    holds: [{ after: 'is hard', frames: 90 }],
    props: { cards: [{ eyebrow: 'Q1', question: 'q?', answer: 'a', focus: 'Question one', flip: 'Layer four routes' }] }, ...over,
  });
  it('a hold lengthens the scene, shifts later words and anchors, and splits the VO into segments', () => {
    const plain = mk(flip({ holds: [] })).scenes!.scenes[0];
    const r = mk(flip());
    expect(r.errors).toEqual([]);
    const s = r.scenes!.scenes[0];
    expect(s.frames).toBe(plain.frames + 90);
    const iLayer = T.split(' ').indexOf('Layer');
    expect(s.words[iLayer].f).toBe(plain.words[iLayer].f + 90);
    expect(s.words[0].f).toBe(plain.words[0].f);
    expect((s.custom!.props as any).cards[0].flip).toBe(s.words[iLayer].f);
    const [h] = s.holds!;
    expect(h.frames).toBe(90);
    const [a, b] = s.vo!.segments!;
    expect(a.at).toBe(15);
    expect(b.at).toBe(h.at + 90);
    expect(a.frames + b.frames).toBe(Math.ceil(10 * 30));
    expect(b.from).toBe(a.from + a.frames);
  });
  it('a custom scene validates its props strictly and reports a component that is not built as pending', () => {
    expect(SceneSpecSchema.safeParse(flip({ props: { cards: [], nope: 1 } })).success).toBe(false);
    expect(SceneSpecSchema.safeParse(flip({ custom: 'Banana' })).success).toBe(false);
    const r = mk(flip());
    expect(r.errors).toEqual([]);
    expect(r.pending ?? []).toEqual([]); // FlipCards is built (TASK-011)
  });
  it('catches a flip before its question', () => {
    const r = mk(flip({ props: { cards: [{ eyebrow: 'Q1', question: 'q', answer: 'a', focus: 'Question two', flip: 'Question one' }] } }));
    expect(r.ok).toBe(false);
    expect(r.errors.join()).toMatch(/flips .* before it is asked/);
  });
  it('direct-mode graph scenes simulate with capacity/queue, the ramp expands to requests', () => {
    const g = {
      id: 'S13', type: 'graph', routing: 'direct', chapter: 1, nodes: [{ id: 'c1' }, { id: 'c2' }, { id: 's1', label: 'Server', pos: { x: 1620, y: 500 } }],
      edges: [{ from: ['c1', 'c2'], to: 's1' }], server: { capacity: 4, queue_limit: 4 },
      traffic: [{ ramp: { clients: ['c1', 'c2'], at: 'Question one', until: 'Question two', every: 8, decay: 0.9, min_every: 4 } }],
      expect: { first_failure: { between: ['Question one', 'Question two'] } },
    };
    const r = mk(g);
    expect(r.errors).toEqual([]);
    const s = r.scenes!.scenes[0];
    expect(s.pending ?? []).toEqual([]);
    expect(s.graph!.sim).not.toBeNull();
    expect(s.graph!.capacity).toBe(4);
  });
  it('the stamp / pills schema: exactly three pills', () => {
    const base = { id: 'S01', type: 'graph', pills: [{ text: 'a', at: 'x' }, { text: 'b', at: 'x' }] };
    expect(SceneSpecSchema.safeParse(base).success).toBe(false);
    expect(SceneSpecSchema.safeParse({ ...base, pills: [...base.pills, { text: 'c', at: 'x', tone: 'coral' }] }).success).toBe(true);
  });
});

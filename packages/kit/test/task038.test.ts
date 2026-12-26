// TASK-038: vertical shorts: the restaurant door, HostStory as one take, the tall frame and its safe area.
import { describe, expect, it } from 'vitest';
import { CUSTOM_COMPONENTS, CUSTOM_TIMELINES } from '../src/custom/registry';
import { CROWD, CX, HEAD, HOST, WAITERS, chance, hostProblems, hostTake, hostWindows, simOf, spotOf, wordSize, type HostStoryProps } from '../src/custom/hostModel';
import { FIRST, TIMES, checkHost, countAt, simulateHost, type HostEvent } from '../src/host';
import { buildEpisode, sizeProblems, type BuildInput } from '../src/spec/build';
import { SceneSpecSchema } from '../src/spec/schema';
import { SAFE, SAFE_INSET, TALL, inSafe } from '../src/theme/tall';

const TOTAL = 900;
const STORY: HostEvent[] = [{ kind: 'open', at: 0, guests: 100 }, { kind: 'rush', at: 90, every: 5 }, { kind: 'wave', at: 200 }, { kind: 'rush', at: 200, every: 3 }, { kind: 'grow', at: 340 }, { kind: 'host', at: 440, every: 8 }, { kind: 'dark', at: 780 }];
const s = simulateHost(STORY, TOTAL);

describe('the restaurant door', () => {
  it('is the same every time, and every guest is accounted for', () => {
    expect(simulateHost(STORY, TOTAL)).toEqual(s);
    expect(s.problems).toEqual([]);
    const n = (o: string) => s.guests.filter((g) => g.outcome === o).length;
    expect(n('served') + n('lost') + n('waiting') + n('stopped')).toBe(s.guests.length);
    expect([chance(3), chance(3, 1)].every((v) => v >= 0 && v < 1)).toBe(true);
  });
  it('the crowd is on its way before frame 0 and complete two seconds later', () => {
    expect(s.guests.filter((g) => g.born <= 0).length).toBeGreaterThan(60);
    expect(countAt(s, 60).waiting).toBe(100);
  });
  it('without a host everybody runs to the one waiter, and most orders are lost', () => {
    const c = countAt(s, 339);
    expect(c.before.map((v) => v > 0)).toEqual([false, true, false]);
    expect(c.since).toEqual([0, 0, 0]);
    expect(c.lost).toBeGreaterThan(c.before[FIRST]);
    // it never holds more than it can
    const kept = s.guests.filter((g) => g.via === 'waiter' && g.outcome === 'served');
    for (const g of kept) expect(kept.filter((x) => x.arrive! <= g.arrive! && x.arrive! > g.arrive! - TIMES.service).length).toBeLessThanOrEqual(TIMES.capacity);
  });
  it('a wave fills the crowd up again', () => { expect(simulateHost([STORY[0], STORY[1], { kind: 'wave', at: 202, to: 90 }, { kind: 'grow', at: 203 }], TOTAL).guests.filter((g) => g.calledAt === undefined)).toHaveLength(90); });
  it('with the host nobody is lost, everybody meets the host first, and the three waiters get the same', () => {
    const sent = s.guests.filter((g) => g.via === 'host');
    expect(sent.some((g) => g.outcome === 'lost')).toBe(false);
    for (const g of sent.filter((x) => x.arrive !== undefined)) expect(g.atHost!).toBeLessThan(g.arrive!);
    for (let f = 440; f < TOTAL; f += 7) { const v = countAt(s, f).since; expect(Math.max(...v) - Math.min(...v)).toBeLessThanOrEqual(1); }
    expect(Math.min(...countAt(s, 780).since)).toBeGreaterThan(5);
  });
  it('when the host is dark nobody new reaches a waiter', () => {
    expect(countAt(s, TOTAL).since).toEqual(countAt(s, 780).since);
    expect(s.guests.some((g) => g.outcome === 'stopped')).toBe(true);
    expect(s.guests.filter((g) => g.outcome === 'served').every((g) => g.arrive! <= 780)).toBe(true);
  });
  it('story checks pass for the story and fail for a wrong one', () => {
    expect(checkHost(s, { guests: [{ at: 70, count: 100 }], one_waiter: [{ at: 330, lost: 20 }], even: [{ at: 779, each: 6 }], closed: [{ at: 781 }] }, TOTAL)).toEqual([]);
    for (const [ex, m] of [[{ guests: [{ at: 0, count: 100 }] }, /guests wait/], [{ one_waiter: [{ at: 600, lost: 1 }] }, /host already/], [{ one_waiter: [{ at: 330, lost: 999 }] }, /orders are lost/], [{ even: [{ at: 779, each: 99 }] }, /expected at least 99/], [{ closed: [{ at: 700 }] }, /still there/]] as const) expect(checkHost(s, ex as never, TOTAL)[0]).toMatch(m);
    // a broken simulation is noticed: one waiter gets everything
    const broken = { ...s, guests: s.guests.map((g) => (g.via === 'host' && g.waiter !== undefined ? { ...g, waiter: 0 } : g)) };
    expect(checkHost(broken, { even: [{ at: 779, each: 1 }] }, TOTAL)[0]).toMatch(/more than 1 apart/);
  });
  it('impossible orders are errors', () => {
    expect(simulateHost([], TOTAL).problems[0]).toMatch(/open/);
    expect(simulateHost([STORY[0], { kind: 'host', at: 100, every: 8 }], TOTAL).problems[0]).toMatch(/"grow" first/);
    expect(simulateHost([STORY[0], { kind: 'grow', at: 50 }, { kind: 'host', at: 100, every: 8 }, { kind: 'dark', at: 90 }], TOTAL).problems[0]).toMatch(/before it is there/);
    expect(simulateHost([{ kind: 'open', at: 0, guests: 10 }, { kind: 'rush', at: 90, every: 3 }], TOTAL).problems[0]).toMatch(/nobody is left/);
  });
});

const story = (x: Partial<HostStoryProps> = {}): HostStoryProps => ({ take: { start: 0, total: TOTAL }, events: STORY, words: [], ...x });
describe('HostStory picture', () => {
  it('the safe area is one set of numbers; host, waiters and big words are inside', () => {
    expect(SAFE).toEqual({ x0: 60, x1: 960, y0: 120, y1: 1600 });
    expect(SAFE_INSET).toEqual({ top: 120, bottom: 320, left: 60, right: 120 });
    const w = HOST.bar.w / 2;
    expect(inSafe({ x0: CX - w, x1: CX + w, y0: HOST.top, y1: HOST.bottom })).toBe(true);
    for (const x of WAITERS.x) expect(inSafe({ x0: x - 118, x1: x + 118, y0: WAITERS.top, y1: WAITERS.dots + 10 })).toBe(true);
    expect(inSafe({ x0: CX, x1: CX, y0: HEAD.top, y1: HEAD.bottom })).toBe(true);
    expect(inSafe({ x0: 0, x1: 100, y0: 200, y1: 300 })).toBe(false);
  });
  it('waiting guests stay between the big words and the host', () => {
    const p = story(), sim = simOf(p, TOTAL);
    for (const f of [70, 300, 420, 700]) for (const g of sim.guests) { const q = spotOf(p, sim, g, f); if (q?.where === 'crowd') { expect(q.y - CROWD.guest).toBeGreaterThan(HEAD.bottom); expect(q.x).toBeGreaterThan(40); expect(q.x).toBeLessThan(TALL.w - 40); } }
  });
  it('nobody jumps: from one frame to the next a guest moves a little', () => {
    const p = story(), sim = simOf(p, TOTAL);
    let far = 0, who = '';
    for (const g of sim.guests) for (let f = 1; f < TOTAL; f++) { const a = spotOf(p, sim, g, f - 1), b = spotOf(p, sim, g, f); if (a && b && a.opacity > 0.3 && b.opacity > 0.3) { const d = Math.hypot(b.x - a.x, b.y - a.y); if (d > far && a.x > -40 && a.x < TALL.w + 40) { far = d; who = `guest ${g.id} f${f} ${a.where} → ${b.where} (${Math.round(a.x)}, ${Math.round(a.y)}) → (${Math.round(b.x)}, ${Math.round(b.y)})`; } } }
    expect(far, who).toBeLessThan(48);
  });
  it('people on the way stop with the host, new ones still come to wait', () => {
    const p = story({ events: [...STORY, { kind: 'wave', at: 800, to: 60 }] }), sim = simOf(p, TOTAL), stuck = sim.guests.filter((g) => g.outcome === 'stopped');
    for (const g of stuck) expect(spotOf(p, sim, g, 790)).toEqual(spotOf(p, sim, g, 890));
    expect(sim.guests.some((g) => g.born >= 800 && spotOf(p, sim, g, 899)?.where === 'crowd')).toBe(true);
  });
  it('big words: as large as possible, never under 64 px, never two at once, never over the crowd', () => {
    expect(wordSize(['1 server'])).toBe(HEAD.max);
    expect(hostProblems(story({ words: [{ lines: ['1 waiter,', '100 guests'], at: 0, until: 80 }] }), TOTAL)).toEqual([]);
    expect(hostProblems(story({ words: [{ lines: ['WWWWWWWWWWWWWWWWWW'], at: 0, until: 80 }] }), TOTAL)[0]).toMatch(/64 px/);
    expect(hostProblems(story({ words: [{ lines: ['one'], at: 0, until: 80 }, { lines: ['two'], at: 60, until: 100 }] }), TOTAL)[0]).toMatch(/before "one" has gone/);
    expect(hostProblems(story({ events: [...STORY, { kind: 'wave', at: 800 }], words: [{ lines: ['one'], at: 850, until: 899 }] }), TOTAL).join()).toMatch(/into "one"/);
    expect(hostProblems(story({ events: [...STORY, { kind: 'hot', at: 600, until: 700 }] }), TOTAL)[0]).toMatch(/no order is lost/);
  });
  it('activity windows are counted from the start of the scene', () => {
    const all = hostWindows(story(), TOTAL), part = hostWindows(story({ take: { start: 440, total: TOTAL } }), 200);
    expect(all.some((w) => w.from === 440)).toBe(true);
    expect(part.some((w) => w.from === 0)).toBe(true);
    expect(part.every((w) => w.from < 200 && w.to > 0)).toBe(true);
    expect(CUSTOM_COMPONENTS.HostStory && CUSTOM_TIMELINES.HostStory).toBeTruthy();
  });
  it('one take: events and checks of every scene land on one timeline', () => {
    const cut = 440, a = { ...story(), events: STORY.filter((e) => e.at < cut) }, b = { ...story(), events: STORY.filter((e) => e.at >= cut).map((e) => ({ ...e, at: e.at - cut })), expect: { closed: [{ at: 341 }], even: [{ at: 339, each: 6 }] } };
    const parts = [{ id: 'S01', start: 0, frames: cut, props: a as never }, { id: 'S02', start: cut, frames: TOTAL - cut, props: b as never }], t = hostTake(parts, TOTAL), p1 = t.props(parts[0]) as unknown as HostStoryProps, p2 = t.props(parts[1]) as unknown as HostStoryProps;
    expect(t.problems).toEqual([]);
    expect(p1.events).toEqual(STORY);
    expect(p2.events).toEqual(STORY);
    expect([p1.take, p2.take]).toEqual([{ start: 0, total: TOTAL }, { start: cut, total: TOTAL }]);
    expect(p2.expect).toBeUndefined();
    expect(hostTake([parts[0], { ...parts[1], props: { ...b, expect: { closed: [{ at: 0 }] } } as never }], TOTAL).problems[0]).toMatch(/^S02: STORY CHECK/);
  });
});

describe('tall episodes', () => {
  const host = (x: Record<string, unknown> = {}) => SceneSpecSchema.parse({ id: 'S01', type: 'custom', custom: 'HostStory', captions: 'off', props: { events: [{ kind: 'open', at: 'scene_start', guests: 100 }] }, ...x });
  it('a short takes only tall components without captions; a wide video takes no tall one', () => {
    expect(sizeProblems(host(), true, true)).toEqual([]);
    expect(sizeProblems(host({ captions: 'on' }), true, true)[0]).toMatch(/captions: off/);
    expect(sizeProblems(host(), false, true)[0]).toMatch(/this video is wide/);
    expect(sizeProblems({ type: 'custom', custom: 'StepList', captions: 'off' } as never, true, true)[0]).toMatch(/needs a tall component/);
  });
  const words = ['one', 'two', 'three'].map((w, k) => ({ w, start: 0.1 + 0.6 * k, end: 0.6 + 0.6 * k, match: 'exact', score: 1 }));
  const spec = (id: string, events: unknown[]) => ({ id, type: 'custom', custom: 'HostStory', captions: 'off', props: { events } });
  const input = (size: { width: number; height: number }, options: BuildInput['options'] = { draft: true }): BuildInput => ({
    episode: { id: 'short-99-test', title: 'T', series: 'S', chapters: [], look: 'crisp', size }, script: ['S01', 'S02'].map((id) => ({ id, title: id, chapter: null, audioNone: false, words: 3 })),
    specs: { S01: spec('S01', [{ kind: 'open', at: 'scene_start', guests: 100 }]), S02: spec('S02', [{ kind: 'rush', at: 'two', every: 5 }]) }, alignment: { scenes: ['S01', 'S02'].map((id) => ({ id, duration: 3, words })) }, options,
  } as unknown as BuildInput);
  it('scenes.json: the frame is tall, both scenes know their place in the one take', () => {
    const r = buildEpisode(input({ width: 1080, height: 1920 }));
    expect(r.errors).toEqual([]);
    expect([r.scenes!.episode.width, r.scenes!.episode.height]).toEqual([1080, 1920]);
    const [a, b] = r.scenes!.scenes, pa = a.custom!.props as unknown as HostStoryProps, pb = b.custom!.props as unknown as HostStoryProps;
    expect([pa.take, pb.take]).toEqual([{ start: 0, total: r.scenes!.totalFrames }, { start: b.start, total: r.scenes!.totalFrames }]);
    expect(pa.events).toEqual(pb.events);
    expect(pa.events[1].at).toBeGreaterThan(b.start);
  });
  it('a slice of a one-take short and odd sizes are refused', () => {
    expect(buildEpisode(input({ width: 1080, height: 1920 }, { draft: true, scenes: ['S02'] })).errors.join()).toMatch(/one take: build all scenes/);
    expect(buildEpisode(input({ width: 1000, height: 1000 })).errors[0]).toMatch(/1080 x 1920/);
    expect(buildEpisode(input({ width: 1920, height: 1080 })).errors.join()).toMatch(/this video is wide/);
  });
});

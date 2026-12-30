// TASK-040: the short "The pizza problem": shares decided by spots, the story checks, the shorts motion kit (camera, words, sounds).
import { describe, expect, it } from 'vitest';
import { CUSTOM_COMPONENTS, CUSTOM_TIMELINES } from '../src/custom/registry';
import { CLOCK_TICKS, MORPH, WORD_BOX, checkPizza, overloadedAt, ownersAt, paintsOf, pizzaTake, pizzaWindows, type PizzaShareProps } from '../src/custom/pizzaModel';
import { clockPins } from '../src/custom/PizzaShare';
import { FINE, coarseFine, coarseSpots, fineSpots, ownersOf, sharesOf } from '../src/pizza/model';
import { CAMERA, cameraAt, transitionFrames } from '../src/shorts/camera';
import { SFX_GAP, shortSfx } from '../src/shorts/sfx';
import { kineticProblems, kineticSizes } from '../src/shorts/words';
import { sizeProblems } from '../src/spec/build';
import { SceneSpecSchema } from '../src/spec/schema';
import { TALL_TEXT } from '../src/theme/tall';

const story: PizzaShareProps = {
  take: { start: 0, total: 1100 }, beats: [0, 110, 170],
  events: [
    { kind: 'cut', at: 70 }, { kind: 'fair', at: 120, spots: [4, 8, 12] }, { kind: 'luck', at: 180, big_at: 240, rest_at: 300, spots: [10, 11, 12] },
    { kind: 'servers', at: 420 }, { kind: 'data', at: 470 }, { kind: 'overload', at: 560 }, { kind: 'recut', at: 680 }, { kind: 'spread', at: 740 }, { kind: 'even', at: 820 },
    { kind: 'clock', at: 900 }, { kind: 'pill', at: 980, lines: ['Full video:', 'UncodeDev'] },
  ],
  words: [{ lines: [{ text: '3 friends,', at: 0 }, { text: '12 slices', at: 70 }], until: 110 }],
};
const parts = [{ id: 'S01', start: 0, frames: 1100, props: story as unknown as Record<string, unknown> }];

describe('who gets which slice', () => {
  it('a slice goes to the next spot clockwise: fair spots give 4 each, unlucky spots 10, 1, 1', () => {
    expect(sharesOf(ownersOf(coarseSpots([4, 8, 12]), 12))).toEqual([4, 4, 4]);
    expect(sharesOf(ownersOf(coarseSpots([10, 11, 12]), 12))).toEqual([10, 1, 1]);
    expect(sharesOf(coarseFine([10, 11, 12]))).toEqual([10, 1, 1]);
  });
  it('36 small spots are even, mixed all round, and the same every time', () => {
    const owners = ownersOf(fineSpots(), FINE);
    expect(sharesOf(owners)).toEqual([4, 4, 4]);
    expect(owners.some((o, i) => o === owners[(i + 1) % FINE] && o === owners[(i + 2) % FINE])).toBe(false);
    expect(fineSpots()).toEqual(fineSpots());
  });
  it('the pins of the clock sit on their own colour, two per server', () => {
    const owners = ownersOf(fineSpots(), FINE), pins = clockPins();
    expect(pins.map((p) => p.server).sort()).toEqual([0, 0, 1, 1, 2, 2]);
    expect(new Set(pins.map((p) => p.hour)).size).toBe(6);
    for (const p of pins) expect(owners[p.hour * 3 - 1]).toBe(p.server);
  });
});

describe('the story checks', () => {
  it('pass for the story of the script', () => {
    expect(checkPizza(story, { shares: [{ at: 170, are: [4, 4, 4] }, { at: 400, are: [10, 1, 1] }], overload: [{ at: 650, server: 'A' }], fair: [{ at: 890, within: 1 }], clock: [{ at: 900 + MORPH, ticks: CLOCK_TICKS }] })).toEqual([]);
  });
  it('fail for wrong claims', () => {
    for (const [ex, m] of [[{ shares: [{ at: 400, are: [4, 4, 4] }] }, /shares are 10, 1, 1/], [{ overload: [{ at: 650, server: 'B' }] }, /is A, expected B/], [{ overload: [{ at: 500, server: 'A' }] }, /is nobody/], [{ fair: [{ at: 400, within: 1 }] }, /not within/], [{ clock: [{ at: 901, ticks: 12 }] }, /no clock/]] as const) expect(checkPizza(story, ex as never)[0]).toMatch(m);
    const p = paintsOf(story);
    expect(ownersAt(p, 0).every((o) => o === null)).toBe(true);
    expect(overloadedAt(story, p, 700)).toBeNull();
  });
  it('one take: shifts the scenes, refuses a wrong order, hands the sounds to their scene', () => {
    const t = pizzaTake(parts, 1100);
    expect(t.problems).toEqual([]);
    expect(t.sfx!(parts[0]).length).toBeGreaterThan(5);
    const wrong = { ...story, events: story.events.map((e) => (e.kind === 'recut' ? { ...e, at: 100 } : e)) };
    expect(pizzaTake([{ ...parts[0], props: wrong as unknown as Record<string, unknown> }], 1100).problems.join()).toMatch(/"recut".*must come after/);
    expect(pizzaWindows(story, 200)).toEqual([{ from: 0, to: 200 }]);
  });
});

describe('the shorts motion kit', () => {
  it('the camera pushes in and never jumps', () => {
    const beats = [0, 110, 170, 340];
    for (let f = 1; f < 600; f++) {
      const a = cameraAt(beats, 600, f - 1), b = cameraAt(beats, 600, f);
      expect(Math.abs(b.scale - a.scale)).toBeLessThan(0.012);
      expect(Math.abs(b.x - a.x)).toBeLessThan(9);
    }
    // the loop: the frames just before 0 are the picture of frame 0, not a transition
    for (const f of [-12, -6, -1]) expect(cameraAt(beats, 600, f)).toEqual(cameraAt(beats, 600, 0));
    expect(cameraAt(beats, 600, 100).scale).toBeGreaterThan(cameraAt(beats, 600, 40).scale);
    expect(transitionFrames(beats)).toEqual(beats.slice(1).map((x) => x - CAMERA.before));
  });
  it('the sound set is never busy', () => {
    const s = shortSfx({ cuts: [10, 12, 40], reveals: [11, 60], transitions: [41, 100] });
    expect(s.map((x) => [x.frame, x.sound])).toEqual([[10, 'tick'], [40, 'tick'], [60, 'pop'], [100, 'whoosh']]);
    s.slice(1).forEach((x, i) => expect(x.frame - s[i].frame).toBeGreaterThanOrEqual(SFX_GAP));
  });
  it('the key number is much larger; words that do not fit are refused', () => {
    const sizes = kineticSizes([{ text: '10', at: 0, huge: true }, { text: 'vs 1 vs 1', at: 0 }], WORD_BOX);
    expect(sizes[0]).toBeGreaterThan(1.7 * sizes[1]);
    expect(sizes[1]).toBeGreaterThanOrEqual(TALL_TEXT.key);
    expect(kineticProblems([{ lines: [{ text: 'this line is far too long to ever fit here', at: 0 }], until: 30 }], WORD_BOX)[0]).toMatch(/big words need/);
  });
});

describe('the component', () => {
  it('is registered, tall only, and its spec is accepted', () => {
    expect(CUSTOM_COMPONENTS.PizzaShare).toBeDefined();
    expect(CUSTOM_TIMELINES.PizzaShare).toBeDefined();
    const spec = SceneSpecSchema.parse({ id: 'S01', type: 'custom', custom: 'PizzaShare', captions: 'off', props: { events: [{ kind: 'cut', at: 'Twelve' }] } });
    expect(sizeProblems(spec, true, true)).toEqual([]);
    expect(sizeProblems(spec, false, true)[0]).toMatch(/is drawn for 1080 x 1920/);
  });
});

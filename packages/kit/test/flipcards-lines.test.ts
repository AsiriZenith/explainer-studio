// TASK-023: FlipCards answer `lines` - one visible beat per answer sentence.
import { describe, expect, it } from 'vitest';
import { timeline } from '../src/custom/FlipCards';
import { buildEpisode } from '../src/spec/build';
import { SceneSpecSchema } from '../src/spec/schema';

const T = 'Question one: why not mod N? When N changes, everything moves. So the cache goes cold. A ring moves one arc.';
const al = { scenes: [{ id: 'S11', duration: 16, words: T.split(' ').map((w, i) => ({ w, start: 0.4 + i * 0.5, end: 0.4 + i * 0.5 + 0.4 })) }] };
const spec = (lines: any) => ({
  id: 'S11', type: 'custom', custom: 'FlipCards', chapter: 1, lead: 15, tail: 30,
  props: { cards: [{ eyebrow: 'Q1', question: 'Why not mod N?', answer: 'It moves everything.', focus: 'Question one', flip: 'When N changes', lines }] },
});
const mk = (s: any) => buildEpisode({
  episode: { id: 'ep99-test', title: 'T', series: 'S', chapters: [{ no: '01', title: 'One' }] },
  script: [{ id: 'S11', title: 'T', chapter: 1, audioNone: false, words: T.split(' ').length }], specs: { S11: s }, alignment: al, options: { draft: true },
});

describe('FlipCards answer lines', () => {
  const lines = [{ text: 'Everything moves', at: 'When N changes' }, { text: 'Cache goes cold', at: 'So the cache goes cold' }, { text: 'A ring moves one arc', at: 'A ring moves one arc' }];
  it('validates (strict) and resolves each line to a frame', () => {
    expect(SceneSpecSchema.safeParse(spec(lines)).success).toBe(true);
    expect(SceneSpecSchema.safeParse(spec([{ text: 'x', at: 'When N changes', extra: 1 }])).success).toBe(false);
    const r = mk(spec(lines));
    expect(r.errors).toEqual([]);
    const c = (r.scenes!.scenes[0].custom!.props as any).cards[0];
    expect(c.lines).toHaveLength(3);
    expect(c.lines[0].at).toBeLessThan(c.lines[1].at);
  });
  it('fails the build when the lines are not in narration order', () => {
    expect(mk(spec([lines[1], lines[0]])).errors.join()).toMatch(/answer line 2 .* is not after line 1/);
  });
  it('timeline() lists a window per line', () => {
    const w = timeline({ cards: [{ eyebrow: 'Q1', question: 'q', answer: 'a', focus: 10, flip: 100, lines: [{ text: 'a', at: 100 }, { text: 'b', at: 200 }] }], cueText: '' }, 30, 600);
    expect(w).toContainEqual({ from: 200, to: 214 });
    expect(w.some((x) => x.from === 118)).toBe(true); // first line waits for the flip to land (100 + 4 + 16 - 2)
  });
});

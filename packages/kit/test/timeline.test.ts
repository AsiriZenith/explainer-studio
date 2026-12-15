import { describe, expect, it } from 'vitest';
import { CUSTOM_COMPONENTS, CUSTOM_TIMELINES } from '../src/custom/registry';
import { timeline as trace } from '../src/network/TraceCallout';

// TASK-018: every custom component has a timeline() for the empty-stage lint
describe('custom component timeline()', () => {
  it('every registered custom component exports one', () => {
    for (const name of Object.keys(CUSTOM_COMPONENTS)) expect(CUSTOM_TIMELINES[name], name).toBeTypeOf('function');
  });
  it('FlipCards: entrance, focus and flip windows per card', () => {
    const w = CUSTOM_TIMELINES.FlipCards({ cards: [{ eyebrow: 'Q1', question: '?', answer: '!', focus: 100, flip: 300 }], cueText: 'x' }, 30);
    expect(w).toContainEqual({ from: 100, to: 114 });
    expect(w.some((x) => x.from === 300 && x.to > 320)).toBe(true);
  });
  it('StepList: one landing window per item; Outro: pills + the closing convergence when sceneFrames is given', () => {
    expect(CUSTOM_TIMELINES.StepList({ mode: 'list', items: [{ title: 'a', at: 10 }, { title: 'b', at: 90 }] }, 30)).toEqual([{ from: 10, to: 36 }, { from: 90, to: 116 }]);
    const o = CUSTOM_TIMELINES.Outro({ actions: [{ icon: 'like', label: 'Like', at: 200, pulse: true }] }, 30, 600);
    expect(o).toContainEqual({ from: 200, to: 244 });
    expect(o.at(-1)).toEqual({ from: 500, to: 600 });
  });
  it('TraceCallout: start → close flash', () => {
    expect(trace({ start: 50 })).toEqual([{ from: 50, to: 98 }]);
  });
});

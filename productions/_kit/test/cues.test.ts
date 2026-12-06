import { describe, expect, it } from 'vitest';
import { buildCues } from '../src/captions/cues';
import { EP01 } from '../src/dev/scenarios';

describe('buildCues', () => {
  const ws = (text: string, f0 = 0, step = 10) => text.split(' ').map((w, i) => ({ w, f: f0 + i * step }));

  it('one cue per sentence; cue ends when the next starts (short pause)', () => {
    const c = buildCues(ws('Run it. Then stop.'), { preroll: 0 });
    expect(c.map((x) => x.text)).toEqual(['Run it.', 'Then stop.']);
    expect(c[0].end).toBe(c[1].start);
  });
  it('long sentences split at the punctuation nearest the middle', () => {
    const s = 'Least connections tracks how many requests each server is handling right now, and picks the one with the fewest.';
    const c = buildCues(ws(s), { maxChars: 84 });
    expect(c.map((x) => x.text)).toEqual([
      'Least connections tracks how many requests each server is handling right now,',
      'and picks the one with the fewest.',
    ]);
  });
  it('a long pause hides the cue (ends at last word + linger)', () => {
    const w = [...ws('Hello there.'), ...ws('Again now.', 500)];
    const c = buildCues(w, { preroll: 0, linger: 30, maxGap: 45 });
    expect(c[0].end).toBe(10 + 30 + 12);
  });
  it('karaoke flag matches exact sentences only', () => {
    const c = buildCues(ws("Run several. That's horizontal scaling: scale out, not up."), {
      karaoke: ["That's horizontal scaling: scale out, not up."],
    });
    expect(c.map((x) => x.karaoke)).toEqual([false, true]);
  });
  it('EP01 S04/S08 cues: every cue fits 2 lines and none overlaps', () => {
    for (const id of ['S04', 'S08']) {
      const sc = EP01.scenes[id];
      const c = buildCues(sc.words, { until: sc.frames });
      expect(c.every((x) => x.text.length <= 84)).toBe(true);
      c.slice(1).forEach((x, i) => expect(x.start).toBeGreaterThanOrEqual(c[i].end));
      expect(c[c.length - 1].end).toBeLessThanOrEqual(sc.frames);
    }
  });
});

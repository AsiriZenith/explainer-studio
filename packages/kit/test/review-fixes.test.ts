import { describe, expect, it } from 'vitest';
import { heroSizeFor } from '../src/chapter/ChapterTitle';
import { fmtTime } from '../src/spec/build';

describe('review fixes (TASK-011)', () => {
  it('chapter hero shrinks so a long title clears both screen edges, short titles keep 180px', () => {
    expect(heroSizeFor('The problem')).toBe(180);
    expect(heroSizeFor('Health checks')).toBe(180);
    const long = heroSizeFor('Interview corner');
    expect(long).toBeLessThan(180);
    expect(long * 16 * 0.66).toBeLessThanOrEqual(1640);
  });
  it('timeline times never print a 60.0 seconds field', () => {
    expect(fmtTime(3599)).toBe('2:00.0');
    expect(fmtTime(90)).toBe('0:03.0');
  });
});

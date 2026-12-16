import { describe, expect, it } from 'vitest';
import { CHAPTER_HUES, chapterHue, CRISP_CHAPTER_HUES } from '../src/theme/tokens';
import { STAGE_LOOK } from '../src/stage/SeriesStage';
import { crispTone, fillOf } from '../src/custom/zonesShared';
import { rowFocusAt, FOCUS_DIM, FOCUS_DIM_CRISP } from '../src/custom/CompareTable';

describe('look: classic | crisp (TASK-024)', () => {
  it('classic keeps the EP01 values', () => {
    expect(STAGE_LOOK.classic).toEqual({ intensity: 0.55, keyScale: 1, vignette: 0.5, grain: 0.07, wash: 0.3 });
    expect(chapterHue('05')).toBe(CHAPTER_HUES['05']);
    expect(chapterHue('05', 'classic')).toBe(CHAPTER_HUES['05']);
    expect(FOCUS_DIM).toBe(0.45);
  });
  it('crisp is darker and cleaner, only ch.05 changes hue, no warm hue', () => {
    expect(STAGE_LOOK.crisp.intensity).toBeLessThan(STAGE_LOOK.classic.intensity);
    expect(STAGE_LOOK.crisp.grain).toBeLessThan(STAGE_LOOK.classic.grain);
    expect(STAGE_LOOK.crisp.vignette).toBeLessThan(STAGE_LOOK.classic.vignette);
    expect(Object.keys(CRISP_CHAPTER_HUES)).toEqual(['05']);
    expect(chapterHue('03', 'crisp')).toBe(CHAPTER_HUES['03']);
    expect(chapterHue('05', 'crisp')).not.toBe(CHAPTER_HUES['05']);
    expect(FOCUS_DIM_CRISP).toBeGreaterThan(FOCUS_DIM);
  });
  it('crisp key dots are solid tones (no pattern url, no alpha), classic is unchanged', () => {
    for (let i = 0; i < 4; i++) expect(fillOf(i, '#8f7cf2', true, true)).toMatch(/^#[0-9a-f]{6}$/);
    expect(new Set([0, 1, 2, 3].map((i) => crispTone(i, '#8f7cf2'))).size).toBe(4);
    expect(fillOf(1, '#8f7cf2', true)).toBe('url(#zk1)');
    expect(fillOf(0, '#8f7cf2', false, true)).toBe('#8f7cf2');
  });
  it('row focus is unchanged', () => {
    const rows = [{ label: 'a', cells: [{ text: 'x', at: 10 }, { text: 'y', at: 12 }] }, { label: 'b', cells: [{ text: 'x', at: 50 }, { text: 'y', at: 52 }] }] as never;
    expect(rowFocusAt(rows, undefined, 0, 20)).toBe(1);
    expect(rowFocusAt(rows, undefined, 0, 60)).toBe(0);
  });
});

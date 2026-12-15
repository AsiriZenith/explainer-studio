// TASK-016: branding config defaults, intro length per variant, the burned-in bug's visibility.
import { describe, expect, it } from 'vitest';
import { buildEpisode, INTRO_FRAMES, INTRO_STING_FRAMES, introFrames, type BuildInput } from '../src/spec/build';
import { ChannelSchema } from '../src/spec/schema';
import { bugHiddenIntervals, bugOpacity, BUG_FADE_FRAMES } from '../src/brand/bug';
import { GLOW_ORB_INTRO_DURATION, GLOW_ORB_STING_DURATION } from '../src/intro/GlowOrbIntro';
import { mixHex } from '../src/brand/color';

const input = (channel?: unknown): BuildInput => ({
  episode: { id: 'ep99-test', title: 'Test', series: 'S', ...(channel !== undefined ? { channel } : {}), chapters: [{ no: '01', title: 'One' }] },
  script: [{ id: 'S01', title: 'Intro', chapter: null, audioNone: true, words: 0 }],
  specs: { S01: { id: 'S01', type: 'intro', props: { subtitle: 'sub', topics: ['a'] } } }, alignment: null, options: { draft: true },
});

describe('channel branding config', () => {
  it('an episode without `channel` or `branding` builds with the defaults (bug off)', () => {
    for (const ch of [undefined, { name: 'UncodeDev', handle: '@uncodedev' }, {}]) {
      const r = buildEpisode(input(ch));
      expect(r.errors).toEqual([]);
      expect(r.scenes!.channel.branding).toMatchObject({ intro: 'sting', outro_logo: true, bug: { enabled: false, corner: 'top-right', size_px: 72, opacity: 0.35 } });
    }
  });
  it('typo\'d keys are errors, not silent no-ops', () => {
    expect(ChannelSchema.safeParse({ branding: { bug: { enabld: true } } }).success).toBe(false);
    expect(buildEpisode(input({ branding: { intro: 'banner' } })).errors.join()).toMatch(/channel/);
  });
  it('the intro is 10 frames longer for the sting, within the +1.0 s budget; card/classic keep the old length', () => {
    expect(introFrames('card')).toBe(INTRO_FRAMES);
    expect(introFrames('classic')).toBe(INTRO_FRAMES);
    expect(INTRO_STING_FRAMES - INTRO_FRAMES).toBeLessThanOrEqual(30);
    expect(buildEpisode(input({ branding: { intro: 'card' } })).scenes!.scenes[0].frames).toBe(INTRO_FRAMES);
    expect(GLOW_ORB_INTRO_DURATION).toBe(INTRO_FRAMES);
    expect(GLOW_ORB_STING_DURATION).toBe(INTRO_STING_FRAMES);
  });
});

describe('BrandBug visibility', () => {
  const scenes = [
    { id: 'S01', type: 'custom', start: 0, frames: 300, chapter: null },
    { id: 'S02', type: 'intro', start: 300, frames: 190, chapter: null },
    { id: 'S03', type: 'graph', start: 490, frames: 600, chapter: { intro: true, demoteAt: 40 } },
    { id: 'S04', type: 'graph', start: 1090, frames: 600, chapter: { intro: false } },
    { id: 'S15', type: 'custom', start: 1690, frames: 700, chapter: null, custom: { component: 'Outro' } },
  ];
  const hide = ['intro', 'outro', 'chapter_title'] as const;
  it('hides during intro, chapter title and outro; fades over 0.5 s', () => {
    const h = bugHiddenIntervals(scenes, [...hide]);
    expect(h).toHaveLength(3);
    expect(bugOpacity(100, h)).toBe(1);
    expect(bugOpacity(350, h)).toBe(0);                          // inside the intro
    expect(bugOpacity(300 - BUG_FADE_FRAMES / 2, h)).toBeCloseTo(0.5, 5); // halfway through the fade-out
    expect(bugOpacity(490 + 10, h)).toBe(0);                     // chapter title
    expect(bugOpacity(1100, h)).toBe(1);
    expect(bugOpacity(2000, h)).toBe(0);                         // outro
  });
  it('can keep the bug on during the intro if asked', () => {
    expect(bugHiddenIntervals(scenes, ['outro'])).toHaveLength(1);
  });
});

describe('mixHex', () => {
  it('is a plain deterministic lerp', () => {
    expect(mixHex('#000000', '#ffffff', 0.5)).toBe('#808080');
    expect(mixHex('#102030', '#102030', 0.3)).toBe('#102030');
  });
});

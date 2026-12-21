// TASK-032 (EP01 v12): channel intro clip (+ logo-only fallback), outro loop background, graph corner pills, bottom memory tag.
import { describe, expect, it } from 'vitest';
import { buildEpisode, INTRO_LOGO_FRAMES, INTRO_STING_FRAMES, resolveIntro, type BuildInput } from '../src/spec/build';
import { ChannelSchema, GraphSpecSchema, OutroPropsSchema } from '../src/spec/schema';
import { channelIntroTimes, INTRO_MARK_SIZE, INTRO_RING } from '../src/intro/ChannelIntro';
import { CORNER_PILL, cornerPillK, cornerPillWidth } from '../src/pills/CornerPills';

const INTRO_CLIP = { durationS: 7.9 };
const OUTRO_CLIP = { durationS: 10 };

const words = (text: string, t0 = 0.2, step = 0.3) => text.split(/\s+/).map((w, i) => ({ w, start: t0 + i * step, end: t0 + i * step + 0.25 }));
const OUTRO_TEXT = 'Grab the free PDF guide. If this helped, give it a like, share it, and subscribe. See you next time.';

const input = (channel: unknown, assets: BuildInput['episode']['assets'], outro: Record<string, unknown> = {}): BuildInput => ({
  episode: { id: 'ep99-test', title: 'Test', series: 'S', channel, assets, chapters: [{ no: '01', title: 'One' }] },
  script: [
    { id: 'S01', title: 'Intro', chapter: null, audioNone: true, words: 0 },
    { id: 'S02', title: 'Outro', chapter: null, audioNone: false, words: OUTRO_TEXT.split(' ').length },
  ],
  specs: {
    S01: { id: 'S01', type: 'intro', props: {} },
    S02: {
      id: 'S02', type: 'custom', custom: 'Outro', tail: 600, props: {
        title: 'Thanks for watching', ...outro,
        actions: [{ icon: 'like', label: 'Like', at: 'like' }, { icon: 'share', label: 'Share', at: 'share it' }, { icon: 'bell', label: 'Subscribe', at: 'subscribe', pulse: true }],
      },
    },
  },
  alignment: { scenes: [{ id: 'S02', duration: 7, words: words(OUTRO_TEXT) }] },
  options: { draft: true },
});

describe('channel intro clip (branding.intro: clip)', () => {
  const clipBranding = ChannelSchema.parse({ branding: { intro: 'clip' } }).branding;
  it('defaults to the 1.5 s → 8.0 s window = 195 frames at 30 fps', () => {
    expect(clipBranding).toMatchObject({ intro: 'clip', clip_from: 1.5, clip_to: 8.0 });
    const r = resolveIntro(clipBranding, { introClip: INTRO_CLIP }, 30);
    expect(r).toMatchObject({ brand: 'clip', frames: 195, clip: { from: 1.5, frames: 195, durationS: 7.9 } });
    expect(r.warning).toBeUndefined();
  });
  it('falls back to the logo-only sting when the clip is not on disk, and says so', () => {
    const r = resolveIntro(clipBranding, { introClip: null }, 30);
    expect(r).toMatchObject({ brand: 'logo', frames: INTRO_LOGO_FRAMES });
    expect(r.warning).toMatch(/missing/);
  });
  it('rejects a window that is too short or starts past the clip', () => {
    expect(() => resolveIntro({ ...clipBranding, clip_from: 3, clip_to: 3.5 }, { introClip: INTRO_CLIP }, 30)).toThrow(/clip_to/);
    expect(() => resolveIntro({ ...clipBranding, clip_from: 7.5, clip_to: 12 }, { introClip: INTRO_CLIP }, 30)).toThrow(/past the clip/);
  });
  it('the card intros are unchanged', () => {
    const sting = ChannelSchema.parse({}).branding;
    expect(resolveIntro(sting, { introClip: INTRO_CLIP }, 30)).toEqual({ brand: 'sting', frames: INTRO_STING_FRAMES });
  });
  it('builds an intro without episode title props; a card intro still needs subtitle + topics', () => {
    const r = buildEpisode(input({ branding: { intro: 'clip' } }, { introClip: INTRO_CLIP }));
    expect(r.errors).toEqual([]);
    const intro = r.scenes!.scenes[0];
    expect(intro.frames).toBe(195);
    expect(intro.intro).toMatchObject({ brand: 'clip', clip: { from: 1.5 }, tagline: 'The systems behind the code.' });
    expect(buildEpisode(input({ branding: { intro: 'card' } }, {})).errors.join()).toMatch(/subtitle and props.topics/);
  });
  it('the logo lands when the ring is complete (clip 5.6 s), the lockup follows inside the scene', () => {
    const t = channelIntroTimes({ from: 1.5, frames: 195, durationS: 7.9 });
    expect(t.logo).toBe(123);
    expect(t.tagline + 16).toBeLessThan(195 - 20);         // the tagline is fully in ≥ 20 f before the cut
    expect(INTRO_MARK_SIZE).toBeLessThan(INTRO_RING.d);     // the mark sits inside the ring
  });
});

describe('Outro background: clip', () => {
  it('schema: orbs by default, clip on request', () => {
    const base = { title: 'T', actions: [{ icon: 'like', label: 'L', at: 'a' }, { icon: 'share', label: 'S', at: 'b' }, { icon: 'bell', label: 'B', at: 'c' }] };
    expect(OutroPropsSchema.parse(base).background).toBe('orbs');
    expect(OutroPropsSchema.parse({ ...base, background: 'clip' }).background).toBe('clip');
    expect(OutroPropsSchema.safeParse({ ...base, background: 'video' }).success).toBe(false);
  });
  it('the loop clip goes to the component only when it is on disk', () => {
    const on = buildEpisode(input({ branding: { intro: 'clip' } }, { introClip: INTRO_CLIP, outroClip: OUTRO_CLIP }, { background: 'clip' }));
    expect(on.errors).toEqual([]);
    expect(on.scenes!.scenes[1].custom!.props).toMatchObject({ bgClip: { durationS: 10 } });
    expect(on.scenes!.scenes[1].custom!.props.background).toBeUndefined();
    const off = buildEpisode(input({ branding: { intro: 'clip' } }, { introClip: INTRO_CLIP, outroClip: null }, { background: 'clip' }));
    expect(off.scenes!.scenes[1].custom!.props.bgClip).toBeUndefined();
    expect(off.warnings.join()).toMatch(/outro-loop.mp4 is missing/);
  });
  it('an Outro without `background` keeps its old props (EP02/EP03 render caches stay valid)', () => {
    const r = buildEpisode(input({ branding: { intro: 'clip' } }, { introClip: INTRO_CLIP }, {}));
    expect(Object.keys(r.scenes!.scenes[1].custom!.props).sort()).toEqual(['actions', 'channel', 'series', 'title']);
  });
});

describe('graph corner pills + bottom memory tag', () => {
  const g = { id: 'S03', type: 'graph' };
  it('takes up to two pills with at / until, and a bottom stamp', () => {
    expect(GraphSpecSchema.safeParse({ ...g, corner_pills: [{ text: 'EP 01', at: 'a', until: 'b' }, { text: 'Free PDF guide ↓', icon: 'doc', at: 'c', until: 'd' }] }).success).toBe(true);
    expect(GraphSpecSchema.safeParse({ ...g, corner_pills: [1, 2, 3].map(() => ({ text: 'x', at: 'a', until: 'b' })) }).success).toBe(false);
    expect(GraphSpecSchema.safeParse({ ...g, stamp: { text: 'decides who serves', at: 'a', place: 'bottom' } }).success).toBe(true);
  });
  it('a pill is in between at and until, gone after, and fits the right side', () => {
    const p = { text: 'Free PDF guide ↓', icon: 'doc' as const, at: 100, until: 300 };
    expect(cornerPillK(p, 90)).toBe(0);
    expect(cornerPillK(p, 200)).toBeCloseTo(1, 5);
    expect(cornerPillK(p, 320)).toBe(0);
    expect(1920 - CORNER_PILL.right - cornerPillWidth(p)).toBeGreaterThan(1200);   // stays in the right third
  });
});

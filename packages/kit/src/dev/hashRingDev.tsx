// TASK-020 dev preview: HashRing beats for S04/S05 → S06 → S07 → S09 on fixed frames (no episode build; frames are written by hand here,
// in an episode they come from narration words). Counts come from the simulation (dev/ringScenarios.ts).
import React from 'react';
import { Sequence } from 'remotion';
import { HashRing } from '../custom/HashRing';
import type { HashRingProps } from '../custom/hashRingModel';
import { CHAPTER_HUES } from '../theme/tokens';
import { DevStage } from './DevStage';
import { EP02_KEYS } from './ringScenarios';

const servers = (active4 = false, extra: Partial<HashRingProps['servers'][number]> = {}): HashRingProps['servers'] =>
  [1, 2, 3, 4].map((i) => ({ id: `s${i}`, label: `Server ${i}`, hashName: `Server: ${i}`, vnodes: 1, weight: 1, active: i < 4 || active4, at: 0, ...extra }));

/** S04 + S05: the line curls into the ring, servers land, keys land, two lookups, then every key is tagged */
export const DEV_RING_A: HashRingProps = {
  hue: CHAPTER_HUES['02'], servers: servers().map((s, i) => ({ ...s, at: 70 + i * 22 })), keys: EP02_KEYS, keysAt: 170, keyLabels: true, events: [],
  curl: { at: 10 }, arcsAt: 150, lookups: [{ key: 'a1', at: 250 }, { key: 'a7', at: 330 }], resolveAllAt: 410, bars: { at: 170, metric: 'keys' },
};
export const DEV_RING_A_FRAMES = 500;
/** S06: Server 3 crashes; ring vs mod N on the same 12 keys */
export const DEV_RING_B: HashRingProps = {
  hue: CHAPTER_HUES['03'], servers: servers(), keys: EP02_KEYS, keysAt: 0, keyLabels: true, events: [{ id: 'crash', at: 80, kind: 'crash', server: 's3' }],
  arcsAt: 0, lookups: [], bars: { at: 0, metric: 'keys' }, moved: { at: 70 }, modN: { at: 260, event: 'crash' },
};
export const DEV_RING_B_FRAMES = 340;
/** S07: Server 4 joins the three-server ring */
export const DEV_RING_C: HashRingProps = {
  hue: CHAPTER_HUES['03'], servers: servers(), keys: EP02_KEYS, keysAt: 0, keyLabels: true, events: [{ id: 'join', at: 70, kind: 'join', server: 's4' }],
  arcsAt: 0, lookups: [], bars: { at: 0, metric: 'keys' }, moved: { at: 60 }, modN: { at: 230, event: 'join' },
};
export const DEV_RING_C_FRAMES = 310;
/** S08 → S09: one point each (shares 48/19/33) → 8 points each → Server 3 weight 2 → Server 3 fails */
export const DEV_RING_D: HashRingProps = {
  hue: CHAPTER_HUES['04'], servers: servers(), keys: EP02_KEYS, keysAt: 0, keyLabels: false, arcsAt: 0, lookups: [], bars: { at: 0, metric: 'share' },
  events: [
    { id: 'vnodes', at: 90, kind: 'setVnodes', server: ['s1', 's2', 's3'], vnodes: 8 },
    { id: 'weight', at: 230, kind: 'setVnodes', server: 's3', vnodes: 8, weight: 2 },
    { id: 'crash', at: 370, kind: 'crash', server: 's3' },
  ],
};
export const DEV_RING_D_FRAMES = 540;

const SEGMENTS: Array<{ label: { no: string; title: string; sub: string }; note: string; props: HashRingProps; frames: number }> = [
  { label: { no: '02', title: 'The ring', sub: 'Lookup' }, note: 'S04 curl + S05 lookup · toy hash', props: DEV_RING_A, frames: DEV_RING_A_FRAMES },
  { label: { no: '03', title: 'Servers come and go', sub: 'A server leaves' }, note: 'S06 · ring vs mod N on the same 12 keys', props: DEV_RING_B, frames: DEV_RING_B_FRAMES },
  { label: { no: '03', title: 'Servers come and go', sub: 'A server joins' }, note: 'S07 · the new server takes one slice', props: DEV_RING_C, frames: DEV_RING_C_FRAMES },
  { label: { no: '04', title: 'Virtual nodes', sub: 'Many points each' }, note: 'S08 → S09 · share of the ring', props: DEV_RING_D, frames: DEV_RING_D_FRAMES },
];
export const DEV_HASHRING_FRAMES = SEGMENTS.reduce((a, s) => a + s.frames, 0);
export const DEV_HASHRING_STARTS = SEGMENTS.reduce<number[]>((a, s, i) => [...a, i ? a[i - 1] + SEGMENTS[i - 1].frames : 0], []);

export const DevHashRing: React.FC = () => (
  <>
    {SEGMENTS.map((s, i) => (
      <Sequence key={i} from={DEV_HASHRING_STARTS[i]} durationInFrames={s.frames} layout="none">
        <DevStage label={s.label}><HashRing sceneFrames={s.frames} props={s.props as unknown as Record<string, unknown>} /></DevStage>
      </Sequence>
    ))}
  </>
);

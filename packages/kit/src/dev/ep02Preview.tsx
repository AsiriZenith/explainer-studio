// TASK-021 dev preview: EP02 S04 → S09 in two variants ("A" Zones = pie, "B" Road = straight line that wraps), same narration, same sim, burned-in captions.
// Beats are anchored to ALIGNED WORDS (phrase → frame of its first word), never to hand-picked frames: the props JSON (scripts/ep02-preview-prep.mjs) carries each scene's words.
import React from 'react';
import { Sequence } from 'remotion';
import { SentenceCaptions } from '../captions/SentenceCaptions';
import type { TimedWord } from '../captions/cues';
import { HashRoad } from '../custom/HashRoad';
import { HashZones } from '../custom/HashZones';
import type { ZonesProps, ZonesServer } from '../custom/zonesModel';
import { CHAPTER_HUES } from '../theme/tokens';
import { DevStage } from './DevStage';
import { EP02_KEYS8 } from './ringScenarios';

export type PreviewScene = { id: string; start: number; frames: number; words: TimedWord[] };
export type PreviewProps = { variant: 'A' | 'B'; scenes: PreviewScene[]; total: number };

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9']+/g, '');
/** frame of the first word of `phrase` (k-th word of the phrase with `k`); the n-th occurrence with `nth`. Throws when the phrase is not in the narration. */
export const anchor = (words: TimedWord[], phrase: string, k = 0, nth = 0): number => {
  const ph = phrase.split(/\s+/).map(norm);
  let seen = 0;
  for (let i = 0; i + ph.length <= words.length; i++) {
    if (ph.every((p, j) => norm(words[i + j].w) === p)) { if (seen++ === nth) return words[i + k].f; }
  }
  throw new Error(`anchor: "${phrase}" not found in the narration`);
};

const servers = (ats: [number, number, number], s4 = false): ZonesServer[] =>
  [1, 2, 3, 4].map((i) => ({ id: `s${i}`, label: `Server ${i}`, hashName: `Server: ${i}`, hashSep: '.', vnodes: 1, weight: 1, active: i < 4 || s4, at: ats[i - 1] ?? 0 }));

export const sceneProps = (id: string, words: TimedWord[], variant: 'A' | 'B'): ZonesProps => {
  const F = (p: string, k = 0, nth = 0) => anchor(words, p, k, nth);
  const base = { keys: EP02_KEYS8, lookups: [] as ZonesProps['lookups'], events: [] as ZonesProps['events'] };
  switch (id) {
    case 'S04': {
      const noEdge = F('so there is no edge');
      return {
        ...base, hue: CHAPTER_HUES['02'], servers: servers([F('Server one lands'), F('Server two lands'), F('Server three lands')]),
        curl: { lineAt: F('Take the whole range'), at: F('Bend that line'), dur: 60, ...(variant === 'B' ? { unrollAt: noEdge + 6, unrollDur: 40 } : {}) },
        zeroOffAt: F('Server one lands') - 6,
        ...(variant === 'B' ? { wrap: { at: noEdge + 50, label: true } } : {}),
        pulses: [{ at: F('from zero'), seam: true }, { at: F('next to zero', 2), seam: true }, { at: F("hash each server's name"), label: true }, F('They are places on a ring'), F('only where they sit')],
      };
    }
    case 'S05':
      return {
        ...base, hue: CHAPTER_HUES['02'], servers: servers([0, 0, 0]), areasAt: F('So each server owns'), restAt: F('Every key that lands'),
        lookups: [{ key: 'a40', showAt: F('and it lands on the ring'), at: F('walk clockwise') }, { key: 'a35', at: F('and walk again') }, { key: 'a40', at: F('Ask for the same key') }],
        pulses: [{ at: F('Hash it'), label: true }, { at: F('from the previous server'), server: 's3' }, { at: F('up to itself'), server: 's1' }, F('the same answer')],
        ...(variant === 'B' ? { wrap: { at: 0 } } : {}),
      };
    case 'S06':
      return {
        ...base, hue: CHAPTER_HUES['03'], servers: servers([0, 0, 0]), areasAt: 0, restAt: 0,
        events: [{ id: 'crash', kind: 'crash', server: 's3', at: F('A server crashes'), pointAt: F('Its point disappears'), arcAt: F('Its arc does not vanish'), sweepAt: F('takes it over') }],
        counter: { at: F('Only those keys move'), event: 'crash', pulses: [F('three of eight'), F('Everyone else stayed put')] }, modN: { at: F('With mod N'), event: 'crash' },
        ...(variant === 'B' ? { wrap: { at: 0 } } : {}),
      };
    case 'S07':
      return {
        ...base, hue: CHAPTER_HUES['03'], servers: servers([0, 0, 0], false), areasAt: 0, restAt: 0,
        events: [{ id: 'join', kind: 'join', server: 's4', at: F('hashes to a point'), splitAt: F('splits it in two'), sweepAt: F('takes the slice') }],
        counter: { at: F('Here, two of eight'), event: 'join' }, modN: { at: F('With mod N'), event: 'join' }, chip: { at: F('one key in N'), text: '≈ 1 / N' },
        ...(variant === 'B' ? { wrap: { at: 0 } } : {}),
      };
    case 'S08':
      return {
        ...base, hue: CHAPTER_HUES['04'], servers: servers([0, 0, 0]), areasAt: F('the gaps between them'), pctAt: F('the gaps between them', 0) + 24,
        focus: [{ server: 's1', at: F('Here, Server 1 owns') }, { server: 's1', at: F('nearly half of the keys') }, { server: 's1', at: F('nearly half of the traffic') }, { server: 's2', at: F('Server 2 owns less') }, { server: 's2', at: F('so it sits mostly idle') }, { server: '*', at: F('does not spread them fairly') }],
        pulses: [F('land at random places')],
        ...(variant === 'B' ? { wrap: { at: 0 } } : {}),
      };
    case 'S09':
      return {
        ...base, hue: CHAPTER_HUES['04'], servers: servers([0, 0, 0]), areasAt: 0, barsAt: 0, names: false,
        events: [
          { id: 'vnodes', kind: 'setVnodes', server: ['s1', 's2', 's3'], vnodes: 4, at: F('give each server many points'), sweepAt: F('Now the ring is full') },
          { id: 'weight', kind: 'setVnodes', server: 's3', vnodes: 4, weight: 2, at: F('Give a bigger server'), sweepAt: F('twice the points') },
          { id: 'crash', kind: 'crash', server: 's3', at: F('when a server fails'), sweepAt: F('pass to different neighbors') },
        ],
        chip: { at: F('These are called virtual nodes'), text: 'virtual nodes', len: 100 },
        pulses: [{ at: F('It just appears many times'), server: 's1' }, { at: F('Each server is hashed many times'), server: 's2' }, { at: F('with a counter'), server: 's3' }, { at: F('The arcs average out'), bars: true }, F('dealing out many small slices'), { at: F('weighted round robin'), server: 's3' }],
        ...(variant === 'B' ? { wrap: { at: 0 } } : {}),
      };
    default: throw new Error(`no preview beats for ${id}`);
  }
};

const LABELS: Record<string, { no: string; title: string; sub: string }> = {
  S04: { no: '02', title: 'The ring', sub: 'Hash ring' },
  S05: { no: '02', title: 'The ring', sub: 'Lookup' },
  S06: { no: '03', title: 'Servers come and go', sub: 'A server crashes' },
  S07: { no: '03', title: 'Servers come and go', sub: 'A server joins' },
  S08: { no: '04', title: 'Virtual nodes', sub: 'Uneven arcs' },
  S09: { no: '04', title: 'Virtual nodes', sub: 'Many points each' },
};

export const Ep02Preview: React.FC<PreviewProps> = ({ variant, scenes }) => {
  const View = variant === 'A' ? HashZones : HashRoad;
  return (
    <>
      {scenes.map((s) => (
        <Sequence key={s.id} from={s.start} durationInFrames={s.frames} layout="none">
          <DevStage label={LABELS[s.id]}>
            <View sceneFrames={s.frames} props={sceneProps(s.id, s.words, variant) as unknown as Record<string, unknown>} />
            <SentenceCaptions words={s.words} options={{ until: s.frames }} />
          </DevStage>
        </Sequence>
      ))}
    </>
  );
};
export const EP02_PREVIEW_DEFAULTS: PreviewProps = { variant: 'A', scenes: [], total: 30 };

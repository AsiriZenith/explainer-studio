// Shorts motion kit (TASK-040): the fixed sound set of the shorts, under the voice. Soft whoosh on a transition, soft pop when a word or number
// appears, gentle click on a cut. One sound at a time: a pop or click too close to a stronger sound is left out, so the mix never gets busy.
import type { SfxPlacement } from '../audio/sfx';

export const SHORT_SFX = { transition: { sound: 'whoosh', volume: 0.34 }, reveal: { sound: 'pop', volume: 0.22 }, cut: { sound: 'tick', volume: 0.3 } } as const;
export const SFX_GAP = 8;
export type ShortSounds = { transitions?: number[]; reveals?: number[]; cuts?: number[] };

export const shortSfx = (s: ShortSounds): SfxPlacement[] => {
  const out: SfxPlacement[] = [];
  const add = (frames: number[] = [], kind: keyof typeof SHORT_SFX) => {
    for (const frame of [...frames].sort((a, b) => a - b)) {
      if (frame < 0 || out.some((x) => Math.abs(x.frame - frame) < SFX_GAP)) continue;
      out.push({ frame, ...SHORT_SFX[kind], rate: 1 });
    }
  };
  add(s.cuts, 'cut'); add(s.reveals, 'reveal'); add(s.transitions, 'transition');
  return out.sort((a, b) => a.frame - b.frame);
};

// Shorts motion kit (TASK-040): sizes of the kinetic big words. No React.
import { TALL_TEXT } from '../theme/tall';
import { interWidth, monoWidth } from '../theme/textWidth';

export type KineticLine = { text: string; at: number; huge?: boolean; /** code letters: a key, a command */ mono?: boolean; /** one colour name per word; missing = ink */ tones?: string[] };
export type KineticBlock = { lines: KineticLine[]; until: number };
export type WordBox = { cx: number; top: number; bottom: number; width: number };
export const WORDS = { max: 124, huge: 250, step: 1.08, stagger: 3, in: 14, out: 8 } as const;

/** font size of every line: as large as width and height allow; a `huge` line may be much larger */
export const kineticSizes = (lines: KineticLine[], box: WordBox): number[] => {
  const raw = lines.map((l) => Math.min(l.huge ? WORDS.huge : WORDS.max, box.width / (l.mono ? monoWidth(l.text, 1.02) : interWidth(l.text, 1.03, 700))));
  const k = Math.min(1, (box.bottom - box.top) / raw.reduce((n, s) => n + s * WORDS.step, 0));
  return raw.map((s) => Math.floor(s * k));
};
export const kineticProblems = (blocks: KineticBlock[], box: WordBox): string[] => {
  const out: string[] = [];
  blocks.forEach((b, i) => {
    const name = b.lines.map((l) => l.text).join(' / '), z = Math.min(...kineticSizes(b.lines, box));
    if (z < TALL_TEXT.key) out.push(`"${name}" fits only at ${z} px, big words need ${TALL_TEXT.key} px: shorten it`);
    if (b.lines.some((l) => l.at >= b.until)) out.push(`"${name}" goes (f${b.until}) before all of it has come`);
    if (i && b.lines[0].at < blocks[i - 1].until) out.push(`"${name}" (f${b.lines[0].at}) appears before the words before it have gone (f${blocks[i - 1].until})`);
  });
  return out;
};

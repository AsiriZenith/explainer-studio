// Sentence captions (WORKFLOW "Look, fonts, captions"): pure cue building from timed narration words.
// One cue = one sentence (or a half-sentence when it would need > 2 lines). Deterministic, no React.

export type TimedWord = { w: string; f: number };

export type Cue = {
  /** first frame visible */
  start: number;
  /** first frame hidden */
  end: number;
  words: TimedWord[];
  karaoke: boolean;
  text: string;
};

export type CueOptions = {
  /** max characters per cue (2 lines × ~46 chars of Inter 500 at 56px in 1500px) */
  maxChars?: number;
  /** cue appears this many frames before its first word */
  preroll?: number;
  /** a cue stays up until the next one starts, unless the pause is longer than this (then it ends at lastWord + linger) */
  maxGap?: number;
  linger?: number;
  /** sentences (exact text, punctuation included) that get karaoke word-fill */
  karaoke?: string[];
  /** scene/sequence end: no cue outlives it */
  until?: number;
};

const norm = (s: string) => s.replace(/[^\w']+/g, ' ').trim().toLowerCase();

const splitSentences = (words: TimedWord[]): TimedWord[][] => {
  const out: TimedWord[][] = [];
  let cur: TimedWord[] = [];
  for (const w of words) {
    cur.push(w);
    if (/[.?!]["”’)]?$/.test(w.w)) {
      out.push(cur);
      cur = [];
    }
  }
  if (cur.length) out.push(cur);
  return out;
};

const len = (ws: TimedWord[]) => ws.map((w) => w.w).join(' ').length;

/** Split a long sentence at the punctuation mark closest to its middle (else the middle word). */
const splitLong = (ws: TimedWord[], maxChars: number): TimedWord[][] => {
  if (len(ws) <= maxChars || ws.length < 4) return [ws];
  const total = len(ws);
  let best = -1;
  let bestD = Infinity;
  let acc = 0;
  for (let i = 0; i < ws.length - 1; i++) {
    acc += ws[i].w.length + 1;
    const punct = /[,;:—]$/.test(ws[i].w);
    const d = Math.abs(acc - total / 2) + (punct ? 0 : total);
    if (d < bestD) {
      bestD = d;
      best = i;
    }
  }
  return [...splitLong(ws.slice(0, best + 1), maxChars), ...splitLong(ws.slice(best + 1), maxChars)];
};

export const buildCues = (words: TimedWord[], o: CueOptions = {}): Cue[] => {
  const { maxChars = 84, preroll = 3, maxGap = 45, linger = 30, karaoke = [], until = Infinity } = o;
  const karaokeSet = new Set(karaoke.map(norm));
  const groups: Array<{ ws: TimedWord[]; karaoke: boolean }> = [];
  for (const s of splitSentences(words)) {
    const k = karaokeSet.has(norm(s.map((w) => w.w).join(' ')));
    for (const part of splitLong(s, maxChars)) groups.push({ ws: part, karaoke: k });
  }
  return groups.map((g, i) => {
    const start = Math.max(0, g.ws[0].f - preroll);
    const lastWord = g.ws[g.ws.length - 1].f;
    const next = groups[i + 1] ? Math.max(0, groups[i + 1].ws[0].f - preroll) : Infinity;
    const natural = lastWord + linger + 12; // ≈ last word spoken + linger
    const end = Math.min(until, next - natural > maxGap ? natural : Math.min(next, natural + maxGap));
    return { start, end, words: g.ws, karaoke: g.karaoke, text: g.ws.map((w) => w.w).join(' ') };
  });
};

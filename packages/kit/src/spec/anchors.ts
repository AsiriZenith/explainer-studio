// Word anchors → frames (TASK-008). Pure. A scene's timing comes ONLY from the forced alignment (build/alignment.json):
// an anchor names words in the scene's narration, never a frame number.
import type { Anchor } from './schema';

export type SceneWord = { w: string; /** scene-relative frame the word starts */ f: number; /** scene-relative frame it ends */ fEnd: number };

export type SimFact = { start: number; decision: number; arrival: number; done: number };

export type AnchorCtx = {
  sceneId: string;
  /** scene length in frames (anchor `scene_end`) */
  frames: number;
  words: SceneWord[];
  /** chapter-demote start frame (chapter-intro scenes only) */
  demoteAt?: number;
  /** wipe start frame (scenes with a mask-wipe out) */
  transitionOutAt?: number;
  /** request id / tag → facts; absent while requests themselves are being placed */
  sim?: Record<string, SimFact>;
  /** every resolution is logged here for build/timeline.md */
  log?: (label: string, anchor: string, frame: number, note?: string) => void;
};

export type ParsedAnchor =
  | { kind: 'reserved'; word: 'scene_start' | 'scene_end' | 'demote' | 'transition_out' | 'landings' | 'failures'; offset: number }
  | { kind: 'sim'; req: string; field: keyof SimFact; offset: number }
  | { kind: 'phrase'; phrase: string; occurrence: number; offset: number };

const RESERVED = ['scene_start', 'scene_end', 'demote', 'transition_out', 'landings', 'failures'] as const;

/** lowercase, curly → straight apostrophes, keep letters/digits/apostrophes only. Empty result = punctuation-only token. */
export const normToken = (s: string): string => s.toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z0-9']+/g, '');
export const normTokens = (s: string): string[] => s.split(/\s+/).map(normToken).filter(Boolean);

export const parseAnchor = (raw: Anchor): ParsedAnchor => {
  if (typeof raw !== 'string') {
    return { kind: 'phrase', phrase: raw.phrase, occurrence: raw.occurrence ?? 1, offset: raw.offset ?? 0 };
  }
  let s = raw.trim();
  let offset = 0;
  const at = /\s*@([+-]?\d+)$/.exec(s);
  if (at) {
    offset = parseInt(at[1], 10);
    s = s.slice(0, at.index).trim();
  }
  const sim = /^sim:([A-Za-z0-9]+)(?:[._](start|decision|arrival|done))([+-]\d+)?$/.exec(s);
  if (sim) return { kind: 'sim', req: sim[1], field: sim[2] as keyof SimFact, offset: offset + (sim[3] ? parseInt(sim[3], 10) : 0) };
  if (/^sim:/.test(s)) throw new Error(`bad sim anchor "${raw}" (use sim:<request id or tag>.<start|decision|arrival|done>[+-N], e.g. sim:report_done-14)`);
  const res = /^([a-z_]+)([+-]\d+)?$/.exec(s);
  if (res && (RESERVED as readonly string[]).includes(res[1])) {
    return { kind: 'reserved', word: res[1] as any, offset: offset + (res[2] ? parseInt(res[2], 10) : 0) };
  }
  return { kind: 'phrase', phrase: s, occurrence: 1, offset };
};

/** First and last word index of the n-th occurrence of `phrase` (normalised token match), or null. */
export const findPhraseSpan = (words: SceneWord[], phrase: string, occurrence = 1): { first: number; last: number } | null => {
  const want = normTokens(phrase);
  if (!want.length) return null;
  const have = words.map((w) => normToken(w.w));
  // words that normalise to '' (e.g. "—") are skipped on both sides
  const idx = have.map((t, i) => (t ? i : -1)).filter((i) => i >= 0);
  let seen = 0;
  for (let a = 0; a + want.length <= idx.length; a++) {
    if (want.every((t, k) => have[idx[a + k]] === t) && ++seen === occurrence) return { first: idx[a], last: idx[a + want.length - 1] };
  }
  return null;
};

/** Index of the first word of the n-th occurrence of `phrase` (normalised token match), or -1. */
export const findPhrase = (words: SceneWord[], phrase: string, occurrence = 1): number => findPhraseSpan(words, phrase, occurrence)?.first ?? -1;

export const countPhrase = (words: SceneWord[], phrase: string): number => {
  let n = 0;
  while (findPhrase(words, phrase, n + 1) >= 0) n++;
  return n;
};

const preview = (words: SceneWord[]) => words.map((w) => w.w).join(' ');

/** Resolve one anchor to a scene-relative frame. Throws a precise message (the build collects them). */
export const resolveAnchor = (raw: Anchor, ctx: AnchorCtx, label = ''): number => {
  const a = parseAnchor(raw);
  const shown = typeof raw === 'string' ? raw : JSON.stringify(raw);
  let frame: number;
  let note: string | undefined;
  if (a.kind === 'reserved') {
    switch (a.word) {
      case 'scene_start': frame = 0; break;
      case 'scene_end': frame = ctx.frames; break;
      case 'demote':
        if (ctx.demoteAt === undefined) throw new Error(`${ctx.sceneId}: anchor "demote" needs a chapter-intro scene (the first scene of its chapter)`);
        frame = ctx.demoteAt; break;
      case 'transition_out':
        if (ctx.transitionOutAt === undefined) throw new Error(`${ctx.sceneId}: anchor "transition_out" needs transition_out: mask-wipe`);
        frame = ctx.transitionOutAt; break;
      case 'landings': throw new Error(`${ctx.sceneId}: "landings" is only valid as an sfx anchor`);
      case 'failures': throw new Error(`${ctx.sceneId}: "failures" is only valid as an sfx anchor`);
    }
    frame += a.offset;
  } else if (a.kind === 'sim') {
    if (!ctx.sim) throw new Error(`${ctx.sceneId}: anchor "${shown}": a sim anchor cannot be used where the traffic itself is placed`);
    const f = ctx.sim[a.req];
    if (!f) throw new Error(`${ctx.sceneId}: anchor "${shown}": no request with id or tag "${a.req}" (known: ${Object.keys(ctx.sim).join(', ') || 'none'})`);
    frame = f[a.field] + a.offset;
  } else {
    if (!ctx.words.length) throw new Error(`${ctx.sceneId}: anchor "${shown}": this scene has no narration — use scene_start / scene_end or a sim anchor`);
    const i = findPhrase(ctx.words, a.phrase, a.occurrence);
    if (i < 0) {
      const n = countPhrase(ctx.words, a.phrase);
      throw new Error(
        n > 0
          ? `${ctx.sceneId}: anchor "${shown}": occurrence ${a.occurrence} requested but the phrase occurs ${n}×`
          : `${ctx.sceneId}: anchor "${shown}": phrase not found in the narration: "${preview(ctx.words)}"`,
      );
    }
    frame = ctx.words[i].f + a.offset;
    const n = countPhrase(ctx.words, a.phrase);
    note = `word "${ctx.words[i].w}"${n > 1 && a.occurrence === 1 && typeof raw === 'string' ? ` (first of ${n} matches)` : ''}`;
  }
  ctx.log?.(label, shown, frame, note);
  return frame;
};

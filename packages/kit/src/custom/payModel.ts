// PayRetry (TASK-041): the story of the short on one timeline: words, what the closing part shows, the checks, the sounds. Who is charged is decided in pay/model.ts. No React.
import { entriesAt, heldAt, keysAt, linesAt, ordersAt, phoneAt, simulate, type PayCmd, type PaySim, type PhoneState } from '../pay/model';
import { transitionFrames } from '../shorts/camera';
import { shortSfx } from '../shorts/sfx';
import { kineticProblems, type KineticBlock, type WordBox } from '../shorts/words';
import { SAFE_W, TALL } from '../theme/tall';
import type { OneTake } from '../spec/oneTake';
import type { ActivityWindow } from './timeline';

export type PayEvent =
  | PayCmd
  /** the marker over a "what if" part, there from its first to its last frame */
  | { kind: 'whatif'; at: number; until: number; text: string }
  /** a word that grows out of the app's key */
  | { kind: 'word'; at: number; until: number; text: string }
  /** the numbered tries beside the phone: taps from `at` on */
  | { kind: 'tries'; at: number; until: number; count: number }
  /** three short lines over the dimmed picture */
  | { kind: 'rule'; at: number; until: number; lines: Array<{ text: string; at: number; tones?: string[] }> }
  | { kind: 'calm'; at: number }
  | { kind: 'pill'; at: number; lines: [string, string] };
export type PayExpect = {
  charges?: Array<{ at: number; count: number }>;
  book?: Array<{ at: number; count: number }>;
  keys?: Array<{ at: number; count: number }>;
  orders?: Array<{ at: number; count: number }>;
  phone?: Array<{ at: number; is: PhoneState }>;
  attempts?: Array<{ at: number; from: number; count: number }>;
  /** the lines of the rule that are on screen */
  rule?: Array<{ at: number; lines: string[] }>;
};
export type PayRetryProps = { take: { start: number; total: number }; beats: number[]; events: PayEvent[]; words: KineticBlock[]; expect?: PayExpect };

const CX = TALL.w / 2;
export const WORD_BOX: WordBox = { cx: CX, top: 184, bottom: 316, width: SAFE_W };
/** the "What if…" marker: its middle, half its height and its line; all of it lies inside the safe area */
export const WHATIF = { y: 164, half: 32, line: 4 } as const;
/** under the marker the words have a little less room */
export const WHATIF_BOX: WordBox = { ...WORD_BOX, top: 210, bottom: 324 };
export const inWhatIf = (p: Pick<PayRetryProps, 'events'>, b: KineticBlock) => { const w = eventOf(p, 'whatif'); return !!w && b.lines[0].at >= w.at && b.lines[0].at < w.until; };
/** the three lines of the rule, one under the other */
export const RULE_BOXES: WordBox[] = [600, 850, 1100].map((y) => ({ cx: CX, top: y - 75, bottom: y + 75, width: SAFE_W }));

const CMDS: ReadonlySet<string> = new Set(['pay', 'key', 'request', 'timeout', 'reset', 'undo']);
export const simOf = (p: Pick<PayRetryProps, 'events'>): PaySim => simulate(p.events.filter((e): e is PayCmd => CMDS.has(e.kind)));
export const eventOf = <K extends PayEvent['kind']>(p: Pick<PayRetryProps, 'events'>, kind: K) => p.events.find((e): e is Extract<PayEvent, { kind: K }> => e.kind === kind);
/** every field of an event that is a time */
export const TIMES = ['at', 'until', 'join', 'enter', 'land', 'back', 'end', 'quiet', 'tag_at', 'name_at', 'label_at', 'key_at'] as const;
/** the same event with every time changed by `fn` */
export const mapTimes = <E extends Record<string, unknown>>(e: E, fn: (t: never, name: string) => number): E => ({
  ...e,
  ...Object.fromEntries(TIMES.filter((k) => e[k] !== undefined).map((k) => [k, fn(e[k] as never, k)])),
  ...(e.kind === 'rule' ? { lines: (e.lines as Array<{ at: never }>).map((l) => ({ ...l, at: fn(l.at, 'line') })) } : {}),
});

export const payProblems = (p: PayRetryProps, total: number): string[] => {
  const sim = simOf(p), out = [...sim.problems];
  for (const k of ['whatif', 'word', 'tries', 'rule', 'calm', 'pill'] as const) if (p.events.filter((e) => e.kind === k).length > 1) out.push(`only one "${k}" event`);
  if (sim.lines.some((x) => x.row > 1) || sim.entries.some((x) => x.row > 1)) out.push('the statement and the notebook have two lines, a third does not fit');
  if (sim.keys.length > 2) out.push('two different keys at most: there are two key colours');
  for (const e of p.events) if ('until' in e && e.until <= e.at) out.push(`"${e.kind}" ends (f${e.until}) before it begins (f${e.at})`);
  const word = eventOf(p, 'word'), pill = eventOf(p, 'pill'), rule = eventOf(p, 'rule');
  if (word && !heldAt(sim, word.at)) out.push(`"${word.text}" grows out of the key, but the app has no key at f${word.at}`);
  if (pill && pill.at >= total) out.push('the pill comes after the end');
  // everything in the band of the big words, one after the other
  const band = [...p.words, ...(word ? [{ lines: [{ text: word.text, at: word.at }], until: word.until }] : []), ...(pill ? [{ lines: [{ text: pill.lines[1], at: pill.at }], until: total }] : [])].sort((a, b) => a.lines[0].at - b.lines[0].at);
  out.push(...kineticProblems(band, WORD_BOX));
  out.push(...p.words.filter((b) => inWhatIf(p, b)).flatMap((b) => kineticProblems([b], WHATIF_BOX)));
  rule?.lines.forEach((l, i) => out.push(...kineticProblems([{ lines: [l], until: rule.until }], RULE_BOXES[i])));
  return out.map((m) => `PayRetry: ${m}`);
};

/** the story checks (`expect:`): what the picture shows on a frame */
export const checkPay = (p: PayRetryProps, ex: PayExpect): string[] => {
  const s = simOf(p), out: string[] = [];
  const count = (name: string, list: Array<{ at: number; count: number }> | undefined, of: (f: number) => number) => { for (const c of list ?? []) { const n = of(c.at); if (n !== c.count) out.push(`at f${c.at} there are ${n} ${name}, expected ${c.count}`); } };
  count('charges', ex.charges, (f) => linesAt(s, f).length);
  count('notebook entries', ex.book, (f) => entriesAt(s, f).length);
  count('different keys', ex.keys, (f) => keysAt(s, f).length);
  count('orders', ex.orders, (f) => ordersAt(s, f).length);
  for (const c of ex.phone ?? []) { const is = phoneAt(s, c.at).is; if (is !== c.is) out.push(`at f${c.at} the phone says "${is}", expected "${c.is}"`); }
  for (const c of ex.attempts ?? []) { const n = s.attempts.filter((a) => a.at >= c.from && a.write <= c.at).length; if (n !== c.count) out.push(`from f${c.from} to f${c.at} there are ${n} attempts, expected ${c.count}`); }
  const rule = eventOf(p, 'rule');
  for (const c of ex.rule ?? []) { const on = rule && c.at < rule.until ? rule.lines.filter((l) => l.at <= c.at).map((l) => l.text) : []; if (on.join(' / ') !== c.lines.join(' / ')) out.push(`at f${c.at} the rule says "${on.join(' / ')}", expected "${c.lines.join(' / ')}"`); }
  return out;
};

export const paySounds = (p: PayRetryProps) => {
  const s = simOf(p), rule = eventOf(p, 'rule');
  const at = (...k: PayEvent['kind'][]) => p.events.filter((e) => k.includes(e.kind)).map((e) => e.at);
  return shortSfx({
    transitions: [...transitionFrames(p.beats), ...s.resets.map((r) => r)],
    reveals: [...p.words.flatMap((b) => b.lines.map((l) => l.at)).filter((a) => a > 0), ...at('key', 'word', 'pill'), ...(rule?.lines.map((l) => l.at) ?? []), ...s.attempts.filter((a) => a.known).map((a) => a.write)],
    cuts: [...s.attempts.map((a) => a.at), ...s.lines.map((l) => l.at)],
  });
};

export const payWindows = (p: PayRetryProps, frames: number): ActivityWindow[] =>
  // the picture never rests (camera, breathing, background), so the whole take counts as moving
  [{ from: 0, to: Math.min(frames, p.take.total - p.take.start) }];

/** all scenes on one timeline (as PizzaShare); the sounds go to the scene they fall in */
export const payTake: OneTake = (parts, total) => {
  const all = parts.map((x) => ({ ...x, p: x.props as unknown as PayRetryProps }));
  const story: PayRetryProps = {
    take: { start: 0, total }, beats: parts.map((x) => x.start),
    events: all.flatMap((x) => x.p.events.map((e) => mapTimes(e as unknown as Record<string, unknown>, (t: number) => t + x.start) as unknown as PayEvent)),
    words: all.flatMap((x) => x.p.words.map((b) => ({ lines: b.lines.map((l) => ({ ...l, at: l.at + x.start })), until: b.until + x.start }))),
  };
  const problems = payProblems(story, total);
  if (!problems.length) for (const x of all) if (x.p.expect) for (const m of checkPay(story, Object.fromEntries(Object.entries(x.p.expect).map(([k, v]) => [k, v.map((c) => ({ ...c, at: c.at + x.start, ...('from' in c ? { from: c.from + x.start } : {}) }))])) as PayExpect)) problems.push(`${x.id}: ${m}`);
  const sounds = problems.length ? [] : paySounds(story);
  return {
    problems,
    props: (part) => ({ ...story, take: { start: part.start, total } }) as unknown as Record<string, unknown>,
    sfx: (part) => sounds.filter((c) => c.frame >= part.start && c.frame < part.start + part.frames).map((c) => ({ ...c, frame: c.frame - part.start })),
  };
};

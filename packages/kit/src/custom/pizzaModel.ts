// PizzaShare (TASK-040): the pure part. Events → when every thin slice changes its colour, the checks of the story, the sounds, one take. No React.
import { FINE, SERVERS, THIN, coarseFine, fineSpots, ownersOf, sharesOf } from '../pizza/model';
import { shortSfx } from '../shorts/sfx';
import { transitionFrames } from '../shorts/camera';
import { kineticProblems, type KineticBlock } from '../shorts/words';
import { SAFE, SAFE_W, TALL } from '../theme/tall';
import type { OneTake } from '../spec/oneTake';
import type { ActivityWindow } from './timeline';

export type PizzaEvent =
  | { kind: 'cut' | 'servers' | 'data' | 'overload' | 'recut' | 'spread' | 'even' | 'clock'; at: number }
  | { kind: 'fair'; at: number; spots: [number, number, number] }
  | { kind: 'luck'; at: number; big_at: number; rest_at: number; spots: [number, number, number] }
  | { kind: 'pill'; at: number; lines: [string, string] };
export type PizzaExpect = {
  shares?: Array<{ at: number; are: number[] }>;
  overload?: Array<{ at: number; server: string }>;
  fair?: Array<{ at: number; within: number }>;
  clock?: Array<{ at: number; ticks: number }>;
};
export type PizzaShareProps = { take: { start: number; total: number }; beats: number[]; events: PizzaEvent[]; words: KineticBlock[]; expect?: PizzaExpect };

export const WORD_BOX = { cx: TALL.w / 2, top: SAFE.y0 + 30, bottom: 470, width: SAFE_W } as const;
export const CLOCK_TICKS = 12;
export const MORPH = 34;

export const eventOf = <K extends PizzaEvent['kind']>(p: Pick<PizzaShareProps, 'events'>, kind: K) => p.events.find((e): e is Extract<PizzaEvent, { kind: K }> => e.kind === kind);
export const atOf = (p: Pick<PizzaShareProps, 'events'>, kind: PizzaEvent['kind']): number => eventOf(p, kind)?.at ?? Infinity;

/** a thin slice gets a new colour (owner null = plain pizza) from frame `at`, sweeping for `dur` frames */
export type Paint = { at: number; dur: number; owner: number | null };
export const paintsOf = (p: Pick<PizzaShareProps, 'events'>): Paint[][] => {
  const out: Paint[][] = Array.from({ length: FINE }, () => []);
  const paint = (i: number, at: number, dur: number, owner: number | null) => out[i].push({ at, dur, owner });
  const nth = (i: number, owners: number[]) => owners.slice(0, i).filter((o) => o === owners[i]).length;
  for (const e of p.events) {
    if (e.kind === 'fair') coarseFine(e.spots).forEach((o, i) => paint(i, e.at + i * 0.7, 6, o));
    if (e.kind === 'luck') {
      const owners = coarseFine(e.spots);
      owners.forEach((o, i) => { paint(i, e.at + 2, 10, null); paint(i, o === 0 ? e.big_at + nth(i, owners) * 0.5 : e.rest_at + nth(i, owners), 6, o); });
    }
    if (e.kind === 'recut') for (let i = 0; i < FINE; i++) paint(i, e.at + i * 0.3, 8, null);
    if (e.kind === 'spread') ownersOf(fineSpots(), FINE).forEach((o, i) => paint(i, e.at + i * 1.1, 8, o));
  }
  return out.map((x) => x.sort((a, b) => a.at - b.at));
};
/** what every thin slice shows at frame f (its last finished paint) */
export const ownersAt = (paints: Paint[][], f: number): Array<number | null> => paints.map((x) => [...x].reverse().find((q) => q.at + q.dur <= f)?.owner ?? null);
export const overloadedAt = (p: PizzaShareProps, paints: Paint[][], f: number): number | null => {
  if (f < atOf(p, 'overload') || f >= atOf(p, 'recut')) return null;
  const s = sharesOf(ownersAt(paints, f)), top = s.indexOf(Math.max(...s));
  return s[top] >= 8 ? top : null;
};

export const pizzaProblems = (p: PizzaShareProps, total: number): string[] => {
  const out: string[] = [], say = (m: string) => out.push(`PizzaShare: ${m}`);
  const order: PizzaEvent['kind'][] = ['cut', 'fair', 'luck', 'servers', 'data', 'overload', 'recut', 'spread', 'even', 'clock', 'pill'];
  for (const k of order) if (p.events.filter((e) => e.kind === k).length !== 1) say(`the story needs exactly one "${k}" event`);
  if (out.length) return out;
  order.slice(1).forEach((k, i) => { if (atOf(p, k) <= atOf(p, order[i])) say(`"${k}" (f${atOf(p, k)}) must come after "${order[i]}" (f${atOf(p, order[i])})`); });
  const luck = eventOf(p, 'luck')!;
  if (!(luck.at < luck.big_at && luck.big_at < luck.rest_at)) say('luck: at, big_at and rest_at must be in this order');
  for (const e of [eventOf(p, 'fair')!, luck]) if (new Set(e.spots).size !== 3 || e.spots.some((h) => h < 1 || h > 12)) say(`${e.kind}: three different spots from 1 to 12`);
  if (atOf(p, 'pill') >= total) say('the pill comes after the end');
  for (const m of kineticProblems(p.words, WORD_BOX)) say(m);
  return out;
};

/** the story checks (`expect:`): what the picture shows on a frame */
export const checkPizza = (p: PizzaShareProps, ex: PizzaExpect): string[] => {
  const paints = paintsOf(p), out: string[] = [];
  for (const c of ex.shares ?? []) { const s = sharesOf(ownersAt(paints, c.at)); if (s.join() !== c.are.join()) out.push(`at f${c.at} the shares are ${s.join(', ')}, expected ${c.are.join(', ')}`); }
  for (const c of ex.overload ?? []) { const o = overloadedAt(p, paints, c.at), name = o === null ? 'nobody' : SERVERS[o]; if (name !== c.server) out.push(`at f${c.at} the overloaded server is ${name}, expected ${c.server}`); }
  for (const c of ex.fair ?? []) {
    const owners = ownersAt(paints, c.at), s = sharesOf(owners), fair = 12 / 3;
    if (owners.some((o) => o === null) || s.some((v) => Math.abs(v - fair) > c.within)) out.push(`at f${c.at} the shares ${s.join(', ')} are not within ${c.within} of ${fair} each`);
  }
  for (const c of ex.clock ?? []) if (c.at < atOf(p, 'clock') + MORPH || c.ticks !== CLOCK_TICKS) out.push(`at f${c.at}: no clock with ${c.ticks} hour ticks (the clock has ${CLOCK_TICKS} and is ready at f${atOf(p, 'clock') + MORPH})`);
  return out;
};

export const pizzaSounds = (p: PizzaShareProps) => {
  const luck = eventOf(p, 'luck')!, recut = atOf(p, 'recut');
  return shortSfx({
    transitions: [...transitionFrames(p.beats), atOf(p, 'clock')],
    reveals: [...p.words.flatMap((b) => b.lines.map((l) => l.at)).filter((a) => a > 0), atOf(p, 'pill')],
    cuts: [atOf(p, 'cut'), luck.at + 4, recut, recut + THIN * 4, recut + THIN * 8],
  });
};

export const pizzaWindows = (p: PizzaShareProps, frames: number): ActivityWindow[] =>
  // the picture never rests (camera, bob, background), so the whole take counts as moving
  [{ from: 0, to: Math.min(frames, p.take.total - p.take.start) }];

/** all scenes on one timeline; every scene gets the whole story and knows where it begins. The sounds of the shorts set go to the scene they fall in. */
export const pizzaTake: OneTake = (parts, total) => {
  const all = parts.map((x) => ({ ...x, p: x.props as unknown as PizzaShareProps }));
  const shift = (e: PizzaEvent, by: number): PizzaEvent => ({ ...e, at: e.at + by, ...(e.kind === 'luck' ? { big_at: e.big_at + by, rest_at: e.rest_at + by } : {}) }) as PizzaEvent;
  const story: PizzaShareProps = {
    take: { start: 0, total }, beats: parts.map((x) => x.start),
    events: all.flatMap((x) => x.p.events.map((e) => shift(e, x.start))),
    words: all.flatMap((x) => x.p.words.map((b) => ({ lines: b.lines.map((l) => ({ ...l, at: l.at + x.start })), until: b.until + x.start }))),
  };
  const problems = pizzaProblems(story, total);
  if (!problems.length) for (const x of all) if (x.p.expect) for (const m of checkPizza(story, Object.fromEntries(Object.entries(x.p.expect).map(([k, v]) => [k, v.map((c) => ({ ...c, at: c.at + x.start }))])) as PizzaExpect)) problems.push(`${x.id}: ${m}`);
  const sounds = problems.length ? [] : pizzaSounds(story);
  return {
    problems,
    props: (part) => ({ ...story, take: { start: part.start, total } }) as unknown as Record<string, unknown>,
    sfx: (part) => sounds.filter((c) => c.frame >= part.start && c.frame < part.start + part.frames).map((c) => ({ ...c, frame: c.frame - part.start })),
  };
};

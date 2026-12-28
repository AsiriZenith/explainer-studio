// The everyday picture of EP06 (TASK-039): ordering a pizza by phone. Pure data: which frames, which screens; drawn by pizzaScene.tsx.
// Used alone (PizzaCall: S01, S03) and as the opening or closing picture of a ServiceMap scene (S06, S07, S09, S11). All frames are scene frames.
import { interWidth } from '../theme/textWidth';
import type { MemoryTag, NameChip } from './flowShared';
import type { CornerPill } from '../pills/CornerPills';
import type { ActivityWindow } from './timeline';

export type ShopItem = 'phone' | 'card' | 'oven' | 'driver';
export type PizzaScreen = 'order' | 'pick' | 'spin' | 'timeout' | 'paid' | 'call' | 'dead';
export type PizzaIcon = 'slice' | 'card' | 'receipt' | 'check' | 'handset' | 'cross';
export type PizzaView = {
  at: number; until?: number;
  /** the phone stands where it stands in ServiceMap; `big` = a close-up in the middle, which slides left at `slideAt` (with a shop: to its small place) */
  phone?: { at: number; big: boolean; slideAt?: number; pickAt?: number; screens: Array<{ at: number; screen: PizzaScreen }>; tapsAt: number[]; /** look here */ looksAt: number[] };
  /** both notices light up again */
  noticesLookAt: number[];
  notices: Array<{ at: number; text: string }>;
  oks: Array<{ at: number; text: string }>;
  shop?: {
    at: number; title: string; /** the shop alone, in the middle */ centre: boolean; darkAt?: number;
    stations: Array<{ item: ShopItem; at: number; lookAt?: number; brokenAt?: number }>;
    /** the paper list: the rows are order numbers; the ringed one is found at `hitAt` */
    list?: { at: number; rows: number[]; hit: number; hitAt: number };
    /** counter and kitchen: who knows about the order */
    rooms?: { at: number; counterAt: number; /** the counter answers */ askAt?: number; kitchenAt: number; /** the ticket, still between the two rooms */ newsAt?: number };
    /** every phone line taken by someone on hold */
    holds?: { at: number; count: number; every: number };
  };
  /** the call line between phone and shop; what is said travels on it */
  call?: { at: number; says: Array<{ at: number; text: string; icon?: PizzaIcon; back?: boolean }>; breaksAt?: number };
  maybes: Array<{ at: number; text: string; knows: boolean; out?: { at: number; text: string; pizzas: number } }>;
};
export type PizzaCallProps = PizzaView & { pills: CornerPill[]; tags: MemoryTag[]; chips: NameChip[] };

export const SAY_F = 30;
const fits = (t: string, size: number, max: number, what: string) => (interWidth(t, size, 700) > max ? [`${what} "${t}" is ${Math.round(interWidth(t, size, 700))} px wide, there is room for ${max}`] : []);
export const pizzaProblems = (p: PizzaView): string[] => [
  ...p.notices.flatMap((x) => fits(x.text, 56, 440, 'notice')), ...p.oks.flatMap((x) => fits(x.text, 40, 520, 'line')),
  ...p.maybes.flatMap((x) => [...fits(x.text, 44, 460, 'card'), ...(x.out ? fits(x.out.text, 36, 372, 'card result') : []), ...(x.out && x.out.at < x.at ? [`card "${x.text}": its result comes before the card`] : [])]),
  ...(p.notices.length > 2 ? ['at most two notices'] : []), ...(p.maybes.length > 2 ? ['at most two thought cards'] : []),
  ...(p.phone && [...p.phone.screens].some((s, i, a) => i > 0 && s.at < a[i - 1].at) ? ['phone screens must be in time order'] : []),
  ...(p.call && p.call.breaksAt !== undefined && p.call.says.some((s) => s.at + SAY_F > p.call!.breaksAt!) ? ['something is still travelling on the line when it goes dead'] : []),
  ...(p.shop?.list && !p.shop.list.rows.includes(p.shop.list.hit) ? [`order ${p.shop.list.hit} is not on the list`] : []),
];
/** every frame at which something appears or changes: all numbers under `at`, `until` and `…At` */
export const beatsOf = (v: unknown, key = ''): number[] => {
  if (typeof v === 'number') return key === 'at' || key === 'until' || key.endsWith('At') ? [v] : [];
  if (Array.isArray(v)) return v.flatMap((x) => beatsOf(x, key));
  return v && typeof v === 'object' ? Object.entries(v).flatMap(([k, x]) => beatsOf(x, k)) : [];
};
export const beatWindows = (v: unknown, d = 18): ActivityWindow[] => beatsOf(v).filter((t) => t >= 0 && t < 1e6).map((t) => ({ from: t, to: t + d }));
export const pizzaWindows = (p: PizzaView): ActivityWindow[] => [...beatWindows(p), ...(p.call?.says ?? []).map((s) => ({ from: s.at, to: s.at + SAY_F })), ...(p.phone?.screens ?? []).flatMap((s, i, a) => (s.screen === 'spin' ? [{ from: s.at, to: a[i + 1]?.at ?? s.at + 60 }] : [])), ...(p.shop?.holds ? [{ from: p.shop.holds.at, to: p.shop.holds.at + p.shop.holds.count * p.shop.holds.every }] : [])].sort((a, b) => a.from - b.from);

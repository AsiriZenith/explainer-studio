// RoutePlan (night lesson 1.3): a small town map, a shop, three vans, twelve stops, two of them at 10:00. A plan is three routes; whether it can work is
// computed from the routes (one van with both 10:00 stops = a clash), never declared. No React.
import { interWidth } from '../theme/textWidth';
import { bandProblems, type MemoryTag, type NameChip, type Pt } from './flowShared';
import type { ActivityWindow } from './timeline';

export type PlanKind = 'clash' | 'good';
export type RoutePanel = { name: string; seconds: number; askAt: number; at: number; plan: PlanKind; markAt: number };
export type RoutePlanProps = {
  shop: string; stopsAt: number; vansAt: number; morningAt: number; panels: RoutePanel[];
  /** a dial with a question mark under every map */ settings?: { at: number; values: number[] };
  /** one map only: the dial turns, then the routes change */ redo?: { from: number; to: number; turnAt: number; at: number; markAt: number };
  label?: string; tags: MemoryTag[]; chips: NameChip[];
};
export const MAP = { w: 1000, head: 92, h: 520, r: 20 } as const;
export const SHOP: Pt = { x: 500, y: 262 };
export const STOPS: Pt[] = [{ x: 105, y: 95 }, { x: 255, y: 62 }, { x: 390, y: 58 }, { x: 95, y: 262 }, { x: 255, y: 350 }, { x: 115, y: 440 }, { x: 405, y: 445 }, { x: 610, y: 62 }, { x: 760, y: 150 }, { x: 900, y: 75 }, { x: 640, y: 440 }, { x: 885, y: 405 }];
export const TEN = [0, 11];
export const PLANS: Record<PlanKind, number[][]> = { clash: [[2, 1, 7, 9], [4, 3, 0, 11], [6, 5, 10, 8]], good: [[2, 1, 0, 3], [4, 5, 6, 10], [7, 9, 8, 11]] };
/** the van that must be at two 10:00 stops, or -1 */
export const clashVan = (routes: number[][]) => routes.findIndex((r) => TEN.filter((t) => r.includes(t)).length > 1);
type Leg = { a: Pt; b: Pt; c: Pt };
export const legsOf = (route: number[]): Leg[] => { const pts = [SHOP, ...route.map((i) => STOPS[i])]; return pts.slice(1).map((b, i) => { const a = pts[i], dx = b.x - a.x, dy = b.y - a.y, k = Math.hypot(dx, dy) > 500 ? 0.2 : 0.1; return { a, b, c: { x: (a.x + b.x) / 2 + dy * k, y: (a.y + b.y) / 2 - dx * k } }; }); };
export const routePath = (route: number[]) => legsOf(route).map((l, i) => `${i ? '' : `M ${l.a.x} ${l.a.y} `}Q ${l.c.x.toFixed(1)} ${l.c.y.toFixed(1)} ${l.b.x} ${l.b.y}`).join(' ');
/** where a van is after `t` legs (0 = the shop) */
export const onRoute = (route: number[], t: number): Pt => { const L = legsOf(route), i = Math.min(L.length - 1, Math.max(0, Math.floor(t))), k = Math.min(1, Math.max(0, t - i)), l = L[i], q = 1 - k; return { x: q * q * l.a.x + 2 * q * k * l.c.x + k * k * l.b.x, y: q * q * l.a.y + 2 * q * k * l.c.y + k * k * l.b.y }; };
/** a drive from the shop to 10:00 */
export const DRIVE_F = 110;
export const DRAW_F = 34, SPLIT_F = 34, TIMER_MIN = 14;
/** map position: x, y, scale. One map stands large in the middle and moves to the left when the second comes; with a dial beside it, it stands left. */
export const BIG = { x: 300, y: 158, s: 1.32 }, HALF = [{ x: 96, y: 165, s: 0.84 }, { x: 984, y: 165, s: 0.84 }], SIDE = { x: 96, y: 168, s: 1.13 };
/** how much lower two maps stand while there are no dials under them */
export const LOW = 95;
export const routeProblems = (p: RoutePlanProps): string[] => {
  const out: string[] = [];
  if (p.redo && p.panels.length > 1) out.push('redo needs one map only');
  if (p.settings && p.settings.values.length !== p.panels.length) out.push('settings: one value per map');
  p.panels.forEach((x, i) => {
    if (interWidth(x.name, 44, 700) > 560) out.push(`"${x.name}" does not fit over its map: shorten it`);
    if (x.at < x.askAt + TIMER_MIN) out.push(`map ${i + 1}: the plan comes before the timer has counted`);
    if (x.markAt < x.at + DRAW_F) out.push(`map ${i + 1}: the mark comes before the routes are drawn`);
    if (i && x.askAt < p.panels[0].markAt + 30) out.push('the second map comes before the first result can be read');
  });
  if (p.redo && (p.redo.at < p.redo.turnAt + 10 || p.redo.markAt < p.redo.at + DRAW_F)) out.push('redo: first the dial, then the new routes, then the mark');
  if (p.settings && p.settings.at < p.panels.at(-1)!.markAt) out.push('the settings come before the last result');
  return [...out, ...bandProblems('RoutePlan', p.tags, p.chips)];
};
export const routeWindows = (p: RoutePlanProps): ActivityWindow[] => [
  { from: 0, to: 18 }, { from: p.vansAt, to: p.vansAt + 40 }, { from: p.stopsAt, to: p.stopsAt + 60 }, { from: p.morningAt, to: p.morningAt + 24 },
  ...p.panels.flatMap((x) => [{ from: x.askAt, to: x.at + DRAW_F }, { from: x.at + DRAW_F, to: x.at + DRAW_F + DRIVE_F }, { from: x.markAt, to: x.markAt + 40 }]),
  ...(p.settings ? [{ from: p.settings.at, to: p.settings.at + 30 }] : []), ...(p.redo ? [{ from: p.redo.turnAt, to: p.redo.turnAt + 30 }, { from: p.redo.at, to: p.redo.at + DRAW_F + 60 }, { from: p.redo.markAt, to: p.redo.markAt + 20 }] : []),
  ...p.tags.map((t) => ({ from: t.at, to: t.at + 34 })), ...p.chips.map((c) => ({ from: c.at, to: c.at + 14 })),
];

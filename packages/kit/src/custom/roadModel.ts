// RoadMap (TASK-A04): the course as a road with 10 stops, 0 to 9. Resolved props, places, fit checks, activity windows. No React.
import { interWidth, wrapInter } from '../theme/textWidth';
import { bandProblems, type MemoryTag, type NameChip } from './flowShared';
import { freeArea } from './whiteArea';
import type { ActivityWindow } from './timeline';

export type RoadMapProps = { stops: string[]; lit: Array<{ stop: number; at: number }>; current?: { stop: number; at: number; text: string }; skip?: { stop: number; at: number; text: string }; pulses: number[]; tags: MemoryTag[]; chips: NameChip[] };
export const STOPS = 10;
/** two rows of five; the second one runs back from right to left, like a real road */
export const ROAD = { x0: 236, dx: 362, r: 48, gapY: 360, name: 42, line: 50, nameW: 330, /** beside the bend */ bendW: 240, nameY: 84, here: 36, wide: 58 } as const;
const HALF = ROAD.gapY / 2, ROW = 4 * ROAD.dx, ARC = Math.PI * HALF;
export const ROAD_LENGTH = 2 * ROW + ARC;

export const roadLayout = (p: Pick<RoadMapProps, 'stops' | 'tags' | 'chips'>) => {
  const area = freeArea(p), top = Math.round((area.top + area.bottom) / 2 - (ROAD.gapY + 2 * ROAD.nameY + ROAD.line - 92) / 2) + 34;
  const at = (i: number) => (i < 5 ? { x: ROAD.x0 + i * ROAD.dx, y: top } : { x: ROAD.x0 + (9 - i) * ROAD.dx, y: top + ROAD.gapY });
  const right = ROAD.x0 + ROW, bottom = top + ROAD.gapY;
  return {
    top, bottom, path: `M ${ROAD.x0} ${top} L ${right} ${top} A ${HALF} ${HALF} 0 0 1 ${right} ${bottom} L ${ROAD.x0} ${bottom}`,
    stops: p.stops.map((name, i) => ({ ...at(i), name, lines: wrapInter(name, ROAD.name, i === 4 ? ROAD.bendW : ROAD.nameW, 600), /** how far along the road, in px */ d: i < 5 ? i * ROAD.dx : ROW + ARC + (i - 5) * ROAD.dx })),
  };
};
/** the frame a stop lights up (Infinity: never in this scene) */
export const litAt = (p: RoadMapProps, stop: number) => p.lit.find((x) => x.stop === stop)?.at ?? Infinity;

export const roadProblems = (p: RoadMapProps): string[] => {
  const out: string[] = [], l = roadLayout(p);
  if (p.stops.length !== STOPS) out.push(`the road has ${STOPS} stops (0 to 9), not ${p.stops.length}`);
  l.stops.forEach((s, i) => { if (s.lines.length > 2 || s.lines.some((t) => interWidth(t, ROAD.name, 600) > ROAD.nameW)) out.push(`stop ${i} "${s.name}" does not fit on two lines: shorten it`); });
  p.lit.forEach((x, i) => {
    if (p.lit.findIndex((y) => y.stop === x.stop) !== i) out.push(`stop ${x.stop} lights up twice`);
    if (i && (x.at < p.lit[i - 1].at || x.stop < p.lit[i - 1].stop)) out.push(`stop ${x.stop} (f${x.at}) lights up out of order, after stop ${p.lit[i - 1].stop} (f${p.lit[i - 1].at})`);
  });
  if (p.skip && (p.skip.stop < 1 || p.skip.stop > 8 || p.skip.stop === 4 || p.skip.stop === 5)) out.push(`skip: stop ${p.skip.stop} has no neighbours on both sides in its row (1–3 and 6–8 do)`);
  return [...out, ...bandProblems('RoadMap', p.tags, p.chips)];
};
export const ROAD_PULSE_F = 40;
export const roadWindows = (p: RoadMapProps): ActivityWindow[] => [
  { from: 0, to: 30 }, ...p.lit.map((x) => ({ from: x.at, to: x.at + 22 })), ...(p.current ? [{ from: p.current.at, to: p.current.at + 16 }] : []), ...(p.skip ? [{ from: p.skip.at, to: p.skip.at + 30 }] : []),
  ...p.pulses.map((a) => ({ from: a, to: a + ROAD_PULSE_F })), ...p.tags.map((t) => ({ from: t.at, to: t.at + 34 })), ...p.chips.map((c) => ({ from: c.at, to: c.at + 14 })),
];

// CarStory (TASK-A04): Claude is the engine, the app is the car around it. Resolved props, places, fit checks, activity windows. No React.
import { interWidth } from '../theme/textWidth';
import { bandProblems, type MemoryTag, type NameChip } from './flowShared';
import type { ActivityWindow } from './timeline';

export const CAR_PARTS = ['steering', 'wheels', 'gauge', 'test', 'brakes'] as const;
export type CarPartId = (typeof CAR_PARTS)[number];
export type CarPart = { part: CarPartId; /** the everyday name */ label: string; /** its name in the app */ name: string; at: number; nameAt: number };
export type CarStoryProps = { engine: { label: string; name: string; at: number }; bodyAt: number; parts: CarPart[]; pulses: number[]; missing?: { part: CarPartId; text: string; at: number }; tags: MemoryTag[]; chips: NameChip[] };

/** everything stands on one ground line; the engine is alone in the middle first, then it moves to its place under the hood */
export const CAR = { ground: 745, engine: { x: 1402, y: 533, from: { x: 960, y: 621, s: 2.25 } }, rear: 610, front: 1235, wheelY: 663, wheelR: 82, moveF: 34 } as const;
/** the sign with the name of a part: centre, and the end of its line at the part */
export const PLATE = { name: 46, label: 38, padX: 24, h: 116, min: 190 } as const;
export const PLATES: Record<CarPartId | 'engine', { x: number; y: number; to: { x: number; y: number }; maxW: number }> = {
  steering: { x: 905, y: 212, to: { x: 985, y: 392 }, maxW: 420 },
  gauge: { x: 400, y: 330, to: { x: 505, y: 494 }, maxW: 420 },
  engine: { x: 1425, y: 318, to: { x: 1416, y: 474 }, maxW: 330 },
  test: { x: 1690, y: 398, to: { x: 1690, y: 486 }, maxW: 268 },
  wheels: { x: 610, y: 812, to: { x: 610, y: 748 }, maxW: 420 },
  brakes: { x: 1235, y: 812, to: { x: 1235, y: 748 }, maxW: 420 },
};
export const plateW = (label: string, name: string) => Math.max(PLATE.min, Math.ceil(Math.max(interWidth(name, PLATE.name, 700), interWidth(label, PLATE.label, 500))) + 2 * PLATE.padX);

export const carProblems = (p: CarStoryProps): string[] => {
  const out: string[] = [];
  const fit = (id: CarPartId | 'engine', label: string, name: string) => { if (plateW(label, name) > PLATES[id].maxW) out.push(`the sign "${name} / ${label}" is ${plateW(label, name)} px wide, ${PLATES[id].maxW} px fit: shorten it`); };
  fit('engine', p.engine.label, p.engine.name);
  p.parts.forEach((x, i) => {
    fit(x.part, x.label, x.name);
    if (p.parts.findIndex((y) => y.part === x.part) !== i) out.push(`${x.part} is there twice`);
    if (x.nameAt < x.at) out.push(`${x.part}: its name (f${x.nameAt}) comes before the part (f${x.at})`);
    if (x.at < p.bodyAt) out.push(`${x.part} (f${x.at}) comes before the car (f${p.bodyAt})`);
    if (i && x.at <= p.parts[i - 1].at) out.push(`${x.part} (f${x.at}) does not come after ${p.parts[i - 1].part} (f${p.parts[i - 1].at})`);
  });
  if (p.missing) {
    const x = p.parts.find((y) => y.part === p.missing!.part);
    if (!x) out.push(`missing: ${p.missing.part} is not one of the parts`);
    else if (p.missing.at < x.nameAt) out.push(`missing: ${p.missing.part} fails (f${p.missing.at}) before it has its name (f${x.nameAt})`);
    fit(p.missing.part, p.missing.text, x?.name ?? '');
  }
  return [...out, ...bandProblems('CarStory', p.tags, p.chips)];
};
export const ENGINE_PULSE_F = 40;
export const carWindows = (p: CarStoryProps): ActivityWindow[] => [
  { from: 0, to: 18 }, { from: p.engine.at, to: p.engine.at + 16 }, { from: p.bodyAt, to: p.bodyAt + CAR.moveF + 20 },
  ...p.parts.flatMap((x) => [{ from: x.at, to: x.at + 20 }, { from: x.nameAt, to: x.nameAt + 16 }]), ...p.pulses.map((a) => ({ from: a, to: a + ENGINE_PULSE_F })),
  ...(p.missing ? [{ from: p.missing.at, to: p.missing.at + 16 }] : []), ...p.tags.map((t) => ({ from: t.at, to: t.at + 34 })), ...p.chips.map((c) => ({ from: c.at, to: c.at + 14 })),
];

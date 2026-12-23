// FactCard (TASK-A04): facts that can change, with their date: a title, up to four numbers, up to three lines below. Resolved props, places, fit checks, windows. No React.
import { interWidth } from '../theme/textWidth';
import type { ActivityWindow } from './timeline';

export type FactCardProps = { eyebrow: string; title: string; titleAt: number; date: { text: string; at: number }; facts: Array<{ value: string; label: string; at: number }>; notes: Array<{ text: string; at: number; strong: boolean }>; pulses: Array<{ note: number; at: number }> };
export const FACT = { x: 96, w: 1728, top: 150, head: 176, eyebrow: 38, title: 60, date: 42, tileY: 356, tileH: 216, gap: 24, value: 96, label: 38, noteY: 602, noteH: 96, noteGap: 18, note: 44, strong: 50, padX: 40 } as const;
export const dateW = (t: string) => interWidth(t, FACT.date, 700) + 56;
export const tileW = (n: number) => (FACT.w - FACT.gap * (n - 1)) / n;
/** the largest size at which every value fits its tile (one size for all of them) */
export const valueSize = (p: FactCardProps) => Math.min(FACT.value, ...p.facts.map((x) => (FACT.value * (tileW(p.facts.length) - 48)) / interWidth(x.value, FACT.value, 700)));
export const factProblems = (p: FactCardProps): string[] => {
  const out: string[] = [], w = tileW(p.facts.length);
  if (interWidth(p.title, FACT.title, 700) > FACT.w - 2 * FACT.padX) out.push(`the title "${p.title}" does not fit on one line: shorten it`);
  if (interWidth(p.eyebrow, FACT.eyebrow, 600) + dateW(p.date.text) > FACT.w - 2 * FACT.padX - 40) out.push('the small line and the date do not fit beside each other');
  if (valueSize(p) < 64) out.push('a number is too long for its box: shorten it');
  p.facts.forEach((x, i) => { if (interWidth(x.label, FACT.label, 600) > w - 40) out.push(`"${x.label}" is wider than its box (${Math.round(w - 40)} px): shorten it`); if (i && x.at < p.facts[i - 1].at) out.push(`"${x.value} ${x.label}" comes before the fact in front of it`); });
  p.notes.forEach((x, i) => { if (interWidth(x.text, x.strong ? FACT.strong : FACT.note, 600) > FACT.w - 2 * FACT.padX) out.push(`"${x.text}" does not fit on one line: shorten it`); if (i && x.at <= p.notes[i - 1].at) out.push(`"${x.text}" comes before the line above it`); });
  for (const x of p.pulses) if (!p.notes[x.note - 1]) out.push(`pulse: there is no line ${x.note}`); else if (x.at < p.notes[x.note - 1].at) out.push(`pulse: line ${x.note} is not there yet at f${x.at}`);
  return out;
};
export const FACT_PULSE_F = 48;
export const factWindows = (p: FactCardProps): ActivityWindow[] => [{ from: 0, to: 16 }, { from: p.titleAt, to: p.titleAt + 16 }, { from: p.date.at, to: p.date.at + 16 }, ...p.facts.map((x) => ({ from: x.at, to: x.at + 16 })), ...p.notes.map((x) => ({ from: x.at, to: x.at + 16 })), ...p.pulses.map((x) => ({ from: x.at, to: x.at + FACT_PULSE_F }))];

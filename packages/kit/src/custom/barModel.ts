// BarList (TASK-A04): up to 8 named bars that grow on their words, then some of them stay lit with their sum. Resolved props, places, checks, activity windows. No React.
import { interWidth } from '../theme/textWidth';
import { bandProblems, type MemoryTag, type NameChip } from './flowShared';
import { freeArea } from './whiteArea';
import type { ActivityWindow } from './timeline';

export type BarListProps = { title?: string; rows: Array<{ label: string; value: number; at: number }>; unit: string; /** bigger bars and words, for two to four rows */ large?: boolean; keep?: { rows: number[]; at: number; text: string; textAt: number }; tags: MemoryTag[]; chips: NameChip[] };
export const BARS = { x: 130, labelW: 430, size: 42, h: 50, maxRow: 94, barX: 590, barW: 800, value: 42, sumX: 1610, sum: 96, titleH: 66 } as const;
/** the same picture for a few rows only: it fills the frame; there is no room for `keep` */
export const BARS_LARGE = { ...BARS, x: 96, labelW: 560, size: 54, h: 104, maxRow: 158, barX: 690, barW: 880, value: 64, titleH: 104 } as const;
export const barSizes = (p: Pick<BarListProps, 'large'>) => (p.large ? BARS_LARGE : BARS);
export const barLayout = (p: BarListProps) => {
  const S = barSizes(p), area = freeArea(p), head = p.title ? S.titleH : 0, rowH = Math.min(S.maxRow, (area.bottom - area.top - head) / p.rows.length), top = (area.top + head + area.bottom - rowH * p.rows.length) / 2, max = Math.max(...p.rows.map((r) => r.value));
  return { rowH, titleY: top - S.titleH, rows: p.rows.map((r, i) => ({ ...r, y: top + rowH * (i + 0.5), w: (S.barW * r.value) / max })) };
};
export const keptSum = (p: BarListProps) => (p.keep?.rows ?? []).reduce((s, i) => s + (p.rows[i - 1]?.value ?? 0), 0);
export const barProblems = (p: BarListProps, expect?: { sum?: number; kept?: number }): string[] => {
  const S = barSizes(p), out: string[] = [], sum = p.rows.reduce((s, r) => s + r.value, 0);
  p.rows.forEach((r, i) => {
    if (interWidth(r.label, S.size, 600) > S.labelW) out.push(`"${r.label}" is wider than ${S.labelW} px: shorten it`);
    if (i && r.at <= p.rows[i - 1].at) out.push(`"${r.label}" (f${r.at}) does not come after "${p.rows[i - 1].label}" (f${p.rows[i - 1].at})`);
  });
  if (p.title && interWidth(p.title, S.size, 600) > (p.large ? 1728 : 1200)) out.push(`title "${p.title}" is too long: shorten it`);
  if (p.large && (p.rows.length > 4 || p.keep)) out.push('large is for two to four rows without keep');
  if (p.keep) {
    for (const i of p.keep.rows) if (!p.rows[i - 1]) out.push(`keep: there is no row ${i}`); else if (p.keep.at <= p.rows[i - 1].at) out.push(`keep (f${p.keep.at}) comes before row ${i} (f${p.rows[i - 1].at})`);
    if (interWidth(p.keep.text, 38, 600) > 330) out.push(`keep: "${p.keep.text}" is too wide: shorten it`);
  }
  if (expect?.sum !== undefined && expect.sum !== sum) out.push(`expect sum: ${expect.sum}, the rows add up to ${sum}`);
  if (expect?.kept !== undefined && expect.kept !== keptSum(p)) out.push(`expect kept: ${expect.kept}, the kept rows add up to ${keptSum(p)}`);
  return [...out, ...bandProblems('BarList', p.tags, p.chips)];
};
export const barWindows = (p: BarListProps): ActivityWindow[] => [
  ...p.rows.map((r) => ({ from: r.at, to: r.at + 26 })), ...(p.keep ? [{ from: p.keep.at, to: p.keep.at + 18 }, { from: p.keep.textAt, to: p.keep.textAt + 18 }] : []),
  ...p.tags.map((t) => ({ from: t.at, to: t.at + 34 })), ...p.chips.map((c) => ({ from: c.at, to: c.at + 14 })),
];

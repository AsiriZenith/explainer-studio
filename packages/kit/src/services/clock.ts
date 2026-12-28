// Clocks (TASK-039, EP06 S12): what a machine writes in its log is the TRUE time plus the error of its own clock. Pure.
import type { Svc } from './simulate';
export type LogLine = { id: string; service: Svc; text: string; /** the correct time, seconds of the day */ true: number };
export const hms = (s: number): string => [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60].map((v, i) => (i ? String(v).padStart(2, '0') : String(v))).join(':');
export const secs = (t: string): number => t.split(':').reduce((a, v) => a * 60 + Number(v), 0);
export type Skews = Partial<Record<Svc, number>>;
/** the log as it is read: every line with the time its machine wrote, sorted by that time */
export const readLog = (lines: LogLine[], skew: Skews): Array<LogLine & { shown: number }> => lines.map((l) => ({ ...l, shown: l.true + (skew[l.service] ?? 0) })).sort((a, b) => a.shown - b.shown);

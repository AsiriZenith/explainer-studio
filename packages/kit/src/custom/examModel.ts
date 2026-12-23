// ExamCard and LessonCard (TASK-A01): resolved props, fit, activity windows. No React.
import { wrapInter, interWidth } from '../theme/textWidth';
import type { ActivityWindow } from './timeline';

export type ExamOption = { key: string; text: string; at: number; /** why it is wrong (≤ 2 lines), on its own word */ reason?: { text: string; at: number } };
export type ExamCardProps = { eyebrow: string; question: string; options: ExamOption[]; correct: string; answerAt: number; cueText: string };
export const EXAM = { x: 96, w: 1728, top: 140, qSize: 46, qLine: 56, pad: 40, eyebrow: 52, optSize: 40, optLine: 46, reasonSize: 34, reasonLine: 44, reasonX: 1010, gaps: { 3: 20, 4: 14 }, bottom: 900, cueY: 922, minRow: 100, textX: 124 } as const;

export const examLayout = (p: ExamCardProps) => {
  const q = wrapInter(p.question, EXAM.qSize, EXAM.w - 2 * EXAM.pad, 600);
  const qH = EXAM.pad * 1.5 + EXAM.eyebrow + q.length * EXAM.qLine;
  const o = p.options.map((x) => ({ text: wrapInter(x.text, EXAM.optSize, EXAM.reasonX - EXAM.textX - 40, 600), reason: x.reason ? wrapInter(x.reason.text, EXAM.reasonSize, EXAM.w - EXAM.reasonX - 36, 500) : [] }));
  const gap = p.options.length > 3 ? EXAM.gaps[4] : EXAM.gaps[3], y0 = EXAM.top + qH + 24, rowH = Math.min(136, (EXAM.bottom - y0 - gap * (p.options.length - 1)) / p.options.length);
  return { q, qH, o, y0, rowH, gap };
};
export const examProblems = (p: ExamCardProps): string[] => {
  const out: string[] = [], l = examLayout(p);
  if (l.q.length > 3) out.push(`the question needs ${l.q.length} lines, 3 fit: shorten it`);
  if (!p.options.some((o) => o.key === p.correct)) out.push(`correct: there is no option ${p.correct}`);
  p.options.forEach((o, i) => {
    if (o.key === p.correct ? !!o.reason : !o.reason) out.push(o.key === p.correct ? `option ${o.key} is the right one: the reasons belong to the wrong options` : `option ${o.key} is wrong: give it a short reason`);
    if (l.o[i].text.length > 2) out.push(`option ${o.key} needs ${l.o[i].text.length} lines, 2 fit: shorten it`);
    if (l.o[i].reason.length > 2) out.push(`the reason of option ${o.key} needs ${l.o[i].reason.length} lines, 2 fit: shorten it`);
    if (i && o.at <= p.options[i - 1].at) out.push(`option ${o.key} (f${o.at}) does not come after option ${p.options[i - 1].key} (f${p.options[i - 1].at})`);
    if (o.at >= p.answerAt) out.push(`the answer (f${p.answerAt}) comes before option ${o.key} (f${o.at})`);
    if (o.reason && o.reason.at < p.answerAt) out.push(`the reason of option ${o.key} (f${o.reason.at}) gives the answer away (f${p.answerAt})`);
  });
  if (l.rowH < EXAM.minRow) out.push('the options do not fit below the question: shorten the question');
  return out;
};
export const examWindows = (p: ExamCardProps): ActivityWindow[] => [{ from: 0, to: 16 }, ...p.options.flatMap((o) => [{ from: o.at, to: o.at + 14 }, ...(o.reason ? [{ from: o.reason.at, to: o.reason.at + 14 }] : [])]), { from: p.answerAt, to: p.answerAt + 20 }];

export type LessonCardProps = { title: string; module: { no: number; name: string } };
export const LESSON_CARD_FRAMES = 120;
export const LESSON = { w: 1600, sizes: [140, 128, 116, 104, 92] } as const;
/** the largest size at which the title fits on at most two lines */
export const lessonTitle = (title: string): { size: number; lines: string[] } | null => {
  for (const max of [1, 2]) for (const size of LESSON.sizes) { const lines = wrapInter(title, size, LESSON.w, 700); if (lines.length <= max && lines.every((l) => interWidth(l, size, 700) <= LESSON.w) && (max === 2 || size >= 116)) return { size, lines }; }
  return null;
};
export const lessonProblems = (p: LessonCardProps): string[] => (lessonTitle(p.title) ? [] : [`the lesson title "${p.title}" does not fit on two lines: shorten it`]);

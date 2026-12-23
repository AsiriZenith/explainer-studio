// LessonCard (TASK-A01): the silent title card of a lesson on the `glow` stage. Module line, title, one orange line. No logo, no sting.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, FONT, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { LESSON, lessonProblems, lessonTitle, type LessonCardProps } from './examModel';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = () => [{ from: 0, to: 46 }];

export const LessonCard: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as LessonCardProps;
  const f = useCurrentFrame();
  const c = usePalette();
  const t = lessonTitle(p.title);
  if (!t) throw new Error(`LessonCard: ${lessonProblems(p).join('; ')}`);
  const mod = ramp(f, 4, 16, EASE.out), line = ramp(f, 26, 20, EASE.out);
  return (
    <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: FONT.sans, color: c.ink }}>
      <div style={{ fontSize: 48, fontWeight: 600, color: c.activeText, whiteSpace: 'nowrap', opacity: mod, transform: `translateY(${((1 - mod) * 14).toFixed(2)}px)` }}>Module {p.module.no} · {p.module.name}</div>
      <div style={{ width: LESSON.w, marginTop: 34, textAlign: 'center', fontSize: t.size, fontWeight: 700, lineHeight: 1.12, letterSpacing: '-0.02em' }}>
        {t.lines.map((l, i) => { const k = ramp(f, 10 + i * 6, 18, EASE.out); return <div key={i} style={{ whiteSpace: 'nowrap', opacity: k, transform: `translateY(${((1 - k) * 26).toFixed(2)}px)` }}>{l}</div>; })}
      </div>
      <div style={{ width: 240, height: 10, marginTop: 48, background: c.claude, transform: `scaleX(${line.toFixed(4)})` }} />
    </div>
  );
};

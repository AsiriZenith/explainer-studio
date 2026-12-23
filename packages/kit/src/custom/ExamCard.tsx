// ExamCard (TASK-A01): one exam-style question with 3 or 4 options. Options land on their words, a scene `hold` gives the think-pause, then the right option turns
// green with a ✓ and every wrong one gets its short reason. A wrong option is not a failure, so it goes grey with a grey ✗: the failure colour stays free for real failures.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, FONT, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { EXAM, examLayout, examWindows, type ExamCardProps } from './examModel';
import { PauseCue } from './PauseCue';
import { Abs, Mark } from './whiteShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => examWindows(props as unknown as ExamCardProps);

export const ExamCard: React.FC<CustomSceneProps> = ({ props, holds }) => {
  const p = props as unknown as ExamCardProps;
  const f = useCurrentFrame();
  const c = usePalette();
  const l = examLayout(p), hold = holds?.find((h) => h.cue === 'pause');
  const text: React.CSSProperties = { fontFamily: FONT.sans, whiteSpace: 'nowrap', color: c.ink };
  return (
    <>
      <Abs x={EXAM.x} y={EXAM.top} w={EXAM.w} h={l.qH} opacity={ramp(f, 0, 16, EASE.out)} style={{ background: c.soft, borderRadius: 26 }}>
        <div style={{ position: 'absolute', left: EXAM.pad, top: EXAM.pad * 0.75, fontFamily: FONT.mono, fontSize: 34, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: c.activeText }}>{p.eyebrow}</div>
        <div style={{ ...text, position: 'absolute', left: EXAM.pad, top: EXAM.pad * 0.75 + EXAM.eyebrow, fontSize: EXAM.qSize, fontWeight: 600, lineHeight: `${EXAM.qLine}px` }}>{l.q.map((t, i) => <div key={i}>{t}</div>)}</div>
      </Abs>
      {p.options.map((o, i) => {
        const right = o.key === p.correct, k = ramp(f, o.at, 14, EASE.out), win = right ? ramp(f, p.answerAt, 16, EASE.out) : 0, said = o.reason ? ramp(f, o.reason.at, 14, EASE.out) : 0, out = right ? 0 : said, mid = l.rowH / 2;
        return (
          <Abs key={o.key} x={EXAM.x} y={l.y0 + i * (l.rowH + l.gap) + (1 - k) * 16} w={EXAM.w} h={l.rowH} opacity={k} style={{ borderRadius: 22, background: c.surface, border: '4px solid transparent' }}>
            <div style={{ position: 'absolute', inset: -4, boxSizing: 'border-box', borderRadius: 22, border: `${(4 + 2 * win).toFixed(2)}px solid ${mixHex(c.structure, c.ok, win)}` /* one edge, 4 → 6 px, that does not move the content */ }} />
            <div style={{ position: 'absolute', left: 26, top: mid - 36, width: 64, height: 64, borderRadius: 32, background: mixHex(c.soft, c.ok, win), display: 'flex', alignItems: 'center', justifyContent: 'center', ...text, fontSize: 40, fontWeight: 700, color: mixHex(out > 0.5 ? c.ink2 : c.ink, c.bg[0], win) }}>{win > 0.5 || out > 0.5 ? '' : o.key}</div>
            {right ? <Mark is="ok" x={58} y={mid - 4} s={0.9} k={win > 0.5 ? win : 0} color={c.bg[0]} /> : <Mark is="fail" x={58} y={mid - 4} s={0.85} k={out > 0.5 ? out : 0} color={c.ink2} />}
            <div style={{ ...text, position: 'absolute', left: EXAM.textX, top: 0, height: l.rowH - 8, display: 'flex', flexDirection: 'column', justifyContent: 'center', fontSize: EXAM.optSize, lineHeight: `${EXAM.optLine}px`, fontWeight: 600, color: mixHex(c.ink, c.ink2, out) }}>{l.o[i].text.map((t, li) => <div key={li}>{t}</div>)}</div>
            {o.reason && said > 0.01 && <div style={{ ...text, position: 'absolute', left: EXAM.reasonX, top: 0, height: l.rowH - 8, display: 'flex', flexDirection: 'column', justifyContent: 'center', fontSize: EXAM.reasonSize, lineHeight: `${EXAM.reasonLine}px`, fontWeight: 500, opacity: said }}>{l.o[i].reason.map((t, li) => <div key={li}>{t}</div>)}</div>}
          </Abs>
        );
      })}
      {hold && <PauseCue hold={hold} text={p.cueText} x={960} y={EXAM.cueY} />}
    </>
  );
};

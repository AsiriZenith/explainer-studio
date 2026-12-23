// CodePanel (TASK-A01): real code on the white stage. Lines appear on words, the lines being talked about get a soft orange band with a solid bar, the rest
// steps back but stays readable. The type is as large as the longest line allows (44 … 34 px); too long = the build fails, never a silent shrink or wrap.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, FONT, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { WHITE_CODE } from '../theme/tokens';
import { CODE, codeWindows, fitCode, lineFocusAt, tokenizeLine, type CodePanelProps } from './codeModel';
import { ReplyCardsView } from './ReplyCards';
import { Abs, Band } from './whiteShared';
import { freeArea } from './whiteArea';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => codeWindows(props as unknown as CodePanelProps);

export const CodePanel: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as CodePanelProps;
  const f = useCurrentFrame();
  const c = usePalette();
  const { fit, problems } = fitCode(p);
  if (!fit) throw new Error(`CodePanel: ${problems.join('; ')}`);
  const shownAt = (no: number): number => { const s = p.show.find((x) => x.lines.includes(no)); return s ? s.at + 3 * s.lines.indexOf(no) : -100; };
  const panel = ramp(f, 0, 16, EASE.out);
  return (
    <>
      <Abs x={fit.x} y={fit.y} w={fit.w} h={fit.h} opacity={panel} style={{ background: c.surface, border: `4px solid ${c.structure}`, borderRadius: 26, overflow: 'hidden' }}>
        {p.lines.map((line, i) => {
          const no = i + 1, k = ramp(f, shownAt(no), 14, EASE.out);
          const { on, back } = lineFocusAt(p, no, f, (at) => ramp(f, at, 12, EASE.out));
          const note = p.note.find((n) => n.line === no && f >= n.at && (n.until === undefined || f < n.until + 12));
          const noteK = note ? ramp(f, note.at, 14, EASE.out) * (note.until !== undefined ? 1 - ramp(f, note.until, 12, EASE.swift) : 1) : 0;
          return (
            <div key={i} style={{ position: 'absolute', left: 0, right: 0, top: CODE.padY - 4 + i * fit.lineH, height: fit.lineH }}>
              <div style={{ position: 'absolute', inset: 0, background: c.activeSoft, opacity: on * k }} />
              <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 12, background: c.active, opacity: on * k }} />
              <div style={{
                position: 'absolute', left: CODE.padX - 4, top: 0, height: fit.lineH, display: 'flex', alignItems: 'center', whiteSpace: 'pre', fontFamily: FONT.mono, fontSize: fit.size, fontWeight: 500, fontVariantLigatures: 'none',
                opacity: k * (1 - (1 - CODE.dim) * back), transform: `translateX(${((1 - k) * -14).toFixed(2)}px)`,
              }}>
                {tokenizeLine(line, p.lang).map((t, ti) => <span key={ti} style={{ color: WHITE_CODE[t.k], fontWeight: t.k === 'keyword' ? 700 : 500 }}>{t.t}</span>)}
                {note && <span style={{ marginLeft: CODE.noteGap, fontFamily: FONT.sans, fontSize: CODE.noteSize, fontWeight: 600, color: c.activeText, opacity: noteK }}>← {note.text}</span>}
              </div>
            </div>
          );
        })}
      </Abs>
      {p.beside && <ReplyCardsView p={p.beside.props} side={p.side === 'left' ? 'right' : 'left'} area={freeArea(p)} />}
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

// ChatWindow (TASK-A02): a plain chat window for the course (course looks only). User messages right, app messages left (soft orange: Claude wrote them); each lands on its word.
// One message can turn into a failure: dashed edge in the failure colour and ✗. Not the look of any real product, no logo.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, FONT, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { CHAT, CHAT_PULSE_F, chatLayout, chatWindows, type ChatWindowProps } from './chatModel';
import { Abs, Band, Mark } from './whiteShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => chatWindows(props as unknown as ChatWindowProps);

export const ChatWindow: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as ChatWindowProps;
  const f = useCurrentFrame();
  const c = usePalette();
  const l = chatLayout(p);
  const text: React.CSSProperties = { fontFamily: FONT.sans, whiteSpace: 'nowrap', color: c.ink };
  return (
    <>
      <Abs x={CHAT.x} y={l.top} w={CHAT.w} h={l.h} opacity={ramp(f, 0, 16, EASE.out)} style={{ borderRadius: 30, background: c.surface, border: `4px solid ${c.structure}` }}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: CHAT.bar - 4, borderBottom: `4px solid ${c.structure}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', ...text, fontSize: 38, fontWeight: 700 }}>{p.title}</div>
      </Abs>
      {p.messages.map((m, i) => {
        const r = l.rows[i], k = ramp(f, m.at, 16, EASE.out), bad = m.failAt !== undefined ? ramp(f, m.failAt, 12, EASE.out) : 0;
        const ring = Math.max(0, ...m.pulses.map((a) => ramp(f, a, 14, EASE.out) * (1 - ramp(f, a + CHAT_PULSE_F - 14, 14, EASE.out))));
        return (
          <Abs key={i} x={CHAT.x + r.x} y={l.top + r.y + (1 - k) * 18} w={r.w} h={r.h} opacity={k} style={{ borderRadius: 26, background: bad > 0.5 ? c.surface : m.from === 'user' ? c.user : c.claudeSoft }}>
            {bad > 0 && <div style={{ position: 'absolute', inset: 0, borderRadius: 26, border: `5px dashed ${c.fail}`, opacity: bad }} />}
            {ring > 0 && <div style={{ position: 'absolute', inset: 0, borderRadius: 26, border: `5px solid ${c.ink}`, opacity: ring }} />}
            <div style={{ ...text, position: 'absolute', left: CHAT.padX, top: CHAT.padY, fontSize: CHAT.size, lineHeight: `${CHAT.line}px`, fontWeight: 500 }}>{r.lines.map((t, li) => <div key={li}>{t}</div>)}</div>
            {bad > 0 && <Mark is="fail" x={r.w - CHAT.padX - 14} y={r.h / 2} s={1.1} w={8} k={bad} />}
          </Abs>
        );
      })}
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

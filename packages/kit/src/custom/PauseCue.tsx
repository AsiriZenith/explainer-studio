// The think-hold cue (REPORT-010): "Pause & think" + one countdown dot per second, centred on x. Shared by FlipCards and ExamCard (TASK-A01: moved out of FlipCards).
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, FONT, ramp } from '../fixtures/Polish';
import { alpha } from '../fixtures/Look';
import { usePalette } from '../theme/palette';

export type SceneHold = { at: number; frames: number; cue: 'pause' | 'none' };

export const PauseCue: React.FC<{ hold: SceneHold; text: string; x: number; y: number }> = ({ hold, text, x, y }) => {
  const f = useCurrentFrame();
  const c = usePalette();
  const k = ramp(f, hold.at, 10, EASE.out) * (1 - ramp(f, hold.at + hold.frames - 8, 8, EASE.out));
  if (k <= 0.01) return null;
  const dots = Math.max(1, Math.round(hold.frames / 30));
  const lit = Math.min(dots, Math.floor(((f - hold.at) / hold.frames) * dots) + 1);
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', justifyContent: 'center', opacity: k, transform: `translateX(-50%) translateY(${((1 - k) * 10).toFixed(2)}px)` }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 26, height: 66, padding: '0 38px', borderRadius: 33, background: c.white ? c.activeSoft : alpha(c.surface, 0.94), border: c.white ? undefined : `2.5px solid ${c.active}` }}>
        <div style={{ fontFamily: FONT.sans, fontSize: 40, fontWeight: 650, color: c.ink, whiteSpace: 'nowrap' }}>{text}</div>
        <div style={{ display: 'flex', gap: 12 }}>
          {Array.from({ length: dots }, (_, i) => (
            <div key={i} style={{ width: 18, height: 18, borderRadius: 9, background: i < lit ? c.active : c.white ? c.structure : alpha(c.ink3, 0.5), boxShadow: i < lit && !c.white ? `0 0 14px ${alpha(c.active, 0.7)}` : undefined }} />
          ))}
        </div>
      </div>
    </div>
  );
};

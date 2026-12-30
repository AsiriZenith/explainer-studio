// Shorts motion kit (TASK-040): the loop-friendly ending. The last frames fade into the frames just before the first one.
import React from 'react';
import { EASE, ramp } from '../fixtures/Polish';

export const LOOP_FRAMES = 12;
export const LoopBlend: React.FC<{ f: number; total: number; render: (frame: number) => React.ReactNode }> = ({ f, total, render }) => {
  const back = ramp(f, total - LOOP_FRAMES, LOOP_FRAMES - 1, EASE.linear);
  return (
    <>
      {back < 1 && <div style={{ position: 'absolute', inset: 0, opacity: 1 - back }}>{render(f)}</div>}
      {back > 0 && <div style={{ position: 'absolute', inset: 0, opacity: back }}>{render(f - total)}</div>}
    </>
  );
};

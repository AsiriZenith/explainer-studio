// PizzaCall (TASK-039, EP06 S01 and S03): the everyday picture on its own. Flat line shapes, no people. The data is in pizzaModel.ts, the drawing in pizzaScene.tsx (ServiceMap uses the same scene).
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { CornerPills } from '../pills/CornerPills';
import { MemoryTags, NameChips } from './flowShared';
import { pizzaWindows, type PizzaCallProps } from './pizzaModel';
import { PizzaScene } from './pizzaScene';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => pizzaWindows(props as unknown as PizzaCallProps);

export const PizzaCall: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as PizzaCallProps, f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}><PizzaScene v={p} f={f} /><NameChips chips={p.chips} f={f} /></svg>
      {p.pills.length > 0 && <CornerPills pills={p.pills} />}
      <MemoryTags tags={p.tags} f={f} />
    </div>
  );
};

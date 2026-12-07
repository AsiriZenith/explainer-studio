// Registry for `type: custom` scenes (TASK-008 escape hatch): name → kit component. Components live HERE, in packages/kit
// (props-driven, tested) — never in an episode folder.
import type React from 'react';
import { CompareTable } from './CompareTable';
import { FlipCards } from './FlipCards';
import { Outro } from './Outro';
import { StepList } from './StepList';

export type CustomHold = { at: number; frames: number; cue: 'pause' | 'none' };
export type CustomSceneProps = { sceneFrames: number; props: Record<string, unknown>; holds?: CustomHold[] };
export const CUSTOM_COMPONENTS: Record<string, React.ComponentType<CustomSceneProps>> = { StepList, CompareTable, FlipCards, Outro };

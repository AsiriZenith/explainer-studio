// Registry for `type: custom` scenes (TASK-008 escape hatch): name → kit component. Components live HERE, in packages/kit
// (props-driven, tested) — never in an episode folder. Empty until an approved storyboard needs one (just-in-time kit).
import type React from 'react';

export type CustomSceneProps = { sceneFrames: number; props: Record<string, unknown> };
export const CUSTOM_COMPONENTS: Record<string, React.ComponentType<CustomSceneProps>> = {};

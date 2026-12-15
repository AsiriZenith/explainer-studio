// TASK-018: activity windows of a custom component, for the empty-stage lint (spec/lint.ts).
// A component that is used by `type: custom` scenes exports `timeline(props, fps, sceneFrames) → Array<{ from, to }>`: the scene-relative frame ranges in which
// something on screen appears, moves or changes (an entrance, a flip, a tick, a focus change). The lint treats everything outside those windows as a still stage.
// Pure and deterministic; `props` are the resolved spec props (frames, not words). Without the export the lint falls back to reading `at`-like numeric props.
export type ActivityWindow = { from: number; to: number };
export type CustomTimeline = (props: Record<string, unknown>, fps: number, sceneFrames?: number) => ActivityWindow[];

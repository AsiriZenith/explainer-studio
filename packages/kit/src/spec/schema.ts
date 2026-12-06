// Scene spec schema (TASK-008) — ONE source of truth, written in zod. The build (tools/studio build → src/spec/build.ts)
// validates every ```scene block against it; `specJsonSchema()` exports the same schema as JSON Schema for other tools.
//
// Rules baked in here:
//  • Anchors are WORDS, never frames. A number is only ever an offset (+N / -N frames after an anchor) or a duration.
//  • Strict objects: a typo'd key is an error, not a silent no-op.
//  • Anything an episode needs visually is a kit component: `type: custom` names a kit component (packages/kit), never code in the episode.
import { z } from 'zod';

// ── anchors ───────────────────────────────────────────────────────────────────────────────────────────────
// String forms (parsed by anchors.ts):
//   "exporting a big report"        first occurrence of the phrase in THIS scene's narration; frame = its first word's start
//   "exporting a big report @-6"    …plus an offset in frames (@+12 / @-6)
//   scene_start | scene_end | demote | transition_out | landings      reserved words (landings: sfx only; demote: chapter-intro scenes)
//   sim:report_done-14 | sim:r8.decision+3                           a fact of the simulation: <request id or tag>[._]<start|decision|arrival|done>
// Object form: { phrase, occurrence: 2, offset: -6 }
export const AnchorSchema = z.union([
  z.string().min(1),
  z.strictObject({ phrase: z.string().min(1), occurrence: z.number().int().min(1).optional(), offset: z.number().int().optional() }),
]);
export type Anchor = z.infer<typeof AnchorSchema>;

const Frames = z.number().int().min(0);
const NodeId = z.string().regex(/^[A-Za-z][A-Za-z0-9_]*$/, 'node id');

// ── shared ────────────────────────────────────────────────────────────────────────────────────────────────
export const SfxSoundSchema = z.enum(['pop', 'tick', 'whoosh', 'pen', 'swell']);
export const SfxSpecSchema = z.strictObject({
  at: AnchorSchema,
  sound: SfxSoundSchema,
  vol: z.number().min(0).max(1.5).default(1),
  /** `at: landings` only: how many request landings get a tick */
  first: z.number().int().min(1).optional(),
});

/** YAML 1.1 turns a bare `on`/`off` into booleans; the loader keeps them as words, but accept both. */
const OnOff = z.preprocess((v) => (v === true ? 'on' : v === false ? 'off' : v), z.enum(['on', 'off']));

const TransitionOutSchema = z.union([
  z.enum(['cut', 'crossfade']),
  z.strictObject({ type: z.literal('mask-wipe'), target: NodeId, at: AnchorSchema.optional() }),
]);

const commonShape = {
  id: z.string().regex(/^S\d{2}$/, 'scene id like S04'),
  /** Chapter number (episode.yaml). Defaults to the script front matter's `chapter`. */
  chapter: z.number().int().min(1).optional(),
  transition_in: z.enum(['cut', 'crossfade']).default('cut'),
  transition_out: TransitionOutSchema.default('cut'),
  captions: OnOff.default('on'),
  /** exact sentences (punctuation included) that get karaoke word-fill */
  karaoke: z.array(z.string().min(1)).default([]),
  /** silence before the first word / after the last word, in frames (WORKFLOW: ≥0.5 s rest at the end) */
  lead: Frames.optional(),
  tail: Frames.optional(),
  /** only for scenes without audio (`audio: none`): fixed length in frames */
  duration: z.number().int().min(30).optional(),
  sfx: z.array(SfxSpecSchema).default([]),
};

// ── intro ─────────────────────────────────────────────────────────────────────────────────────────────────
export const IntroSpecSchema = z.strictObject({
  ...commonShape,
  type: z.literal('intro'),
  /** GlowOrbIntro props. series/title/episode default from episode.yaml; runtime defaults to the (estimated) episode length. */
  props: z.strictObject({
    series: z.string().optional(),
    episode: z.string().optional(),
    title: z.string().optional(),
    subtitle: z.string(),
    topics: z.array(z.string()).min(1).max(4),
    runtime: z.string().optional(),
  }),
});

// ── chapter ───────────────────────────────────────────────────────────────────────────────────────────────
export const ChapterSpecSchema = z.strictObject({
  ...commonShape,
  type: z.literal('chapter'),
  /** ChapterTitle props; title defaults to the chapter's title in episode.yaml */
  props: z.strictObject({ title: z.string().optional(), sub: z.string().optional() }).default({}),
});

// ── custom (kit component escape hatch) ───────────────────────────────────────────────────────────────────
export const CustomSpecSchema = z.strictObject({
  ...commonShape,
  type: z.literal('custom'),
  /** name of a component registered in packages/kit/src/custom (never code in the episode folder) */
  custom: z.string().min(1),
  props: z.record(z.string(), z.unknown()).default({}),
});

// ── graph ─────────────────────────────────────────────────────────────────────────────────────────────────
const Pt = z.strictObject({ x: z.number(), y: z.number() });
const Side = z.enum(['top', 'bottom', 'left', 'right']);

export const GraphNodeSpecSchema = z.strictObject({
  id: NodeId,
  /** kind/label/ip/pos default from the BASE catalogue (c1-c3, lb, s1-s3) when the id is one of those */
  kind: z.enum(['client', 'loadBalancer', 'server', 'database', 'cache']).optional(),
  label: z.string().optional(),
  ip: z.string().optional(),
  weight: z.number().positive().optional(),
  /** INITIAL position (default: BASE layout). With `move`, the node glides from here to `move.to`. */
  pos: Pt.optional(),
  enter: z.strictObject({ at: AnchorSchema, style: z.enum(['cascade', 'materialize', 'fade']), from: Side.optional() }).optional(),
  move: z.strictObject({ at: AnchorSchema, to: Pt.optional(), dur: z.number().int().min(1).optional() }).optional(),
  scale: z.array(z.strictObject({ at: AnchorSchema, to: z.number().positive(), dur: z.number().int().min(1).optional() })).optional(),
});

const EdgeEndpoints = z.union([NodeId, z.array(NodeId).min(1)]);
export const GraphEdgeSpecSchema = z.strictObject({
  from: EdgeEndpoints,
  to: EdgeEndpoints,
  /** frames added per sibling when from/to is a list (diagram-cascade: 5) */
  stagger: Frames.optional(),
  draw: z.strictObject({ at: AnchorSchema, dur: z.number().int().min(1).optional() }).optional(),
  remove: z.strictObject({ at: AnchorSchema, dur: z.number().int().min(1).optional(), mode: z.enum(['retract', 'fade']).optional() }).optional(),
  axis: z.enum(['h', 'v']).optional(),
});

export const TrafficSpecSchema = z.union([
  // one request
  z.strictObject({
    id: z.string().regex(/^[A-Za-z0-9]+$/).optional(),
    client: NodeId,
    at: AnchorSchema,
    /** service time in frames, or… */
    service: Frames.optional(),
    /** …"finishes at this anchor" (the sim derives the service time) */
    service_until: AnchorSchema.optional(),
    tag: z.string().optional(),
  }),
  // a run of requests: clients in order, `every` frames apart from `at`
  z.strictObject({
    clients: z.array(NodeId).min(1),
    at: AnchorSchema,
    every: z.number().int().min(1),
    service: Frames.optional(),
  }),
]);

export const StateEventSpecSchema = z.discriminatedUnion('type', [
  z.strictObject({ at: AnchorSchema, node: NodeId, type: z.literal('crash') }),
  z.strictObject({ at: AnchorSchema, node: NodeId, type: z.literal('recover') }),
  z.strictObject({ at: AnchorSchema, node: NodeId, type: z.literal('slow'), factor: z.number().positive() }),
]);

export const CameraSpecSchema = z.strictObject({
  at: AnchorSchema,
  focus: z.union([z.literal('all'), z.array(NodeId).min(1)]),
  zoom: z.number().min(1).max(1.35).optional(),
  dim: z.number().min(0).max(1).optional(),
  dur: z.number().int().min(12).optional(),
});

export const ExpectSchema = z.strictObject({
  /** no request is routed to `server` with a decision in (between[0], between[1]] — the story the scene tells */
  no_request_to: z.array(z.strictObject({ server: NodeId, between: z.tuple([AnchorSchema, AnchorSchema]) })).optional(),
  /** request `request` ends up on `server` */
  request_to: z.array(z.strictObject({ request: z.string(), server: NodeId })).optional(),
  /** no request fails (503 / down / crashed) */
  no_failures: z.boolean().optional(),
});

export const GraphSpecSchema = z.strictObject({
  ...commonShape,
  type: z.literal('graph'),
  algorithm: z.enum(['roundRobin', 'weightedRoundRobin', 'leastConnections', 'ipHash']),
  /** `base` = the shared 3 clients → LB → 3 servers layout; pos per node may override */
  layout: z.literal('base').default('base'),
  /** default: all seven BASE nodes present from frame 0 */
  nodes: z.union([z.literal('base'), z.array(GraphNodeSpecSchema).min(1)]).default('base'),
  /** `base` = clients → lb → servers, all present from frame 0 */
  edges: z.union([z.literal('base'), z.array(GraphEdgeSpecSchema)]).default('base'),
  /** hop length of the sim (client→LB and LB→server), default 18f */
  hop: z.number().int().min(1).optional(),
  traffic: z.array(TrafficSpecSchema).default([]),
  state_events: z.array(StateEventSpecSchema).default([]),
  health_checks: z.strictObject({
    start: AnchorSchema, every: z.number().int().min(1), rtt: z.number().int().min(1),
    unhealthy_after: z.number().int().min(1), healthy_after: z.number().int().min(1),
  }).optional(),
  show: z.strictObject({
    counters: z.union([z.literal('handled'), z.literal('active'), z.literal(false)]).optional(),
    load_bars: z.boolean().optional(),
    health: z.boolean().optional(),
    health_path_label: z.string().optional(),
    service_rings: z.boolean().optional(),
    request_tags: z.boolean().optional(),
    rr_pointer: z.boolean().optional(),
    orbs: z.boolean().default(true),
    counter_highlight: z.strictObject({ at: AnchorSchema, dur: z.number().int().min(1).optional() }).optional(),
  }).default({ orbs: true }),
  badges: z.array(z.strictObject({
    node: NodeId, text: z.string().min(1), at: AnchorSchema, until: AnchorSchema.optional(),
    placement: Side.optional(), tone: z.enum(['ink', 'blue', 'teal']).optional(), gap: z.number().optional(),
  })).default([]),
  camera: z.array(CameraSpecSchema).default([]),
  /** top-right key text with a marker stroke under one word */
  key_text: z.strictObject({
    text: z.string().min(1), word: z.number().int().min(0), at: AnchorSchema,
    x: z.number().optional(), y: z.number().optional(), align: z.enum(['left', 'right']).optional(),
  }).optional(),
  /** ink trace ring around a node */
  trace: z.strictObject({ node: NodeId, at: AnchorSchema, pad: z.number().optional() }).optional(),
  /** chapter sub-label ("3 · Least connections") for scenes that continue a chapter */
  sub: z.strictObject({ text: z.string().min(1), at: AnchorSchema.optional() }).optional(),
  expect: ExpectSchema.optional(),
});

export const SceneSpecSchema = z.discriminatedUnion('type', [IntroSpecSchema, ChapterSpecSchema, GraphSpecSchema, CustomSpecSchema]);
export type SceneSpec = z.infer<typeof SceneSpecSchema>;
export type GraphSpec = z.infer<typeof GraphSpecSchema>;
export type IntroSpec = z.infer<typeof IntroSpecSchema>;
export type ChapterSpec = z.infer<typeof ChapterSpecSchema>;
export type CustomSpec = z.infer<typeof CustomSpecSchema>;
export type GraphNodeSpec = z.infer<typeof GraphNodeSpecSchema>;

/** The same schema as JSON Schema (draft 2020-12) for editors / other languages. */
export const specJsonSchema = () => z.toJSONSchema(SceneSpecSchema, { unrepresentable: 'any', io: 'input' });

/** Human-readable zod issues: `traffic.0.at: Invalid input` → one line each. */
export const formatIssues = (e: z.ZodError): string[] =>
  e.issues.map((i) => `${i.path.length ? i.path.join('.') : '(scene)'}: ${i.message}${i.code === 'unrecognized_keys' ? ` (${(i as any).keys?.join(', ')})` : ''}`);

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
//   scene_start | scene_end | demote | transition_out | landings | failures      reserved words (landings / failures: sfx only; demote: chapter-intro scenes)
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
export const SfxSoundSchema = z.enum(['pop', 'tick', 'whoosh', 'pen', 'swell', 'thud']);
export const SfxSpecSchema = z.strictObject({
  at: AnchorSchema,
  sound: SfxSoundSchema,
  vol: z.number().min(0).max(1.5).default(1),
  /** `at: landings` / `at: failures` only: how many request landings (failures) get a hit */
  first: z.number().int().min(1).optional(),
});

export const HoldSchema = z.strictObject({
  after: AnchorSchema,
  frames: z.number().int().min(15).max(300),
  cue: z.enum(['pause', 'none']).default('pause'),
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
  chapter: z.number().int().min(0).optional(),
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
  /**
   * Think-holds (TASK-010): frames of silence the VIDEO inserts after a phrase — they are not in the voice-over file.
   * `after` is the phrase whose LAST word ends the narration before the hold; every later word, anchor and the scene length move
   * by `frames`, and the VO is played in segments around the hold. Cue `pause` shows "Pause & think" + countdown dots.
   */
  holds: z.array(HoldSchema).default([]),
  /**
   * Caption spelling fixes: a SCRIPT word → the text the caption shows (the script spells "engine-x" for the voice; the caption reads "NGINX").
   * Punctuation around the word is kept; anchors still match the script spelling.
   */
  caption_fix: z.record(z.string(), z.string()).default({}),
  /** section label for a scene that has no chapter (e.g. "Recap"): the title rises and demotes to the top-left label like a chapter title */
  label: z.string().min(1).optional(),
  /** course looks only (TASK-A01): `glow` = soft orange light, for title cards; everything else is `clean`. LessonCard is `glow` by itself. `crisp` only (TASK-039): `navy`. */
  stage: z.enum(['clean', 'glow', 'navy']).optional(),
};

// ── channel branding (TASK-016) ───────────────────────────────────────────────────────────────────────────
/** episode.yaml `channel:` — name/handle/tagline for the outro + upload package, `branding` for intro card, outro logo and the optional burned-in bug.
 *  Every key has a default, so an episode without `branding` (or without `channel`) still builds. */
export const BrandingSchema = z.strictObject({
  /** sting = logo reveal is the card's own entrance (option B) · card = static brand card (option A) · classic = no logo (pre-TASK-016)
   *  · clip (TASK-032) = the channel intro clip (brand/intro/channel-intro.mp4, the same for every episode: no episode title, runtime or topics)
   *  with the logo landing in its ring; without the clip on disk the build falls back to the logo-only sting (and warns) */
  intro: z.enum(['sting', 'card', 'classic', 'clip']).default('sting'),
  /** clip intro: the part of the clip that plays, in seconds of the clip (the intro scene is clip_to − clip_from long) */
  clip_from: z.number().min(0).default(1.5),
  clip_to: z.number().positive().default(8.0),
  outro_logo: z.boolean().default(true),
  /** burned-in corner mark — FALLBACK to YouTube's own video watermark; off by default */
  bug: z.strictObject({
    enabled: z.boolean().default(false),
    corner: z.enum(['top-right', 'top-left', 'bottom-left', 'bottom-right']).default('top-right'),
    size_px: z.number().int().min(24).max(240).default(72),
    opacity: z.number().min(0).max(1).default(0.35),
    hide_during: z.array(z.enum(['intro', 'outro', 'chapter_title'])).default(['intro', 'outro', 'chapter_title']),
  }).prefault({}),
});
export const ChannelSchema = z.strictObject({
  name: z.string().min(1).default('UncodeDev'),
  handle: z.string().min(1).default('@uncodedev'),
  tagline: z.string().default('The systems behind the code.'),
  branding: BrandingSchema.prefault({}),
});
export type Channel = z.infer<typeof ChannelSchema>;
export type Branding = Channel['branding'];

// ── intro ─────────────────────────────────────────────────────────────────────────────────────────────────
export const IntroSpecSchema = z.strictObject({
  ...commonShape,
  type: z.literal('intro'),
  /** GlowOrbIntro props. series/title/episode default from episode.yaml; runtime defaults to the (estimated) episode length. */
  props: z.strictObject({
    series: z.string().optional(),
    episode: z.string().optional(),
    title: z.string().optional(),
    /** card intros (sting | card | classic) need subtitle + topics; the clip intro (TASK-032) shows neither */
    subtitle: z.string().default(''),
    topics: z.array(z.string()).max(4).default([]),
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

// ── custom (kit components that are not a graph) ──────────────────────────────────────────────────────────
// One entry per kit component: props are validated here, so a spec for a component that is not built yet still validates
// (the build reports it as "component pending" until it is in packages/kit/src/custom/registry.ts — see spec/features.ts).
const custom = <N extends string, P extends z.ZodType, E extends z.ZodRawShape = {}>(name: N, props: P, extra?: E) =>
  z.strictObject({ ...commonShape, type: z.literal('custom'), custom: z.literal(name), props, ...((extra ?? {}) as E) });

/** StepList (list-reveal): the chapter overview (`list`, S05) and the recap checklist (`checklist`, S14). Each item lands on its anchor word. */
export const StepListPropsSchema = z.strictObject({
  mode: z.enum(['list', 'checklist']).default('list'),
  items: z.array(z.strictObject({
    /** `list`: the number shown in mono teal (default: 1, 2, …) */
    no: z.string().optional(),
    title: z.string().min(1),
    /** one-line gist under the title (`list` mode) */
    gist: z.string().optional(),
    at: AnchorSchema,
    /** TASK-033: an icon instead of the number (`fire` = a hot spot, e.g. "Not fixed: hot keys") */
    icon: z.enum(['fire']).optional(),
  })).min(2).max(7),
  /** TASK-024: look-here beats: the newest row flashes once from each of these words (keeps a long spoken stretch from being an empty stage) */
  pulses: z.array(AnchorSchema).default([]),
});

const TableCell = z.strictObject({ text: z.string().min(1), at: AnchorSchema });
/** CompareTable (gap component): two columns, labelled rows, cells reveal on their words, marker underlines, footer line. */
const CompareTableCore = z.strictObject({
  columns: z.tuple([
    z.strictObject({ head: z.string().min(1), at: AnchorSchema }),
    z.strictObject({ head: z.string().min(1), at: AnchorSchema }),
  ]),
  rows: z.array(z.strictObject({ label: z.string().min(1), cells: z.tuple([TableCell, TableCell]) })).min(1).max(5),
  /** text spans rendered in JetBrains Mono teal (paths, ports) */
  mono: z.array(z.string().min(1)).default([]),
  /** marker underline under one word of one cell */
  underlines: z.array(z.strictObject({ row: z.number().int().min(0), col: z.union([z.literal(0), z.literal(1)]), word: z.string().min(1), at: AnchorSchema })).default([]),
  footer: z.strictObject({ text: z.string().min(1), at: AnchorSchema }).optional(),
});
/** TASK-031 (EP03 S10): an optional second table replaces the first at `swap_at` (the first fades out; the second reveals on its own words) */
export const CompareTablePropsSchema = CompareTableCore.extend({ then: CompareTableCore.optional(), swap_at: AnchorSchema.optional() })
  .refine((p) => (p.then === undefined) === (p.swap_at === undefined), 'then and swap_at go together');

/** FlipCards (card-flip-reveal): question cards that flip to answers. Scene `holds` give the think-pause between question and answer. */
export const FlipCardsPropsSchema = z.strictObject({
  cards: z.array(z.strictObject({
    eyebrow: z.string().min(1),
    /** TASK-A04: the small line on the back (default: A + the number of the eyebrow) */
    back: z.string().min(1).max(16).optional(),
    question: z.string().min(1),
    answer: z.string().min(1),
    /** optional: the answer as lines, each fading in on its sentence (the card shows these instead of `answer`) */
    lines: z.array(z.strictObject({ text: z.string().min(1), at: AnchorSchema })).min(1).max(5).optional(),
    /** the card brightens (its question is being asked) */
    focus: AnchorSchema,
    /** the card starts to flip (4f anticipation → 16f → spring); the answer is spoken */
    flip: AnchorSchema,
  })).min(1).max(4),
  /** text of the cue shown during a `pause` hold */
  cue_text: z.string().default('Pause & think'),
  /** TASK-A04: memory tags in the bottom band */
  tags: z.array(z.strictObject({ text: z.string().min(1).max(50), at: AnchorSchema, until: AnchorSchema.optional(), accent: z.number().int().min(0).optional() })).max(3).default([]),
});

/** Outro (GlowOrbIntro variant): closing call to action. Three pills land on their words; true still to the end, last 15f fade to black. */
export const OutroPropsSchema = z.strictObject({
  series: z.string().optional(),
  title: z.string().min(1),
  actions: z.array(z.strictObject({ icon: z.enum(['like', 'share', 'bell', 'doc']), label: z.string().min(1), at: AnchorSchema, pulse: z.boolean().default(false), /** TASK-025: a timed pill (e.g. the free PDF guide) in its own slot left of x = 1200; it fades out at `until` */ until: AnchorSchema.optional() }))
    .min(3).max(4).refine((a) => a.filter((x) => x.pulse).length <= 1, 'at most one pill pulses'),
  /** TASK-032: `clip` = the stage behind the card is the looping brand/outro/outro-loop.mp4 (not dimmed); `orbs` = the glow-orb stage. No clip on disk → orbs (build warning). */
  background: z.enum(['orbs', 'clip']).default('orbs'),
});

// ── HashRing (TASK-020): consistent-hash ring drawn from ring/simulate.ts ──────────────────────────────────
const RingId = z.string().regex(/^[A-Za-z][A-Za-z0-9_]*$/, 'id');
const RingWindow = z.tuple([AnchorSchema, AnchorSchema]);
const RingRange = { min: z.number().int().min(0).optional(), max: z.number().int().min(0).optional() };
/** HashRing story checks (`expect:` beside `props:`): fail the build when the ring would teach something wrong. Windows are [from, to] anchors. */
export const RingExpectSchema = z.strictObject({
  /** keys whose owner changes on that event (ring) */
  keys_moved: z.array(z.strictObject({ event: RingId, ...RingRange })).optional(),
  /** keys `hash mod N` would move on the SAME event and keys */
  mod_n_moved: z.array(z.strictObject({ event: RingId, ...RingRange })).optional(),
  /** in every ring state on screen during the window, `key` belongs to `server` */
  owner_of: z.array(z.strictObject({ key: z.string(), server: RingId, window: RingWindow.optional() })).optional(),
  /** in every ring state on screen during the window, `server` owns min..max percent of the ring */
  arc_share: z.array(z.strictObject({ server: RingId, min: z.number().min(0).max(100).optional(), max: z.number().min(0).max(100).optional(), window: RingWindow.optional() })).optional(),
});
/** HashRing: toy hash 0-99 ring. Servers land on `at`; keys land on `keys_at`; `events` crash / leave / join / setVnodes happen on their words; panels are optional. */
export const HashRingPropsSchema = z.strictObject({
  servers: z.array(z.strictObject({
    id: RingId,
    /** shown name (default: the id) */
    label: z.string().min(1).optional(),
    /** the string that is hashed (a host id; default: the label) */
    hash_name: z.string().min(1).optional(),
    vnodes: z.number().int().min(1).max(12).default(1),
    weight: z.number().min(0.5).max(4).default(1),
    /** false = not on the ring until a `join` event */
    active: z.boolean().default(true),
    /** the server's point lands here (default: scene start) */
    at: AnchorSchema.optional(),
  })).min(1).max(6),
  /** key names, or a generated set a1..a12 */
  keys: z.union([z.array(z.string().min(1)).max(24), z.strictObject({ prefix: z.string().min(1), count: z.number().int().min(1).max(24) })]).default([]),
  /** the keys land one after another from here (default: scene start) */
  keys_at: AnchorSchema.optional(),
  key_labels: z.boolean().default(true),
  events: z.array(z.strictObject({
    id: RingId, at: AnchorSchema, kind: z.enum(['crash', 'leave', 'join', 'setVnodes']),
    server: z.union([RingId, z.array(RingId).min(1)]),
    vnodes: z.number().int().min(1).max(12).optional(), weight: z.number().min(0.5).max(4).optional(),
  })).default([]),
  /** S04 intro beat: the number line 0-99 curls into the ring */
  curl: z.strictObject({ at: AnchorSchema }).optional(),
  /** the owner tint comes on (false = never) */
  arcs: z.union([z.boolean(), z.strictObject({ at: AnchorSchema })]).default(true),
  /** a clockwise sweep from the key to its owner; the key is then tagged with the owner's shape */
  lookups: z.array(z.strictObject({ key: z.string(), at: AnchorSchema })).default([]),
  /** every key not looked up is tagged with its owner here */
  resolve_all: AnchorSchema.optional(),
  bars: z.strictObject({ at: AnchorSchema, metric: z.enum(['keys', 'share']).default('keys') }).optional(),
  moved: z.strictObject({ at: AnchorSchema }).optional(),
  /** ring vs mod N on the same keys, for the named event */
  mod_n: z.strictObject({ at: AnchorSchema, event: RingId }).optional(),
});

// ── HashZones (TASK-022): the EP02 pie view of the same ring simulation ──────────────────────────────────
const ZonePulse = z.union([AnchorSchema, z.strictObject({
  at: AnchorSchema,
  /** trace this server's rim arc, from the previous point up to its own */
  server: RingId.optional(), bars: z.boolean().optional(), seam: z.boolean().optional(), label: z.boolean().optional(), dur: z.number().int().min(10).max(120).optional(),
})]);
/** HashZones: toy hash 0-99 ring as a pie; slices = owned stretches. Keys are unnamed dots on the rim (8 is the design number). Same `expect:` checks as HashRing. */
export const HashZonesPropsSchema = z.strictObject({
  servers: z.array(z.strictObject({
    id: RingId, label: z.string().min(1).optional(), hash_name: z.string().min(1).optional(),
    /** separator between the name and the point number ("Server: 1.2"); default "#" */
    hash_sep: z.string().min(1).max(3).optional(),
    vnodes: z.number().int().min(1).max(12).default(1), weight: z.number().min(0.5).max(4).default(1),
    active: z.boolean().default(true), at: AnchorSchema.optional(),
  })).min(1).max(6),
  keys: z.union([z.array(z.string().min(1)).max(24), z.strictObject({ prefix: z.string().min(1), count: z.number().int().min(1).max(24) })]).default([]),
  events: z.array(z.strictObject({
    id: RingId, at: AnchorSchema, kind: z.enum(['crash', 'leave', 'join', 'setVnodes']),
    server: z.union([RingId, z.array(RingId).min(1)]),
    vnodes: z.number().int().min(1).max(12).optional(), weight: z.number().min(0.5).max(4).optional(),
    sweep_at: AnchorSchema.optional(), point_at: AnchorSchema.optional(), arc_at: AnchorSchema.optional(),
  })).default([]),
  curl: z.strictObject({ line_at: AnchorSchema, at: AnchorSchema, dur: z.number().int().min(20).max(120).optional() }).optional(),
  areas: z.strictObject({ at: AnchorSchema }).optional(),
  /** keys that are in no lookup land here, already in their owner's pattern */
  rest_at: AnchorSchema.optional(),
  lookups: z.array(z.strictObject({ key: z.string(), at: AnchorSchema, show_at: AnchorSchema.optional() })).default([]),
  names: z.boolean().default(true),
  pct_at: AnchorSchema.optional(),
  bars: z.strictObject({ at: AnchorSchema, off: AnchorSchema.optional(), back: AnchorSchema.optional() }).optional(),
  /** consistent-ring "moved N / total": the number appears when the voice says it (`at`); only the pips fill after */
  counter: z.strictObject({ at: AnchorSchema, event: RingId, pulses: z.array(AnchorSchema).default([]) }).optional(),
  mod_n: z.strictObject({ at: AnchorSchema, event: RingId }).optional(),
  chip: z.strictObject({ at: AnchorSchema, text: z.string().min(1), len: z.number().int().min(10).optional() }).optional(),
  focus: z.array(z.strictObject({ server: z.union([RingId, z.literal('*'), z.array(RingId).min(1)]), at: AnchorSchema })).default([]),
  /** name the first key dot "key" once */
  key_label: z.boolean().default(false),
  /** label the seam "0 … 99 meet here" once, from this word */
  seam_label: AnchorSchema.optional(),
  /** TASK-024: name one server's points "Server 1.1", "Server 1.2" … from this word for `len` frames (default 90), then back to shapes only */
  point_names: z.strictObject({ server: RingId, at: AnchorSchema, len: z.number().int().min(15).optional() }).optional(),
  /** a small tag next to one server's share bar (e.g. "2× points"), from `at` on */
  bar_tag: z.strictObject({ server: RingId, at: AnchorSchema, text: z.string().min(1).max(20) }).optional(),
  pulses: z.array(ZonePulse).default([]),
  zero_off: AnchorSchema.optional(),
});

// ── CacheFlow (TASK-030): EP03's fixed picture App → Cache → Database, drawn from cache/simulate.ts ──────────────────
/** CacheFlow story checks (`expect:` beside `props:`): fail the build when the picture would teach something wrong. Windows are [from, to] anchors. */
export const CacheExpectSchema = z.strictObject({
  /** hits among the read events (inside the window if given) */
  hits: z.array(z.strictObject({ ...RingRange, window: RingWindow.optional() })).optional(),
  /** the value the app is served by that read */
  served: z.array(z.strictObject({ event: RingId, value: z.string() })).optional(),
  /** the key that leaves the cache to make room on that event (null = none) */
  evicted: z.array(z.strictObject({ event: RingId, key: z.string().nullable() })).optional(),
  /** in every cache state on screen in the window the key is cached (with that value) */
  cache_has: z.array(z.strictObject({ key: z.string(), value: z.string().optional(), window: RingWindow.optional() })).optional(),
  /** in every cache state on screen in the window the key is stale (`is: false`: it must not be) */
  stale: z.array(z.strictObject({ key: z.string(), is: z.boolean().optional(), window: RingWindow.optional() })).optional(),
});
/** CacheFlow: 1-5 slots (newest on the left), a small database table, one request token. Events (`read`, `write`, `expire`, `reset`) happen on their words; at least ~2-4 s apart (a miss takes 110 f). */
const MemoryTag = z.strictObject({ text: z.string().min(1).max(40), at: AnchorSchema, until: AnchorSchema.optional(), accent: z.strictObject({ word: z.number().int().min(0), tone: z.enum(['coral', 'teal']) }).optional() });
export const CacheFlowPropsSchema = z.strictObject({
  slots: z.number().int().min(1).max(5).default(3),
  evict: z.enum(['lru', 'fifo']).default('lru'),
  /** the database: key → value (the source of truth) */
  db: z.record(z.string().min(1), z.string().min(1)).refine((d) => Object.keys(d).length >= 1 && Object.keys(d).length <= 4, 'db needs 1-4 rows'),
  /** what the cache holds at the start, newest first; `at` makes the card appear on that word */
  cache_init: z.array(z.strictObject({ key: z.string().min(1), value: z.string().min(1).optional(), at: AnchorSchema.optional() })).default([]),
  events: z.array(z.strictObject({
    id: RingId, at: AnchorSchema, kind: z.enum(['read', 'direct', 'write', 'expire', 'reset']),
    key: z.string().min(1).optional(), value: z.string().min(1).optional(),
    mode: z.enum(['cache_aside_delete', 'write_through', 'write_back', 'db_only']).optional(),
    /** TASK-034, write_back: the late write lands in the database */
    flush: z.boolean().optional(),
    /** TASK-034, a read that misses: the request rests until these words (at the cache / at the database / with the copy in the cache) */
    stops: z.strictObject({ onward: AnchorSchema.optional(), back: AnchorSchema.optional(), answer: AnchorSchema.optional() }).optional(),
    /** TASK-034, reset: the chip text */
    text: z.string().min(1).max(30).optional(),
  })).default([]),
  /** "hits N / M" above the cache; `at` = the word where it appears, `pulses` = words that bump it */
  counter: z.strictObject({ at: AnchorSchema, pulses: z.array(AnchorSchema).default([]), /** "hit ratio 50%" joins it */ ratio_at: AnchorSchema.optional() }).optional(),
  /** toy timing chips ("1 ms", "50 ms") + the label "toy numbers" from this word (true = from the start) */
  timing: z.union([z.boolean(), z.strictObject({ at: AnchorSchema })]).default(false),
  steps: z.array(z.strictObject({ no: z.number().int().min(1).max(9), edge: z.enum(['app_cache', 'cache_db', 'db_cache', 'cache_app']), at: AnchorSchema })).default([]),
  /** a ring around one card that empties from `at` to `until`; at `until` the entry expires */
  ttl: z.strictObject({ key: z.string().min(1), at: AnchorSchema, until: AnchorSchema, /** counted down above the card ("60 s") */ seconds: z.number().int().min(1).max(3600).optional() }).optional(),
  /** dim the other parts: the latest entry wins */
  focus: z.array(z.strictObject({ part: z.enum(['app', 'cache', 'db', 'all']), at: AnchorSchema })).default([]),
  /** one short caption chip below the picture at a time (a beat for the voice; `len` frames, default 100) */
  notes: z.array(z.strictObject({ at: AnchorSchema, text: z.string().min(1).max(40), len: z.number().int().min(30).max(300).default(100) })).default([]),
  /** "LRU" pointer under the last (least recently used) card */
  lru_pointer: z.strictObject({ at: AnchorSchema, off: AnchorSchema.optional(), text: z.string().min(1).max(12).optional(), newest: z.boolean().optional() }).optional(),
  /** the "full" tag when every slot is taken, from this word */
  full_at: AnchorSchema.optional(),
  /** hook scene: the cache box slides in on this word; before it the app reads the database directly (`direct` events) */
  cache_at: AnchorSchema.optional(),
  /** small badges top-right, shown from `at` until `until` (S03: the "EP 03" badge and the "Free PDF guide ↓" pill) */
  pills: z.array(z.strictObject({ text: z.string().min(1).max(30), icon: z.enum(['doc', 'none']).default('none'), at: AnchorSchema, until: AnchorSchema })).default([]),
  /** database load bar: eases to `to` (0..1) from the word `at` */
  load: z.array(z.strictObject({ at: AnchorSchema, to: z.number().min(0).max(1) })).default([]),
  /** TASK-034: memory tags in the bottom band, one at a time */
  tags: z.array(MemoryTag).max(3).default([]),
  /** TASK-034: a ring around one cached card (`key`) or a part, on a word */
  pulses: z.array(z.strictObject({ at: AnchorSchema, key: z.string().min(1).optional(), part: z.enum(['app', 'cache', 'db']).optional() }).refine((x) => (x.key === undefined) !== (x.part === undefined), 'a pulse needs key or part')).default([]),
  /** TASK-034: the cache crashes on this word; a write_back still on its way is lost */
  crash_at: AnchorSchema.optional(),
  /** TASK-034: the App box shows the last price a shopper got */
  show_served: z.boolean().default(false),
  /** TASK-034: "COLD" on the empty cache, from `at` until `until` */
  cold: z.strictObject({ at: AnchorSchema, until: AnchorSchema }).optional(),
  /** TASK-034: the kitchen words for the steps, landing one by one under the picture */
  echo: z.strictObject({ items: z.array(z.strictObject({ text: z.string().min(1).max(12), at: AnchorSchema })).min(2).max(4), until: AnchorSchema }).optional(),
});

// ── HashClock + CountOff (TASK-033): EP02 v4's two pictures, a 12-hour clock and counting off ──────────────────────────
const Hour = z.number().int().min(1).max(12);
const ClockColor = z.enum(['teal', 'blue', 'gold', 'orchid']);
/** HashClock story checks: the ring checks (owner_of, keys_moved) + `hours` (hours a server looks after, in every state on screen in the window) */
export const ClockExpectSchema = z.strictObject({
  keys_moved: z.array(z.strictObject({ event: RingId, ...RingRange })).optional(),
  owner_of: z.array(z.strictObject({ key: z.string(), server: RingId, window: RingWindow.optional() })).optional(),
  hours: z.array(z.strictObject({ server: RingId, min: z.number().int().min(0).max(12).optional(), max: z.number().int().min(0).max(12).optional(), window: RingWindow.optional() })).optional(),
});
/** HashClock: one clean 12-hour clock. Servers are pins at fixed hours (several = virtual nodes, at most 9 pins), people are dots on the rim at their hour;
 *  each person walks clockwise to the next pin. Ownership from ring/simulate.ts (size 12). */
export const HashClockPropsSchema = z.strictObject({
  servers: z.array(z.strictObject({
    id: RingId, label: z.string().min(1).max(2).optional(), color: ClockColor.optional(),
    hours: z.array(Hour).min(1).max(3),
    active: z.boolean().default(true),
    /** the pin drops in on this word (default: scene start) */
    at: AnchorSchema.optional(),
  })).min(1).max(4),
  people: z.array(z.strictObject({ name: z.string().min(1).max(12), hour: Hour, at: AnchorSchema.optional() })).max(8).default([]),
  events: z.array(z.strictObject({ id: RingId, at: AnchorSchema, kind: z.enum(['crash', 'leave', 'join', 'move']), server: RingId, hours: z.array(Hour).min(1).max(3).optional() })).default([]),
  walks: z.array(z.strictObject({ who: z.union([z.literal('all'), z.array(z.string().min(1)).min(1)]), at: AnchorSchema })).default([]),
  /** every dot shows its owner from this word (`follow`: and follows later events) */
  resolve_at: AnchorSchema.optional(),
  follow: z.boolean().default(false),
  /** the owner tint on the hours comes on here (`true` = from the start) */
  tint: z.union([z.boolean(), z.strictObject({ at: AnchorSchema })]).default(false),
  tags: z.array(MemoryTag).max(3).default([]),
  center_label: z.strictObject({ text: z.string().min(1).max(20), at: AnchorSchema }).optional(),
  counter: z.strictObject({ at: AnchorSchema, event: RingId, ghost: z.string().min(1).max(30).optional() }).optional(),
  compare: z.strictObject({ at: AnchorSchema, rows: z.array(z.strictObject({ label: z.string().min(1).max(24), value: z.string().min(1).max(24), tone: z.enum(['grey', 'teal']).default('grey'), at: AnchorSchema })).min(1).max(2) }).optional(),
  shares: z.strictObject({ at: AnchorSchema, fair: z.boolean().default(false) }).optional(),
  notes: z.array(z.strictObject({ text: z.string().min(1).max(28), at: AnchorSchema })).max(2).default([]),
  pulses: z.array(z.strictObject({ who: z.array(z.string().min(1)).min(1), at: AnchorSchema })).default([]),
});
/** CountOff story checks: who goes where under `hash mod n`, and how many move from ÷from to ÷to */
export const CountOffExpectSchema = z.strictObject({
  owner: z.array(z.strictObject({ n: z.number().int().min(1).max(4), who: z.string(), server: RingId })).optional(),
  moved: z.array(z.strictObject({ from: z.number().int().min(1).max(4), to: z.number().int().min(1).max(4), ...RingRange })).optional(),
});
const CountPill = z.strictObject({ text: z.string().min(1).max(30), icon: z.enum(['doc', 'none']).default('none'), at: AnchorSchema, until: AnchorSchema });
/** CountOff: name chips → cache boxes → database (`system`), plain dots counting off (`kids`), the hash machine (`machine`), the ÷3 vs ÷4 table (`table`). */
export const CountOffPropsSchema = z.strictObject({
  people: z.array(z.strictObject({ name: z.string().min(1).max(12), hash: z.number().int().min(0).max(99) })).min(1).max(6),
  servers: z.array(z.strictObject({ id: RingId, label: z.string().min(1).max(2).optional(), color: ClockColor.optional() })).min(2).max(4),
  system: z.strictObject({
    at: AnchorSchema.optional(), until: AnchorSchema.optional(),
    names: z.boolean().default(true),
    keys_at: AnchorSchema.optional(),
    /** one anchor for all chips (they land 6 f apart) or one per person */
    people_at: z.union([AnchorSchema, z.array(AnchorSchema).min(1)]).optional(),
    /** server id → the word its box lands on (missing = not in this scene) */
    servers_at: z.record(RingId, AnchorSchema),
    subs: z.boolean().default(false),
    db: z.strictObject({ at: AnchorSchema.optional(), label: z.string().min(1).max(20).default('Database'), sub: z.string().min(1).max(20).optional() }),
    rule: z.array(z.strictObject({ at: AnchorSchema, n: z.number().int().min(1).max(4) })).default([]),
    traffic: z.strictObject({ at: AnchorSchema, until: AnchorSchema }).optional(),
    flood: z.strictObject({ at: AnchorSchema }).optional(),
    db_tag: z.strictObject({ text: z.string().min(1).max(16), at: AnchorSchema }).optional(),
    question: z.strictObject({ at: AnchorSchema, who: z.string().min(1) }).optional(),
  }).optional(),
  kids: z.strictObject({ at: AnchorSchema.optional(), until: AnchorSchema.optional(), count: z.number().int().min(4).max(9).default(9), rounds: z.array(z.strictObject({ at: AnchorSchema, teams: z.number().int().min(2).max(4) })).min(1).max(2), moved_at: AnchorSchema.optional(), dim_at: AnchorSchema.optional() }).optional(),
  machine: z.strictObject({ at: AnchorSchema, who: z.string().min(1), n: z.number().int().min(2).max(4), number_at: AnchorSchema, divide_at: AnchorSchema, rule_at: AnchorSchema.optional(), server_at: AnchorSchema, map_at: AnchorSchema.optional() }).optional(),
  table: z.strictObject({ at: AnchorSchema, cols: z.tuple([z.strictObject({ n: z.number().int().min(1).max(4), at: AnchorSchema }), z.strictObject({ n: z.number().int().min(1).max(4), at: AnchorSchema })]), moved_at: AnchorSchema, counter_at: AnchorSchema, flood_at: AnchorSchema.optional(), db_at: AnchorSchema.optional() }).optional(),
  pills: z.array(CountPill).max(2).default([]),
  tags: z.array(MemoryTag).max(3).default([]),
});

// ── FridgeStory (TASK-034): EP03 v2's kitchen picture, the fridge at home (cache) and the store down the road (database) ─────
const FridgeRename = z.strictObject({ text: z.string().min(1).max(12), at: AnchorSchema });
const FridgeRenames = z.strictObject({ home: FridgeRename.optional(), fridge: FridgeRename.optional(), store: FridgeRename.optional() });
const FridgeItem = z.string().min(1).max(8);
/** which item leaves the fridge / the cache: always the last (longest untouched) one */
export const FridgeExpectSchema = z.strictObject({ leaves: z.string().optional(), evicted: z.string().optional() });
export const FridgeStoryPropsSchema = z.strictObject({
  hook: z.strictObject({
    item: FridgeItem, from: z.string().min(1).max(5), to: z.string().min(1).max(5),
    db_at: AnchorSchema, change_at: AnchorSchema, saved_at: AnchorSchema, page_at: AnchorSchema, /** "≠" between the two prices */ compare_at: AnchorSchema.optional(), refresh_at: z.array(AnchorSchema).max(3).default([]), fridge_at: AnchorSchema.optional(),
  }).optional(),
  trip: z.strictObject({
    home_at: AnchorSchema, fridge_at: AnchorSchema, store_at: AnchorSchema,
    /** store = home → store → home · stock = home → store → fridge (a carton stays there) · fridge = home → fridge → home */
    trips: z.array(z.strictObject({ at: AnchorSchema, kind: z.enum(['store', 'stock', 'fridge']) })).default([]),
    rename: FridgeRenames.default({}),
    glow: z.array(z.strictObject({ part: z.enum(['home', 'fridge', 'store']), at: AnchorSchema })).default([]),
    costs: z.strictObject({ toy_at: AnchorSchema, store: z.strictObject({ text: z.string().min(1).max(8), at: AnchorSchema }), fridge: z.strictObject({ text: z.string().min(1).max(8), at: AnchorSchema }) }).optional(),
  }).optional(),
  shelves: z.strictObject({
    at: AnchorSchema,
    /** top to bottom; the LAST one is the longest untouched and leaves */
    items: z.array(z.strictObject({ name: FridgeItem, note: z.string().min(1).max(14), at: AnchorSchema })).length(3),
    newcomer: z.strictObject({ name: FridgeItem, at: AnchorSchema }), oldest_at: AnchorSchema, leave_at: AnchorSchema,
    cache: z.strictObject({ at: AnchorSchema, items: z.array(FridgeItem).length(3), newcomer: FridgeItem, newcomer_at: AnchorSchema, full_at: AnchorSchema, leave_at: AnchorSchema, evicted_at: AnchorSchema }).optional(),
  }).optional(),
  cards: z.strictObject({
    items: z.array(z.strictObject({ title: z.string().min(1).max(20), note: z.string().min(1).max(24), icon: z.enum(['browser', 'globe', 'servers']), at: AnchorSchema })).min(2).max(3),
    pulses: z.array(AnchorSchema).default([]), until: AnchorSchema.optional(),
  }).optional(),
  rush: z.strictObject({ at: AnchorSchema, empty_at: AnchorSchema, go_at: AnchorSchema, rename: FridgeRenames.default({}), expire_at: AnchorSchema, hit_at: AnchorSchema, fix_at: AnchorSchema, count: z.number().int().min(4).max(6).default(6) }).optional(),
  pills: z.array(CountPill).max(2).default([]),
  tags: z.array(MemoryTag).max(3).default([]),
}).refine((p) => p.hook || p.trip || p.shelves || p.cards || p.rush, 'FridgeStory needs one of hook, trip, shelves, cards, rush');

// ── NotebookStory + ReplicaFlow (TASK-035): EP04's class notebook and its one fixed app picture (App · Primary · Replica 1 · Replica 2) ──────────────────
const NameChipSpec = z.strictObject({ text: z.string().min(1).max(30), at: AnchorSchema, until: AnchorSchema });
export const NotebookStoryPropsSchema = z.strictObject({
  /** S01: the only database dies, the shop is back with one order missing; last: a notebook glows in */
  hook: z.strictObject({
    orders: z.number().int().min(2).max(10).default(10), back: z.number().int().min(1).max(10).default(9),
    db_at: AnchorSchema, crash_at: AnchorSchema, gone_at: AnchorSchema, clock: z.strictObject({ from: z.string().min(1).max(5), to: z.string().min(1).max(5), at: AnchorSchema }),
    back_at: AnchorSchema, missing_at: AnchorSchema, message_at: AnchorSchema, question_at: AnchorSchema, notebook_at: AnchorSchema,
  }).optional(),
  /** S03: one notebook, everyone waits, it is gone */
  one: z.strictObject({ at: AnchorSchema, name: z.strictObject({ text: z.string().min(1).max(20), at: AnchorSchema }), readers_at: AnchorSchema, lost_at: AnchorSchema, until: AnchorSchema }).optional(),
  /** S03: App servers → Cache → one Database with a ring */
  stack: z.strictObject({ at: AnchorSchema, cache_at: AnchorSchema, db_at: AnchorSchema, ring_at: AnchorSchema }).optional(),
  /** S04: lines travel from the writer to two copies; the names change; orders 1, 2, 3 */
  copy: z.strictObject({
    at: AnchorSchema, others_at: AnchorSchema, lines: z.array(AnchorSchema).min(1).max(3), page_at: AnchorSchema,
    rename: z.strictObject({ p: AnchorSchema, r1: AnchorSchema, r2: AnchorSchema }), orders: z.array(AnchorSchema).min(1).max(3), pen_at: AnchorSchema, cross_at: AnchorSchema,
  }).optional(),
  cards: z.strictObject({ items: z.array(z.strictObject({ title: z.string().min(1).max(20), note: z.string().min(1).max(24), icon: z.enum(['db', 'cloud']), at: AnchorSchema })).min(2).max(3), until: AnchorSchema.optional() }).optional(),
  /** S12: two sites, the link is cut, each side has writes the other lacks, a long repair */
  coasts: z.strictObject({ at: AnchorSchema, cut_at: AnchorSchema, cut_text: z.string().min(1).max(6), move_at: AnchorSchema, rows_at: AnchorSchema, bar_at: AnchorSchema, bar_text: z.string().min(1).max(20), end_at: AnchorSchema.optional() }).optional(),
  pulses: z.array(AnchorSchema).default([]),
  pills: z.array(CountPill).max(2).default([]),
  tags: z.array(MemoryTag).max(3).default([]),
  chips: z.array(NameChipSpec).max(3).default([]),
}).refine((p) => p.hook || p.one || p.stack || p.copy || p.cards || p.coasts, 'NotebookStory needs one of hook, one, stack, copy, cards, coasts');

const RepNode = z.enum(['p', 'r1', 'r2']);
const OrderNo = z.number().int().min(1).max(10);
const RepArrive = z.strictObject({ p: AnchorSchema.optional(), r1: AnchorSchema.optional(), r2: AnchorSchema.optional() }).optional();
const repEvent = <K extends string, S extends z.ZodRawShape>(kind: K, shape: S) => z.strictObject({ id: RingId, at: AnchorSchema, kind: z.literal(kind), ...shape });
/** the events are explained in replication/simulate.ts; `arrive` = the word on which a copy LANDS on that replica */
const RepEventSchema = z.discriminatedUnion('kind', [
  repEvent('write', { n: OrderNo, value: z.string().min(1).max(6).optional(), to: RepNode.optional(), ack: z.enum(['async', 'sync', 'one']).default('async'), arrive: RepArrive }),
  repEvent('read', { from: RepNode, n: OrderNo }),
  repEvent('ping', { from: RepNode, to: RepNode }),
  repEvent('quiet', { node: RepNode }), repEvent('crash', { node: RepNode }), repEvent('promote', { node: RepNode }), repEvent('fence', { node: RepNode }), repEvent('catchup', { node: RepNode }),
  repEvent('vote', { node: RepNode, voters: z.array(RepNode).min(1).max(3) }),
  repEvent('cut', {}), repEvent('heal', {}),
  repEvent('delete_all', { arrive: RepArrive }),
  repEvent('reset', { to: RingId.optional(), text: z.string().min(1).max(20).optional() }),
]);
/** ReplicaFlow story checks: orders are written "1-9", "1-8,10" or "none" */
export const ReplicaExpectSchema = z.strictObject({
  rows: z.array(z.strictObject({ node: RepNode, orders: z.string().regex(/^(none|\d+(-\d+)?(,\d+(-\d+)?)*)$/), at: AnchorSchema })).optional(),
  read: z.array(z.strictObject({ event: RingId, found: z.boolean() })).optional(),
  saved: z.array(z.strictObject({ event: RingId, is: z.boolean(), copies: z.number().int().min(0).max(2).optional() })).optional(),
  primaries: z.array(z.strictObject({ count: z.number().int().min(0).max(3), from: AnchorSchema, to: AnchorSchema.optional() })).optional(),
  values: z.array(z.strictObject({ node: RepNode, order: OrderNo, value: z.string().min(1), at: AnchorSchema })).optional(),
});
export const ReplicaFlowPropsSchema = z.strictObject({
  init: z.strictObject({ p: z.number().int().min(0).max(10), r1: z.number().int().min(0).max(10), r2: z.number().int().min(0).max(10) }),
  events: z.array(RepEventSchema).default([]),
  names: z.strictObject({ at: AnchorSchema, until: AnchorSchema }).optional(),
  ranges_at: AnchorSchema.optional(),
  traffic: z.array(z.strictObject({ at: AnchorSchema, until: AnchorSchema, to: z.array(RepNode).min(1).max(3), every: z.number().int().min(4).max(60).default(12) })).default([]),
  rates: z.array(z.strictObject({ at: AnchorSchema, text: z.string().min(1).max(8), unit: z.string().min(1).max(20), note: z.string().min(1).max(20).optional() })).default([]),
  rates_until: AnchorSchema.optional(),
  page: z.strictObject({ title: z.string().min(1).max(12), at: AnchorSchema, reads: z.array(RingId).min(1), until: AnchorSchema.optional() }).optional(),
  show_saved: z.boolean().default(false),
  steps: z.array(z.strictObject({ no: z.number().int().min(1).max(5), text: z.string().min(1).max(12), at: AnchorSchema })).max(3).default([]),
  steps_until: AnchorSchema.optional(),
  backup: z.strictObject({ at: AnchorSchema, rows: OrderNo }).optional(),
  facts: z.array(z.strictObject({ from: z.string().min(1).max(26), to: z.string().min(1).max(10), at: AnchorSchema })).max(2).default([]),
  label: z.strictObject({ text: z.string().min(1).max(20), at: AnchorSchema, until: AnchorSchema }).optional(),
  focus: z.array(z.strictObject({ nodes: z.union([z.literal('all'), z.array(RepNode).min(1)]), at: AnchorSchema })).default([]),
  pulses: z.array(z.strictObject({ at: AnchorSchema, until: AnchorSchema.optional(), part: z.enum(['p', 'r1', 'r2', 'app', 'backup']), order: OrderNo.optional() })).default([]),
  question: z.strictObject({ at: AnchorSchema, until: AnchorSchema }).optional(),
  pills: z.array(CountPill).max(2).default([]),
  tags: z.array(MemoryTag).max(3).default([]),
  chips: z.array(NameChipSpec).max(3).default([]),
});

// ── DrawerStory + ShardFlow (TASK-036): EP05's receipt drawers and its one fixed app picture (App · Shard 1, 2, 3, later 4) ───────────────────────────
const A = AnchorSchema;
/** EP05's tags may be a little longer: "copies = same data, shards = different data" */
const ShardTag = MemoryTag.extend({ text: z.string().min(1).max(46) });
/** DrawerStory story checks: receipts per drawer before December, new receipts per drawer, pieces in the grid */
export const DrawerExpectSchema = z.strictObject({
  old: z.array(z.number().int().min(0)).length(3).optional(),
  fresh: z.array(z.strictObject({ at: A, drawers: z.array(z.number().int().min(0)).length(3) })).optional(),
  pieces: z.number().int().min(1).optional(),
});
export const DrawerStoryPropsSchema = z.strictObject({
  /** S01: one full database, split into three, two sleep and the third is overloaded; last: a drawer glows in */
  hook: z.strictObject({ db_at: A, full_at: A, split_at: A, share_at: A, idle_at: z.tuple([A, A]), busy_at: A, slow_at: A, even_at: A, drawer_at: A }).optional(),
  /** S03: one drawer fills up, a line forms, two copies are just as full */
  one: z.strictObject({
    at: A, early: z.number().int().min(1).max(11).default(3), grow_at: A, full_at: A, line_at: A, copies_at: A, note: z.strictObject({ text: z.string().min(1).max(12), at: A }), every_at: A,
    facts: z.array(z.strictObject({ text: z.string().min(1).max(12), ok: z.boolean(), at: A })).max(3).default([]),
  }).optional(),
  /** S04: the receipts deal out into three drawers, Drawer → Shard, the numbers */
  split: z.strictObject({
    at: A, split_at: A, space_at: A, file_at: A, machine_at: A, rename_at: A,
    rates: z.array(z.strictObject({ text: z.string().min(1).max(6), about: z.boolean().default(false), at: A, shards: z.union([z.literal(1), z.literal(3)]) })).min(1).max(2), if_at: A,
  }).optional(),
  /** S05: drawers by month; every new receipt says Dec */
  months: z.strictObject({ at: A, rule_at: A, ranges: z.tuple([A, A, A]), fair_at: A, dec_at: A, new_at: A, every: z.number().int().min(8).max(60).default(14), count: z.number().int().min(1).max(8).default(8), line_at: A, hot_at: A, old_at: A }).optional(),
  /** S12: one database → replicas → shards, and the tool that finds the shard */
  path: z.strictObject({ name: z.string().min(1).max(12), one_at: A, replicas_at: A, busy_at: A, shards_at: A, tool: z.strictObject({ text: z.string().min(1).max(20), note: z.string().min(1).max(40), at: A, note_at: A }), until: A }).optional(),
  /** S12: the same pieces, first 15 on each of 32 databases, then 5 on each of 96 */
  grid: z.strictObject({
    name: z.string().min(1).max(12), at: A, pieces_at: A,
    from: z.strictObject({ databases: z.number().int(), each: z.number().int(), at: A, each_at: A, year: z.string().max(6) }),
    to: z.strictObject({ databases: z.number().int(), each: z.number().int(), at: A, each_at: A, year: z.string().max(6), year_at: A }), same_at: A,
  }).optional(),
  pulses: z.array(A).default([]),
  pills: z.array(CountPill).max(2).default([]),
  tags: z.array(ShardTag).max(3).default([]),
  chips: z.array(NameChipSpec).max(3).default([]),
}).refine((p) => p.hook || p.one || p.split || p.months || p.path || p.grid, 'DrawerStory needs one of hook, one, split, months, path, grid');

const ShardNo = z.number().int().min(1).max(4);
const CustomerNo = z.number().int().min(1).max(99);
const Dollars = z.number().int().min(1).max(9999);
/** the events are explained in sharding/simulate.ts */
const ShardEventSchema = z.discriminatedUnion('kind', [
  repEvent('place', { n: CustomerNo }), repEvent('write', { n: CustomerNo }),
  repEvent('run', { ns: z.array(CustomerNo).min(1).max(60), every: z.number().int().min(4).max(60).default(12) }),
  repEvent('ask', { n: CustomerNo, back: A.optional() }),
  /** `land` = the word on which each shard's answer reaches the app */
  repEvent('ask_all', { sums: z.array(Dollars).min(2).max(4), land: z.array(A).min(2).max(4), total_at: A.optional() }),
  repEvent('clear', {}), repEvent('fold', {}), repEvent('visit', { n: CustomerNo }), repEvent('file', {}),
  repEvent('grow', { how: z.enum(['recount', 'folders']), move_at: A.optional(), every: z.number().int().min(4).max(60).optional() }),
  repEvent('take', { n: CustomerNo, amount: Dollars }), repEvent('give', { n: CustomerNo, amount: Dollars }),
  repEvent('merge', {}), repEvent('transfer', { from: CustomerNo, to: CustomerNo, amount: Dollars }), repEvent('split', {}),
  repEvent('crash', { shard: ShardNo }), repEvent('copies', {}),
  repEvent('reset', { to: RingId.optional(), text: z.string().min(1).max(30).optional() }),
]);
/** ShardFlow story checks (sharding/checks.ts) */
export const ShardExpectSchema = z.strictObject({
  on: z.array(z.strictObject({ item: CustomerNo, shard: ShardNo, at: A })).optional(),
  orders: z.array(z.strictObject({ at: A, loads: z.array(z.number().int().min(0)).min(3).max(4) })).optional(),
  touched: z.array(z.strictObject({ event: RingId, shards: z.array(ShardNo).min(1) })).optional(),
  total: z.array(z.strictObject({ event: RingId, sum: z.number().int().min(1) })).optional(),
  moved: z.array(z.strictObject({ event: RingId, items: z.array(CustomerNo), each: z.number().int().min(0).optional() })).optional(),
  keeps_folder: z.strictObject({ customers: CustomerNo }).optional(),
  credit: z.array(z.strictObject({ at: A, amounts: z.record(z.string(), z.number().int()) })).optional(),
  atomic: z.array(z.strictObject({ event: RingId })).optional(),
  dark: z.array(z.strictObject({ at: A, shards: z.array(ShardNo) })).optional(),
});
export const ShardFlowPropsSchema = z.strictObject({
  shards: z.literal(3).default(3), kind: z.enum(['customer', 'folder']).default('customer'),
  /** customers / folders 1..n that are filed from the start */
  items: z.number().int().min(0).max(12).default(12),
  /** store credit per customer: the cards show accounts instead of customers */
  credit: z.record(z.string().regex(/^\d+$/), Dollars).optional(),
  events: z.array(ShardEventSchema).default([]),
  names: z.array(z.strictObject({ n: CustomerNo, name: z.string().min(1).max(6), at: A })).default([]),
  load: z.strictObject({ at: A, full: z.number().int().min(1), label: z.string().min(1).max(14).default('orders') }).optional(),
  page: z.strictObject({ title: z.string().min(1).max(12), at: A, ask: RingId, unit: z.string().max(2).default(''), until: A.optional() }).optional(),
  list: z.strictObject({ at: A }).optional(),
  counters: z.array(z.strictObject({ event: RingId, at: A, until: A.optional() })).max(2).default([]),
  job: z.strictObject({ at: A, title: z.string().min(1).max(14), until: A.optional() }).optional(),
  both: z.strictObject({ text: z.string().min(1).max(24), at: A }).optional(),
  group: z.strictObject({ shard: ShardNo, name: z.string().min(1).max(6), things: z.array(z.string().min(1).max(9)).min(1).max(3), at: A, ring_at: A }).optional(),
  compare: z.strictObject({ at: A, items: z.array(z.strictObject({ title: z.string().min(1).max(14), shards: z.number().int().min(1).max(3), when: z.string().min(1).max(16), at: A, when_at: A })).length(2) }).optional(),
  ladder: z.strictObject({ items: z.array(z.strictObject({ text: z.string().min(1).max(16), note: z.string().min(1).max(14).optional(), at: A })).min(3).max(5), until: A }).optional(),
  traffic: z.array(z.strictObject({ at: A, until: A, every: z.number().int().min(4).max(60).default(8) })).default([]),
  labels: z.array(z.strictObject({ text: z.string().min(1).max(44), at: A, until: A })).max(5).default([]),
  focus: z.array(z.strictObject({ shards: z.union([z.literal('all'), z.array(ShardNo).min(1)]), at: A })).default([]),
  pulses: z.array(z.strictObject({ at: A, until: A.optional(), part: z.union([z.enum(['app', 'copies', 'shards']), ShardNo]), item: CustomerNo.optional() })).default([]),
  pills: z.array(CountPill).max(2).default([]),
  tags: z.array(ShardTag).max(3).default([]),
  chips: z.array(NameChipSpec).max(3).default([]),
});

// ── PizzaCall + ServiceMap + ServerGrid (TASK-039): EP06's phone call, its one fixed box map and the grid of machines ─────────────────────────
const SvcId = z.enum(['order', 'payment', 'restaurant', 'delivery']);
const PlaceId = z.enum(['phone', 'order', 'payment', 'restaurant', 'delivery']);
const SayToneS = z.enum(['ok', 'wait', 'fail', 'idle']);
const PizzaScreenS = z.enum(['order', 'pick', 'spin', 'timeout', 'paid', 'call', 'dead']);
const Short = (n: number) => z.string().min(1).max(n);
const BeatText = (n: number) => z.strictObject({ at: AnchorSchema, text: Short(n) });
const ScreensS = z.array(z.strictObject({ at: AnchorSchema, screen: PizzaScreenS })).min(1);
const pizzaShape = {
  at: AnchorSchema.default('scene_start'), until: AnchorSchema.optional(),
  phone: z.strictObject({ at: AnchorSchema.default('scene_start'), big: z.boolean().default(false), slide_at: AnchorSchema.optional(), pick_at: AnchorSchema.optional(), screens: ScreensS, taps_at: z.array(AnchorSchema).default([]), looks_at: z.array(AnchorSchema).default([]) }).optional(),
  notices_look_at: z.array(AnchorSchema).default([]),
  notices: z.array(BeatText(18)).max(2).default([]), oks: z.array(BeatText(28)).max(3).default([]),
  shop: z.strictObject({
    at: AnchorSchema.default('scene_start'), title: Short(20).default('Pizza shop'), centre: z.boolean().default(false), dark_at: AnchorSchema.optional(),
    stations: z.array(z.strictObject({ item: z.enum(['phone', 'card', 'oven', 'driver']), at: AnchorSchema, look_at: AnchorSchema.optional(), broken_at: AnchorSchema.optional() })).max(4).default([]),
    list: z.strictObject({ at: AnchorSchema, rows: z.array(z.number().int().min(1)).min(1).max(4), hit: z.number().int(), hit_at: AnchorSchema }).optional(),
    rooms: z.strictObject({ at: AnchorSchema, counter_at: AnchorSchema, ask_at: AnchorSchema.optional(), kitchen_at: AnchorSchema, news_at: AnchorSchema.optional() }).optional(),
    holds: z.strictObject({ at: AnchorSchema, count: z.number().int().min(1).max(6).default(6), every: z.number().int().min(1).default(5) }).optional(),
  }).optional(),
  call: z.strictObject({ at: AnchorSchema, says: z.array(z.strictObject({ at: AnchorSchema, text: Short(16), icon: z.enum(['slice', 'card', 'receipt', 'check', 'handset', 'cross']).optional(), back: z.boolean().optional() })).default([]), breaks_at: AnchorSchema.optional() }).optional(),
  maybes: z.array(z.strictObject({ at: AnchorSchema, text: Short(26), knows: z.boolean(), out: z.strictObject({ at: AnchorSchema, text: Short(24), pizzas: z.number().int().min(0).max(2) }).optional() })).max(2).default([]),
};
const bandShape = { pills: z.array(CountPill).max(2).default([]), tags: z.array(MemoryTag).default([]), chips: z.array(NameChipSpec).default([]) };
/** PizzaCall: phone, call line, pizza shop (custom/pizzaModel.ts) */
export const PizzaCallPropsSchema = z.strictObject({ ...pizzaShape, ...bandShape });
/** the events are explained in services/simulate.ts */
const ServiceEventSchema = z.discriminatedUnion('kind', [
  repEvent('send', { from: PlaceId, to: PlaceId, text: Short(18), as: z.enum(['request', 'answer', 'news']).optional(), key: Short(8).optional(), pay: z.number().int().min(1).optional(), lost: z.boolean().optional(), where: z.number().min(0.2).max(0.8).optional(), land_at: AnchorSchema.optional(), label: Short(20).optional(), until: AnchorSchema.optional() }),
  repEvent('order', { n: z.number().int().min(1), hop: z.number().int().min(12).optional() }),
  repEvent('wait', { service: SvcId, until: AnchorSchema }),
  repEvent('crash', { service: SvcId }), repEvent('slow', { service: SvcId }), repEvent('recover', { service: SvcId }),
  repEvent('traffic', { rps: z.number().int().min(0), servers: z.number().int().min(1).max(5), safe: z.number().int().min(1) }),
  repEvent('server_down', { server: z.number().int().min(1).max(5) }),
  repEvent('pile', { every: z.number().int().min(2), count: z.number().int().min(1).max(20), slots: z.number().int().min(1).max(10) }),
  repEvent('release', { count: z.number().int().min(1).max(10), every: z.number().int().min(1).optional() }),
  repEvent('learn', { service: SvcId, version: z.number().int().min(0) }),
  repEvent('reset', { to: RingId.optional(), text: Short(24).optional() }),
]);
const FateS = z.enum(['request_lost', 'down', 'answer_lost']);
/** ServiceMap story checks (services/checks.ts) */
export const ServiceExpectSchema = z.strictObject({
  stories: z.array(z.strictObject({ fate: FateS, payment_knows: z.boolean(), work_done: z.boolean() })).optional(),
  got: z.array(z.strictObject({ service: SvcId, at: AnchorSchema, is: z.boolean() })).optional(),
  answered: z.array(z.strictObject({ place: PlaceId, at: AnchorSchema, is: z.boolean() })).optional(),
  charged: z.array(z.strictObject({ at: AnchorSchema, total: z.number().int().min(0), records: z.number().int().min(0) })).optional(),
  running: z.array(z.strictObject({ at: AnchorSchema, services: z.array(SvcId) })).optional(),
  passed: z.array(z.strictObject({ at: AnchorSchema, orders: z.number().int().min(0) })).optional(),
  loads: z.array(z.strictObject({ at: AnchorSchema, each: z.number().int(), servers: z.number().int(), sum: z.number().int() })).optional(),
  held: z.array(z.strictObject({ at: AnchorSchema, slots: z.number().int().min(0), full: z.boolean() })).optional(),
  versions: z.array(z.strictObject({ at: AnchorSchema, old: z.array(SvcId) })).optional(),
  log: z.array(z.strictObject({ at: AnchorSchema, order: z.string(), payment: z.string(), first: SvcId })).optional(),
});
const DayTime = z.string().regex(/^\d{1,2}:\d{2}:\d{2}$/, 'a time like 10:00:05');
const DotsS = z.strictObject({ service: SvcId, at: AnchorSchema, dots: z.number().int().min(1).max(10), text: Short(12) });
export const ServiceMapPropsSchema = z.strictObject({
  ...bandShape, at: AnchorSchema.default('scene_start'), boxes: z.array(SvcId).min(1).default(['order', 'payment', 'restaurant', 'delivery']),
  phone: z.strictObject({ at: AnchorSchema.default('scene_start'), screens: ScreensS.default([{ at: 'scene_start', screen: 'order' }]), taps_at: z.array(AnchorSchema).default([]) }).optional(),
  events: z.array(ServiceEventSchema).default([]),
  status: z.strictObject({ mode: z.enum(['run', 'order', 'off']).default('run'), at: AnchorSchema.default('scene_start'), old: Short(18).default('pending'), new: Short(18).default('confirmed'), paid: Short(18).default('paid') }).default({ mode: 'run', at: 'scene_start', old: 'pending', new: 'confirmed', paid: 'paid' }),
  says: z.array(z.strictObject({ service: SvcId, at: AnchorSchema, until: AnchorSchema.optional(), text: Short(22), tone: SayToneS })).default([]),
  shops: z.array(z.strictObject(pizzaShape)).max(2).default([]),
  mono: z.strictObject({ at: AnchorSchema, title: Short(20), blocks: z.array(z.strictObject({ service: SvcId, at: AnchorSchema })).length(4), busy: DotsS.optional(), quiet: DotsS.optional(), ship_at: AnchorSchema.optional(), split_at: AnchorSchema, data_at: AnchorSchema, one_at: AnchorSchema.optional(), one_gone_at: AnchorSchema.optional(), lines_at: AnchorSchema, calls_at: AnchorSchema.optional() }).optional(),
  insets: z.array(z.strictObject({ at: AnchorSchema, until: AnchorSchema, kind: z.enum(['copy', 'crash']), text: Short(30) })).default([]),
  code: z.strictObject({ at: AnchorSchema, until: AnchorSchema, run_at: AnchorSchema, text: Short(30) }).optional(),
  rows: z.strictObject({ at: AnchorSchema, items: z.array(z.strictObject({ at: AnchorSchema, fate: FateS, title: Short(34) })).length(3), same_at: AnchorSchema }).optional(),
  servers: z.strictObject({ at: AnchorSchema, until: AnchorSchema, safe_at: AnchorSchema }).optional(),
  slots: z.strictObject({ at: AnchorSchema, until: AnchorSchema, per_row: z.number().int().min(1).max(5).default(5), full_at: AnchorSchema }).optional(),
  maybes: z.strictObject({ until: AnchorSchema, items: z.array(z.strictObject({ at: AnchorSchema, text: Short(24), icon: z.enum(['lost', 'cross', 'wait', 'check']) })).length(4) }).optional(),
  big: z.strictObject({ at: AnchorSchema, until: AnchorSchema.optional(), left: Short(14), right: Short(18), right_at: AnchorSchema }).optional(),
  book: z.strictObject({ at: AnchorSchema, title: Short(24), right: z.number().int().min(1) }).optional(),
  columns: z.strictObject({ at: AnchorSchema, items: z.array(z.strictObject({ at: AnchorSchema, title: Short(20), tone: z.enum(['wait', 'ok']), rows: z.array(z.strictObject({ at: AnchorSchema, text: Short(22), icon: z.enum(['receipt', 'search', 'wallet']) })).min(1).max(3) })).length(2) }).optional(),
  clocks: z.strictObject({ at: AnchorSchema, until: AnchorSchema.optional(), lines: z.array(z.strictObject({ id: RingId, at: AnchorSchema, service: SvcId, text: Short(24), true: DayTime })).length(2), skew: z.partialRecord(SvcId, z.number()).default({}), fix: z.strictObject({ service: SvcId, at: AnchorSchema, by: z.number().int() }).optional(), log_at: AnchorSchema, log_gone_at: AnchorSchema, ntp: z.strictObject({ at: AnchorSchema, until: AnchorSchema, gap_at: AnchorSchema, gap: Short(34) }).optional() }).optional(),
  steps: z.strictObject({ at: AnchorSchema, title: Short(34), items: z.array(z.strictObject({ at: AnchorSchema, service: SvcId, text: Short(12) })).length(3) }).optional(),
  labels: z.array(z.strictObject({ at: AnchorSchema, until: AnchorSchema.optional(), text: Short(30), tone: SayToneS.default('idle'), place: z.enum(['top', 'order', 'phone', 'map']).default('top') })).default([]),
  rings: z.array(z.strictObject({ at: AnchorSchema, service: SvcId })).default([]),
  camera: z.array(z.strictObject({ at: AnchorSchema, focus: z.union([z.literal('all'), z.array(SvcId).min(1)]), zoom: z.number().min(1).max(1.35).default(1.2) })).default([]),
});
/** ServerGrid story checks: how many machines have the change at a moment */
export const GridExpectSchema = z.strictObject({ reached: z.array(z.strictObject({ at: AnchorSchema, machines: z.number().int().min(0) })) });
export const ServerGridPropsSchema = z.strictObject({
  ...bandShape, at: AnchorSchema.default('scene_start'), cols: z.number().int().min(4).max(10), rows: z.number().int().min(2).max(6), name: Short(16), name_at: AnchorSchema,
  rule: z.strictObject({ at: AnchorSchema, text: Short(22), hidden_at: AnchorSchema, hidden: Short(24) }), about: BeatText(34).optional(), notes: z.array(z.strictObject({ at: AnchorSchema, until: AnchorSchema, text: Short(30), tone: z.enum(['ok', 'idle']).default('idle') })).max(2).default([]),
  wave: z.strictObject({ at: AnchorSchema, frames: z.number().int().min(10).max(90) }), busy: z.strictObject({ at: AnchorSchema, label: Short(8) }), errors_at: AnchorSchema,
  facts: z.array(BeatText(28)).max(2).default([]), network: z.strictObject({ at: AnchorSchema, until: AnchorSchema, text: Short(28) }).optional(),
  steps: z.strictObject({ at: AnchorSchema, items: z.array(z.strictObject({ at: AnchorSchema, count: z.number().int().min(1), text: Short(16) })).length(3), checks_at: z.array(AnchorSchema).length(2) }).optional(),
});

// ── the AI course (TASK-A01): looks `night` and `white` only ─────────────────────────────────────────────────────────────
/** memory tag of a course scene: `accent` = index of the word that gets the underline */
const CourseTag = z.strictObject({ text: z.string().min(1).max(50), at: A, until: A.optional(), accent: z.number().int().min(0).optional() });
const courseBand = { tags: z.array(CourseTag).max(3).default([]), chips: z.array(NameChipSpec).max(3).default([]) };
/** line numbers of the code, from 1: 3 · "2-4" · "2-4,6" */
const Lines = z.union([z.number().int().min(1), z.string().regex(/^\d+(-\d+)?(,\s*\d+(-\d+)?)*$/, 'lines like 3, "2-4" or "2-4,6"')]);

export const ReplyCardsPropsSchema = z.strictObject({
  content: z.strictObject({ at: A, blocks: z.array(z.strictObject({ type: z.string().min(1).max(12), text: z.string().min(1).optional(), at: A.optional(), /** the words come one after the other, over this many frames */ over: z.number().int().min(10).max(300).optional() })).min(1).max(3), /** the last text stops in the middle: a dashed edge after its last word */ cut_at: A.optional() }),
  stop: z.strictObject({ at: A, reason: z.enum(['end_turn', 'max_tokens']).default('end_turn'), flip: z.strictObject({ at: A, reason: z.enum(['end_turn', 'max_tokens']), /** beside the first reason until it flips */ before: z.string().min(1).max(12).default('last time') }).optional() }),
  usage: z.strictObject({ at: A, input: z.number().int().min(0), output: z.number().int().min(0) }),
  focus: z.array(z.strictObject({ at: A, part: z.enum(['content', 'stop', 'usage', 'all']) })).default([]),
  ...courseBand,
});
export const CodePanelPropsSchema = z.strictObject({
  /** the code: a list of lines, or one block of text (`code: |`) */
  lines: z.array(z.string()).min(1).optional(), code: z.string().min(1).optional(),
  lang: z.enum(['python', 'json', 'text']).default('python'),
  show: z.array(z.strictObject({ at: A, lines: Lines })).default([]),
  highlight: z.array(z.strictObject({ at: A, lines: z.union([Lines, z.literal('none')]) })).default([]),
  note: z.array(z.strictObject({ at: A, line: z.number().int().min(1), text: z.string().min(1).max(40), until: A.optional() })).default([]),
  side: z.enum(['full', 'left', 'right']).default('full'),
  /** the reply cards on the other side of the code */
  beside: z.strictObject({ custom: z.literal('ReplyCards'), props: ReplyCardsPropsSchema.omit({ tags: true, chips: true }) }).optional(),
  /** a small picture right of the code, one at a time (side: full): what stands at the stop of a taxi (TaxiRide), or a photo, a question, both; or what happens after an error (retries, busy, offline, log), or what a cashier does with a note (suggest, whose, login, limit, person, paid, form), or where the key comes from (nothing, findskey, dials, nokey), or the parts of a prompt (boxes, opentag, closetag, role), or examples (pair, quieturgent, loudnormal, health, ownbox), or a form and what comes back (classform, sendform, filled, realnumber, cutform, halfjson), or a summary of a long chat (asksummary, gotsummary, swaphistory), or a document with citations (docblock, citeon, asksecond, citeblocks, quoteunder, oneclick), or a block in the cache (cachedblock, newquestion, cacheline), or one tool and its label (freetable, staysaway, roomstays, otherswitch, notheating, dateslot, numberslot, wrongshape), or an MCP server and who uses it (servername, onelineabove, becomeslabel, writewithcare, addressin, theyconnect, nolooping), or the parts of a Skill (skillfolder, skillwhen, skillsteps, skillresult) */
  pics: z.array(z.strictObject({ at: A, place: z.enum(['house', 'bridge', 'meter', 'gate', 'coffee', 'noway', 'fork', 'photo', 'question', 'both', 'retries', 'busy', 'offline', 'log', 'suggest', 'whose', 'login', 'limit', 'person', 'paid', 'please', 'form', 'nothing', 'findskey', 'dials', 'nokey', 'boxes', 'opentag', 'closetag', 'role', 'pair', 'quieturgent', 'loudnormal', 'health', 'ownbox', 'classform', 'sendform', 'filled', 'realnumber', 'cutform', 'halfjson', 'asksummary', 'gotsummary', 'swaphistory', 'docblock', 'citeon', 'asksecond', 'citeblocks', 'quoteunder', 'oneclick', 'cachedblock', 'newquestion', 'cacheline', 'ringask', 'ringstop', 'ringrun', 'ringback', 'ringagain', 'keepreply', 'manytools', 'idtoid', 'toolfail', 'toolhint', 'errorflag', 'otherway', 'freetable', 'staysaway', 'roomstays', 'otherswitch', 'notheating', 'dateslot', 'numberslot', 'wrongshape', 'servername', 'onelineabove', 'becomeslabel', 'writewithcare', 'addressin', 'theyconnect', 'nolooping', 'skillfolder', 'skillwhen', 'skillsteps', 'skillresult']), text: z.string().min(1).max(16).optional() })).max(8).default([]),
  ...courseBand,
}).refine((p) => (p.lines === undefined) !== (p.code === undefined), 'give the code as `lines` or as `code`, not both');

const FolderNames = { left: z.string().min(1).max(14), right: z.string().min(1).max(14), folder: z.string().min(1).max(14) };
const LetterIds = z.union([RingId.transform((x) => [x]), z.array(RingId).min(1)]);
const FolderEventSchema = z.discriminatedUnion('kind', [
  repEvent('append', { letters: LetterIds }),
  /** without `letters` the whole folder goes; with `letters` only these, without the folder (= the bug) */
  repEvent('send', { letters: LetterIds.optional() }),
  repEvent('reply', { letter: RingId }),
  repEvent('forget', {}),
  repEvent('rename', { left: FolderNames.left.optional(), right: FolderNames.right.optional(), folder: FolderNames.folder.optional() }),
  /** `draft`: the note first lies open under the folder, with its full text (one or two lines) */
  repEvent('pin', { text: z.string().min(1).max(40), tokens: z.number().int().min(1), draft: z.strictObject({ at: A, lines: z.array(z.string().min(1)).min(1).max(2) }).optional() }),
  repEvent('weigh', { typed_at: A.optional(), total_at: A.optional(), label: z.string().min(1).max(16).optional() }),
]);
export const FolderExpectSchema = z.strictObject({
  sent: z.array(z.strictObject({ request: RingId, letters: z.array(RingId) })).optional(),
  tokens: z.array(z.strictObject({ request: RingId, sum: z.number().int().min(0) })).optional(),
  knows: z.array(z.strictObject({ request: RingId, text: z.string().min(1), is: z.boolean() })).optional(),
  totals: z.strictObject({ sent: z.number().int(), typed: z.number().int() }).optional(),
  blank: z.array(z.strictObject({ after: RingId })).optional(),
});
export const FolderStoryPropsSchema = z.strictObject({
  letters: z.array(z.strictObject({ id: RingId, role: z.enum(['user', 'assistant']), text: z.string().min(1).max(40), tokens: z.number().int().min(1).optional() })).min(1).max(8),
  /** tokens of a letter that does not say its own number */
  tokens_each: z.number().int().min(1).default(20),
  /** letters that are in the folder when the scene starts */
  start: z.array(RingId).default([]),
  names: z.strictObject(FolderNames).default({ left: 'Your app', right: 'Claude', folder: 'Request' }),
  events: z.array(FolderEventSchema).min(1),
  /** the folder appears around the letters on this word; `none` = loose letters, no folder; default: it is there from the start */
  folder_at: A.optional(), folder: z.literal('none').optional(),
  marks: z.array(z.strictObject({ letter: RingId, at: A, is: z.enum(['ok', 'fail']) })).default([]),
  ...courseBand,
});
export const ExamCardPropsSchema = z.strictObject({
  eyebrow: z.string().min(1).max(30).default('Exam-style question'),
  question: z.string().min(1),
  options: z.array(z.strictObject({ text: z.string().min(1), at: A, /** why it is wrong, or right (at most two lines) */ reason: z.strictObject({ text: z.string().min(1), at: A }).optional() })).min(3).max(4),
  correct: z.enum(['A', 'B', 'C', 'D']),
  answer_at: A,
  cue_text: z.string().default('Pause & think'),
});
const Mark = z.enum(['ok', 'fail']);
export const ChatWindowPropsSchema = z.strictObject({
  title: z.string().min(1).max(30).optional(),
  messages: z.array(z.strictObject({ from: z.enum(['user', 'app']), text: z.string().min(1), at: A, /** the word on which it turns out wrong */ fail_at: A.optional(), pulses: z.array(A).max(3).default([]) })).max(5).default([]),
  /** TASK-A04: `other` = the app's messages come from any bot, so they are not orange */
  bot: z.enum(['claude', 'other']).default('claude'),
  /** TASK-A04: the window moves left, a closed shop door with this sign appears */
  door: z.strictObject({ at: A, lines: z.array(z.string().min(1).max(12)).min(1).max(2) }).optional(),
  /** TASK-A04: two windows side by side instead of one chat; `past_at`: the row is old, grey and without its ✓ */
  pair: z.array(z.strictObject({ title: z.string().min(1).max(24), rows: z.array(z.strictObject({ text: z.string().min(1), at: A, is: z.enum(['plain', 'ok', 'fail']).default('plain'), past_at: A.optional() })).min(1).max(7) })).length(2).optional(),
  ...courseBand,
}).refine((p) => (p.pair ? !p.title && !p.messages.length && !p.door : !!p.title && p.messages.length > 0), 'give `title` and `messages`, or `pair`');

// TASK-A04: module 0
const Name = z.string().min(1).max(24);
export const CarStoryPropsSchema = z.strictObject({
  /** the engine is Claude: `label` = the everyday name, `name` lands on `at` */
  engine: z.strictObject({ label: Name.default('engine'), name: Name.default('Claude'), at: A }),
  /** the car appears around the engine */
  body_at: A,
  parts: z.array(z.strictObject({ part: z.enum(['steering', 'wheels', 'gauge', 'test', 'brakes']), label: Name, name: Name, at: A, /** its name in the app; default: with the part */ name_at: A.optional() })).min(1).max(5),
  /** the engine shakes a little */
  pulses: z.array(A).max(4).default([]),
  /** this part is not there after all: rose, dashed, ✗ */
  missing: z.strictObject({ part: z.enum(['steering', 'wheels', 'gauge', 'test', 'brakes']), text: Name, at: A }).optional(),
  ...courseBand,
});
export const COURSE_STOPS = ['Start here', 'Models and cost', 'Messages API', 'Prompts and context', 'Tools and MCP', 'Agents', 'Claude Code', 'Evals', 'Security', 'Practice'];
const StopNo = z.number().int().min(0).max(9);
export const RoadMapPropsSchema = z.strictObject({
  /** the ten stops, 0 to 9; default: the ten modules of the course */
  stops: z.array(z.string().min(1).max(40)).default(COURSE_STOPS),
  lit: z.array(z.strictObject({ stop: StopNo, at: A })).max(10).default([]),
  current: z.strictObject({ stop: StopNo, at: A, text: z.string().min(1).max(16).default('you are here') }).optional(),
  /** the road hops over this stop */
  skip: z.strictObject({ stop: StopNo, at: A, text: z.string().min(1).max(24).default('know it? skip it') }).optional(),
  pulses: z.array(A).max(4).default([]),
  ...courseBand,
});
export const BarListPropsSchema = z.strictObject({
  /** what the numbers are a share of */
  title: z.string().min(1).max(60).optional(),
  rows: z.array(z.strictObject({ label: z.string().min(1).max(30), value: z.number().positive(), at: A })).min(2).max(8),
  unit: z.string().max(4).default('%'),
  /** bigger bars and words, for two to four rows without `keep` */
  large: z.boolean().optional(),
  /** these rows (from 1) stay lit, the others step back; their sum is counted and stands beside them with `text` */
  keep: z.strictObject({ rows: z.array(z.number().int().min(1)).min(1), at: A, text: z.string().min(1).max(24), text_at: A.optional() }).optional(),
  ...courseBand,
});
export const BarExpectSchema = z.strictObject({ sum: z.number().optional(), kept: z.number().optional() });
export const FactCardPropsSchema = z.strictObject({
  eyebrow: z.string().min(1).max(50), title: z.string().min(1).max(60), title_at: A.optional(),
  /** the month the facts were true */
  date: z.strictObject({ text: z.string().min(1).max(20), at: A }),
  facts: z.array(z.strictObject({ value: z.string().min(1).max(14), label: z.string().min(1).max(30), at: A })).min(2).max(4),
  /** lines below; `strong` = the one that must be easy to read */
  notes: z.array(z.strictObject({ text: z.string().min(1).max(80), at: A, strong: z.boolean().default(false) })).max(3).default([]),
  pulses: z.array(z.strictObject({ note: z.number().int().min(1), at: A })).max(4).default([]),
});
const Renamed = z.strictObject({ name: z.string().min(1).max(14), at: A });
export const LibraryStoryPropsSchema = z.strictObject({
  shelves: z.array(Renamed).length(4),
  books: z.strictObject({ name: z.string().min(1).max(14).default('Books'), then: Renamed.optional() }).default({ name: 'Books' }),
  reader: z.strictObject({ name: z.string().min(1).max(14).default('Friend'), at: A, then: Renamed.optional() }),
  /** a text goes in, the next piece comes out */
  runs: z.array(z.strictObject({ text: z.string().min(1).max(40), at: A, next: z.string().min(1).max(20), next_at: A })).min(1).max(3),
  ...courseBand,
});
const PartId = z.string().regex(/^[a-z][a-z0-9_]*$/, 'part id');
const MeterSpec = z.strictObject({ name: z.string().min(1).max(20), sub: z.string().min(1).max(30), at: A, coins: z.strictObject({ count: z.number().int().min(1).max(6), at: A }).optional() });
export const TelegraphOfficePropsSchema = z.strictObject({
  /** `claude: true` = the office is Claude (orange) */
  office: z.strictObject({ sign: z.string().min(1).max(24), claude: z.boolean().default(false), then: z.strictObject({ name: z.string().min(1).max(24), at: A }).optional() }),
  /** the form with the words: each is paid from `pay_at`, one every `pay_every` frames; `strike` = words (from 1) that are struck out again */
  form: z.strictObject({ title: z.string().min(1).max(20).default('TELEGRAM'), words: z.array(z.string().min(1).max(10)).min(2).max(6), at: A, each: z.number().positive().default(10), pay_at: A, pay_every: z.number().int().min(4).max(30).default(8), strike: z.strictObject({ words: z.array(z.number().int().min(1)).min(1).max(3), at: A }).optional() }).optional(),
  /** the display on the roof shows the price of the form */
  display: z.strictObject({ label: z.string().min(1).max(24), at: A, then: z.strictObject({ name: z.string().min(1).max(24), at: A }).optional() }).optional(),
  /** poles and a wire to the right; on `sends` a telegram leaves */
  wire: z.boolean().default(false), sends: z.array(A).max(4).default([]),
  meters: z.strictObject({ in: MeterSpec.optional(), out: MeterSpec.optional() }).default({}),
  /** cents per 1,000 tokens */
  prices: z.strictObject({ in: z.number().positive(), out: z.number().positive() }).default({ in: 1, out: 5 }),
  /** tokens per sheet of paper */
  sheet: z.number().int().positive().default(100),
  parts: z.array(z.strictObject({ id: PartId, name: z.string().min(1).max(16), tokens: z.number().int().positive(), lane: z.enum(['in', 'out']).default('in'), at: A, label: z.boolean().default(true) })).max(6).default([]),
  /** sheets travel into the office, or out of it */
  feeds: z.array(z.strictObject({ lane: z.enum(['in', 'out']), at: A })).max(6).default([]),
  /** "3,000 tokens = 3¢" under a pile, counted */
  sums: z.strictObject({ in: A.optional(), out: A.optional() }).default({}),
  total: z.strictObject({ at: A, label: z.string().min(1).max(24).default('one request') }).optional(),
  day: z.strictObject({ requests: z.number().int().positive(), at: A, total_at: A }).optional(),
  /** the part on top of a pile becomes smaller; the meter above it shows what that saves */
  cuts: z.array(z.strictObject({ part: PartId, keep: z.number().min(0).max(1), at: A, until: A.optional(), /** without a label the meter stays as it is */ label: z.string().min(1).max(30).optional(), cents_at: A.optional(), day_at: A.optional() })).max(2).default([]),
  focus: z.array(z.strictObject({ part: PartId, at: A, until: A.optional() })).max(4).default([]),
  good: z.strictObject({ part: PartId, at: A }).optional(),
  label: z.string().min(1).max(44).optional(),
  ...courseBand,
});
export const TelegraphExpectSchema = z.strictObject({ in_cents: z.number().optional(), out_cents: z.number().optional(), total_cents: z.number().optional(), per_day: z.number().optional(), saved_per_day: z.record(z.string(), z.number()).optional() });
export const TokenSplitPropsSchema = z.strictObject({
  /** the sentence: each piece is a word (or `glue: true` = a sign without a space before it) that falls into its `parts` on `at` */
  pieces: z.array(z.strictObject({ word: z.string().min(1).max(20), parts: z.array(z.string().min(1)).min(1).max(5).optional(), glue: z.boolean().default(false), at: A })).min(1).max(10),
  text_at: A.optional(), label: z.string().min(1).max(24).optional(), count_at: A.optional(),
  /** single blocks for what counts too; a space is drawn as its sign */
  extras: z.array(z.strictObject({ text: z.string().min(1).max(3), name: z.string().min(1).max(16), at: A })).max(4).default([]),
  /** one square per word, one per token */
  ratio: z.strictObject({ at: A, words: z.number().int().min(1).max(144), tokens: z.number().int().min(1).max(216), tokens_at: A, more: z.strictObject({ text: z.string().min(1).max(40), at: A }).optional() }).optional(),
  ...courseBand,
});
export const SplitExpectSchema = z.strictObject({ words: z.number().int().optional(), tokens: z.number().int().optional() });
export const BillStoryPropsSchema = z.strictObject({
  shop: z.string().min(1).max(24), label: z.string().min(1).max(24).optional(),
  chats: z.array(z.strictObject({ at: A, lines: z.number().int().min(1).max(4).default(4) })).min(1).max(2),
  likes: z.array(A).max(4).default([]),
  note: z.strictObject({ text: z.string().min(1).max(24), at: A }).optional(),
  shrink: z.strictObject({ at: A, keep: z.number().min(0.1).max(1).default(0.5), text: z.string().min(1).max(20), text_at: A.optional() }).optional(),
  bills: z.array(z.strictObject({ title: z.string().min(1).max(14), dollars: z.number().int().min(0), at: A, amount_at: A.optional() })).min(1).max(2),
  /** the difference of the two bills, counted */
  diff: z.strictObject({ at: A }).optional(), pulses: z.array(A).max(4).default([]),
  ...courseBand,
});
export const BillExpectSchema = z.strictObject({ diff: z.number().optional() });
// night lesson 1.2: the context window
const NamedThen = { name: z.string().min(1).max(30), then: z.strictObject({ name: z.string().min(1).max(30), at: A }).optional() };
const Unit = z.number().min(0).max(1);
export const DeskStoryPropsSchema = z.strictObject({
  /** the desk seen from above; `then` = its real name */
  desk: z.strictObject({ ...NamedThen, at: A.default('scene_start') }),
  /** who sits at it; on `then` it becomes the model (orange) */
  helper: z.strictObject({ ...NamedThen, at: A }).optional(),
  /** books on the wall behind the desk = what was learned before */
  shelf: z.strictObject({ ...NamedThen, at: A, note: z.strictObject({ text: z.string().min(1).max(30), at: A }).optional(), pulses: z.array(A).max(3).default([]) }).optional(),
  /** `u`, `v` = the middle of the paper on the desk, 0..1. page = a sheet, message = a chat message, tool = a tool result, note = a short summary */
  papers: z.array(z.strictObject({ id: PartId, kind: z.enum(['page', 'message', 'tool', 'note']).default('page'), title: z.string().max(24).default(''), big: z.string().min(1).max(5).optional(), from: z.enum(['user', 'app']).default('user'), u: Unit, v: Unit, at: A, lift_at: A.optional(), out_at: A.optional(), ok_at: A.optional(), fail_at: A.optional(), pulses: z.array(A).max(4).default([]) })).max(16).default([]),
  /** free space on the right; on `write_at` the answer is written there */
  space: z.strictObject({ at: A, text: z.string().min(1).max(30), write_at: A.optional() }).optional(),
  /** a paper beside the desk: the helper cannot use it */
  outside: z.strictObject({ title: z.string().min(1).max(24), note: z.string().min(1).max(30), at: A, then: z.strictObject({ note: z.string().min(1).max(30), at: A }).optional() }).optional(),
  /** `count` loose papers rain down; `twins_at`: a few of them look almost the same; `out_at`: they leave */
  clutter: z.strictObject({ count: z.number().int().min(10).max(1000), at: A, twins_at: A.optional(), out_at: A.optional() }).optional(),
  /** several slips become one */
  gathers: z.array(z.strictObject({ papers: z.array(PartId).min(2), into: PartId, at: A })).max(2).default([]),
  /** the hand: a paper, a place [u, v], or `rest` */
  reach: z.array(z.strictObject({ to: z.union([z.tuple([Unit, Unit]), PartId]), at: A })).max(8).default([]),
  /** "301 papers", counted */
  counter: z.strictObject({ at: A, until: A.optional() }).optional(),
  steps: z.array(z.strictObject({ text: z.string().min(1).max(16), at: A })).max(3).default([]), steps_at: A.optional(), step_pulses: z.array(A).max(3).default([]),
  labels: z.array(z.strictObject({ text: z.string().min(1).max(24), u: Unit, v: Unit, at: A, until: A.optional() })).max(4).default([]),
  glow: z.array(A).max(5).default([]),
  ...courseBand,
});
export const DeskExpectSchema = z.strictObject({ papers: z.array(z.strictObject({ at: A, count: z.number().int().min(0) })).optional() });
export const PileChatPropsSchema = z.strictObject({
  assistant: z.string().min(1).max(16).default('Assistant'), title: z.string().min(1).max(30), /** they appear on these words (default: from the start) */ assistant_at: A.optional(), chat_at: A.optional(),
  /** from the ground up; a sheet is 14 px high */
  docs: z.array(z.strictObject({ id: PartId, name: z.string().min(1).max(24), sheets: z.number().int().min(4).max(30), at: A, out_at: A.optional() })).min(1).max(6),
  /** one question at a time; the one before leaves first */
  asks: z.array(z.strictObject({ q: z.string().min(1).max(60), at: A, a: z.string().min(1).max(60), answer_at: A, is: z.enum(['ok', 'fail']).optional(), mark_at: A.optional(), note: z.strictObject({ text: z.string().min(1).max(36), at: A }).optional() })).max(3).default([]),
  pulses: z.array(z.strictObject({ doc: PartId, at: A })).max(4).default([]), feeds: z.array(A).max(4).default([]),
  ...courseBand,
});
export const PileExpectSchema = z.strictObject({ docs: z.array(z.strictObject({ at: A, count: z.number().int().min(0) })).optional() });
export const WindowBarPropsSchema = z.strictObject({
  title: z.strictObject({ text: z.string().min(1).max(40), at: A }), label: z.string().min(1).max(30).optional(),
  /** `share` of the bar (a drawing, not a measurement); a line break in `name` makes two lines */
  parts: z.array(z.strictObject({ name: z.string().min(1).max(30), icon: z.enum(['gear', 'chat', 'picture', 'tool', 'pen', 'thought']), by: z.enum(['you', 'model']), share: z.number().positive().max(0.6), at: A })).min(2).max(7),
  groups: z.strictObject({ you: z.strictObject({ text: z.string().min(1).max(30), at: A }), model: z.strictObject({ text: z.string().min(1).max(30), at: A }) }),
  /** the bar at its real size */
  size: z.strictObject({ at: A, tokens: z.number().int().positive(), words: z.strictObject({ count: z.number().int().positive(), at: A }), books: z.strictObject({ count: z.number().int().min(1).max(8), text: z.string().min(1).max(30), at: A }), used: z.strictObject({ text: z.string().min(1).max(24), at: A, share: z.number().positive() }) }).optional(),
  pulses: z.array(A).max(4).default([]),
  ...courseBand,
});
export const WindowBarExpectSchema = z.strictObject({ words_per_token: z.number().optional() });
const LaneSpec = z.strictObject({
  title: z.string().min(1).max(50), at: A, request: z.number().positive().max(1.24), request_at: A, request_name: z.string().min(1).max(20).default('your request'),
  answer: z.strictObject({ at: A, edge_at: A, text: z.string().min(1).max(30) }).optional(), fail_at: A.optional(),
  card: z.strictObject({ key: z.string().min(1).max(20), value: z.string().min(1).max(36), at: A, is: z.enum(['fail', 'info']).default('fail') }), pulses: z.array(A).max(4).default([]), measure: z.strictObject({ at: A, text: z.string().min(1).max(30) }).optional(),
});
export const WindowLanesPropsSchema = z.strictObject({ frame: z.string().min(1).max(24).default('context window'), lanes: z.tuple([LaneSpec, LaneSpec]), ...courseBand });
// night lesson 1.3: thinking and effort
const LevelName = z.enum(['low', 'medium', 'high', 'xhigh', 'max']);
export const RoutePlanPropsSchema = z.strictObject({
  shop: z.string().min(1).max(16).default('Flowers'), vans_at: A, stops_at: A, /** the two 10:00 stops get their time */ morning_at: A,
  /** one map, or two side by side. `plan`: which routes; `mark_at`: ✗ (a van must be at two 10:00 stops) or ✓, computed from the routes */
  panels: z.array(z.strictObject({ name: z.string().min(1).max(24), seconds: z.number().int().min(1).max(600), ask_at: A, at: A, plan: z.enum(['clash', 'good']), mark_at: A })).min(1).max(2),
  /** a dial with "?" under every map; one value 0..4 per map */
  settings: z.strictObject({ at: A, values: z.array(z.number().min(0).max(4)).min(1).max(2) }).optional(),
  /** one map: the effort dial beside it turns, then the routes change */
  redo: z.strictObject({ from: LevelName, to: LevelName, turn_at: A, at: A, mark_at: A }).optional(),
  label: z.string().min(1).max(24).optional(), ...courseBand,
});
export const RouteExpectSchema = z.strictObject({ clash: z.array(z.boolean()).optional() });
const WhoKind = z.enum(['friend', 'model', 'claude']);
export const ScratchPaperPropsSchema = z.strictObject({
  /** friend = a person, model = any language model (neutral), claude = orange */
  who: z.strictObject({ kind: WhoKind, name: z.string().min(1).max(20), at: A.default('scene_start'), then: z.strictObject({ kind: WhoKind, name: z.string().min(1).max(20), at: A }).optional() }),
  asks: z.array(z.strictObject({ text: z.string().min(1).max(24), at: A, until: A.optional() })).min(1).max(3),
  /** one sheet at a time; its lines are written on their words */
  sheets: z.array(z.strictObject({ name: z.string().min(1).max(18).optional(), name_at: A.optional(), at: A, out_at: A.optional(), lines: z.array(z.strictObject({ text: z.string().min(1).max(24), at: A, strike_at: A.optional(), ok_at: A.optional() })).max(4).default([]), blank_at: A.optional(), blank_text: z.string().min(1).max(18).optional(), summary: z.strictObject({ at: A, lines: z.array(z.string().min(1).max(24)).min(1).max(4) }).optional() })).max(3).default([]),
  answers: z.array(z.strictObject({ text: z.string().min(1).max(60), at: A, until: A.optional(), is: z.enum(['ok', 'fail']).optional(), mark_at: A.optional(), pieces: z.boolean().default(false), every: z.number().int().min(6).max(30).default(12) })).max(5).default([]),
  answer_name: z.string().min(1).max(16).default('Answer'), answer_name_then: z.strictObject({ name: z.string().min(1).max(16), at: A }).optional(),
  /** a dotted frame around paper and answer = the reply */
  frame: z.strictObject({ text: z.string().min(1).max(20), at: A }).optional(),
  thinks: z.array(A).max(4).default([]), pulses: z.array(z.strictObject({ part: z.enum(['sheet', 'answer', 'who']), at: A })).max(6).default([]), ...courseBand,
});
export const PaperPilesPropsSchema = z.strictObject({
  /** two questions; `sheets` = how much thinking each gets */
  rows: z.array(z.strictObject({ q: z.string().min(1).max(40), level: LevelName.optional(), mail: z.boolean().default(false), at: A, sheets: z.number().int().min(0).max(20), sheets_at: A, over: z.number().int().min(6).max(120).default(30), answer: z.string().min(1).max(24), answer_at: A, pulses: z.array(A).max(3).default([]) })).length(2),
  bot: z.strictObject({ name: z.string().min(1).max(10).default('Claude'), at: A, think_at: z.array(A).max(3).default([]) }).optional(),
  meters: z.strictObject({ time: z.string().min(1).max(12).default('time'), money: z.string().min(1).max(12).default('money'), at: A, pulses: z.array(A).max(3).default([]) }).optional(),
  label: z.string().min(1).max(24).optional(), ...courseBand,
});
export const PilesExpectSchema = z.strictObject({ same_answer: z.boolean().optional() });
export const EffortDialPropsSchema = z.strictObject({
  name: z.string().min(1).max(10).default('effort'), name_at: A, /** five words: low, medium, high, xhigh, max light up */ steps: z.array(A).length(5), moves: z.array(z.strictObject({ to: LevelName, at: A })).max(12).default([]),
  not: z.strictObject({ text: z.string().min(1).max(24), at: A, until: A }).optional(), bars: z.array(z.strictObject({ name: z.string().min(1).max(30), at: A })).max(3).default([]),
  says: z.array(z.strictObject({ text: z.string().min(1).max(44), at: A, until: A.optional(), quote: z.boolean().default(false) })).max(6).default([]), ...courseBand,
});
export const BudgetBarPropsSchema = z.strictObject({
  param: z.string().min(1).max(16).default('max_tokens'), limit: z.number().int().positive(), limit_at: A, label: z.string().min(1).max(24).default('toy numbers'),
  thinking: z.strictObject({ tokens: z.number().int().positive(), at: A }), answer: z.strictObject({ tokens: z.number().int().positive(), at: A }), paid: z.strictObject({ text: z.string().min(1).max(30), at: A }),
  small: z.strictObject({ limit: z.number().int().positive(), at: A, fill_at: A, lost_at: A, reason: z.string().min(1).max(16).default('max_tokens') }), pulses: z.array(A).max(4).default([]), ...courseBand,
});
export const BudgetExpectSchema = z.strictObject({ output: z.number().int().optional(), room_small: z.number().int().optional() });
export const EffortStairsPropsSchema = z.strictObject({
  jobs: z.array(z.strictObject({ level: LevelName, text: z.string().min(1).max(20), at: A })).max(5).default([]), label: z.string().min(1).max(44).default('starting points, test your own'),
  examples: z.strictObject({ count: z.number().int().min(5).max(30), at: A, text: z.string().min(1).max(30) }),
  /** the marker stands on `level`; from `check_at` the examples are checked, `good` of them pass */
  runs: z.array(z.strictObject({ level: LevelName, at: A, check_at: A.optional(), good: z.number().int().min(0).optional(), verdict: z.strictObject({ text: z.string().min(1).max(30), at: A }).optional() })).min(1).max(5), pulses: z.array(A).max(4).default([]), ...courseBand,
});
// night lesson 1.4: choosing a model (a bicycle, a van, a truck and a crane)
const VehicleName = z.enum(['bicycle', 'van', 'truck', 'crane']);
const Text = (n: number) => z.string().min(1).max(n);
const Share = z.number().min(0).max(1);
export const VehicleStreetPropsSchema = z.strictObject({
  pile: Text(16).default('messages'), pile_at: A, doors: z.array(z.strictObject({ name: Text(12), icon: z.enum(['bill', 'box', 'back']), at: A })).length(3), crane_at: A, /** the crane steps back for the bicycle, and returns */ away: z.strictObject({ at: A, back: A }).optional(),
  trips: z.array(z.strictObject({ by: z.enum(['crane', 'bicycle']), door: z.number().int().min(1).max(3), at: A, land: A })).max(8).default([]), /** at the end a letter hangs on the hook */ hang: z.strictObject({ at: A }).optional(),
  /** the crane lifts a steel beam onto the middle house */ beam: z.strictObject({ at: A, land: A }).optional(), /** many bicycles, one after the other */ stream: z.strictObject({ at: A, every: z.number().int().min(6).max(60).default(16), count: z.number().int().min(1).max(12) }).optional(),
  cards: z.array(z.strictObject({ title: Text(28), at: A, right: A, time: z.strictObject({ value: Share, at: A }), cost: z.strictObject({ value: Share, at: A, over: z.number().int().min(1).max(120).default(40) }) })).max(2).default([]), label: Text(24).optional(), ...courseBand,
});
export const StreetExpectSchema = z.strictObject({ /** this card costs less */ cheaper: z.number().int().min(1).max(2).optional() });
export const VehicleFleetPropsSchema = z.strictObject({
  items: z.array(z.strictObject({ kind: VehicleName, load: Text(20), load_at: A, name: Text(16), at: A, model: Text(20).optional(), model_at: A.optional(), gist: Text(48).optional(), gist_at: A.optional() })).min(2).max(4),
  /** the names are Claude models: orange */ claude: z.boolean().default(true), date: z.strictObject({ text: Text(20), at: A }).optional(), pulses: z.array(A).max(4).default([]), ...courseBand,
});
const Cents = z.number().positive();
export const PriceBarsPropsSchema = z.strictObject({
  /** cents per million tokens, cheapest first */ rows: z.array(z.strictObject({ kind: VehicleName, name: Text(20), input: Cents, output: Cents, from: z.boolean().default(false), at: A })).min(2).max(4),
  unit: Text(30).default('per million tokens'), date: z.strictObject({ text: Text(20), at: A, pulses: z.array(A).max(4).default([]) }), output_at: A, factor: z.strictObject({ at: A, over: z.number().int().min(20).max(120).default(50) }),
  day: z.strictObject({ one_at: A, many_at: A, until: A, questions: z.number().int().positive(), tokens: z.number().int().positive(), label: Text(60) }), ...courseBand,
});
export const PriceExpectSchema = z.strictObject({ factor: z.number().optional(), out_times: z.number().optional(), /** dollars a day, per row */ day: z.array(z.number()).optional() });
const Corner = z.strictObject({ name: Text(12), q: Text(44), at: A, q_at: A });
export const ThreeCornersPropsSchema = z.strictObject({ center: Text(16).default('your job'), ask_at: A, quality: Corner, speed: Corner, cost: Corner, decide_at: A, jobs: z.array(z.strictObject({ text: Text(24), corner: z.enum(['quality', 'speed', 'cost']), at: A, land: A })).max(3).default([]), ...courseBand });
export const RuleGatePropsSchema = z.strictObject({ gate_at: A, sign: Text(24), sign_at: A, rule: Text(24), rule_at: A, names: z.tuple([Text(12), Text(12), Text(12)]), arrive_at: A, stops: z.tuple([A, A]), pass_at: A, later: z.strictObject({ text: Text(20), at: A }), label: Text(24).default('example'), ...courseBand });
export const TwoStartsPropsSchema = z.strictObject({
  ends: z.tuple([Text(14), Text(14)]).default(['smallest', 'strongest']), paths: z.array(z.strictObject({ when: Text(44), when_at: A, then: Text(28), then_at: A, until: A })).min(1).max(2),
  /** step 1..4; `fresh` = the marker appears there, otherwise it hops one step */ moves: z.array(z.strictObject({ to: z.number().int().min(1).max(4), at: A, fresh: z.boolean().default(false) })).min(1).max(8), marks: z.array(z.strictObject({ is: z.enum(['test', 'ok', 'fail']), at: A, until: A })).max(8).default([]),
  dial: z.strictObject({ at: A, from: LevelName, to: LevelName, turn_at: A, ghost: z.strictObject({ to: z.number().int().min(1).max(4), at: A }).optional() }).optional(), pulses: z.array(A).max(4).default([]), ...courseBand,
});
const TestSideSpec = z.strictObject({ name: Text(24), kind: VehicleName, at: A, run_at: A, over: z.number().int().min(10).max(120).default(50), /** wrong answers in each of the 5 rows of 20 */ wrong: z.array(z.number().int().min(0).max(20)).length(5), time: Share.optional(), cost: Share.optional(), gone: z.strictObject({ text: Text(12), at: A }).optional() });
export const ModelTestPropsSchema = z.strictObject({
  few: z.strictObject({ at: A, ask: Text(30), /** three ticks */ tick_at: A, happy_at: A, no_at: A, mark: Text(36) }).optional(), collect: z.strictObject({ at: A, text: Text(40), answers_at: A, answers: Text(30) }).optional(), sides: z.tuple([TestSideSpec, TestSideSpec]), /** five kinds of task */ rows: z.array(Text(10)).max(5).default([]),
  count_at: A, meters: z.strictObject({ time_at: A, cost_at: A }).optional(), flag: z.strictObject({ row: z.number().int().min(1).max(5), at: A, text: Text(24) }).optional(), winner: z.strictObject({ side: z.number().int().min(1).max(2), at: A, text: Text(16) }).optional(), pulses: z.array(A).max(4).default([]), label: Text(24).default('example numbers'), ...courseBand,
});
export const TestExpectSchema = z.strictObject({ right: z.tuple([z.number().int(), z.number().int()]).optional() });
// night lesson 1.5: prompt caching and batches (a teacher, one rule book, thirty essays)
const TextAt = (n: number) => z.strictObject({ text: Text(n), at: A });
const DeskName = z.strictObject({ name: Text(16), at: A, then: z.strictObject({ name: Text(16), at: A }).optional() });
export const PromptBillPropsSchema = z.strictObject({
  sheet_at: A, /** the first line of the prompt: covered, then `{time}` runs; it can fail, or move to the end */ line: z.strictObject({ cover: Text(3).default('?'), text: Text(30).default('It is {time}'), seconds: z.number().int().min(0).max(40).default(1), cover_until: A, hot_at: A, fail_at: A.optional(), move_at: A.optional() }),
  handbook: z.strictObject({ text: Text(20), ok_at: A.optional(), ok_text: Text(20).optional(), pulses: z.array(A).max(4).default([]) }), questions: z.array(TextAt(34)).min(1).max(4), sends: z.array(A).max(4).default([]), claude: z.strictObject({ at: A, until: A }).optional(),
  toggle: z.strictObject({ text: Text(20).default('prompt caching'), at: A, on_at: A, ok_at: A.optional() }), note: TextAt(12).optional(),
  /** one or two bills; `from` + `count_at` = the amount counts on that word */ slips: z.array(z.strictObject({ name: Text(16), cents: z.number().positive(), at: A, from: z.number().positive().optional(), count_at: A.optional(), was: Text(16).optional(), is: z.enum(['ok', 'fail']).optional() })).max(2).default([]), label: Text(40).default('toy numbers'), smile: z.strictObject({ at: A, happy_at: A }).optional(), ...courseBand,
});
export const BillFactorSchema = z.strictObject({ /** second bill ÷ first bill */ factor: z.number().optional() });
export const GradeDeskPropsSchema = z.strictObject({
  count: z.number().int().min(5).max(60), pile: DeskName, book: DeskName, helper: DeskName, read_text: Text(16).default('book read'),
  first: z.strictObject({ open_at: A, read_at: A, read_to: A, grade_at: A, close_at: A }), again: z.strictObject({ at: A, over: z.number().int().min(30).max(150) }), no_at: A,
  once: z.strictObject({ open_at: A, read_at: A, read_to: A, grade_at: A, every: z.number().int().min(2).max(30), stay: TextAt(20).optional() }), keep: TextAt(24).optional(), next: z.strictObject({ at: A, same_at: A, go_at: A }).optional(), gains: z.array(TextAt(20)).max(3).default([]), ...courseBand,
});
export const CacheCoinsPropsSchema = z.strictObject({
  /** cents for one request; `write` and `read` = times the price */ price: z.number().int().min(2).max(12), write: z.number().min(1).max(2), read: z.number().min(0.01).max(1), count: z.number().int().min(2).max(10), names: z.tuple([Text(24), Text(24)]).default(['without caching', 'with caching']),
  one_at: A, rest_at: A, total_at: A, cache_at: A, write_at: A, extra_at: A, read_at: A, read_rest_at: A, cached_at: A, compare_at: A.optional(), note: z.strictObject({ text: Text(40), at: A, until: A }).optional(), hot: z.array(A).max(4).default([]), /** only the first request is left */ alone: z.strictObject({ at: A, worse_at: A }).optional(),
  words: z.strictObject({ write: Text(24), read: Text(24) }).default({ write: 'write the cache', read: 'read the cache' }), label: Text(24).default('toy numbers'), ...courseBand,
});
export const CoinsExpectSchema = z.strictObject({ plain: z.number().optional(), cached: z.number().optional(), alone: z.tuple([z.number(), z.number()]).optional() });
export const PromptMatchPropsSchema = z.strictObject({
  names: z.tuple([Text(16), Text(16)]).default(['request 1', 'request 2']), rows: z.array(z.strictObject({ id: RingId, icon: z.enum(['clock', 'tools', 'rules', 'book', 'chat']), a: Text(26), b: Text(26).optional(), tall: z.boolean().default(false), a_at: A.optional(), b_at: A.optional(), hot: z.array(A).max(4).default([]), ok_at: A.optional() })).min(2).max(6), after: z.array(RingId).min(2).max(6),
  start_at: A, exact_at: z.array(A).max(3).default([]), diff_at: A, dead_at: A, dead_text: Text(12).default('no match'), copies: z.strictObject({ title: Text(14).default('cache'), at: z.array(A).min(1).max(3), extra: TextAt(12), read: TextAt(16) }), move_at: A, good: TextAt(18), ...courseBand,
});
export const MatchExpectSchema = z.strictObject({ /** rows that match from the top, before and after the move */ before: z.number().int().optional(), after: z.number().int().optional() });
export const CacheClockPropsSchema = z.strictObject({ book: Text(18), minutes: z.number().int().min(1).max(60).default(5), at: A, run_at: A, speed: z.number().positive().max(10).default(1.5), uses: z.array(A).min(1).max(4), long: TextAt(10), cost: z.strictObject({ text: Text(10).default('write'), values: z.tuple([z.number().positive(), z.number().positive()]), at: A }), ...courseBand });
const UsageCol = z.strictObject({ field: Text(32), name: Text(12), at: A });
export const UsageMeterPropsSchema = z.strictObject({ title: Text(20).default('reply.usage'), title_at: A, cols: z.tuple([UsageCol, UsageCol]), tokens: z.number().int().positive(), requests: z.array(Text(12)).min(2).max(4), write_at: A, read_at: A, stuck: z.strictObject({ at: A, fail_at: A, text: Text(30), text_at: A }).optional(), foot: Text(60).optional(), label: Text(24).default('example numbers'), ...courseBand });
const HourMark = z.strictObject({ hours: z.number().positive(), text: Text(30), at: A });
export const BatchTrayPropsSchema = z.strictObject({
  sky: z.strictObject({ at: A }), hurry: TextAt(20), chair: TextAt(24), pile: z.strictObject({ count: z.number().int().min(100), text: Text(14), at: A }), due: TextAt(18), tray: TextAt(18), drop_at: A, later: TextAt(18), half: z.strictObject({ at: A, normal: Text(16).default('one by one'), batch: Text(10).default('batch'), label: Text(16).default('half price') }), hours: z.strictObject({ at: A, most: HourMark, max: HourMark }), ...courseBand,
});
const WaitCard = z.strictObject({ text: Text(26), then: Text(26), at: A });
export const BatchMatchPropsSchema = z.strictObject({ heads: z.tuple([Text(20), Text(20)]).default(['requests', 'results']), items: z.array(z.strictObject({ id: Text(12), ask: Text(20), answer: Text(20) })).min(3).max(4), /** the order in which they come back, from 1 */ back: z.array(z.number().int().min(1).max(4)).min(3).max(4), back_at: A, every: z.number().int().min(4).max(30).default(9), id_at: A, match_at: A, home_at: A, wait: z.strictObject({ at: A, now: WaitCard, later: WaitCard }).optional(), ...courseBand });
// night lesson 2.2: conversations that remember (a hotel, its front desk, one folder for every guest)
const ToneS = z.enum(['a', 'b', 'n']), HairS = z.enum(['long', 'short', 'dev']);
const PersonS = z.strictObject({ name: Text(10), hair: HairS, tone: ToneS, at: A });
export const HotelChatPropsSchema = z.strictObject({
  sign: Text(12).default('HOTEL'), title: Text(20), claude: TextAt(18).optional(), panel_at: A.optional(), /** seven days get their tick, then what worked */ week: z.strictObject({ title: Text(24), at: A, over: z.number().int().min(20).max(200), checks: z.array(TextAt(24)).min(1).max(3), until: A }).optional(),
  dark_at: A, live: TextAt(12).optional(), guests: z.array(z.strictObject({ name: Text(10), hair: HairS, tone: ToneS, /** window 1 to 6, from the top left */ room: z.number().int().min(1).max(6), at: A, plate: TextAt(12).optional(), happy_at: A.optional() })).min(1).max(3),
  messages: z.array(z.strictObject({ from: z.enum(['guest', 'app']), text: Text(80), at: A, fail_at: A.optional(), ok_at: A.optional(), pulses: z.array(A).max(3).default([]) })).min(1).max(4), /** a line from message n to the window of guest n: what the answer gives away */ leak: z.strictObject({ message: z.number().int().min(1), guest: z.number().int().min(1), at: A }).optional(),
  /** one line of code changes */ fix: z.strictObject({ was: Text(44), now: Text(44), at: A }).optional(), morning_at: A.optional(), ...courseBand,
});
export const FrontDeskPropsSchema = z.strictObject({
  clerk: DeskName, shelf: DeskName, paper: DeskName, /** a thought bubble: the clerk keeps nothing */ memory: z.strictObject({ text: Text(20), shows: z.array(z.strictObject({ at: A, until: A })).min(1).max(3) }), folders: z.array(z.strictObject({ name: Text(8), tone: ToneS, hair: HairS, at: A })).min(2).max(6),
  visits: z.array(z.strictObject({ folder: z.number().int().min(1), at: A, take_at: A, open_at: A, read_at: A.optional(), ask: TextAt(40).optional(), answer: TextAt(40).optional(), write_at: A.optional(), back_at: A, leave_at: A })).min(1).max(3), own: z.strictObject({ at: A, pulses: z.array(A).max(3).default([]) }).optional(), ...courseBand,
});
export const TurnLoopPropsSchema = z.strictObject({ at: A, /** pages in the folder at the start */ pages: z.number().int().min(1).max(5).default(3), steps: z.array(z.strictObject({ icon: z.enum(['shelf', 'ask', 'claude', 'save']), text: Text(30), at: A })).length(4), next: TextAt(20).optional(), ...courseBand });
export const WholeReplyPropsSchema = z.strictObject({ title: Text(20).default('reply.content'), folder: Text(12).default('messages'), blocks: z.array(z.strictObject({ type: Text(12), text: Text(30), pulses: z.array(A).max(3).default([]) })).length(3), /** only this block is saved: wrong */ only: z.strictObject({ block: z.number().int().min(1).max(3), at: A, fail_at: A }), all: z.strictObject({ at: A, ok_at: A }), ...courseBand });
export const SharedFolderPropsSchema = z.strictObject({
  code: TextAt(18), for_all: TextAt(24).optional(), people: z.tuple([PersonS, PersonS]), /** the second person stands there while the story starts */ first: z.strictObject({ at: A, until: A, says: TextAt(20).optional() }), alone: z.strictObject({ name: Text(14), at: A, note: TextAt(40), ok_at: A, until: A }), notes: z.array(z.strictObject({ who: z.number().int().min(1).max(2), text: Text(44), at: A })).min(2).max(4),
  read: z.strictObject({ at: A, over: z.number().int().min(20).max(150) }), answer: z.strictObject({ text: Text(40), at: A, fail_at: A, until: A }), one: TextAt(24).optional(), not: z.strictObject({ text: Text(22), at: A, strike_at: A }).optional(), split_at: A, check: z.strictObject({ text: Text(20), at: A, ok_at: A }), ...courseBand,
});
export const PageStacksPropsSchema = z.strictObject({
  count: z.number().int().min(4).max(10), each: z.number().int().positive(), at: A, intro: z.strictObject({ grow_at: A, unit: Text(30), unit_at: A }).optional(), first_at: A, second: z.strictObject({ q: A, a: A, next: A, sum_at: A }), third: z.strictObject({ at: A, sum_at: A }), rest_at: A, over: z.number().int().min(20).max(150), typed: TextAt(18), read: TextAt(18), label: Text(24).default('toy numbers'), travel: A.optional(), cache: TextAt(26).optional(),
  /** the last stack: the old part becomes one summary, `keep` pages stay (they need `news`); keep 0 = every page folds into one large note, `by` stands under it */ fold: z.strictObject({ at: A, keep: z.number().int().min(0).max(10), part: Text(12).default('old part'), old: Text(12).default('summary'), old_at: A, news: Text(18).optional(), news_at: A.optional(), by: TextAt(26).optional() }).optional(), ...courseBand,
});
export const PageTrainPropsSchema = z.strictObject({
  pages: z.number().int().min(4).max(6), first: Text(20), add_at: A, add: Text(16).default('new page'), keep_at: A, edit: z.strictObject({ page: z.number().int(), at: A }), erase: z.strictObject({ page: z.number().int(), at: A }), cache: z.strictObject({ text: Text(20).default('cached'), at: A, break_at: A }),
  think: z.strictObject({ page: z.number().int(), text: Text(12).default('thinking'), at: A, link_at: A, link: Text(40).optional(), hit_at: A.optional(), fail: Text(26), fail_at: A }), rewind_at: A, no_edit: z.strictObject({ at: A }), news: TextAt(20), cut: z.strictObject({ at: A, text: Text(16).default('summary'), text_at: A, title: Text(32).optional() }), ...courseBand,
});
// night lesson 2.3: streaming (a chat, a match on the radio, two screens, a line of events)
const ActS = z.strictObject({
  at: A, until: A.optional(), /** the whole window is a photo that somebody sent */ photo: z.boolean().default(false), ask: TextAt(40), clock: z.strictObject({ at: A, marks: z.array(z.strictObject({ s: z.number().positive(), at: A })).min(1).max(5), until: A }).optional(),
  answer: z.strictObject({ text: Text(110), at: A, /** frames the words need; 0 = all at once */ over: z.number().int().min(0).max(300).default(0), /** the beginning of `text` after which it breaks off */ cut: Text(80).optional(), fail_at: A.optional() }),
  close_at: A.optional(), label: TextAt(18).optional(), button: z.strictObject({ text: Text(14), at: A, press_at: A }).optional(), again: z.strictObject({ at: A, over: z.number().int().min(20).max(200) }).optional(), ok: TextAt(18).optional(), beat_at: A.optional(),
});
export const StreamChatPropsSchema = z.strictObject({
  title: Text(20), claude: Text(16).optional(), people: z.array(PersonS.extend({ until: A.optional(), moods: z.array(z.strictObject({ at: A, happy: z.number().min(0).max(1) })).max(5).default([]), friends: z.strictObject({ at: A, until: A.optional() }).optional(), says: z.strictObject({ text: Text(20), at: A, until: A }).optional() })).min(1).max(5),
  toggle: z.strictObject({ text: Text(14), at: A, on_at: A, until: A }).optional(), /** a log, or what the SDK does */ card: z.strictObject({ title: Text(20).optional(), at: A, until: A.optional(), rows: z.array(z.strictObject({ key: Text(20), value: Text(18), at: A, value_at: A.optional(), is: z.enum(['plain', 'ok', 'active']).default('plain') })).min(1).max(3) }).optional(), acts: z.array(ActS).min(1).max(4), ...courseBand,
});
export const MatchRadioPropsSchema = z.strictObject({
  news: DeskName.required(), radio: DeskName.required(), minutes: z.number().int().min(10).max(120).default(90), result: Text(6), /** what the radio says during the match, then the pieces of Claude's text */ calls: z.array(Text(12)).min(3).max(6), pieces: z.array(Text(12)).min(3).max(6), runs: z.array(z.strictObject({ at: A, until: A, claude: z.boolean().default(false) })).min(1).max(5),
  same: TextAt(20).optional(), waiting: TextAt(14), listening: TextAt(20), hot: A.optional(), short: TextAt(14).optional(), ...courseBand,
});
const ScreenS = z.strictObject({ name: Text(20), at: A, first: z.number().min(0), first_at: A, last: z.number().positive(), last_at: A });
export const TwoScreensPropsSchema = z.strictObject({
  label: Text(24).default('toy numbers'), label_at: A.default('scene_start'), left: ScreenS, right: ScreenS, rows: z.strictObject({ first: Text(16).default('first word'), last: Text(16).default('last word'), price: Text(16).default('tokens') }).prefault({}), price: z.strictObject({ at: A, text: Text(24), in_at: A, out_at: A }), same: z.array(A).max(3).default([]), hot: z.array(A).max(3).default([]), feel_at: A.optional(),
  /** the right screen again: the first word comes later; then once more with a sign */ think: z.strictObject({ at: A, first: z.number().positive(), first_at: A, last_at: A, text: Text(16).default('thinking'), show_at: A, words_at: A }).optional(), ...courseBand,
});
export const EventLinePropsSchema = z.strictObject({
  claude: Text(12).default('Claude'), app: Text(16).default('your app'), slots: z.array(z.strictObject({ name: Text(24), gist: Text(28), at: A, gist_at: A.optional(), mono: z.boolean().default(true), is: z.enum(['plain', 'ok', 'fail']).default('plain'), is_at: A.optional(), travel: z.boolean().default(true), many: z.strictObject({ parts: z.array(Text(10)).min(2).max(8), every: z.number().int().min(6).max(40) }).optional(), pulses: z.array(A).max(3).default([]) })).min(2).max(6),
  again: z.strictObject({ at: A, slots: z.array(z.number().int().min(1).max(6)).min(1).max(4), text: Text(12).default('again') }).optional(), silent_at: A.optional(), tour_at: A.optional(), missing: z.strictObject({ slot: z.number().int().min(1).max(6), at: A, text: Text(24), /** the boxes from this one on go away again */ from: z.number().int().min(1).max(6).optional() }).optional(), ...courseBand,
});
// night lesson 2.5: images, PDFs and files (tiles, a picture that gets too small, three roads, a page in two layers, a coat check)
const PictureS = z.strictObject({ art: z.enum(['receipt', 'letter', 'face']), /** what stands on the receipt */ total: z.string().max(6).default('8.80'), /** the sign of the shop */ head: z.string().max(7).optional() });
const ReaderS = z.strictObject({ name: Text(10), hair: HairS.default('long'), tone: ToneS.default('a') });
export const PhotoAppPropsSchema = z.strictObject({
  person: ReaderS.extend({ moods: z.array(z.strictObject({ at: A, happy: z.number().min(0).max(1) })).max(6).default([]) }), app: z.strictObject({ title: Text(20), claude: Text(16).default('with Claude'), at: A, /** a small mark in the title bar */ live: TextAt(12).optional() }),
  jobs: z.array(z.strictObject({ picture: PictureS, at: A, flash: A.optional(), /** the total lights up */ show: A.optional(), send: A, read: z.strictObject({ at: A, until: A }).optional(), row: z.strictObject({ name: Text(24), text: Text(14), at: A, is: z.enum(['ok', 'fail']), is_at: A }), pulses: z.array(A).max(3).default([]) })).min(1).max(3),
  /** something closed stands between the picture and the app */ box: z.strictObject({ at: A, pulses: z.array(A).max(3).default([]), name: TextAt(18).optional(), gone_at: A.optional() }).optional(), cup: z.strictObject({ at: A, text: Text(8), text_at: A }).optional(), ...courseBand,
});
export const MosaicFloorPropsSchema = z.strictObject({ picture: PictureS, many: z.strictObject({ n: z.number().int().min(16).max(80), at: A, name: TextAt(24) }), close_at: A, /** a ring around the eyelashes (face) */ detail: z.strictObject({ at: A, until: A }).optional(), few: z.strictObject({ n: z.number().int().min(3).max(20), at: A, name: TextAt(24) }), ...courseBand });
export const PictureTilesPropsSchema = z.strictObject({ picture: PictureS, px: z.number().int().min(28).max(1568), at: A, grid: z.strictObject({ at: A, until: A }), tile: z.strictObject({ at: A, size: TextAt(20), name: Text(16).default('Tile'), name_at: A, then: TextAt(16).optional() }), side: TextAt(16), count: z.strictObject({ at: A, until: A, unit: Text(20) }), bill: z.strictObject({ at: A, title: Text(24), text: Text(6).default('text'), picture: Text(14).default('picture') }).optional(), ...courseBand });
export const ShrinkPicturePropsSchema = z.strictObject({
  picture: PictureS, full: z.number().int().min(280).max(4000), small: z.number().int().min(28).max(280), at: A, press: z.strictObject({ name: Text(18), at: A, go: A, gist: TextAt(20).optional() }), size_at: A, grid_at: A, count_at: A,
  lens: z.strictObject({ at: A, mark_at: A, wrong: TextAt(1) }), reply: z.strictObject({ text: Text(8), at: A, note: Text(24), bad_at: A }), ...courseBand,
});
const ReadSays = z.strictObject({ text: Text(8), at: A, is: z.enum(['ok', 'fail']) }).optional();
export const ReadTogetherPropsSchema = z.strictObject({ person: ReaderS, claude: Text(10).default('Claude'), cards: z.array(z.strictObject({ picture: PictureS, px: z.number().int().min(28).max(8000), at: A, label: TextAt(30), you: ReadSays, claude: ReadSays, /** far too large: it gets smaller here */ fit: z.strictObject({ at: A, label: Text(30) }).optional() })).min(1).max(4), note: TextAt(50).optional(), ...courseBand });
export const ThreeRoadsPropsSchema = z.strictObject({
  app: Text(12).default('your app'), request: Text(12).default('request'), picture: PictureS, at: A, roads: z.array(z.strictObject({ icon: z.enum(['text', 'link', 'ticket']), type: Text(12), name: Text(26), at: A })).length(3), formats: z.strictObject({ items: z.array(Text(6)).min(2).max(5), at: A }).optional(),
  limits: z.strictObject({ at: A, face: z.strictObject({ ask: Text(24), at: A, answer: Text(24), answer_at: A }), dots: z.strictObject({ count: z.number().int().min(10).max(80), ask: Text(24), at: A, answer: Text(24), answer_at: A }) }).optional(), ...courseBand,
});
const LayerS = z.strictObject({ name: Text(12), at: A, cost: TextAt(26), /** tokens at most, for the length of its bar */ max: z.number().int().positive() });
export const PageLayersPropsSchema = z.strictObject({
  type: z.strictObject({ from: Text(10), to: Text(10), at: A, swap_at: A }), page: z.strictObject({ at: A, name: Text(16) }), split_at: A, layers: z.tuple([LayerS, LayerS]), read_at: A, parts: z.array(z.strictObject({ part: z.enum(['chart', 'table', 'layout']), at: A })).max(6).default([]), claude: z.strictObject({ name: Text(10).default('Claude'), at: A }),
  ask: z.strictObject({ text: Text(48), at: A, until: A }).optional(), pay_at: A.optional(), book: z.strictObject({ at: A, pages: z.number().int().min(6).max(36), keep: z.tuple([z.number().int(), z.number().int()]), keep_at: A, name: Text(24), go_at: A }).optional(), ...courseBand,
});
export const CoatCheckPropsSchema = z.strictObject({
  app: z.strictObject({ name: Text(12).default('your app'), at: A }), claude: z.strictObject({ name: Text(10).default('Claude'), at: A }), file: z.strictObject({ name: Text(8), at: A, no: Text(3).optional(), ticket: Text(8).optional() }), slow: z.strictObject({ at: A, until: A, count: z.number().int().min(2).max(1000), every: z.number().int().min(8).max(60).default(16), unit: Text(24) }).optional(), counter: z.strictObject({ at: A, sign: TextAt(18) }),
  upload: z.strictObject({ at: A, ticket_at: A, ticket: Text(8) }).optional(), code: z.array(z.strictObject({ text: Text(66), at: A, until: A.optional() })).max(3).default([]), sends: z.array(A).max(8).default([]),
  /** Claude opens the file for every request; one bar each. hit = what a cached reading costs (full = 1) */ reads: z.strictObject({ title: Text(22), note: Text(24).optional(), hit: z.number().min(0.02).max(0.9).default(0.1), at: A, cache_at: A.optional(), cache_name: Text(24).optional(), pulses: z.array(A).max(4).default([]) }).optional(),
  facts: z.array(z.strictObject({ text: Text(32), at: A, until: A.optional(), is: z.enum(['ok', 'info']).default('info') })).max(4).default([]), stranger: z.strictObject({ at: A, name: Text(12), ticket: Text(8), give_at: A, bad_at: A }).optional(), ...courseBand,
});
// night lesson 2.6: errors, limits and retries (a bakery with one door, two baskets, buckets under a tap, a crowd, retries on a time line, the SDK as a courier, the monthly cap, the outage)
const SideS = z.enum(['fix', 'wait']), BasketsS = z.strictObject({ at: A, fix: Text(16).default('Fix it'), wait: Text(18).default('Wait, then retry'), pulses: z.array(z.strictObject({ side: SideS, at: A })).max(6).default([]) }), SignSwap = z.strictObject({ name: Text(20), then: TextAt(26).optional() });
export const BakeryDoorPropsSchema = z.strictObject({
  sign: Text(14).default('Bakery'), at: A, visitor: z.strictObject({ name: Text(10).default('you'), at: A }), knocks: z.array(A).max(6).default([]), says: z.array(z.strictObject({ text: Text(24), icon: z.enum(['door', 'key', 'clock']), at: A, basket: SideS, drop_at: A })).min(1).max(3),
  many: z.strictObject({ at: A, until: A, count: z.number().int().min(2).max(1000) }).optional(), baskets: BasketsS, ask: z.strictObject({ fix: TextAt(18), wait: TextAt(18) }).optional(), ...courseBand,
});
export const ErrorBasketsPropsSchema = z.strictObject({
  sign: Text(14).default('API'), at: A, codes: z.array(z.strictObject({ code: z.string().regex(/^[45]\d\d$/, 'a status like 400 or 529'), text: Text(60), gist: Text(12), basket: SideS, at: A, drop_at: A })).min(1).max(8), baskets: BasketsS,
  /** the request ID goes into the log */ ticket: z.strictObject({ text: Text(24), at: A, save_at: A, log: Text(16).default('your log'), line: Text(24), note: TextAt(30).optional() }).optional(), ...courseBand,
});
export const LimitBucketsPropsSchema = z.strictObject({
  code: TextAt(4).optional(), per: TextAt(24).optional(), buckets: z.array(z.strictObject({ name: Text(16), at: A })).length(3), close: z.strictObject({ at: A, bucket: z.number().int().min(1).max(3), name: Text(28) }), /** what the tap adds in a second (the full bucket = 1) */ rate: z.number().min(0.01).max(1), start: z.number().min(0.2).max(1).default(0.8),
  takes: z.array(z.strictObject({ at: A, amount: z.number().min(0.05).max(0.6) })).min(1).max(6), tap: A.optional(), burst: z.strictObject({ at: A, cups: z.number().int().min(3).max(7).default(5), empty_at: A, code: Text(4).default('429') }), retry: z.strictObject({ text: Text(14).default('retry-after'), seconds: z.number().int().min(1).max(60), at: A, until: A }),
  cached: z.strictObject({ at: A, label: Text(8), note: Text(28), note_at: A }), notes: z.array(z.strictObject({ text: Text(60), side: z.enum(['left', 'right']), at: A, until: A.optional() })).max(4).default([]), ...courseBand,
});
export const DoorCrowdPropsSchema = z.strictObject({
  sign: SignSwap, people: z.number().int().min(10).max(100000).default(1000), label: SignSwap, at: A, full: TextAt(6).optional(), rounds: z.array(A).min(1).max(12), count: z.strictObject({ at: A, text: Text(10).default('knocks') }).optional(), stop_at: A, bucket: z.strictObject({ at: A, name: Text(20), from: z.number().min(0.05).max(1), takes: z.array(A).min(1).max(6), dry_at: A }), ...courseBand,
});
export const RetryTimesPropsSchema = z.strictObject({
  dots: z.number().int().min(10).max(60).default(50), /** people for one dot */ per: z.number().int().min(1).max(1000).default(20), unit: Text(40), room: z.number().int().min(2).max(20).default(8), waits: z.array(z.strictObject({ seconds: z.number().int().min(1).max(16), at: A })).min(2).max(4), first: z.strictObject({ at: A, text: Text(18) }), line: TextAt(34), spread: z.strictObject({ at: A, text: Text(20).default('jitter') }), stop: z.strictObject({ at: A, text: Text(5).default('stop') }), tell: z.strictObject({ at: A, text: Text(60), when: Text(24).default('if it still fails') }), ...courseBand,
});
export const SdkCourierPropsSchema = z.strictObject({
  app: z.strictObject({ name: Text(12).default('your app'), at: A }), sign: Text(14).default('API'), courier: z.strictObject({ name: Text(5).default('SDK'), at: A }), call: TextAt(10), tries: z.array(z.strictObject({ go: A, knock: A, is: z.enum(['ok', 'fail']), /** the number that comes back */ code: z.string().regex(/^[45]\d\d$/).optional(), /** the clock runs down while the courier waits */ wait: z.strictObject({ text: Text(14).optional(), seconds: z.number().int().min(1).max(60), at: A, until: A }).optional() })).min(2).max(5), tries_label: TextAt(26), back_at: A,
  /** the number of retries is changed */ more: z.strictObject({ code: Text(36), at: A, retries: z.number().int().min(3).max(6), count_at: A }).optional(), ...courseBand,
});
export const MonthlyCapPropsSchema = z.strictObject({ code: z.strictObject({ text: Text(4).default('429'), gist: Text(24), at: A, gist_at: A, verdict: TextAt(24).optional() }), tap_at: A, tries: z.array(A).min(1).max(4), raise: TextAt(18), month: z.strictObject({ text: Text(18), at: A, from: z.number().int().min(2).max(31).default(24) }), note: TextAt(60).optional(), ...courseBand });
const LaneS = { name: Text(16), from: z.number().min(-3).max(23), to: z.number().min(-3).max(60) };
export const OutageDayPropsSchema = z.strictObject({
  title: Text(14), people: z.strictObject({ count: z.number().int().min(50).max(100000), at: A }), /** minutes after nine */ clock: z.array(z.strictObject({ at: A, min: z.number().min(-3).max(23) })).min(2).max(10), api: z.strictObject({ ...LaneS, label: TextAt(16) }), app: z.strictObject({ ...LaneS, is: z.enum(['down', 'slow']).default('down'), label: TextAt(22).optional() }), lanes_at: A,
  code: z.strictObject({ at: A, until: A, loop_at: A, lines: z.array(z.string().min(1).max(32)).min(1).max(3) }).optional(), pulses: z.array(z.strictObject({ at: A, what: z.enum(['api', 'app', 'phone']) })).max(6).default([]), ...courseBand,
});
// night lesson 2.7: where Claude ends and your app begins (a shop that pays too much, a bank counter, who does what, one wrong answer in a thousand, the way back, a receipt)
const Ats = z.array(A).max(6).default([]), SwapS = z.strictObject({ name: Text(14), at: A, then: z.strictObject({ name: Text(14), at: A }).optional() }), SpanS = { at: A, until: A.optional() };
export const ShopRefundPropsSchema = z.strictObject({
  sign: Text(20), at: A, claude: z.strictObject({ at: A, pulses: Ats }), rule: z.strictObject({ title: Text(20).default('system prompt'), text: Text(44), at: A, write_at: A, until: A, pulses: Ats }), test: z.strictObject({ ask: TextAt(40), answer: TextAt(40), ok_at: A, until: A }),
  /** a very long message: only grey lines are drawn, never a text to copy */ message: z.strictObject({ at: A, from: TextAt(24).optional() }), paid: z.strictObject({ name: Text(16).default('paid back'), amount: z.number().int().min(1).max(99999), at: A, until: A }), who: z.strictObject({ at: A, move_at: A }).optional(), ...courseBand,
});
export const BankCounterPropsSchema = z.strictObject({
  at: A, customer: z.strictObject({ at: A, says: z.strictObject({ text: Text(24), at: A, until: A }).optional(), message: z.strictObject({ ...SpanS, pulses: Ats }).optional() }).optional(), advisor: SwapS.extend({ pulses: Ats, worry: z.strictObject(SpanS).optional() }), cashier: SwapS.extend({ pulses: Ats }), note_name: SwapS.optional(), safe: z.strictObject({ name: Text(10).default('Safe'), at: A }),
  no_key: z.strictObject({ text: Text(8).default('no key'), ...SpanS }).optional(), key: z.strictObject({ at: A, /** the key goes to the advisor, and comes back */ give_at: A.optional(), back_at: A.optional(), pulses: Ats }), rule: z.strictObject({ title: Text(16).default('prompt'), text: Text(28), at: A, weak_at: A.optional(), ok_at: A.optional(), pulses: Ats }).optional(),
  /** what the advisor writes; `amount` decides whether it may pass the gate */ note: z.strictObject({ head: Text(12), text: Text(36), amount: z.number().int().min(1).max(99999), at: A, write_at: A, share: z.number().min(0.1).max(1).default(1), moves: z.array(z.strictObject({ at: A, to: z.enum(['start', 'gate', 'cashier', 'person']) })).max(5).default([]) }).optional(),
  checks: z.strictObject({ items: z.array(z.strictObject({ icon: z.enum(['id', 'account', 'rules']), text: Text(10), at: A })).max(3).default([]), at: A.optional() }).default({ items: [] }), none: z.strictObject({ text: Text(12).default('no check'), ...SpanS }).optional(), gate: z.strictObject({ limit: z.number().int().min(1), at: A, hit_at: A.optional(), pulses: Ats }).optional(),
  opens: z.array(z.strictObject({ at: A, amount: z.number().int().min(1), is: z.enum(['ok', 'fail']), /** the rewind: the money comes back */ close_at: A.optional() })).max(3).default([]), says: TextAt(60).optional(), person: TextAt(20).optional(), ...courseBand,
});
const DutyS = z.strictObject({ name: Text(14), gist: TextAt(32), at: A, pulses: Ats, items: z.array(z.strictObject({ text: Text(32), icon: z.enum(['mean', 'kind', 'tool', 'login', 'data', 'limit', 'result']), at: A })).min(1).max(4) });
export const WhoDoesPropsSchema = z.strictObject({ claude: DutyS, app: DutyS, ...courseBand });
export const OneInThousandPropsSchema = z.strictObject({ say: Text(44), at: A, over: z.number().int().min(10).max(120).default(50), wrong_at: A, mild: z.strictObject({ text: Text(30), at: A, who: Text(16).default('Claude'), who_at: A }), hard: z.strictObject({ at: A, items: z.array(z.strictObject({ icon: z.enum(['money', 'leak', 'undo']), text: Text(18), at: A })).length(3), who: Text(16).default('a line of code'), who_at: A }), ...courseBand });
export const ResultLoopPropsSchema = z.strictObject({
  claude: Text(14).default('Claude'), app: Text(14).default('Your code'), at: A, call: TextAt(22), back_at: A, says: z.array(z.strictObject({ text: Text(46), at: A, until: A.optional(), doubt_at: A.optional(), /** only after a result has come back */ ok_at: A.optional() })).min(1).max(3), none: z.strictObject({ text: Text(24), ...SpanS }).optional(),
  results: z.array(z.strictObject({ text: Text(24), is: z.enum(['ok', 'fail', 'wait']), at: A })).min(1).max(4), pulses: z.array(z.strictObject({ at: A, what: z.enum(['claude', 'app', 'back']) })).max(6).default([]), ...courseBand,
});
const ReceiptRowS = z.strictObject({ label: Text(16), value: Text(16), at: A });
export const ReceiptProofPropsSchema = z.strictObject({ claude: z.strictObject({ name: Text(14).default('Claude'), says: Text(60), at: A, pulses: Ats }), receipt: z.strictObject({ title: Text(20), at: A, pulses: Ats, rows: z.array(ReceiptRowS).min(1).max(3), status: ReceiptRowS }), data: z.strictObject({ name: Text(18).default('your database'), at: A, pulses: Ats }), not_from: z.strictObject(SpanS).optional(), ...courseBand });
const TextName = (n: number) => z.strictObject({ name: Text(n), at: A });
// night lesson 2.8: settings, secrets and CI (a key in a public file, a house key, an album of versions, a changed lock, three boxes, where the key comes from, a robot that tests)
export const KeyLeakPropsSchema = z.strictObject({
  /** the name under the window; `then` = the moon becomes the sun */ day: SwapS, who: z.strictObject({ at: A, oops_at: A, bed_at: A, back_at: A }), file: z.strictObject({ name: Text(12).default('app.py'), at: A, paste_at: A, works_at: A, cut_at: A }),
  /** each push copies the file as it is on that word */ page: z.strictObject({ name: Text(18).default('public page'), at: A, sends: z.array(A).length(2), look_at: A }), gone: TextAt(14), message: TextAt(22), meter: z.strictObject({ name: Text(16), limit: Text(8).default('limit'), at: A, fill_at: A, full_at: A }), thief: z.strictObject({ at: A }), ask: z.strictObject({ at: A }), ...courseBand,
});
export const HouseKeyPropsSchema = z.strictObject({ key: TextName(14), house: z.strictObject({ at: A, /** a dotted line: this key fits this door */ fits_at: A.optional() }), tag: TextAt(12), stranger: z.strictObject({ at: A, take_at: A, walk_at: A, in_at: A }), bill: z.strictObject({ name: Text(12), at: A, pulses: Ats }), ...courseBand });
export const PhotoAlbumPropsSchema = z.strictObject({
  file: z.strictObject({ name: Text(12).default('app.py'), at: A }), name: SwapS, /** oldest first; `key` = the key is on this picture */ pages: z.array(z.strictObject({ caption: Text(24), key: z.boolean(), turn_at: A.optional(), at: A })).min(2).max(3), empty_at: A, /** the newest page turns back */ back_at: A, found_at: A, /** small programs that look through public albums */ bots: z.array(A).max(3).default([]), copy_at: A, ...courseBand,
});
export const ChangeLockPropsSchema = z.strictObject({
  tries: z.array(z.strictObject({ what: z.enum(['file', 'album']), text: Text(20), at: A, no_at: A })).min(1).max(2), copies: z.strictObject({ at: A, count: z.number().int().min(1).max(9).default(9), /** they turn grey, after the key is disabled */ dead_at: A }), door: z.strictObject({ at: A, out_at: A, in_at: A }),
  console: z.strictObject({ name: Text(16).default('Console'), at: A, old: z.strictObject({ name: Text(12), off_at: A }), fresh: z.strictObject({ name: Text(12), at: A, go_at: A }), safe: z.strictObject({ name: Text(16), at: A }) }), order: z.strictObject({ first: TextAt(32), then: TextAt(32) }), date: z.strictObject({ text: Text(16).default('expires in'), days: z.number().int().min(1).max(99).default(30), at: A, run_at: A, end_at: A, /** a copy of the new key that somebody forgot */ forgotten_at: A }), ...courseBand,
});
const BoxS = z.enum(['code', 'setting', 'secret']);
export const ThreeBoxesPropsSchema = z.strictObject({
  boxes: z.array(z.strictObject({ kind: BoxS, name: Text(12), at: A, gist: TextAt(28), pulses: Ats })).length(3), /** `kind` = what it is, `box` = where it falls: they must be the same */ items: z.array(z.strictObject({ kind: BoxS, box: BoxS, text: Text(18), icon: z.enum(['key', 'password']).optional(), at: A, then: TextAt(18).optional() })).min(3).max(9),
  places: z.array(z.strictObject({ name: Text(10), at: A, /** the value of a setting in this place */ sets: Text(18).optional() })).max(3).default([]), seen_at: A, lock_at: A, never: z.array(z.strictObject({ name: Text(18), at: A })).max(3).default([]), phone: z.strictObject({ at: A, open_at: A, fall_at: A, user: Text(10).default('a user') }), ...courseBand,
});
export const KeySourcesPropsSchema = z.strictObject({
  program: z.strictObject({ name: Text(12).default('app.py'), at: A, asks: z.array(A).max(4).default([]) }), variable: z.strictObject({ name: Text(26), text: Text(20), at: A }), env: z.strictObject({ name: Text(10).default('.env'), at: A, give_at: A, note: Text(26) }), ignore: z.strictObject({ name: Text(12).default('.gitignore'), at: A, line_at: A }), /** the files on the picture; the one on the ignore list may not be there */ photo: z.strictObject({ at: A, files: z.array(Text(16)).min(1).max(3), ok_at: A }), server: z.strictObject({ name: Text(14), at: A, safe: Text(18), give_at: A }), ...courseBand,
});
export const CiRobotPropsSchema = z.strictObject({ robot: z.strictObject({ name: Text(4).default('CI'), at: A, long: TextAt(28), pulses: Ats }), asks: z.strictObject({ text: Text(10), at: A, until: A }), belt: z.strictObject({ at: A, every: z.number().int().min(40).max(120).default(56) }), sheet: z.strictObject({ name: Text(20), at: A, lines: z.array(z.string().min(1)).length(3), raw: z.string().min(1), bad_at: A, photo_at: A, name_at: A }), safe: z.strictObject({ name: Text(16), at: A, fill_at: A, give_at: A }), ...courseBand });
export const RobotPassPropsSchema = z.strictObject({ robot: z.strictObject({ name: Text(4).default('CI'), at: A }), key: z.strictObject({ at: A, gone_at: A }), desk: TextName(14), id: TextAt(8), pass: z.strictObject({ text: Text(14), valid: Text(34), at: A, run_at: A, end_at: A }), tests: z.strictObject({ at: A, claude: Text(12).default('Claude'), rest_at: A }), saved: TextAt(16), gains: z.array(z.strictObject({ icon: z.enum(['free', 'fast', 'same']), text: Text(12), at: A })).length(3), ...courseBand });
export const CalmFridayPropsSchema = z.strictObject({ day: TextName(16), file: z.strictObject({ name: Text(12).default('app.py'), line: Text(28), at: A, ok_at: A }), safe: z.strictObject({ name: Text(16), at: A, key_at: A }), date: TextAt(12), cup_at: A, ...courseBand });
// night lesson 3.1: clear prompts (a cake order, the story in a head, a first day, two prompts, a rule and its reason, what to do instead of what to avoid, mixed papers, long papers first, a party)
const Lines3 = z.array(Text(34)).min(1).max(3);
export const CakeOrderPropsSchema = z.strictObject({
  person: z.strictObject({ name: Text(14), at: A, wish_at: A }), shop: TextName(14), note: z.strictObject({ lines: Lines3, at: A, write_at: z.array(A).min(1).max(3), /** the note becomes small and stays at the top left */ move_at: A }),
  baker: z.strictObject({ at: A, badge: TextAt(8), star_at: A }), /** `floors_at`: floors 2 and 3; `parts`: from the lowest floor up */ cake: z.strictObject({ at: A, floors_at: z.array(A).length(2), parts: z.array(TextAt(16)).max(3), shine_at: A }), party: z.strictObject({ at: A, age: Text(2), guests_at: A, fail_at: A }), checks: z.array(A).max(3).default([]), ask_at: A, ...courseBand,
});
export const StoryInHeadPropsSchema = z.strictObject({ baker: z.strictObject({ at: A, skill: TextAt(10), until: A }), note: z.strictObject({ lines: Lines3, at: A }), /** empty places on the note, one for each card in the head */ gaps: z.array(TextAt(24)).min(1).max(3), person: z.strictObject({ at: A }), cards: z.array(TextAt(20)).min(1).max(3), try_at: A, fail_at: A, ...courseBand });
export const FirstDayPropsSchema = z.strictObject({ who: SwapS, paper: SwapS, badge: TextAt(10), world: TextAt(18), unknown: z.array(TextAt(18)).length(3), /** a person who knows nothing about the task reads the prompt */ test: z.strictObject({ at: A, person: Text(20), give_at: A, read_at: A, lost_at: A, too_at: A }), ...courseBand });
export const TwoPromptsPropsSchema = z.strictObject({
  shop: z.strictObject({ name: Text(14), at: A, mails: z.array(A).max(3), until: A }), /** `word` = the word that says too little */ first: z.strictObject({ title: Text(20), text: Text(60), word: Text(12), at: A, write_at: A }), asks: z.array(TextAt(18)).max(3), second: z.strictObject({ title: Text(20), at: A, parts: z.array(z.strictObject({ sign: z.enum(['who', 'short', 'first', 'next']), text: Text(80), at: A })).length(4) }),
  wand: z.strictObject({ at: A, no_at: A }), colleague: z.strictObject({ at: A }), steps_at: A, numbers_at: A, ...courseBand,
});
export const ReasonLightPropsSchema = z.strictObject({
  word: z.strictObject({ text: Text(12), slot_at: A, pulses: Ats, at: A, until: A }), rule: TextAt(24), reason: z.strictObject({ text: Text(28), at: A, join_at: A }), claude: z.strictObject({ at: A, guess_at: A, knows_at: A }), /** small around the rule, then large */ light: z.strictObject({ at: A, grow_at: A }), voice: z.strictObject({ at: A, stuck_at: A }),
  /** dots = the rule itself; the others are avoided only when the reason is known */ things: z.array(z.strictObject({ kind: z.enum(['dots', 'link', 'table', 'emoji', 'code', 'short']), at: A })).min(2).max(6), pulses: Ats, ...courseBand,
});
export const CakeWishPropsSchema = z.strictObject({
  signs: z.strictObject({ do: TextAt(20), avoid: TextAt(20), until: A }), baker: z.strictObject({ at: A }), no: z.array(z.strictObject({ kind: z.enum(['chocolate', 'coffee', 'rum']), at: A })).length(3), still: z.strictObject({ at: A, text: Text(18), cheese_at: A, until: A }), wish: z.strictObject({ text: Text(40), at: A, berries_at: A, ok_at: A, until: A }),
  prompts: z.strictObject({ at: A, bad: TextAt(44), good: TextAt(50), until: A }), limit: z.strictObject({ text: Text(12), at: A, nut_at: A }), last: z.strictObject({ at: A, pulses: Ats }), ...courseBand,
});
export const MixedPapersPropsSchema = z.strictObject({ sheet: TextName(16), papers: z.array(z.strictObject({ kind: z.enum(['rules', 'doc', 'mail']), name: Text(16), at: A })).length(3), mix_at: A, claude: z.strictObject({ at: A, lost_at: A }), ...courseBand });
export const LongFirstPropsSchema = z.strictObject({ /** from top to bottom, as it is first */ rows: z.array(z.strictObject({ kind: z.enum(['doc', 'rules', 'ask']), name: Text(24) })).length(3), at: A, look_at: A, top_at: A, end_at: A, gain: z.strictObject({ title: Text(28), percent: z.number().int().min(1).max(100), at: A, up_at: A, note: Text(40), note_at: A }), ...courseBand });
export const CakePartyPropsSchema = z.strictObject({ note: z.strictObject({ lines: Lines3, at: A, write_at: z.array(A).min(1).max(3), move_at: A }), baker: z.strictObject({ at: A, until: A }), cake: z.strictObject({ at: A }), party: z.strictObject({ at: A, age: Text(2) }), /** one slice for each child; one leaves the plate every `every` frames */ slices: z.strictObject({ count: z.number().int().min(1).max(12), at: A, every: z.number().int().min(2).max(20).default(4) }), empty_at: A, ...courseBand });
// night lesson 3.2: teaching with examples (a clinic that sorts, three red apples, a tone in fog, a magnet, loud and quiet, four corners, tags around examples)
const PileS = z.enum(['urgent', 'normal']);
const Labelled = { text: Text(70), label: PileS };
export const ClinicSortPropsSchema = z.strictObject({
  clinic: z.strictObject({ name: Text(12), at: A, until: A }).optional(), sort_at: A, trays: z.strictObject({ urgent: TextName(12), normal: TextName(12) }), /** cards that lie there from the start */ start: z.strictObject({ urgent: z.number().int().min(0).max(8), normal: z.number().int().min(0).max(8) }).default({ urgent: 0, normal: 0 }),
  /** messages of the day: one flies every `every` frames */ flow: z.strictObject({ at: A, until: A, every: z.number().int().min(6).max(40).default(12) }).optional(), examples: z.array(z.strictObject({ ...Labelled, at: A, ok_at: A.optional(), then: z.strictObject({ ...Labelled, at: A }).optional() })).length(3), tests: z.strictObject({ at: A, until: A, every: z.number().int().min(6).max(40).default(12) }).optional(), sky: z.strictObject({ at: A }).optional(),
  /** `means` = what it really is; where it lands is computed from the examples */ message: z.strictObject({ parts: z.array(TextAt(70)).min(1).max(5), means: PileS, at: A, land_at: A }), read_at: A.optional(), ask_at: A.optional(), ...courseBand,
});
export const RipeApplesPropsSchema = z.strictObject({ word: Text(8), word_at: A, learned: Text(8), child: z.strictObject({ at: A }), apples: z.array(z.strictObject({ at: A, ok_at: A })).length(3), pear: z.strictObject({ at: A, soft_at: A, ask_at: A, no_at: A }), drain_at: A, learned_at: A, pulses: Ats, share_at: A, stuck_at: A, ...courseBand });
export const ToneFogPropsSchema = z.strictObject({ doubt: z.strictObject({ at: A, no_at: A, steer_at: A, until: A }), words: z.strictObject({ title: Text(26), at: A, lines: z.array(TextAt(44)).length(2), fog_at: A, lost_at: A }), title: Text(26), replies: z.array(TextAt(60)).length(2), done: z.strictObject({ at: A, text: Text(50) }), ...courseBand });
export const ExamplePullPropsSchema = z.strictObject({ tiles: z.array(z.strictObject({ kind: z.enum(['format', 'tone', 'line']), text: Text(20), at: A })).length(3), magnet: z.strictObject({ at: A, cards: Text(12), cards_at: A }), answer: z.strictObject({ name: Text(16), at: A, pull_at: A }), /** what sticks to the answer, too */ extra: z.strictObject({ text: Text(6), at: A }), ...courseBand });
export const LoudQuietPropsSchema = z.strictObject({ /** small note in the corner */ note: Text(28), clinic: z.strictObject({ name: Text(12), until: A }), cards_at: A, examples: z.array(z.strictObject({ ...Labelled, at: A })).length(3), ask_at: A, loud_at: A, learned: TextAt(20), message: z.strictObject({ text: Text(140), at: A, polite: z.strictObject({ part: Text(40), at: A }), danger: z.strictObject({ part: Text(40), at: A }) }), pear_at: A, quiet_at: A, pulses: Ats, ...courseBand });
export const FourCornersPropsSchema = z.strictObject({ first: z.strictObject({ at: A, real: TextAt(90), perfect: TextAt(90), name: Text(26), perfect_name: Text(26), until: A }), field: z.strictObject({ at: A }), /** the corner of a card is computed: loud or quiet from its text, urgent or normal from its label */ cards: z.array(z.strictObject({ ...Labelled, at: A })).min(3).max(4), clue: z.strictObject({ text: Text(20), at: A, no_at: A }), ...courseBand });
export const TagWrapPropsSchema = z.strictObject({ at: A, examples: z.array(z.strictObject(Labelled)).length(3), message: Text(44), tag: Text(12).default('example'), message_tag: Text(12).default('message'), wrap_at: A, end_at: A, box_at: A, count: z.strictObject({ from: z.number().int(), to: z.number().int(), at: A, text: Text(28) }), ask: z.strictObject({ at: A, text: Text(60) }), ...courseBand });
// night lesson 3.3: structured output (a belt with invoices, letters and a form, polite nights, a schema, an empty box, shape and truth, a total that is checked)
const ValueS = z.union([z.string().min(1).max(20), z.number(), z.null()]);
const FieldV = { name: Text(14), value: ValueS };
export const InvoiceBeltPropsSchema = z.strictObject({
  /** what Claude was told: a sentence (`text`), or a small form (`form` = its title) */ told: z.strictObject({ at: A, text: Text(30).optional(), form: Text(12).optional() }), /** the card before the last one is saved at `until` */ flow: z.strictObject({ until: A, every: z.number().int().min(44).max(90).default(48) }), total: z.number().int().min(10).max(100).default(100), counter_at: A, read_at: A.optional(),
  /** the last invoice; `lead` = words in front of the JSON: then the program cannot read it (really tried) */ last: z.strictObject({ at: A, lead: Text(30).optional(), fields: z.array(z.strictObject({ ...FieldV, at: A })).length(3), go_at: A, lead_at: A.optional() }), morning: z.strictObject({ at: A, look_at: A }).optional(), person: z.strictObject({ at: A, name: Text(20), count: Text(16) }).optional(), ...courseBand,
});
export const LetterOrFormPropsSchema = z.strictObject({ need: z.array(TextName(14)).length(2), person: z.strictObject({ at: A }), ask: TextAt(40), /** what stands somewhere in every letter */ fact: Text(18), letters: z.strictObject({ at: A, found: z.array(z.strictObject({ row: z.number().int().min(1).max(9), at: A })).length(3), person_at: A, bot_at: A }), form: z.strictObject({ title: Text(16), at: A, boxes: z.array(z.strictObject({ name: Text(14), value: Text(14), at: A })).length(2), read_at: A }), ends: z.strictObject({ letter_at: A, form_at: A, pulse_at: A }), ...courseBand });
export const PoliteRunsPropsSchema = z.strictObject({ lines: z.array(Text(20)).min(1).max(2), at: A, stamp: TextAt(12), please: TextAt(10), runs: z.strictObject({ count: z.number().int(), bad: z.number().int(), title: Text(36), at: A, fill_at: A, bad_at: A }), most: TextAt(24), every: TextAt(24), ...courseBand });
export const SchemaFormPropsSchema = z.strictObject({ title: Text(14), at: A, then: TextName(14), names_at: A, fields: z.array(z.strictObject({ ...FieldV, kind: z.enum(['text', 'number', 'date']), kind_text: Text(14), at: A })).length(3), send_at: A, api: TextName(16), fill_at: A,
  /** what does not follow the form; the build refuses a try that would */ tries: z.array(z.strictObject({ what: z.enum(['greeting', 'missing', 'type']), text: Text(30), at: A, field: Text(14).optional(), value: z.union([z.string(), z.number()]).optional() })).max(3).default([]), ...courseBand });
export const EmptyBoxPropsSchema = z.strictObject({ code: z.strictObject({ text: Text(30), at: A, part: Text(12), part_at: A, until: A }), /** as on the invoice; `value: null` = it is not there */ fields: z.array(z.strictObject(FieldV)).length(3), form: z.strictObject({ at: A, box_at: A, star_at: A, must: Text(16) }), paper: z.strictObject({ at: A, empty_at: A }), writer: z.strictObject({ at: A, ask_at: A, write_at: A, text: Text(14), claude_at: A }), made: z.strictObject({ text: Text(14), at: A, fine_at: A, fine: Text(20), fail_at: A }), fix: z.strictObject({ at: A, may: Text(16), keep_at: A, empty_at: A }), ends: z.strictObject({ good_at: A, bad_at: A }), ...courseBand });
export const ShapeTruthPropsSchema = z.strictObject({ at: A, shape: z.strictObject({ name: Text(12), at: A, ok_at: A }), truth: z.strictObject({ name: Text(12), at: A, ask_at: A }), box: Text(14), written: TextAt(10), real: TextAt(10), wrong_at: A, ...courseBand });
export const TotalCheckPropsSchema = z.strictObject({ at: A, items: z.array(z.strictObject({ name: Text(14), price: z.number().int().positive() })).length(2), tax: z.number().int().positive(), words: z.strictObject({ before: Text(14), tax: Text(14), after: Text(14) }), before_at: A, after_at: A, pick: z.strictObject({ value: z.number(), at: A }), shape: TextAt(14), wrong: TextAt(14), check: z.strictObject({ name: Text(14), at: A, sum_at: A, total_at: A }), year: z.strictObject({ value: z.number().int(), from: z.number().int(), to: z.number().int(), at: A, date: Text(16) }), code: z.strictObject({ at: A }), find_at: A, ...courseBand });
// night lesson 3.4: long sessions (a kitchen plan, a hotel desk with two shifts, a chat that folds, a list of what to keep, a board, two boards, old pages, a fresh start)
export const KitchenPlanPropsSchema = z.strictObject({ title: z.strictObject({ name: Text(30), at: A, then: TextName(30).optional() }), wall: z.strictObject({ at: A, hot_at: A.optional(), pipe: TextAt(16).optional(), /** the final plan has no wall */ gone_at: A.optional(), stands_at: A.optional() }), rule: TextAt(20), claude: z.strictObject({ at: A, agree: TextAt(16).optional(), known_at: A.optional(), ask_at: A.optional() }),
  clock: z.strictObject({ at: A, run_at: A, until: A, hours: z.number().int().min(2).max(9) }).optional(), things: z.array(z.strictObject({ kind: z.enum(['cupboards', 'lamps', 'tiles']), at: A })).max(3).default([]), shine_at: A.optional(), words: z.array(TextAt(14)).max(3).default([]), board: z.strictObject({ title: Text(18), /** instead of the short text of the pinned card */ rule: Text(22).optional(), at: A }).optional(), ...courseBand });
export const ShiftNotePropsSchema = z.strictObject({ sign: Text(20), day: z.strictObject({ name: Text(10), at: A, leave_at: A }), late: TextName(10), evening: TextAt(10), morning: TextAt(10), note: z.strictObject({ at: A, lines: z.array(TextAt(24)).length(3), good_at: A, pulses: z.array(A).max(3).default([]), read_at: A }), guest: z.strictObject({ at: A, miss_at: A }), /** what stood only in a head: the build checks that the note does not say it */ forgot: z.strictObject({ lines: z.array(Text(18)).min(1).max(2), at: A, knew_at: A, empty_at: A, gone_at: A }), ...courseBand });
export const WallBoardPropsSchema = z.strictObject({ sign: Text(20), day: Text(10), late: Text(10), at: A, miss_at: A, board: z.strictObject({ title: Text(20), rules: z.array(TextAt(26)).min(1).max(2), at: A }), sends: z.array(A).min(1).max(5), stay_at: A, ...courseBand });
export const ChatFoldPropsSchema = z.strictObject({ rule: Text(22), grow: z.strictObject({ at: A, until: A }), sends: z.array(A).max(4).default([]), full_at: A, fold: z.strictObject({ at: A, until: A }), name: z.strictObject({ name: Text(20), at: A, then: TextName(20) }), ok_at: A, more: z.array(z.strictObject({ at: A })).max(3).default([]), clean_at: A, note: z.strictObject({ at: A, name: Text(18), then: TextName(18), text: Text(90), text_at: A, true_at: A, miss_at: A }), ...courseBand });
export const KeepListPropsSchema = z.strictObject({ api: z.strictObject({ at: A }), code: z.strictObject({ at: A, lines: z.array(z.string().min(1).max(60)).min(1).max(4) }), keep: z.array(z.strictObject({ /** these words of the instructions light up */ part: Text(40), icon: z.enum(['rule', 'why', 'ask', 'number']), text: Text(30), at: A })).length(4), note: z.strictObject({ title: Text(20), at: A }), go: z.strictObject({ title: Text(14), at: A, items: z.array(TextAt(20)).min(1).max(3) }), ...courseBand });
export const TwoBoardsPropsSchema = z.strictObject({ /** two empty places */ both_at: A, first: z.strictObject({ name: Text(20), at: A, rule: TextAt(26), sends: z.array(A).min(1).max(3), fold_at: A, ok_at: A }), claude: z.strictObject({ at: A }), second: z.strictObject({ name: Text(20), at: A, or: TextAt(18), who: Text(10), says: TextAt(22), save_at: A, back_at: A, back: Text(22), same_at: A }), ...courseBand });
export const ClearAwayPropsSchema = z.strictObject({ count: z.number().int().min(5).max(20), keep: z.number().int().min(1).max(6), pages: z.strictObject({ at: A, until: A }), unit: Text(14), old_at: A, clear: z.strictObject({ at: A, until: A }), sign: TextAt(20), bar: z.strictObject({ name: Text(22), at: A }), ...courseBand });
export const FreshStartPropsSchema = z.strictObject({ old: z.strictObject({ name: Text(16), at: A, done_at: A, bye_at: A }), next: TextName(16), file: z.strictObject({ name: Text(20), at: A, lines: z.array(TextAt(28)).length(3), read_at: A }), open_at: A, best: z.strictObject({ short_at: A, long_at: A }), ...courseBand });
// night lesson 3.5: grounding and citations (a dog in an office, two guides, words that fit, a way out, quotes first, threads to the sentences, two limits)
export const DogOfficePropsSchema = z.strictObject({ about: Text(14), at: A, wish: z.strictObject({ at: A, until: A }).optional(), calendar: z.strictObject({ day: Text(10), at: A, ok_at: A.optional() }), answer: z.strictObject({ at: A, lines: z.array(TextAt(30)).min(1).max(3), page: Text(14).optional(), page_at: A.optional(), sure_at: A.optional(), ok_at: A.optional(), up_at: A.optional() }), dog: z.strictObject({ at: A }), boss: z.strictObject({ at: A, name: Text(16).optional(), says: TextAt(14).optional() }), book: z.strictObject({ name: Text(14), at: A, open_at: A, page: z.number().int().positive(), head: TextAt(14), flip_at: A, none: TextAt(16) }).optional(), calm_at: A.optional(), ask_at: A.optional(), ...courseBand });
const GuideSideS = { at: A, claude_at: A.optional(), says: TextAt(18).optional() };
export const TwoGuidesPropsSchema = z.strictObject({ at: A, left: z.strictObject({ ...GuideSideS, doubt_at: A.optional(), fail_at: A.optional(), dim_at: A.optional() }), right: z.strictObject({ ...GuideSideS, walk_at: A, point_at: A, pulses: z.array(A).max(3).default([]) }), sign: z.strictObject({ top: Text(12), big: Text(6), at: A, read_at: A }).optional(), doc: z.strictObject({ name: Text(14), at: A, only: Text(14), only_at: A, ok_at: A }).optional(), sure_at: A.optional(), ...courseBand });
export const FitWordsPropsSchema = z.strictObject({ at: A, pieces: z.array(z.strictObject({ text: Text(22), at: A, pulses: z.array(A).max(3).default([]) })).length(3), firms: z.strictObject({ at: A }), shine_at: A, born_at: A, book: z.strictObject({ name: Text(14), at: A, text: Text(20), closed_at: A }), ...courseBand });
export const WayOutPropsSchema = z.strictObject({ question: z.strictObject({ text: Text(28), at: A, no_at: A, ask_at: A }), book: Text(14), first: z.strictObject({ name: Text(18), at: A, say: Text(30), go_at: A, out: Text(10), out_at: A }), second: z.strictObject({ name: Text(18), at: A, open_at: A, go_at: A, ok_at: A }), prompt: z.strictObject({ at: A, lines: z.array(TextAt(56)).length(2) }), ...courseBand });
export const QuotesFirstPropsSchema = z.strictObject({ doc: z.strictObject({ name: Text(20), at: A, until: A, lines: z.array(Text(34)).min(2).max(6) }), ask: TextAt(36), quotes: z.strictObject({ name: Text(12), at: A, items: z.array(z.strictObject({ no: z.number().int().positive(), at: A })).length(2), pulse_at: A }), answer: z.strictObject({ name: Text(12), at: A, lines: z.array(TextAt(24)).min(1).max(2), pulse_at: A }), ...courseBand });
export const CiteThreadsPropsSchema = z.strictObject({ typed: z.strictObject({ text: Text(14), at: A, wrong_at: A, out_at: A }), toggle: z.strictObject({ name: Text(14), at: A, on_at: A }), doc: z.strictObject({ name: Text(24), at: A, cut_at: A, lines: z.array(Text(34)).min(2).max(5) }), answer: z.strictObject({ name: Text(18), at: A, claims: z.array(z.strictObject({ text: Text(24), /** the number of its sentence: the quote is always that sentence, word for word */ no: z.number().int().positive(), at: A, thread_at: A, quote_at: A })).length(2) }), real_at: A, ghost: z.strictObject({ text: Text(20), at: A, no_at: A }), ...courseBand });
export const CiteLimitsPropsSchema = z.strictObject({ at: A, quote: z.strictObject({ name: Text(20), text: Text(32), at: A, missed: Text(16) }), claim: z.strictObject({ text: Text(26), at: A, fail_at: A }), person: z.strictObject({ at: A, find_at: A }), pair: z.strictObject({ name: Text(24), at: A, a: Text(14), b: Text(14), b_at: A, box: Text(18), box_at: A, meet_at: A, code: Text(12), fail_at: A }), ...courseBand });
// night lesson 3.6: full context or retrieval (a washing machine, a thin cookbook, a library, two ways into the prompt, a pile under a line, three reasons, a map of meaning, a piece without its title)
const DishS = z.enum(['egg', 'mushroom', 'fish', 'pot', 'rice', 'bread', 'pear']), Pulses = z.array(A).max(4).default([]);
export const WasherHelpPropsSchema = z.strictObject({ washer: z.strictObject({ at: A, code: Text(5), code_at: A, fixed: z.strictObject({ drain_at: A, run_at: A, time: Text(5) }).optional() }), customer: z.strictObject({ at: A, hair: z.enum(['long', 'short']), lines: z.array(TextAt(30)).min(1).max(2) }), claude: z.strictObject({ at: A }), answer: z.strictObject({ at: A, lines: z.array(TextAt(26)).min(1).max(3), is: z.enum(['fail', 'ok']), mark_at: A, pulses: Pulses }), manual: z.strictObject({ count: z.number().int().positive(), unit: Text(10), at: A, page: z.strictObject({ no: z.number().int().positive(), at: A, lines: z.array(TextAt(32)).min(1).max(2), pulses: Pulses }) }).optional(), tries: z.array(z.strictObject({ text: Text(24), at: A, fail_at: A })).max(2).default([]), wait: TextAt(20).optional(), ...courseBand });
export const ThinCookbookPropsSchema = z.strictObject({ wish: z.strictObject({ dish: DishS, at: A, ask_at: A }), book: z.strictObject({ name: Text(12), at: A }), dishes: z.array(DishS).min(5).max(7), fan_at: A, look_at: A, until: A, found_at: A, pulses: Pulses, ...courseBand });
export const LibraryTripPropsSchema = z.strictObject({
  kind: z.enum(['books', 'pieces']), shelf: z.strictObject({ at: A, name: Text(24).optional(), narrow_at: A.optional(), count: z.strictObject({ n: z.number().int().positive(), unit: Text(10), at: A }).optional(), cut_at: A.optional() }), reader: z.strictObject({ kind: z.enum(['person', 'claude']), at: A, worry_at: A.optional(), ok_at: A.optional(), ok_text: Text(12).optional() }), ask: z.strictObject({ dish: DishS.optional(), text: Text(12).optional(), at: A, go_at: A }),
  /** `hit`: the right one is among the things it brings */
  helpers: z.array(z.strictObject({ name: Text(16), at: A, go_at: A, land_at: A, brings: z.number().int().min(1).max(5), hit: z.boolean().default(false), text: Text(16).optional() })).min(1).max(2), table: z.strictObject({ name: Text(12).optional(), at: A, ok_at: A.optional() }), right: z.strictObject({ at: A, label: Text(5).optional(), pulses: Pulses }).optional(),
  maybe: z.strictObject({ at: A, until: A, text: Text(20).optional(), other: Text(20).optional() }).optional(), read: z.strictObject({ at: A, until: A }).optional(), none_at: A.optional(), bad_at: A.optional(), says: z.strictObject({ lines: z.array(TextAt(26)).min(1).max(2) }).optional(), wall: z.strictObject({ at: A, pulses: Pulses }).optional(), only_at: A.optional(), merge_at: A.optional(), ...courseBand,
});
export const TwoWaysPropsSchema = z.strictObject({ at: A, left: z.strictObject({ name: Text(20), hot_at: A, then: z.strictObject({ name: Text(16), at: A }) }), right: z.strictObject({ name: Text(20), at: A }), pour: z.strictObject({ at: A, until: A, name: Text(10), pages: z.number().int() }), claude_at: A, ...courseBand });
export const PageLinePropsSchema = z.strictObject({ at: A, low: TextName(20), high: TextName(20), ask_at: A, simple_at: A, line: z.strictObject({ at: A, tokens: z.number().int().positive(), pages: z.number().int().positive(), tokens_at: A, pages_at: A }), /** drawn at true scale against the line */ pile: z.strictObject({ name: Text(16), pages: z.number().int().positive(), at: A, until: A }), put_at: A, free: z.strictObject({ at: A, ok_at: A }), ...courseBand });
export const WhenSearchPropsSchema = z.strictObject({ at: A, cards: z.array(z.strictObject({ sign: z.enum(['much', 'change', 'private']), name: Text(20), at: A })).length(3), ...courseBand });
export const MeaningMapPropsSchema = z.strictObject({ start: z.strictObject({ code: Text(5), at: A, count: z.number().int().positive(), unit: Text(10), count_at: A }), map: z.strictObject({ at: A, name: Text(36) }), /** from 0 to 1 on the map */ places: z.array(z.strictObject({ text: Text(26), u: z.number().min(0).max(1), v: z.number().min(0).max(1) })).min(2).max(5), first: z.strictObject({ text: Text(26), at: A, land_at: A, /** the number of its place */ to: z.number().int().positive(), word: Text(12), to_word: Text(12), words_at: A, ok_at: A }), second: z.strictObject({ at: A, ask_at: A, nothing_at: A, code_at: A, brings: z.strictObject({ text: Text(22), count: z.number().int(), at: A, bad_at: A }) }), ...courseBand });
export const CutPiecePropsSchema = z.strictObject({ /** text_at = until this word the piece shows grey lines */ piece: z.strictObject({ text: Text(42), at: A, text_at: A.optional() }), ask_at: A, guesses: z.array(z.strictObject({ sign: z.enum(['filter', 'hose']), name: Text(14), at: A })).length(2), page: z.strictObject({ at: A, title: Text(30), title_at: A }), cut: z.strictObject({ at: A, until: A }), label: z.strictObject({ text: Text(26), at: A, glue_at: A, ok_at: A }), meant: z.enum(['filter', 'hose']), ...courseBand });
// night lesson 4.1: the tool loop (an expert on the phone and a heater, hands that are tools, a reply in two parts, a line that bends into a ring, a chat that waits)
const ThenName = (n: number) => z.strictObject({ name: Text(n), at: A, then: TextName(n).optional() });
export const HelpLinePropsSchema = z.strictObject({
  /** from this word on the expert is Claude / the helper is your code and the cellar a database */
  turn: z.strictObject({ expert_at: A.optional(), place_at: A.optional() }).default({}), expert: ThenName(16), hands: ThenName(16), place: ThenName(16), knows_at: A.optional(),
  cant: z.strictObject({ signs: z.array(z.strictObject({ sign: z.enum(['see', 'touch', 'data', 'mail']), at: A })).min(1).max(2), until: A }).optional(),
  /** cards on the phone line; a card that is only a number ("0.5") must be what the gauge shows on that word */
  cards: z.array(z.strictObject({ from: z.enum(['expert', 'hands']), head: Text(14).optional(), text: Text(28), at: A, code: z.boolean().default(false), is: z.enum(['fail', 'ok']).optional() })).max(8).default([]),
  walks: z.array(z.strictObject({ at: A, back_at: A.optional() })).max(4).default([]), gauge: z.strictObject({ from: z.number().min(0).max(3), to: z.number().min(0).max(3), pulses: Pulses }).default({ from: 0.5, to: 1.5, pulses: [] }), valve: z.array(z.strictObject({ at: A, to: z.enum(['open', 'shut', 'stuck']) })).max(3).default([]),
  found: z.strictObject({ ask: Text(16), text: Text(18), at: A }).optional(), warm_at: A.optional(), idea_at: A.optional(), stop: z.strictObject({ text: Text(26), at: A, pulses: Pulses }).optional(), pulses: z.array(z.strictObject({ what: z.enum(['expert', 'hands', 'phone', 'line']), at: A })).max(8).default([]), ...courseBand,
});
export const ToolBeltPropsSchema = z.strictObject({ claude: TextName(12), app: TextName(16), board: z.strictObject({ at: A, name: Text(12), name_at: A }), tools: z.array(z.strictObject({ name: Text(14), sign: z.enum(['find', 'mail', 'truck']), at: A })).length(3), /** `tool` 1 to 3; the first row is its name */ open: z.strictObject({ tool: z.number().int().min(1).max(3), at: A, rows: z.array(z.strictObject({ label: Text(16), text: Text(34), code: z.boolean().default(false), at: A })).length(3) }), ...courseBand });
const ReplyPart = z.strictObject({ head: Text(12), text: Text(28), at: A });
export const ReplySplitPropsSchema = z.strictObject({ claude: TextName(12), code: TextName(16), user: TextName(12), tool: TextName(14), chat: Text(12), text: ReplyPart, ask: ReplyPart, take_at: A, show_at: A, hang_at: A, fall_at: A, nobody_at: A, ...courseBand });
export const LoopRingPropsSchema = z.strictObject({
  claude: TextName(12), code: TextName(16), /** the line there and back bends into a ring; without it the ring is there from the start */ open_at: A.optional(), /** the line gets a ✗ before it bends */ wrong_at: A.optional(), once: z.strictObject({ text: Text(34), at: A, until: A }).optional(), rounds: z.array(TextAt(12)).max(3).default([]), decide_at: A.optional(), title: TextAt(10).optional(),
  lanes: z.strictObject({ up: Text(14), down: Text(14), at: A }).optional(), spin: z.strictObject({ at: A, until: A.optional() }).optional(), limit: z.strictObject({ n: z.number().int().min(2).max(10), code: Text(24), at: A, pulses: Pulses, run_at: A, stop_at: A, bill: Text(10), endless_at: A }).optional(), runner: z.strictObject({ name: Text(24), at: A, run_at: A, glass_at: A }).optional(), ...courseBand,
});
export const ShoeWaitPropsSchema = z.strictObject({
  person: TextName(12), wish_at: A.optional(), days: z.strictObject({ n: z.number().int().min(2).max(31), at: A, until: A, empty_at: A }).optional(), chat: z.strictObject({ title: Text(18), at: A }),
  messages: z.array(z.strictObject({ from: z.enum(['user', 'claude']), lines: z.array(Text(26)).min(1).max(3), at: A, is: z.enum(['ok']).optional() })).min(1).max(4), wait: z.array(TextAt(12)).max(3).default([]), dots: z.array(z.strictObject({ at: A, until: A })).max(3).default([]), claude: z.strictObject({ at: A }),
  log: z.strictObject({ title: Text(18), at: A, rows: z.array(z.strictObject({ key: Text(14), value: Text(10), at: A })).min(1).max(3) }).optional(), /** what Claude asked for, and nobody came */ asked: z.strictObject({ text: Text(22), at: A, none: Text(20), none_at: A, pulses: Pulses }).optional(),
  loop: z.strictObject({ at: A, until: A, turns: z.number().int().min(1).max(4) }).optional(), truck: z.strictObject({ at: A }).optional(), ...courseBand,
});
// night lesson 4.2: a good tool (four switches without labels, the same switches as tools, a label that gets written, names with a front part, three tools that become one, a long and a short answer, a test with ten questions, a hotel where the wrong thing was canceled)
const Want = z.enum(['table', 'room']);
export const SwitchHousePropsSchema = z.strictObject({
  person: TextName(12), switches_at: A, empty_at: A.optional(), /** `n` 1 to 4 from the left; the result shows on its own word */ presses: z.array(z.strictObject({ n: z.number().int().min(1).max(4), at: A, is: z.enum(['hum', 'nothing', 'light']), show_at: A })).max(4), day_at: A.optional(),
  /** in the morning; `from` = the switch that turned the water heater off */ shower: z.strictObject({ at: A, cold_at: A, trace_at: A, from: z.number().int().min(1).max(4) }).optional(), ask_at: A.optional(), worked_at: A.optional(), labels_at: A.optional(), pulses: z.array(A).max(3).default([]), ...courseBand,
});
export const ToolWallPropsSchema = z.strictObject({
  claude: TextName(12), wall: TextName(16), code: z.strictObject({ name: Text(14), at: A, hidden_at: A.optional() }), card: z.strictObject({ at: A, all_at: A, rows: z.array(z.strictObject({ label: Text(16), text: Text(30), code: z.boolean().default(false), at: A })).length(3) }).optional(),
  list: z.array(z.strictObject({ name: Text(18), text: Text(28).optional(), at: A })).length(4).optional(), ask: z.strictObject({ icon: Want, at: A, between: z.tuple([z.number().int().min(1).max(4), z.number().int().min(1).max(4)]) }).optional(), you: TextName(8).optional(),
  builders: z.strictObject({ at: A, knows: z.array(z.strictObject({ n: z.number().int().min(1).max(4), icon: Want, at: A })).length(2), missing_at: A }).optional(), ...courseBand,
});
export const LabelMakerPropsSchema = z.strictObject({ switch_at: A, small: TextAt(22), grow_at: A, lines: z.strictObject({ n: z.number().int().min(2).max(4), text: Text(28), at: A }), rows: z.array(z.strictObject({ icon: z.enum(['does', 'when', 'whennot', 'value', 'limit']), text: Text(34), at: A })).min(3).max(5), done_at: A.optional(), ...courseBand });
export const FrontNamesPropsSchema = z.strictObject({ houses: z.array(z.strictObject({ sign: Text(12), icon: Want, at: A, prefix: Text(14), name: Text(16), prefix_at: A, say_at: A })).length(2), names_at: A, mix_at: A.optional(), sure_at: A, ...courseBand });
export const OneTripPropsSchema = z.strictObject({ claude: TextName(12), steps: z.array(z.strictObject({ name: Text(16), icon: z.enum(['guest', 'stay', 'invoice']), at: A })).length(3), steps_at: A, melt_at: A, one: z.strictObject({ name: Text(20), at: A, go_at: A }), count: z.strictObject({ one: Text(10), many: Text(10) }).default({ one: 'round', many: 'rounds' }), pulses: Pulses, ...courseBand });
export const AnswerDeskPropsSchema = z.strictObject({
  claude: z.strictObject({ at: A }), ask: TextAt(22), long: z.strictObject({ at: A, fields: z.number().int().min(12).max(40), label: Text(10), count_at: A, codes_at: A }), short: z.strictObject({ at: A, lines: z.array(Text(18)).min(2).max(4), ats: z.array(z.strictObject({ at: A })).min(2).max(4), label: Text(10) }),
  /** which fields of the long row hold the short answer */ needed: z.array(z.number().int().min(1)).min(2).max(4), needed_codes: z.array(z.string().max(9)).min(2).max(4).optional(), /** before the question: a tool is pressed and a card comes back */ gives: z.strictObject({ at: A }).optional(), short_at: A, next_at: A, land_at: A, pay: TextAt(16), ...courseBand,
});
export const TenQuestionsPropsSchema = z.strictObject({ title: Text(16), wants: z.array(Want).length(10), wrong: z.array(z.number().int().min(1).max(10)).min(1).max(4), claude: TextName(12), tools: z.array(z.strictObject({ icon: Want, before: Text(24), after: Text(24) })).length(2), questions_at: A, pick_at: A, mark_at: A, fix_at: A, again_at: A, model: TextAt(18).optional(), ...courseBand });
export const HotelMixupPropsSchema = z.strictObject({
  hotel: z.strictObject({ sign: Text(12), room: Text(10), restaurant: Text(12), at: A }), claude: TextName(12), guest: TextName(12).extend({ look: z.enum(['long', 'short']).optional() }), tools: z.strictObject({ at: A, every: z.number().int().min(0).max(30).default(8), tested_at: A.optional(), /** `cancels` = what it really does, `more` = second line of the name */ cards: z.array(z.strictObject({ name: Text(14), more: Text(14).optional(), cancels: Want.optional() })).length(4) }),
  says: z.array(z.strictObject({ from: z.enum(['guest', 'claude']), lines: z.array(Text(24)).min(1).max(2), at: A, until: A.optional() })).max(3).default([]), press: z.strictObject({ tool: z.number().int().min(1).max(4), at: A }), evening: z.strictObject({ at: A, back_at: A }).optional(), table_at: A, room_at: A, built_at: A.optional(), note: TextAt(34).optional(), ...courseBand,
});
// lesson 4.3: MCP servers (a web of lines between apps and systems, a wall before and after the shared plug, the plug with its real name, three pins, two places for a server, a strange box, a gate for rights, a wall with fifty switches)
const AppSignS = z.enum(['support', 'sales', 'office']);
export const AppWebPropsSchema = z.strictObject({
  apps: z.array(TextName(12).extend({ sign: AppSignS, /** its line to the changed system breaks on this word */ break_at: A.optional() })).length(3), services: z.array(TextName(12).extend({ kind: z.enum(['calendar', 'files', 'people', 'tickets']) })).min(3).max(4),
  /** the lines come one by one; without it they come with their system */ lines: z.strictObject({ at: A, every: z.number().int().min(2).max(20) }).optional(), works_at: A.optional(), works_until_at: A.optional(), sky: z.strictObject({ start: z.enum(['day', 'dark']).default('day'), dark_at: A.optional(), morning_at: A.optional() }),
  change: z.strictObject({ service: z.number().int().min(1).max(4), was: Text(10), now: Text(10), at: A }).optional(), teams: z.strictObject({ search_at: A, fix_at: A, ways_at: A }).optional(), /** one shared standard between them */ hub: z.strictObject({ name: Text(4), at: A, servers_at: A, apps_at: A }).optional(),
  /** the sums at the bottom are calculated */ count: z.strictObject({ times_at: A, sum_at: A, pieces_at: A, until: A.optional() }).optional(), repair: z.strictObject({ at: A, ok_at: A, person: z.strictObject({ at: A }).optional() }).optional(), calm_at: A.optional(), ...courseBand,
});
export const PlugHousePropsSchema = z.strictObject({
  devices: z.array(TextName(10).extend({ kind: z.enum(['lamp', 'kettle', 'radio']), /** its own cable end shows on this word */ end_at: A })).length(3), electrician: z.strictObject({ at: A, done_at: A }), /** another house, and all of it once more */ move: z.strictObject({ at: A, again_at: A }).optional(), /** first the shared plug, crossed out */ missing_at: A.optional(), shape_at: A, plug_at: A, socket_at: A, fit_at: A, behind_at: A, ...courseBand,
});
export const NamedPlugPropsSchema = z.strictObject({
  /** `words` are the long name; their first letters must give the short one */ short: z.strictObject({ name: Text(5), at: A, words: z.array(Text(12)).min(2).max(4), ats: z.array(z.strictObject({ at: A })).min(2).max(4) }), notes: z.array(TextAt(28)).max(3).default([]), service: TextName(14), people_at: A,
  plug: z.strictObject({ name: Text(14), at: A, was: Text(12), was_at: A }), apps: z.array(z.strictObject({ name: Text(12), sign: AppSignS })).length(3), apps_at: A, speak_at: A, use_at: A, socket: z.strictObject({ name: Text(14), at: A, was: Text(12), was_at: A }), ...courseBand,
});
export const ThreePinsPropsSchema = z.strictObject({ plug: TextName(14), pins_at: A, pins: z.array(TextName(12).extend({ kind: z.enum(['tool', 'resource', 'prompt']), who: Text(18), who_at: A, example: Text(24), example_at: A })).length(3), /** the first pin stays lit */ start_at: A.optional(), ...courseBand });
export const TwoPlacesPropsSchema = z.strictObject({ home: TextName(20), app: TextName(10), near: TextName(10), talk_at: A, no_net: TextAt(20), far: TextName(20), reach_at: A, /** an example.com address only */ address: TextAt(34), key: TextAt(12), near_how: Text(8), far_how: Text(8), ...courseBand });
export const StrangeBoxPropsSchema = z.strictObject({ box: z.strictObject({ at: A, name: Text(20), name_at: A }), plug_at: A, safe_at: A, person: z.strictObject({ at: A }), no_at: A, app: TextName(20), data: TextAt(18), text: TextAt(18), steal_at: A, thief: Text(14).optional(), /** says that a hidden instruction is there; never write a real one */ hidden: TextAt(20), ...courseBand });
export const RightsGatePropsSchema = z.strictObject({ service: TextName(14), who: z.strictObject({ at: A, badge: Text(20), known_at: A }), what: Text(14).optional(), gate_at: A, gate: Text(18), asks: z.array(TextAt(8).extend({ allowed: z.boolean() })).length(2), ...courseBand });
export const SwitchCrowdPropsSchema = z.strictObject({ claude: TextName(12), count: z.number().int().min(20).max(50), unit: Text(10), fill_at: A, labels_at: A, bar: Text(34), lost_at: A, /** the numbers of the switches that stay on */ keep: z.array(z.number().int().min(1).max(50)).min(2).max(8), find_at: A, keep_at: A, ...courseBand });
// lesson 4.4: tool, Skill or MCP? (a kitchen with a new cook, three wrong Monday reports, an empty row in a cabinet, a prompt read aloud, a shelf that is read step by step, a path with three signs, one page on a desk)
export const NewCookPropsSchema = z.strictObject({
  cook: z.strictObject({ at: A, /** comes in from the left */ walk_at: A.optional(), /** turns into Claude, with the same hat */ claude_at: A.optional() }), tools: z.strictObject({ oven_at: A, knife_at: A, mixer_at: A, use_at: A.optional() }), door: z.strictObject({ open_at: A, crate_at: A, what: z.enum(['food', 'numbers']).default('food'), /** a crate with numbers becomes the one with fish */ food_at: A.optional(), /** two tools hop out of the crate: a system brings its own */ brings_at: A.optional() }),
  /** the empty place on the shelf */ gap_at: A.optional(), /** not together with a guest: open_at */ book: z.strictObject({ at: A, open_at: A.optional(), hot_at: A.optional() }).optional(), cards: z.array(TextAt(14)).max(2).default([]),
  /** the build checks: without the book the soup can not be right, with it not wrong */ guest: z.strictObject({ at: A, order: TextAt(24).optional(), verdict: TextAt(24).extend({ is: z.enum(['ok', 'fail']) }) }).optional(), soup: z.strictObject({ at: A, serve_at: A, fish_at: A.optional() }).optional(), report: z.strictObject({ at: A, until: A }).optional(),
  names: z.array(TextName(20).extend({ place: z.enum(['oven', 'tools', 'door', 'book']), then: TextName(12).optional(), gist: TextAt(26).optional(), gives: TextAt(26).optional(), /** the name of the book moves up to it */ up_at: A.optional() })).min(1).max(3), pulses: Pulses, ...courseBand,
});
export const MondayReportsPropsSchema = z.strictObject({
  assistant: TextName(14), systems: z.array(TextName(16).extend({ kind: z.enum(['database', 'calendar', 'files']) })).length(3), reach_at: A, boss: z.strictObject({ at: A }), weeks: z.array(z.strictObject({ at: A, wrong: z.enum(['pages', 'euros', 'returns']), count: z.number().int().min(2).max(14).optional(), label: Text(16), bad_at: A })).length(3),
  chat: z.strictObject({ title: Text(24), at: A, lines: z.array(TextAt(24)).min(1).max(3), gone_at: A }), /** before the first report */ wish: TextAt(28).extend({ until: A }).optional(), idea: z.strictObject({ text: Text(28), at: A, no_at: A }), ...courseBand,
});
export const RecipeGapPropsSchema = z.strictObject({ rows: z.strictObject({ tools: TextName(14).extend({ ok_at: A }), doors: TextName(14).extend({ ok_at: A }), recipe: TextName(14).extend({ empty_at: A }) }), chat: z.strictObject({ title: Text(26), at: A, wishes: z.array(TextAt(28)).min(3).max(4), fresh: TextName(26), blank_at: A }), plug: z.strictObject({ at: A }), folder: TextName(18), ...courseBand });
export const ReadAloudPropsSchema = z.strictObject({ cook: z.strictObject({ at: A }), idea: TextAt(40).extend({ until: A }), paper: TextName(18), one_at: A, ok_at: A, many: z.strictObject({ count: z.number().int().min(10).max(500), at: A, until: A }), unit: z.strictObject({ one: Text(12), many: Text(12) }), read_at: A, soup: z.strictObject({ at: A, cold_at: A }), ...courseBand });
export const SkillShelfPropsSchema = z.strictObject({
  claude: TextName(12), /** Skill names: lowercase letters, digits, hyphens */ skills: z.array(Text(14)).min(8).max(16), /** how many stand there at the beginning; the others come at grow_at */ start: z.number().int().min(4).max(15), /** number of the book that fits */ right: z.number().int().min(1).max(15),
  titles: z.strictObject({ text: Text(44), at: A, about: Text(56), name_at: A, when_at: A, tokens: z.number().int().positive(), cost_at: A }), ask: TextAt(30), pull: z.strictObject({ at: A, text: Text(24), steps: z.number().int().min(3).max(5), read_at: A }), extra: z.strictObject({ line: Text(20), at: A, open_at: A, text: Text(26) }), clean_at: A, grow_at: A, ...courseBand,
});
export const ThreeSignsPropsSchema = z.strictObject({ walk_at: A, signs_at: A, signs: z.array(z.strictObject({ lines: z.array(Text(22)).min(1).max(2), at: A, art: z.enum(['oven', 'door', 'book']), name: Text(14), yes_at: A, /** its picture shows halfway, before the answer */ hint_at: A.optional() })).length(3), ...courseBand });
export const OnePagePropsSchema = z.strictObject({ page: z.strictObject({ at: A }), checks: z.array(TextAt(18)).length(3), boss: TextName(12).extend({ smile_at: A }), quiet_at: A, ...courseBand });
// lesson 5.1: workflow or agent? (a mountain with a railway and a guide, one invoice with 3 or 41 steps, rails under a wandering trail, code over the ground it stands for, a path with four signs)
const PathPlaceSpec = z.enum(['valley', 'snow', 'around', 'turn', 'gap', 'second', 'over', 'ridge', 'top']);
const WayName = TextName(18).extend({ then: TextName(16).optional(), gist: TextAt(36).optional(), /** takes the place of `gist` */ gist_then: TextAt(36).optional() });
export const MountainWaysPropsSchema = z.strictObject({
  /** the camera: the whole mountain, or one half of it */ focus: z.array(z.strictObject({ at: A, on: z.enum(['all', 'rails', 'path']) })).max(5).default([]),
  train: z.strictObject({ at: A, cars: z.enum(['coach', 'mail']).default('coach'), /** 0 = the valley, 1 to 3 = the stations, 4 = the last stop */ moves: z.array(z.strictObject({ at: A, until: A, to: z.number().int().min(1).max(4) })).max(4).default([]), /** 8:00 to 9:20, read from where the train is */ clock: z.strictObject({ at: A, caption: Text(16), done_at: A.optional() }).optional(), /** a tick at every station the train has reached */ ok_at: A.optional() }),
  stations: z.strictObject({ at: A, names: z.array(TextName(8)).max(3).default([]), /** Claude works in the windows of these stations */ claude_at: A.optional(), claude_in: z.array(z.number().int().min(1).max(3)).min(1).max(3).default([1, 2, 3]) }),
  guide: z.strictObject({ at: A, claude_at: A.optional(), start: PathPlaceSpec.default('valley'), moves: z.array(z.strictObject({ at: A, until: A, to: PathPlaceSpec })).max(8).default([]), clock: z.strictObject({ at: A, caption: Text(16) }).optional(), tools_at: A.optional(), thinks: z.array(z.strictObject({ at: A, until: A })).max(4).default([]) }),
  snow_at: A, bridge: z.strictObject({ at: A, break_at: A, second_at: A }), goal_at: A.optional(), names: z.strictObject({ rails: WayName, path: WayName }), notes: z.array(TextAt(24).extend({ until: A.optional(), place: z.enum(['snow', 'bridge']) })).max(3).default([]), /** two equal invoices on the summit */ find: TextAt(22).optional(), pulses: Pulses, ...courseBand,
});
export const LongWalkPropsSchema = z.strictObject({
  start: TextName(14), agent: TextName(12), jobs: z.array(TextAt(10)).length(3), day1: TextName(12).extend({ steps: z.number().int().min(2).max(6), steps_at: z.array(A).min(2).max(6), ok_at: A }),
  day2: TextName(12).extend({ /** one footprint for each step */ steps: z.number().int().min(20).max(60), moves: z.array(z.strictObject({ at: A, until: A, to: z.enum(['archive', 'emails', 'calendar', 'back']) })).length(4), ok_at: A, time: z.strictObject({ /** minutes */ text: z.string().regex(/^\d+$/), at: A }), cost: z.strictObject({ times: z.number().int().min(2).max(99), at: A }) }), bug: TextAt(16).optional(), note: Text(14), ...courseBand,
});
export const RailsLaidPropsSchema = z.strictObject({
  invoice: z.strictObject({ at: A, company: Text(14), odd_at: A, until: A }), steps: z.array(TextName(10)).length(3), ghost_at: A, guide: TextName(12).extend({ walk_at: A, walk_until_at: A, look_at: A, away_at: A }), thought: TextAt(28).extend({ until: A }), grey_at: A,
  lay: z.strictObject({ at: A, stations_at: z.array(A).length(3) }), ride: z.strictObject({ at: A, until: A, count: z.number().int().min(2).max(6) }), odd: z.strictObject({ at: A, fail_at: A, person: TextName(12), agent: TextName(12) }), ...courseBand,
});
export const CodeRoutePropsSchema = z.strictObject({
  code: z.string().min(1), note: Text(28), code_at: A, focus: z.array(z.strictObject({ at: A, /** an empty list = nothing marked */ lines: z.array(z.number().int().positive()).max(5) })).max(8).default([]),
  /** one station for each line */ rails: z.strictObject({ at: A, names: z.array(Text(18)).length(3), rides_at: z.array(A).length(3), route_at: A, tests_at: z.array(A).length(3) }).optional(),
  trail: z.strictObject({ at: A, goal_at: A, tools_at: A, loop_at: A, loop_until_at: A, /** must stand in the code */ max: z.number().int().min(4).max(99), hidden_at: A, fence_at: A, count_at: A, count_until_at: A, bag_at: A, pad_at: A }).optional(), ...courseBand,
});
export const RouteSignsPropsSchema = z.strictObject({ walk_at: A, signs_at: A, signs: z.array(z.strictObject({ lines: z.array(Text(16)).min(1).max(2), at: A, art: z.enum(['letter', 'train', 'guide', 'summit']), name: Text(16), yes_at: A, /** one after the other, under the name */ hints: z.array(TextAt(20)).max(4).default([]) })).length(4), /** three steps are written on a paper beside the second sign */ paper: z.strictObject({ at: A }).optional(), /** the guide walks in a circle */ lost: z.strictObject({ at: A }).optional(), ...courseBand });
// lesson 5.2: five common patterns (a newspaper office at dark; one prompt with five jobs and a bump in a carpet; a chain, a front desk, three desks at once, a chief, an editor; the prompt cut into five; code over its desks; midnight)
const JobSignSpec = z.enum(['read', 'write', 'headline', 'check', 'translate', 'sort']), LetterKindSpec = z.enum(['sports', 'weather', 'complaint']), NewsDeskName = TextName(14).extend({ then: TextName(14).optional() }), WallTime = z.string().regex(/^(1[0-2]|[1-9]):[0-5]\d$/);
const ClockSpec = z.strictObject({ at: A, start: WallTime, /** the hands turn from `at` to `until` */ moves: z.array(z.strictObject({ at: A, until: A, to: WallTime })).max(3).default([]) });
export const CarpetBumpPropsSchema = z.strictObject({
  prompt: TextName(24).extend({ second_at: A }), jobs: z.array(TextAt(24).extend({ sign: JobSignSpec })).length(5), /** what comes out; `job` counts from 0; `gloss` explains the bad text */ cards: z.array(z.strictObject({ job: z.number().int().min(0).max(4), name: Text(14), good: Text(30), bad: Text(30), gloss: Text(30).optional(), at: A })).length(3),
  /** one thing breaks, is repaired, the next one breaks; never two at once */ events: z.array(z.strictObject({ at: A, card: z.number().int().min(0).max(2), is: z.enum(['good', 'bad']) })).min(2).max(9), carpet: z.strictObject({ at: A, moves: z.array(z.strictObject({ at: A, to: z.number().int().min(0).max(2) })).min(1).max(5) }), ...courseBand,
});
export const NewsOfficePropsSchema = z.strictObject({
  clock: ClockSpec, goal: TextAt(24), lamps_at: A, solo: z.strictObject({ at: A, jobs: z.array(TextAt(16)).length(6), page: z.strictObject({ name: Text(12), words: z.array(Text(12)).min(2).max(3), wrong: z.number().int().min(0).max(2), at: A, fail_at: A }), away_at: A }),
  desks: z.strictObject({ at: A, names: z.array(TextName(12).extend({ sign: JobSignSpec })).length(5), pulse_at: A.optional() }), paths_at: A, /** chain, fork, side by side, chief, loop */ patterns_at: z.array(A).length(5), walk_at: A, ...courseBand,
});
export const DeskChainPropsSchema = z.strictObject({ desks: z.array(NewsDeskName).length(2), page: z.strictObject({ title: z.array(Text(14)).min(1).max(2), then: z.array(Text(14)).min(1).max(2), at: A, go_at: A, translate_at: A }), gate: TextAt(14).extend({ ask_at: A }), /** half a page: it fails, goes back, is completed, passes */ second: z.strictObject({ at: A, fail_at: A, back_at: A, fix_at: A, pass_at: A }), claude_at: A.optional(), ...courseBand });
export const LetterSortPropsSchema = z.strictObject({ desk: NewsDeskName, doors: z.array(TextName(12).extend({ kind: LetterKindSpec, small: z.boolean().optional() })).length(3), /** the door comes from the kind */ letters: z.array(z.strictObject({ kind: LetterKindSpec, at: A, go_at: A })).min(1).max(8), silent: z.strictObject({ at: A, until: A }), claude_at: A.optional(), small: TextAt(18).extend({ coins_at: A }).optional(), ...courseBand });
export const SameTimePropsSchema = z.strictObject({ desks: z.array(NewsDeskName).length(3), run: z.strictObject({ at: A, until: A }), page: z.strictObject({ title: Text(24), at: A, until: A, again: z.strictObject({ at: A, until: A }).optional() }), question: z.strictObject({ headline: Text(34), text: Text(30), at: A, copies_at: A }), votes: z.array(z.strictObject({ at: A, yes: z.boolean() })).length(3), /** must begin with the count of the votes */ result: TextAt(24), claude_at: A.optional(), ...courseBand });
export const ChiefDeskPropsSchema = z.strictObject({ chief: NewsDeskName, clock: ClockSpec, storm: z.strictObject({ at: A, flashes_at: z.array(A).min(1).max(5) }), wonder: z.strictObject({ at: A, until: A }), workers: z.array(z.strictObject({ task: Text(12), at: A, back_at: A, then: TextName(12).optional() })).length(3), answer: z.strictObject({ at: A, ok_at: A }), news: z.strictObject({ at: A }), claude_at: A.optional(), ...courseBand });
export const EditorLoopPropsSchema = z.strictObject({ writer: NewsDeskName, editor: NewsDeskName, write_at: A, title: z.array(Text(12)).min(1).max(2), /** the notes get fewer, the last round has none and no way back */ rounds: z.array(z.strictObject({ go_at: A, read_at: A, notes: z.number().int().min(0).max(3), back_at: A.optional() })).min(2).max(4), says: z.array(TextAt(20).extend({ until: A })).max(3).default([]), good: TextName(24).extend({ lines: z.array(TextAt(30)).min(1).max(3) }), claude_at: A.optional(), ...courseBand });
export const PromptCutPropsSchema = z.strictObject({ sheet: TextName(24), jobs: z.array(z.strictObject({ text: Text(24), short: Text(12), sign: JobSignSpec })).length(5), count_at: A, threads_at: A, /** counts from 0 */ fix: z.strictObject({ job: z.number().int().min(0).max(4), at: A }), breaks: z.strictObject({ job: z.number().int().min(0).max(4), at: A }), cut_at: A, land_at: A, prompts_at: A, ...courseBand });
export const DeskCodePropsSchema = z.strictObject({
  code: z.string().min(1), note: Text(60), aside: TextAt(30).extend({ line: z.number().int().positive() }).optional(), code_at: A, focus: z.array(z.strictObject({ at: A, /** an empty list = nothing marked */ lines: z.array(z.number().int().positive()).max(5) })).max(10).default([]),
  desks: z.array(z.strictObject({ name: Text(12), sign: JobSignSpec, /** a check without a model */ plain: z.boolean().optional(), at: A, work_at: A, line: z.number().int().positive().optional() })).min(2).max(5), plain_at: A, /** `desk` counts from 0 */ fix: z.strictObject({ desk: z.number().int().min(0).max(4), at: A, ok_at: A }), rest_at: A, ...courseBand,
});
export const PressRoomPropsSchema = z.strictObject({ clock: z.strictObject({ time: WallTime, at: A }), press: z.strictObject({ at: A }), pages: z.array(z.strictObject({ title: z.array(Text(14)).min(1).max(2), name: Text(14), at: A })).length(2), chief: z.strictObject({ at: A, asleep_at: A }), ...courseBand });
// lesson 5.3: subagents (a chat and three hotels without dogs, a kitchen with a street and a store, two desks with a wall, a better note, sixty pages, three doors, the code of one helper, a trip for salt, when to send one, a hotel by the sea)
const HelperToolSpec = z.enum(['search', 'read', 'times', 'forecast', 'book']), ErrandName = TextName(16).extend({ then: TextName(16).optional() }), PriceSpec = z.string().regex(/^\$\d{2,3}$/), PriceAt = z.strictObject({ price: PriceSpec, at: A });
export const HelperHotelsPropsSchema = z.strictObject({
  chat: z.strictObject({ name: Text(24), at: A, who: Text(8), /** the last line comes with the drawn dog */ first: z.strictObject({ lines: z.array(Text(20)).min(1).max(2), at: A, dog_at: A, pulses: z.array(A).max(4).default([]) }), topics: z.array(z.strictObject({ icon: z.enum(['sea', 'sun', 'money']), at: A })).length(3), reply: TextAt(26) }),
  helper: z.strictObject({ at: A, there_at: A }), pages: z.strictObject({ count: z.number().int().min(1).max(60), at: A, until: A }), hotels: z.array(PriceAt).length(3), prices_at: A, dog: z.strictObject({ at: A }), signs_at: z.array(A).length(3), wonder_at: A, ...courseBand,
});
export const ShoppingNotePropsSchema = z.strictObject({
  you: TextName(14), neighbor: TextName(14), store: TextName(10), empty: z.strictObject({ at: A }), note: z.strictObject({ name: Text(14), word: Text(12), at: A, word_at: A }), walk: z.strictObject({ go_at: A, there_at: A, back_at: A, home_at: A }), clock: z.strictObject({ start: WallTime, to: WallTime, at: A, until: A, gone_at: A }), good_at: A,
  friend: z.strictObject({ at: A, fail_at: A }), /** only in the head: it must not stand on the note */ thought: TextAt(18).extend({ pulses: z.array(A).max(4).default([]) }), missing: z.strictObject({ at: A }), wonder_at: A, fine_at: A, only_at: A, read_at: A, ...courseBand,
});
export const OwnDeskPropsSchema = z.strictObject({
  store: Text(10), you: ErrandName, neighbor: ErrandName, note: ErrandName.extend({ word: Text(12) }), give_at: A, desks_at: A, empty_at: A, chat: z.strictObject({ name: Text(20), at: A, blind_at: A }), dog: z.strictObject({ at: A, blind_at: A }),
  sees: z.strictObject({ own: TextAt(20), /** the dog must be missing here */ task: TextAt(20).extend({ lines: z.array(Text(18)).min(1).max(2) }) }), work_at: A, report: z.strictObject({ at: A, home_at: A }), fork: TextAt(50), ...courseBand,
});
export const BetterNotePropsSchema = z.strictObject({ note: TextName(16).extend({ lines: z.array(TextAt(26).extend({ added: z.boolean().optional() })).min(2).max(3) }), old: z.array(PriceSpec).length(3), old_at: A, pencil_at: A, /** every price must be under the limit */ hotels: z.array(PriceAt).length(3), limit: z.number().int().positive(), dog_at: A, ...courseBand });
export const CleanDeskPropsSchema = z.strictObject({ main: TextName(14), helper: TextName(14), wishes_at: A, mess_at: A, pages: z.strictObject({ count: z.number().int().min(6).max(60), at: A, until: A }), /** the same pages on the main desk */ whatif: z.strictObject({ at: A, until: A, over_at: A }), sweep_at: A, report: z.strictObject({ at: A, home_at: A }), clean_at: A, ...courseBand });
export const ThreeErrandsPropsSchema = z.strictObject({ main: TextName(14), go_at: A, there_at: A, doors: z.array(TextName(14).extend({ kind: z.enum(['hotel', 'train', 'weather']), tools: z.array(z.strictObject({ tool: HelperToolSpec, name: Text(12) })).min(1).max(2) })).length(3), own_at: A, tools_at: z.array(A).length(3), ...courseBand });
export const HelperCodePropsSchema = z.strictObject({
  code: z.string().min(1), code_at: A, focus: z.array(z.strictObject({ at: A, /** an empty list = nothing marked */ lines: z.array(z.number().int().positive()).max(14) })).max(12).default([]), /** the name must stand in the code */ helper: TextName(16).extend({ name_at: A }), when: TextAt(14).extend({ pulses: z.array(A).max(3).default([]) }), how: TextAt(14), tools: z.array(TextName(10).extend({ tool: HelperToolSpec })).length(2),
  /** a tool the code does not give */ away: TextName(10).extend({ tool: HelperToolSpec }), trick: TextAt(16).extend({ until: A }), main: TextName(14), send_at: A, note: TextAt(8), ...courseBand,
});
export const SaltTripPropsSchema = z.strictObject({ store: Text(10), you: ErrandName, neighbor: TextName(14), costs: z.array(TextAt(20).extend({ icon: z.enum(['read', 'zero', 'pay']) })).length(3), costs_out_at: A, coat: z.strictObject({ at: A, go_at: A }), salt: z.strictObject({ at: A, fail_at: A }), small_at: A, take_at: A, ok_at: A, ...courseBand });
export const WhenToSendPropsSchema = z.strictObject({ steps: z.strictObject({ names: z.array(Text(12)).length(2), both: Text(14), at: A, threads_at: A, together_at: A, ok_at: A, until: A }), page: TextName(12).extend({ pull_at: A, tear_at: A, until: A }), signs_at: A, signs: z.array(TextAt(22).extend({ icon: z.enum(['pages', 'alone', 'result']) })).length(3), ...courseBand });
export const SeaHotelPropsSchema = z.strictObject({ name: Text(14), at: A, small: TextAt(16), view: TextAt(12), dog: z.strictObject({ at: A, ok_at: A }), ...courseBand });
// lesson 5.4: the Agent SDK (a small loop and a pile of code, a street with an empty van and a camper, their real names, the camper cut open, the pile that turns into parts of it, the code of one agent, three vehicles, a camper by the ocean)
const VanPartSpec = z.enum(['bed', 'tank', 'stove', 'lamp', 'lock']), RackToolSpec = z.enum(['read', 'search', 'edit', 'run', 'web', 'files']), PileBlockSpec = z.strictObject({ icon: z.enum(['loop', 'files', 'ask', 'chat', 'session', 'own']), name: Text(24), lines: z.number().int().positive() }), VanName = TextName(26).extend({ then: TextName(30).optional() });
export const LoopPilePropsSchema = z.strictObject({
  dev: z.strictObject({ at: A }), agent: z.strictObject({ at: A }), bug: z.strictObject({ at: A, ok_at: A }), /** the same bug at the end */ again: z.strictObject({ at: A, ok_at: A }), /** the first one is the loop; the counter adds their lines */ blocks: z.array(PileBlockSpec.extend({ at: A })).min(3).max(6), unit: Text(20),
  boss: z.strictObject({ at: A, text: Text(18), text_at: A, until: A }), days: z.array(TextAt(10)).min(2).max(6), wonder_at: A, ...courseBand,
});
export const VanSummerPropsSchema = z.strictObject({
  you: z.strictObject({ at: A, wish_at: A }), van: z.strictObject({ at: A, ok_at: A }), sleep_at: A, parts: z.array(z.strictObject({ kind: VanPartSpec, at: A })).length(5), fun_at: A, autumn: z.strictObject({ at: A, until: A }), lost_at: A,
  next: z.strictObject({ at: A, in_at: A, /** bed, stove, lock */ checks: z.array(A).length(3) }), food_at: A, road: z.strictObject({ sign: Text(8), at: A }), go_at: A, morning_at: A, ...courseBand,
});
export const VanNamesPropsSchema = z.strictObject({ van: VanName, camper: VanName, screws_at: A, engine: TextAt(34), library: z.strictObject({ at: A, langs: z.array(TextAt(14)).length(2) }), ...courseBand });
export const CamperInsidePropsSchema = z.strictObject({
  at: A, open_at: A, tools: z.array(TextAt(14).extend({ tool: RackToolSpec })).length(3), loop: TextAt(12), permissions: TextAt(14), hooks: TextAt(10), subagents: TextAt(14), /** `next_at` = the sun comes up and the session is still there */ sessions: TextAt(14).extend({ next_at: A }), you: TextAt(8), bring: z.array(TextAt(14)).length(3), ...courseBand,
});
export const PileToCamperPropsSchema = z.strictObject({
  at: A, unit: Text(20), /** `part` = what the block really was: it lights up at `see_at`, a thread goes to it at `link_at` */ blocks: z.array(PileBlockSpec.extend({ part: VanPartSpec.optional(), see_at: A.optional(), link_at: A.optional() })).min(3).max(6),
  useful_at: A, same: TextAt(28), camper: TextName(24), go: z.strictObject({ at: A, until: A }), stay: z.strictObject({ at: A, grow_at: A, lines: z.array(Text(20)).min(1).max(2) }), ...courseBand,
});
export const CamperCodePropsSchema = z.strictObject({
  code: z.string().min(1), /** the first line of the second panel */ split: z.number().int().min(2), code_at: A, focus: z.array(z.strictObject({ at: A, lines: z.array(z.number().int().positive()).max(16) })).max(14).default([]), options_at: A, job: TextAt(14), opts: TextAt(14),
  /** `code` = its name in the code */ tools: z.array(TextName(10).extend({ tool: RackToolSpec, code: Text(12) })).length(3), away: TextName(10).extend({ tool: RackToolSpec }), allowed: TextAt(30), ask: z.strictObject({ at: A, text: Text(18), no_at: A }), dark: z.strictObject({ at: A }), fences: z.array(TextAt(14)).length(2),
  call: z.strictObject({ at: A }), ends: z.strictObject({ done: Text(14), done_at: A, stop: Text(14), stop_at: A }), note: TextAt(30), ...courseBand,
});
export const ThreeRidesPropsSchema = z.strictObject({
  rides: z.array(TextName(20).extend({ kind: z.enum(['van', 'camper', 'bus']), sign: Text(18), name_at: A, ask: z.strictObject({ lines: z.array(Text(26)).min(1).max(2), at: A }), pick_at: A })).length(3), relax_at: A, runs: z.array(TextAt(16)).length(2), api: TextAt(16), ask_at: A, home: TextAt(24), safe: TextAt(14), ...courseBand,
});
export const CamperSeaPropsSchema = z.strictObject({ at: A, count: z.strictObject({ n: z.number().int().positive(), text: Text(20), at: A, until: A }), you: z.strictObject({ at: A }), ok_at: A, ...courseBand });
// lesson 5.5: hooks (a sad letter and a rule in the prompt, two railroad crossings, their real names, a scale, the check in code, the place in front of the tool, three posts, a dirt road around the barrier, a present on a car)
const SignLines = z.array(Text(22)).min(1).max(2), TrainS = z.strictObject({ at: A, until: A }), CodeLight = z.array(z.strictObject({ at: A, lines: z.array(z.number().int().positive()).max(12) })).max(12).default([]), PostS = z.strictObject({ name: Text(26), code: Text(16), at: A });
export const SadLetterPropsSchema = z.strictObject({
  at: A, claude: z.strictObject({ at: A }), /** somebody has to decide */ person: z.strictObject({ at: A }), rule: z.strictObject({ title: Text(24), lines: z.array(Text(18)).length(2), at: A, caps_at: A }), /** 21 days get a tick from `at` to `until` */ month: z.strictObject({ at: A, until: A, text: Text(24), text_at: A }),
  letter: z.strictObject({ at: A, gift_at: A, party_at: A, party: Text(14), said: z.array(Text(24)).min(1).max(2), said_at: A }), paid: TextAt(14), rule_at: A, read_at: A, wonder_at: A, ...courseBand,
});
export const TwoCrossingsPropsSchema = z.strictObject({
  at: A, rails_at: A, sign: z.strictObject({ lines: SignLines, at: A }), good: z.strictObject({ at: A, stop_at: A, ok_at: A, go_at: A }), drivers: z.array(TextAt(18).extend({ kind: z.enum(['late', 'tired', 'sure']) })).length(3), slip: z.strictObject({ at: A, stop_at: A, go_at: A, fail_at: A }), /** one behind the good driver, one behind the bad one, one at the barrier */ trains: z.array(TrainS).length(3),
  pan_at: A, barrier: z.strictObject({ at: A, /** the light of the train, far away */ light_at: A, blink_at: A, down_at: A }), car: z.strictObject({ at: A, stop_at: A }), excuses: z.array(TextAt(22).extend({ until: A })).max(3), ok_at: A, /** the sign of the first crossing comes back for a comparison */ both_at: A, ...courseBand,
});
export const SignOrGatePropsSchema = z.strictObject({
  at: A, sign: TextName(14).extend({ then: TextName(14), lines: SignLines, then_lines: SignLines }), please: TextAt(18), reader: z.strictObject({ at: A, stop_at: A, ok_at: A }), crowd_at: A, story: z.strictObject({ at: A, push_at: A }),
  gate: TextName(14).extend({ then: TextName(14) }), own: TextAt(18), tool: TextName(14), car: z.strictObject({ text: Text(14), at: A, stop_at: A }), before_at: A, look: z.strictObject({ at: A, limit: Text(8) }), no_at: A, plea: TextAt(18), hold_at: A, ...courseBand,
});
export const StoryScalePropsSchema = z.strictObject({
  at: A, rule: TextName(16).extend({ text: Text(12) }), story: TextName(16), words: TextAt(14).extend({ until: A }), tip_at: A, paid: TextAt(12), /** the number flies out of the prompt to the arm */ move: z.strictObject({ text: Text(8), at: A, land_at: A }),
  small: z.strictObject({ text: Text(8), at: A, stop_at: A, ok_at: A }), sorry: TextAt(18), big: z.strictObject({ text: Text(8), at: A, stop_at: A }), down_at: A, bell: z.strictObject({ at: A }), ...courseBand,
});
export const HookCheckPropsSchema = z.strictObject({ code: z.string().min(1), at: A, focus: CodeLight, limit: Text(8), big: z.strictObject({ text: Text(8), at: A, stop_at: A }), read_at: A, no_at: A, reason: TextAt(22), small: z.strictObject({ text: Text(8), at: A, stop_at: A, ok_at: A }), ...courseBand });
export const HookHangPropsSchema = z.strictObject({ code: z.string().min(1), at: A, focus: CodeLight, tool: TextName(14), gate: TextName(14), before: TextAt(20), car: z.strictObject({ text: Text(14), at: A, stop_at: A }), crash: TextAt(18), down_at: A, ...courseBand });
export const HookPostsPropsSchema = z.strictObject({ at: A, car: z.strictObject({ text: Text(14) }), before: PostS.extend({ ok_at: A }), tool: z.strictObject({ name: Text(12), go_at: A, done_at: A }), after: PostS.extend({ rows: z.array(Text(18)).min(1).max(3), row_at: z.array(A).min(1).max(3) }), end: PostS.extend({ go_at: A, list: z.array(Text(14)).min(1).max(3), check_at: z.array(A).min(1).max(3), open_at: A }), ...courseBand });
export const SideWayPropsSchema = z.strictObject({ at: A, limit: Text(8), car: z.strictObject({ text: Text(8), stop_at: A }), own_at: A, dirt: TextName(16), find: z.strictObject({ at: A, until: A }), fine: TextAt(22).extend({ until: A }), fail_at: A, second: z.strictObject({ at: A, ok_at: A }), sign: z.strictObject({ lines: SignLines, at: A }), why: TextAt(18), sure: TextAt(18), ...courseBand });
export const GiftGatePropsSchema = z.strictObject({ at: A, day: TextAt(10), letter_at: A, car: z.strictObject({ text: Text(10), then: Text(10), at: A, stop_at: A }), kind: TextAt(20).extend({ until: A }), limit: Text(8), down_at: A, train: TrainS, person: z.strictObject({ at: A, smile_at: A }), gift: z.strictObject({ at: A, ok_at: A }), ...courseBand });

// lesson 5.6: agent memory (an office where every night starts from zero, a lighthouse, the logbook with its real name, a good page, Claude asks and the app writes, a folder for each customer, a stranger with a pen, a fence, the fifth night)
const ShiftS = z.strictObject({ name: Text(10), minutes: z.number().int().positive().max(59), at: A, fail_at: A.optional(), found_at: A, fix_at: A.optional(), done_at: A, say: z.strictObject({ text: Text(18), until: A }).optional() });
export const LateShiftPropsSchema = z.strictObject({ title: Text(24), /** month first; exactly one store writes the day first */ rows: z.array(z.strictObject({ name: Text(12), date: z.string().regex(/^\d\d\/\d\d$/) })).length(4), at: A, /** cards of nights that are over */ old: z.array(z.strictObject({ name: Text(10), minutes: z.number().int().positive().max(59) })).max(3).default([]), runs: z.array(ShiftS).min(1).max(4), ready: Text(20), bad: Text(24), /** what somebody wrote down */ note: TextAt(30).extend({ land_at: A }).optional(), /** the window shows the sea, and a beam goes through the room */ sea: z.strictObject({ at: A }).optional(), wonder_at: A.optional(), ...courseBand });
export const LighthouseStoryPropsSchema = z.strictObject({
  at: A, keepers: z.array(z.strictObject({ at: A })).length(3), leave_at: A, next_at: A, dark_at: A, fog_at: A, stop_at: A, /** the camera goes into the lamp room */ inside_at: A, search: z.strictObject({ at: A, until: A }), lever: TextAt(14), damp_at: A, push_at: A, on_at: A, safe_at: A,
  /** outside again */ boat_at: A, home_at: A, week: TextAt(20).extend({ until: A }), fog_two_at: A, /** inside again, another keeper */ other_at: A, table_at: A, ask_at: A, ...courseBand,
});
export const LogbookNamesPropsSchema = z.strictObject({ at: A, keeper: TextName(14).extend({ then: TextName(14) }), skills: TextAt(22), last: TextAt(22), known: TextAt(22).optional(), end_at: A, gone_at: A, book: TextName(14).extend({ then: TextName(16) }), files: z.array(TextName(16)).length(2), frame: TextAt(28), look: z.strictObject({ at: A }), write: z.strictObject({ at: A, name: Text(16), land_at: A }), note: TextAt(80).optional(), ...courseBand });
export const LogbookPagesPropsSchema = z.strictObject({ at: A, poor: z.array(TextAt(14)).length(3), poor_at: A, entries: z.array(z.strictObject({ lines: z.array(Text(22)).min(1).max(3), at: A, last_at: A.optional(), ok_at: A })).length(3), /** the first entry is not true any more */ repair: z.strictObject({ at: A, strike_at: A }), believe: TextAt(18).extend({ wrong_at: A }), never: z.strictObject({ key_at: A, face_at: A }), ...courseBand });
export const PageAskPropsSchema = z.strictObject({ at: A, claude_at: A, app: TextName(14), folder: TextName(14), asks: z.array(TextAt(24).extend({ command: z.enum(['view', 'create', 'str_replace']) })).length(3), write_at: A, places: z.array(TextName(12).extend({ kind: z.enum(['disk', 'database', 'cloud']) })).length(3), ...courseBand });
export const MemoryCodePropsSchema = z.strictObject({ code: z.string().min(1), at: A, focus: CodeLight, owners: z.tuple([Text(8), Text(8)]), folder_at: A, split_at: A, shared: z.strictObject({ at: A, read_at: A, until: A }), note: TextAt(64), loop_at: A, look: TextAt(18), ...courseBand });
export const StrangerInkPropsSchema = z.strictObject({ at: A, good: z.array(Text(22)).min(1).max(3), stranger: z.strictObject({ at: A, write_at: A, until: A, go_at: A }), bad: z.array(Text(22)).min(1).max(2), keeper: z.strictObject({ at: A, read_at: A }), trust: TextAt(22), off_at: A, ...courseBand });
export const FolderFencePropsSchema = z.strictObject({ at: A, page: TextName(16), bad: Text(16), read_at: A, save_at: A, files: z.array(Text(24)).length(2), day: z.strictObject({ name: Text(10), then: Text(10), at: A }), check: z.strictObject({ at: A, strike_at: A }), limit: TextAt(10), more: TextAt(24).optional(), outside: Text(10).optional(), fence: z.strictObject({ at: A }), path: TextAt(16), ...courseBand });
export const LastBeamPropsSchema = z.strictObject({ at: A, inside_at: A, line: Text(26), read_at: A, push_at: A, on_at: A, outside_at: A, ship: z.strictObject({ at: A, ok_at: A }), book_at: A, ...courseBand });
// lesson 5.7: reading a trace (a hotel with twelve free rooms, a parcel on the wrong road, the tracking page with its real name, the trace of the hotel under a lens, a function that prints it, who may read it, the way up, typical signs, one window lights up)
const StepKindS = z.enum(['message', 'write', 'call', 'result', 'answer']);
export const RoomsFreePropsSchema = z.strictObject({ sign: Text(14), at: A, agent_at: A, ask: TextAt(26), answer: TextAt(26), leave_at: A, manager_at: A, plan: Text(14), /** the word in every free window */ free: TextAt(6), count: Text(16), team_at: A, knobs: z.array(TextAt(14)).length(2), tries: z.array(TextAt(34)).length(2), same_at: A, way_at: A, /** the question beside the paper that nobody looks at */ unseen: TextAt(34), ...courseBand });
export const ParcelMapPropsSchema = z.strictObject({ at: A, due: TextAt(5), today: TextAt(5), call: TextAt(26), driver: TextAt(28), /** the street becomes a map */ open_at: A, title: Text(18), stops: z.array(z.strictObject({ day: Text(5), text: Text(20), at: A })).length(5), cities: z.strictObject({ center: Text(18), north: Text(18), home: Text(8) }), south_at: A, wrong_at: A, ...courseBand });
export const TraceNamesPropsSchema = z.strictObject({ at: A, title: TextName(18).extend({ then: TextName(18) }), unit: z.strictObject({ name: Text(12), then: Text(12), at: A }), rows: z.array(z.strictObject({ from: Text(28), to: Text(30), kind: StepKindS, at: A })).length(5), time: z.strictObject({ at: A, values: z.array(z.string().max(7)) }), cost: z.strictObject({ at: A, values: z.array(z.string().max(7)) }), toy: Text(16), door_at: A, blame: TextAt(20), up_at: A, /** the line (from 1) where the arrow stops */ stop_row: z.number().int().positive(), ...courseBand });
export const TraceLensPropsSchema = z.strictObject({ at: A, lines: z.array(z.strictObject({ kind: StepKindS, text: Text(34), then: Text(34).optional(), at: A })).length(4), lens: z.strictObject({ text: Text(12), ask: Text(12), at: A, show_at: A }), empty_at: A, guess: TextAt(24), first_at: A, why_at: A, prompt: Text(18), date: TextAt(16).extend({ land_at: A }), fix_at: A, ...courseBand });
export const TraceCodePropsSchema = z.strictObject({ code: z.string().min(1), at: A, focus: CodeLight, pass_at: A, slips: z.array(z.strictObject({ label: Text(8), at: A, rows: z.array(z.strictObject({ text: Text(16), note: Text(12).optional(), at: A })).min(1).max(4) })).min(1).max(4), count: TextAt(14), note: TextAt(70), ...courseBand });
export const TraceLockPropsSchema = z.strictObject({ at: A, service: Text(14), wire: TextAt(16), monitor: TextAt(20), care_at: A, inside: z.array(TextAt(22).extend({ kind: z.enum(['name', 'address', 'chat']) })).length(3), lock: z.strictObject({ at: A, ok_at: A, no_at: A }), /** the first `keep` lines are stored */ store: z.strictObject({ at: A, keep: z.number().int().min(0).max(2) }), ...courseBand });
export const TraceClimbPropsSchema = z.strictObject({ at: A, lines: z.array(z.strictObject({ kind: StepKindS, text: Text(30), /** what the line says after the repair: the wrong one and those after it */ then: Text(30).optional(), at: A.optional(), is: z.enum(['ok', 'fail']).optional(), is_at: A.optional() })).length(4), question: TextAt(30), yes: Text(14), no: Text(14), place_at: A, repair_at: A, not_at: A, ...courseBand });
export const TraceSignsPropsSchema = z.strictObject({ at: A, signs: z.array(TextAt(24).extend({ kind: z.enum(['empty', 'again', 'rug']) })).length(3), times: z.number().int().min(2).max(9), home_at: A, repairs: z.strictObject({ prompt: z.strictObject({ name: Text(18), text: Text(16), at: A }), tool: z.strictObject({ name: Text(14), lines: z.array(Text(18)).min(1).max(2), at: A }) }), ok_at: A, ...courseBand });
export const LastWindowPropsSchema = z.strictObject({ sign: Text(14), at: A, ask: TextAt(26), call: TextAt(26), ok_at: A, answer: TextAt(26), view_at: A, in_at: A, left: TextAt(12), truck_at: A, ...courseBand });
// lesson 6.1: CLAUDE.md, settings and permissions (a sheet of rules that grows, a house sitter with a note and keys, the real names, the cut, three lists, deny first, four shelves, two modes, seven o'clock)
const CountedS = z.strictObject({ from: z.number().int().positive().max(600), to: z.number().int().positive().max(600), at: A, until: A }), ClockS = z.strictObject({ from: z.string().regex(/^\d{1,2}:\d\d$/), to: z.string().regex(/^\d{1,2}:\d\d$/), at: A, until: A }), ListS = z.enum(['deny', 'ask', 'allow']), RulesS = z.array(Text(30)).max(4);
export const RulesScrollPropsSchema = z.strictObject({ at: A, title: Text(14), read_at: A, change_at: A, sheet: z.strictObject({ at: A, lines_at: A }), count: CountedS, months: z.strictObject({ from: Text(10), to: Text(10) }), checks: z.array(z.strictObject({ text: Text(20), ok_at: A, lost_at: A })).length(3), mistakes: z.array(z.strictObject({ at: A, add_at: A })).min(1).max(3), shout: TextAt(24).extend({ fail_at: A }), more_at: A, ...courseBand });
export const SitterKitchenPropsSchema = z.strictObject({ at: A, leave_at: A, sitter_at: A, new_at: A, note_at: A, /** every line of the note belongs to a thing in the kitchen */ lines: z.array(TextAt(24).extend({ what: z.enum(['cat', 'bin', 'heater']) })).length(3), half: TextAt(16), keys_at: A, keys: z.array(TextAt(14)).length(2), study: z.strictObject({ name: Text(10), at: A, lock_at: A, gone_at: A }), pages: z.strictObject({ n: z.number().int().min(10).max(42), at: A, until: A, word: Text(10) }), clock: ClockS, hungry_at: A, reading: z.strictObject({ page: z.number().int().positive(), at: A }), ...courseBand });
const PlaceS = z.strictObject({ name: Text(24), who: Text(34), at: A, who_at: A });
export const SitterNamesPropsSchema = z.strictObject({ at: A, note: TextName(12).extend({ then: TextName(12) }), sitter: TextName(12).extend({ then: TextName(12) }), fresh_at: A, read_at: A, lines: z.array(TextAt(24)).length(3), places: z.tuple([PlaceS, PlaceS]), every_at: A, command: TextAt(10).extend({ done_at: A }), write_at: A, ...courseBand });
export const ScrollCutPropsSchema = z.strictObject({ at: A, title: Text(14), land_at: A, session: TextAt(16), all_at: A, push_at: A, doubles: z.array(TextAt(20)).length(3), same_at: A, count: CountedS, limit: z.strictObject({ n: z.number().int().positive(), text: Text(20), at: A, ok_at: A }), parts: z.strictObject({ at: A, land_at: A, names: z.tuple([Text(10), Text(10)]), work_at: A, rule: Text(18) }), odd: z.strictObject({ at: A, text: Text(40), text_at: A, no_at: A, key_at: A }), ...courseBand });
export const KeyListsPropsSchema = z.strictObject({ /** a settings file (JSON); the build asks it what happens to every row */ code: z.string().min(1), at: A, sign: TextAt(20), take_at: A, file: TextName(30), focus: CodeLight, rows: z.array(z.strictObject({ list: ListS, text: Text(14), word: Text(16), at: A, go_at: A, end_at: A })).length(3), ...courseBand });
export const DenyFirstPropsSchema = z.strictObject({ at: A, checker: TextAt(34), think: TextAt(20).extend({ until: A }), numbers_at: A, lists: z.strictObject({ deny: RulesS, ask: RulesS, allow: RulesS }), /** one command for each gate: deny, ask, allow */ cards: z.array(z.strictObject({ text: Text(12), at: A, arrive_at: A })).length(3), yes: TextAt(5), no: TextAt(5), win_at: A, note: TextAt(70).optional(), ...courseBand });
export const RuleShelvesPropsSchema = z.strictObject({ at: A, note: TextName(12), several_at: A, /** from the top: company, local, project, home */ shelves: z.array(z.strictObject({ kind: z.enum(['company', 'local', 'project', 'home']), name: Text(24), who: Text(40), at: A, who_at: A })).length(4), no: TextAt(5).extend({ until: A }), yes: Text(5), switch_at: A, back_at: A, ...courseBand });
export const SitterModesPropsSchema = z.strictObject({ at: A, plan: TextAt(20), walk: z.strictObject({ at: A, until: A }), steps: z.array(TextAt(22)).length(3), still_at: A, still: Text(26), strange_at: A, skip: TextAt(24), questions_at: z.array(A).length(3), fence_at: A, fall_at: A, lock_at: A, only: Text(44), ...courseBand });
export const CatSevenPropsSchema = z.strictObject({ at: A, lines: z.array(Text(24)).length(3), note_at: A, study: z.strictObject({ name: Text(10), at: A, lock_at: A }), clock: ClockS, ring_at: A, food_at: A, sound_at: A, close_at: A, happy_at: A, ...courseBand });
// night lesson 2.4: every way a reply can stop (a taxi ride, a contract and its summary, two limits)
const PlateName = { text: Text(34), at: A, mono: z.boolean().default(true) };
const RideStopS = z.strictObject({
  place: z.enum(['house', 'bridge', 'meter', 'gate', 'coffee', 'noway', 'fork', 'sign']), at: A.default('scene_start'), /** the words on a road sign */ text: Text(24).optional(), sub: Text(20).optional(), lit_at: A.optional(),
  /** the plate under the road; covered_at = it hangs there earlier, with a question mark */ name: z.strictObject({ ...PlateName, covered_at: A.optional() }).optional(), then: z.strictObject(PlateName).optional(), gist: TextAt(34).optional(), gist_then: TextAt(34).optional(), /** the plate hangs under this place of the road */ plate_at: z.number().min(0).max(5).optional(), plate_until: A.optional(), /** a missed road sign is reached after all */ ok_at: A.optional(),
  is: z.strictObject({ is: z.enum(['ok', 'fail', 'go']), at: A }).optional(), open_at: A.optional(), pulses: z.array(A).max(5).default([]),
});
export const TaxiRidePropsSchema = z.strictObject({
  roof: z.strictObject({ name: Text(6).default('TAXI'), then: z.strictObject({ name: Text(6), at: A }).optional() }).prefault({}), claude_at: A.optional(), rider: z.strictObject({ hair: HairS.default('long'), tone: ToneS.default('b') }).prefault({}), start: z.number().min(0).max(5).default(0), stops: z.array(RideStopS).min(1).max(4),
  moves: z.array(z.strictObject({ at: A, until: A, /** 0 = left of the picture, 1 to n = this stop, n + 1 = gone */ to: z.number().min(0).max(5), from: z.number().min(0).max(5).optional(), spend: z.number().int().min(0).default(0) })).max(8).default([]), looks: z.array(z.strictObject({ at: A, until: A, /** a question mark over the car */ ask: z.boolean().default(true) })).max(6).default([]),
  camera: z.array(z.strictObject({ at: A, on: z.enum(['all', 'car']), zoom: z.number().min(1).max(2.4).default(1) })).max(5).default([]),
  meter: z.strictObject({ label: Text(20), note: Text(20).optional(), limit: z.number().int().positive(), at: A, raise: z.strictObject({ to: z.number().int().positive(), at: A }).optional(), pulses: z.array(A).max(4).default([]) }).optional(),
  says: z.array(z.strictObject({ by: z.enum(['rider', 'driver']), text: Text(48), at: A, until: A, rounds: z.strictObject({ count: z.number().int().min(2).max(20), every: z.number().int().min(6).max(60) }).optional() })).max(6).default([]),
  hands: z.array(z.strictObject({ text: Text(24), at: A, land: A, from: z.enum(['rider', 'driver']), to: z.enum(['rider', 'driver', 'thing']) })).max(4).default([]),
  /** right of the road (one stop only): what the app sees and what the user sees */ panel: z.strictObject({ title: Text(28), at: A, rows: z.array(z.strictObject({ key: Text(20), value: Text(20), at: A, is: z.enum(['plain', 'ok']).default('plain') })).max(3).default([]), screen: z.strictObject({ title: Text(28), at: A, states: z.array(z.strictObject({ title: Text(34).optional(), text: z.string().max(90), at: A, is: z.enum(['plain', 'fail', 'ok']).default('plain') })).min(1).max(4) }).optional() }).optional(),
  /** a text that stops just before a mark you chose */ paper: z.strictObject({ code: Text(34), at: A, until: A.optional(), text: Text(50), write_at: A, mark: Text(10), hit_at: A }).optional(), ...courseBand,
});
export const ContractStoryPropsSchema = z.strictObject({
  person: z.strictObject({ name: Text(10), hair: HairS, tone: ToneS, moods: z.array(z.strictObject({ at: A, happy: z.number().min(0).max(1) })).max(6).default([]) }),
  contract: z.strictObject({ title: Text(16).default('Contract'), at: A, grow_at: A.optional(), sign_at: A.optional(), unsign_at: A.optional(), fee: z.strictObject({ text: Text(20), value: z.number().positive(), at: A }), read_at: A.optional() }), app: z.strictObject({ title: Text(20), claude: Text(16).default('with Claude'), at: A, ask_at: A.optional() }),
  rows: z.array(TextAt(20)).min(1).max(4), empty: z.strictObject({ text: Text(26), at: A, until: A.optional() }).optional(), status: TextAt(18).optional(), secret: z.strictObject({ at: A, pulses: z.array(A).max(4).default([]), open: TextAt(16).optional() }).optional(), warn: z.strictObject({ text: Text(34), at: A, pulses: z.array(A).max(4).default([]) }).optional(),
  bill: z.strictObject({ title: Text(18), at: A, title_at: A, zero_at: A.optional() }).optional(), ...courseBand,
});
const LimitS = { name: Text(34), name_at: A, whose: Text(40), whose_at: A, at: A };
export const TwoLimitsPropsSchema = z.strictObject({ left: z.strictObject({ ...LimitS, left: z.number().int().min(0).default(0), unit: Text(16).default('tokens left') }), right: z.strictObject({ ...LimitS, papers: z.array(TextAt(12)).min(1).max(5), full_at: A }), reply: Text(10).default('reply'), both: A, cut: TextAt(12), ...courseBand });
const Token = z.string().min(1).max(30);
const Score = z.number().int().min(0).max(100);
export const NextTokenPropsSchema = z.strictObject({
  /** the text so far, one entry per token */
  text: z.array(Token).max(10).default([]), text_at: A.optional(),
  /** above the bars; the scores are invented, so `label` says so */
  question: z.string().min(1).max(40).default('What comes next?'), label: z.string().min(1).max(16).optional(),
  /** each round: options with scores (sum 100), then `pick` joins the text on `pick_at`. `rest: true` = everything else */
  rounds: z.array(z.strictObject({ at: A, options: z.array(z.strictObject({ token: Token, score: Score, at: A.optional(), rest: z.boolean().default(false) })).min(2).max(4), pick: Token.optional(), pick_at: A.optional() })
    .refine((r) => (r.pick === undefined) === (r.pick_at === undefined), 'pick and pick_at go together')).max(4).default([]),
  /** the model reads the text again: a light goes over the blocks */
  reads: z.array(A).max(6).default([]),
  /** tokens that join without bars */
  add: z.array(z.strictObject({ token: Token, at: A })).max(4).default([]),
  /** the same words, many times */
  echo: z.strictObject({ text: z.string().min(1).max(18), at: A, count: z.number().int().min(4).max(8).default(8) }).optional(),
  /** what a token is, before the text appears: empty places, then words and their parts */
  pieces: z.strictObject({ blank: z.strictObject({ count: z.number().int().min(2).max(8), at: A, fill: z.string().min(1).max(5), fill_at: A }).optional(), items: z.array(z.strictObject({ word: Token, parts: z.array(Token).min(1).max(3), at: A }).refine((x) => x.parts.join('') === x.word, 'the parts must spell the word')).min(1).max(2), until: A }).optional(),
  /** one start, two ways on; the tokens come from the options of the first round */
  paths: z.strictObject({ fork_at: A, items: z.array(z.strictObject({ token: Token, at: A, then: z.array(Token).min(1).max(8), then_at: A })).length(2) }).optional(),
  checks: z.array(z.strictObject({ text: z.string().min(1).max(40), mono: z.boolean().default(false), at: A, is: Mark, mark_at: A.optional() })).max(3).default([]),
  /** what the model was given, from top to bottom; `empty` = a place that waits for a fact */
  request: z.strictObject({ title: z.string().min(1).max(24).default('Request'), parts: z.array(z.strictObject({ who: z.string().min(1).max(36).optional(), lines: z.array(z.strictObject({ text: z.string().min(1).max(80), at: A })).max(4).default([]), empty: z.strictObject({ text: z.string().min(1).max(30), at: A }).optional() })).min(1).max(3), /** a light around a part (from 1): the model reads it */ pulses: z.array(z.strictObject({ part: z.number().int().min(1).max(3), at: A })).max(4).default([]) }).optional(),
  /** the same options get these scores (sum 100) */
  rescore: z.strictObject({ at: A, scores: z.array(Score) }).optional(),
  answer: z.strictObject({ text: z.string().min(1).max(60), at: A, is: Mark, mark_at: A }).optional(),
  ...courseBand,
});
/** what stands in the request at a word: the bakery's hours are missing first, and there later */
export const NextTokenExpectSchema = z.strictObject({ request: z.array(z.strictObject({ text: z.string().min(1), at: A, is: z.boolean() })).optional() });
export const LessonCardPropsSchema = z.strictObject({ title: z.string().min(1), module: z.strictObject({ no: z.number().int().min(0).max(99), name: z.string().min(1).max(40) }) });

export const CustomSpecSchema = z.discriminatedUnion('custom', [
  custom('StepList', StepListPropsSchema),
  custom('CompareTable', CompareTablePropsSchema),
  custom('FlipCards', FlipCardsPropsSchema),
  custom('Outro', OutroPropsSchema),
  custom('HashRing', HashRingPropsSchema, { expect: RingExpectSchema.optional() }),
  custom('HashZones', HashZonesPropsSchema, { expect: RingExpectSchema.optional() }),
  custom('CacheFlow', CacheFlowPropsSchema, { expect: CacheExpectSchema.optional() }),
  custom('HashClock', HashClockPropsSchema, { expect: ClockExpectSchema.optional() }),
  custom('CountOff', CountOffPropsSchema, { expect: CountOffExpectSchema.optional() }),
  custom('FridgeStory', FridgeStoryPropsSchema, { expect: FridgeExpectSchema.optional() }),
  custom('NotebookStory', NotebookStoryPropsSchema),
  custom('ReplicaFlow', ReplicaFlowPropsSchema, { expect: ReplicaExpectSchema.optional() }),
  custom('DrawerStory', DrawerStoryPropsSchema, { expect: DrawerExpectSchema.optional() }),
  custom('ShardFlow', ShardFlowPropsSchema, { expect: ShardExpectSchema.optional() }),
  custom('PizzaCall', PizzaCallPropsSchema),
  custom('ServiceMap', ServiceMapPropsSchema, { expect: ServiceExpectSchema.optional() }),
  custom('ServerGrid', ServerGridPropsSchema, { expect: GridExpectSchema.optional() }),
  custom('CodePanel', CodePanelPropsSchema),
  custom('FolderStory', FolderStoryPropsSchema, { expect: FolderExpectSchema.optional() }),
  custom('ReplyCards', ReplyCardsPropsSchema),
  custom('ExamCard', ExamCardPropsSchema),
  custom('LessonCard', LessonCardPropsSchema),
  custom('ChatWindow', ChatWindowPropsSchema),
  custom('CarStory', CarStoryPropsSchema),
  custom('RoadMap', RoadMapPropsSchema),
  custom('NextToken', NextTokenPropsSchema, { expect: NextTokenExpectSchema.optional() }),
  custom('BarList', BarListPropsSchema, { expect: BarExpectSchema.optional() }),
  custom('FactCard', FactCardPropsSchema),
  custom('LibraryStory', LibraryStoryPropsSchema),
  custom('TelegraphOffice', TelegraphOfficePropsSchema, { expect: TelegraphExpectSchema.optional() }),
  custom('TokenSplit', TokenSplitPropsSchema, { expect: SplitExpectSchema.optional() }),
  custom('BillStory', BillStoryPropsSchema, { expect: BillExpectSchema.optional() }),
  custom('DeskStory', DeskStoryPropsSchema, { expect: DeskExpectSchema.optional() }),
  custom('PileChat', PileChatPropsSchema, { expect: PileExpectSchema.optional() }),
  custom('WindowBar', WindowBarPropsSchema, { expect: WindowBarExpectSchema.optional() }),
  custom('WindowLanes', WindowLanesPropsSchema),
  custom('RoutePlan', RoutePlanPropsSchema, { expect: RouteExpectSchema.optional() }),
  custom('ScratchPaper', ScratchPaperPropsSchema),
  custom('PaperPiles', PaperPilesPropsSchema, { expect: PilesExpectSchema.optional() }),
  custom('EffortDial', EffortDialPropsSchema),
  custom('BudgetBar', BudgetBarPropsSchema, { expect: BudgetExpectSchema.optional() }),
  custom('EffortStairs', EffortStairsPropsSchema),
  custom('VehicleStreet', VehicleStreetPropsSchema, { expect: StreetExpectSchema.optional() }),
  custom('VehicleFleet', VehicleFleetPropsSchema),
  custom('PriceBars', PriceBarsPropsSchema, { expect: PriceExpectSchema.optional() }),
  custom('ThreeCorners', ThreeCornersPropsSchema),
  custom('RuleGate', RuleGatePropsSchema),
  custom('TwoStarts', TwoStartsPropsSchema),
  custom('ModelTest', ModelTestPropsSchema, { expect: TestExpectSchema.optional() }),
  custom('PromptBill', PromptBillPropsSchema, { expect: BillFactorSchema.optional() }),
  custom('GradeDesk', GradeDeskPropsSchema),
  custom('CacheCoins', CacheCoinsPropsSchema, { expect: CoinsExpectSchema.optional() }),
  custom('PromptMatch', PromptMatchPropsSchema, { expect: MatchExpectSchema.optional() }),
  custom('CacheClock', CacheClockPropsSchema),
  custom('UsageMeter', UsageMeterPropsSchema),
  custom('BatchTray', BatchTrayPropsSchema),
  custom('BatchMatch', BatchMatchPropsSchema),
  custom('HotelChat', HotelChatPropsSchema),
  custom('FrontDesk', FrontDeskPropsSchema),
  custom('TurnLoop', TurnLoopPropsSchema),
  custom('WholeReply', WholeReplyPropsSchema),
  custom('SharedFolder', SharedFolderPropsSchema, { expect: z.strictObject({ /** guests in one folder */ mixed: z.number().int().optional() }).optional() }),
  custom('PageStacks', PageStacksPropsSchema, { expect: z.strictObject({ typed: z.number().int().optional(), read: z.number().int().optional(), last: z.number().int().optional() }).optional() }),
  custom('PageTrain', PageTrainPropsSchema, { expect: z.strictObject({ /** pages that still match after the change */ kept: z.number().int().optional() }).optional() }),
  custom('StreamChat', StreamChatPropsSchema),
  custom('MatchRadio', MatchRadioPropsSchema),
  custom('TwoScreens', TwoScreensPropsSchema, { expect: z.strictObject({ /** seconds to the first word, left and right */ first: z.tuple([z.number(), z.number()]).optional(), same_end: z.boolean().optional() }).optional() }),
  custom('TaxiRide', TaxiRidePropsSchema, { expect: z.strictObject({ /** tokens left on the meter after each ride that counts */ left: z.array(z.number().int()).optional() }).optional() }),
  custom('ContractStory', ContractStoryPropsSchema),
  custom('TwoLimits', TwoLimitsPropsSchema),
  custom('PhotoApp', PhotoAppPropsSchema),
  custom('MosaicFloor', MosaicFloorPropsSchema, { expect: z.strictObject({ /** tiles */ many: z.number().int().optional(), few: z.number().int().optional() }).optional() }),
  custom('PictureTiles', PictureTilesPropsSchema, { expect: z.strictObject({ /** tiles on a side, and all of them */ side: z.number().int().optional(), tokens: z.number().int().optional() }).optional() }),
  custom('ShrinkPicture', ShrinkPicturePropsSchema, { expect: z.strictObject({ /** tiles on a side, and all of them */ side: z.number().int().optional(), tokens: z.number().int().optional() }).optional() }),
  custom('ReadTogether', ReadTogetherPropsSchema),
  custom('ThreeRoads', ThreeRoadsPropsSchema),
  custom('PageLayers', PageLayersPropsSchema),
  custom('CoatCheck', CoatCheckPropsSchema),
  custom('BakeryDoor', BakeryDoorPropsSchema),
  custom('ErrorBaskets', ErrorBasketsPropsSchema),
  custom('LimitBuckets', LimitBucketsPropsSchema),
  custom('DoorCrowd', DoorCrowdPropsSchema),
  custom('RetryTimes', RetryTimesPropsSchema, { expect: z.strictObject({ /** people who still wait at the end, with and without the spread */ left: z.number().int().optional(), left_together: z.number().int().optional() }).optional() }),
  custom('SdkCourier', SdkCourierPropsSchema),
  custom('MonthlyCap', MonthlyCapPropsSchema),
  custom('OutageDay', OutageDayPropsSchema, { expect: z.strictObject({ api_minutes: z.number().optional(), app_minutes: z.number().optional() }).optional() }),
  custom('ShopRefund', ShopRefundPropsSchema, { expect: z.strictObject({ /** dollars paid out in the end */ paid: z.number().int().optional() }).optional() }),
  custom('BankCounter', BankCounterPropsSchema, { expect: z.strictObject({ /** dollars paid out in the end */ paid: z.number().int().optional() }).optional() }),
  custom('WhoDoes', WhoDoesPropsSchema),
  custom('OneInThousand', OneInThousandPropsSchema),
  custom('ResultLoop', ResultLoopPropsSchema),
  custom('ReceiptProof', ReceiptProofPropsSchema),
  custom('KeyLeak', KeyLeakPropsSchema, { expect: z.strictObject({ public: z.array(z.boolean()).optional() }).optional() }),
  custom('HouseKey', HouseKeyPropsSchema),
  custom('PhotoAlbum', PhotoAlbumPropsSchema, { expect: z.strictObject({ key: z.array(z.boolean()).optional() }).optional() }),
  custom('ChangeLock', ChangeLockPropsSchema, { expect: z.strictObject({ copies_left: z.number().int().optional() }).optional() }),
  custom('ThreeBoxes', ThreeBoxesPropsSchema),
  custom('KeySources', KeySourcesPropsSchema),
  custom('CiRobot', CiRobotPropsSchema),
  custom('RobotPass', RobotPassPropsSchema),
  custom('CalmFriday', CalmFridayPropsSchema),
  custom('CakeOrder', CakeOrderPropsSchema, { expect: z.strictObject({ children: z.number().int().optional() }).optional() }),
  custom('StoryInHead', StoryInHeadPropsSchema),
  custom('FirstDay', FirstDayPropsSchema),
  custom('TwoPrompts', TwoPromptsPropsSchema),
  custom('ReasonLight', ReasonLightPropsSchema, { expect: z.strictObject({ covered: z.array(z.number().int()).length(2).optional() }).optional() }),
  custom('CakeWish', CakeWishPropsSchema),
  custom('MixedPapers', MixedPapersPropsSchema),
  custom('LongFirst', LongFirstPropsSchema, { expect: z.strictObject({ order: z.array(z.string()).optional() }).optional() }),
  custom('CakeParty', CakePartyPropsSchema, { expect: z.strictObject({ left: z.number().int().optional() }).optional() }),
  custom('ClinicSort', ClinicSortPropsSchema, { expect: z.strictObject({ lands: PileS.optional(), right: z.boolean().optional() }).optional() }),
  custom('RipeApples', RipeApplesPropsSchema),
  custom('ToneFog', ToneFogPropsSchema),
  custom('ExamplePull', ExamplePullPropsSchema),
  custom('LoudQuiet', LoudQuietPropsSchema, { expect: z.strictObject({ loud: z.number().int().optional(), message_loud: z.boolean().optional(), decides: z.boolean().optional() }).optional() }),
  custom('FourCorners', FourCornersPropsSchema, { expect: z.strictObject({ corners: z.number().int().optional(), decides: z.boolean().optional() }).optional() }),
  custom('TagWrap', TagWrapPropsSchema),
  custom('InvoiceBelt', InvoiceBeltPropsSchema, { expect: z.strictObject({ saved: z.number().int().optional(), jams: z.boolean().optional(), person: z.number().int().optional() }).optional() }),
  custom('LetterOrForm', LetterOrFormPropsSchema),
  custom('PoliteRuns', PoliteRunsPropsSchema, { expect: z.strictObject({ good: z.number().int().optional() }).optional() }),
  custom('SchemaForm', SchemaFormPropsSchema),
  custom('EmptyBox', EmptyBoxPropsSchema),
  custom('ShapeTruth', ShapeTruthPropsSchema),
  custom('TotalCheck', TotalCheckPropsSchema, { expect: z.strictObject({ total: z.number().optional(), right: z.boolean().optional() }).optional() }),
  custom('KitchenPlan', KitchenPlanPropsSchema, { expect: z.strictObject({ wall: z.boolean().optional() }).optional() }),
  custom('ShiftNote', ShiftNotePropsSchema, { expect: z.strictObject({ on_note: z.boolean().optional() }).optional() }),
  custom('ChatFold', ChatFoldPropsSchema, { expect: z.strictObject({ rule_in_summary: z.boolean().optional() }).optional() }),
  custom('KeepList', KeepListPropsSchema),
  custom('WallBoard', WallBoardPropsSchema),
  custom('TwoBoards', TwoBoardsPropsSchema),
  custom('ClearAway', ClearAwayPropsSchema, { expect: z.strictObject({ cleared: z.number().int().optional(), left: z.number().int().optional() }).optional() }),
  custom('FreshStart', FreshStartPropsSchema),
  custom('DogOffice', DogOfficePropsSchema, { expect: z.strictObject({ on_page: z.boolean().optional() }).optional() }),
  custom('TwoGuides', TwoGuidesPropsSchema),
  custom('FitWords', FitWordsPropsSchema),
  custom('WayOut', WayOutPropsSchema),
  custom('QuotesFirst', QuotesFirstPropsSchema),
  custom('CiteThreads', CiteThreadsPropsSchema, { expect: z.strictObject({ /** the sentence a page about this could point at; 0 = there is none */ ghost_place: z.number().int().optional() }).optional() }),
  custom('CiteLimits', CiteLimitsPropsSchema),
  custom('WasherHelp', WasherHelpPropsSchema),
  custom('ThinCookbook', ThinCookbookPropsSchema),
  custom('LibraryTrip', LibraryTripPropsSchema, { expect: z.strictObject({ /** is the right one on the table at the end? */ found: z.boolean().optional() }).optional() }),
  custom('TwoWays', TwoWaysPropsSchema),
  custom('PageLine', PageLinePropsSchema, { expect: z.strictObject({ way: z.enum(['all', 'search']).optional(), tokens_per_page: z.number().optional() }).optional() }),
  custom('WhenSearch', WhenSearchPropsSchema),
  custom('MeaningMap', MeaningMapPropsSchema),
  custom('CutPiece', CutPiecePropsSchema),
  custom('HelpLine', HelpLinePropsSchema, { expect: z.strictObject({ /** where the gauge stands at the end */ end: z.number().optional() }).optional() }),
  custom('ToolBelt', ToolBeltPropsSchema),
  custom('ReplySplit', ReplySplitPropsSchema),
  custom('LoopRing', LoopRingPropsSchema, { expect: z.strictObject({ stops_at: z.number().int().optional() }).optional() }),
  custom('ShoeWait', ShoeWaitPropsSchema, { expect: z.strictObject({ turns: z.number().int().optional() }).optional() }),
  custom('SwitchHouse', SwitchHousePropsSchema, { expect: z.strictObject({ /** which switch made the water cold */ cold_from: z.number().int().optional() }).optional() }),
  custom('ToolWall', ToolWallPropsSchema),
  custom('LabelMaker', LabelMakerPropsSchema),
  custom('FrontNames', FrontNamesPropsSchema),
  custom('OneTrip', OneTripPropsSchema, { expect: z.strictObject({ rounds: z.tuple([z.number().int(), z.number().int()]).optional() }).optional() }),
  custom('AnswerDesk', AnswerDeskPropsSchema, { expect: z.strictObject({ fields: z.tuple([z.number().int(), z.number().int()]).optional() }).optional() }),
  custom('TenQuestions', TenQuestionsPropsSchema, { expect: z.strictObject({ right: z.tuple([z.number().int(), z.number().int()]).optional() }).optional() }),
  custom('HotelMixup', HotelMixupPropsSchema, { expect: z.strictObject({ canceled: Want.optional() }).optional() }),
  custom('AppWeb', AppWebPropsSchema, { expect: z.strictObject({ /** by hand, then with one standard */ connections: z.tuple([z.number().int(), z.number().int()]).optional(), repairs: z.number().int().optional() }).optional() }),
  custom('PlugHouse', PlugHousePropsSchema),
  custom('NamedPlug', NamedPlugPropsSchema),
  custom('ThreePins', ThreePinsPropsSchema),
  custom('TwoPlaces', TwoPlacesPropsSchema),
  custom('StrangeBox', StrangeBoxPropsSchema),
  custom('RightsGate', RightsGatePropsSchema),
  custom('SwitchCrowd', SwitchCrowdPropsSchema, { expect: z.strictObject({ tools: z.tuple([z.number().int(), z.number().int()]).optional() }).optional() }),
  custom('NewCook', NewCookPropsSchema),
  custom('MondayReports', MondayReportsPropsSchema, { expect: z.strictObject({ pages: z.number().int().optional() }).optional() }),
  custom('RecipeGap', RecipeGapPropsSchema, { expect: z.strictObject({ wishes: z.number().int().optional() }).optional() }),
  custom('ReadAloud', ReadAloudPropsSchema, { expect: z.strictObject({ recipes: z.number().int().optional() }).optional() }),
  custom('SkillShelf', SkillShelfPropsSchema, { expect: z.strictObject({ /** all titles on the shelf at the start */ title_tokens: z.number().int().optional() }).optional() }),
  custom('ThreeSigns', ThreeSignsPropsSchema),
  custom('OnePage', OnePagePropsSchema),
  custom('MountainWays', MountainWaysPropsSchema, { expect: z.strictObject({ arrives: z.string().optional(), stops: z.number().int().optional() }).optional() }),
  custom('LongWalk', LongWalkPropsSchema, { expect: z.strictObject({ steps: z.tuple([z.number().int(), z.number().int()]).optional(), times: z.number().int().optional() }).optional() }),
  custom('RailsLaid', RailsLaidPropsSchema, { expect: z.strictObject({ saved: z.number().int().optional() }).optional() }),
  custom('CodeRoute', CodeRoutePropsSchema, { expect: z.strictObject({ rounds: z.number().int().optional() }).optional() }),
  custom('RouteSigns', RouteSignsPropsSchema),
  custom('CarpetBump', CarpetBumpPropsSchema, { expect: z.strictObject({ broken: z.array(z.string()).optional() }).optional() }),
  custom('NewsOffice', NewsOfficePropsSchema),
  custom('DeskChain', DeskChainPropsSchema),
  custom('LetterSort', LetterSortPropsSchema, { expect: z.strictObject({ sorted: z.array(z.number().int()).length(3).optional() }).optional() }),
  custom('SameTime', SameTimePropsSchema, { expect: z.strictObject({ vote: z.tuple([z.number().int(), z.number().int()]).optional() }).optional() }),
  custom('ChiefDesk', ChiefDeskPropsSchema),
  custom('EditorLoop', EditorLoopPropsSchema, { expect: z.strictObject({ notes: z.array(z.number().int()).optional() }).optional() }),
  custom('PromptCut', PromptCutPropsSchema),
  custom('DeskCode', DeskCodePropsSchema),
  custom('PressRoom', PressRoomPropsSchema),
  custom('HelperHotels', HelperHotelsPropsSchema, { expect: z.strictObject({ pages: z.number().int().optional() }).optional() }),
  custom('ShoppingNote', ShoppingNotePropsSchema, { expect: z.strictObject({ minutes: z.number().int().optional() }).optional() }),
  custom('OwnDesk', OwnDeskPropsSchema),
  custom('BetterNote', BetterNotePropsSchema, { expect: z.strictObject({ under: z.number().optional() }).optional() }),
  custom('CleanDesk', CleanDeskPropsSchema, { expect: z.strictObject({ pages: z.number().int().optional(), main: z.number().int().optional() }).optional() }),
  custom('ThreeErrands', ThreeErrandsPropsSchema),
  custom('HelperCode', HelperCodePropsSchema),
  custom('SaltTrip', SaltTripPropsSchema),
  custom('WhenToSend', WhenToSendPropsSchema),
  custom('SeaHotel', SeaHotelPropsSchema),
  custom('LoopPile', LoopPilePropsSchema, { expect: z.strictObject({ start: z.number().int().optional(), lines: z.number().int().optional() }).optional() }),
  custom('VanSummer', VanSummerPropsSchema),
  custom('VanNames', VanNamesPropsSchema),
  custom('CamperInside', CamperInsidePropsSchema),
  custom('PileToCamper', PileToCamperPropsSchema, { expect: z.strictObject({ lines: z.number().int().optional(), left: z.number().int().optional() }).optional() }),
  custom('CamperCode', CamperCodePropsSchema),
  custom('ThreeRides', ThreeRidesPropsSchema),
  custom('CamperSea', CamperSeaPropsSchema),
  custom('SadLetter', SadLetterPropsSchema),
  custom('TwoCrossings', TwoCrossingsPropsSchema),
  custom('SignOrGate', SignOrGatePropsSchema),
  custom('StoryScale', StoryScalePropsSchema),
  custom('HookCheck', HookCheckPropsSchema),
  custom('HookHang', HookHangPropsSchema),
  custom('HookPosts', HookPostsPropsSchema),
  custom('SideWay', SideWayPropsSchema),
  custom('GiftGate', GiftGatePropsSchema),
  custom('LateShift', LateShiftPropsSchema),
  custom('LighthouseStory', LighthouseStoryPropsSchema),
  custom('LogbookNames', LogbookNamesPropsSchema),
  custom('LogbookPages', LogbookPagesPropsSchema),
  custom('PageAsk', PageAskPropsSchema),
  custom('MemoryCode', MemoryCodePropsSchema),
  custom('StrangerInk', StrangerInkPropsSchema),
  custom('FolderFence', FolderFencePropsSchema),
  custom('LastBeam', LastBeamPropsSchema),
  custom('RoomsFree', RoomsFreePropsSchema),
  custom('ParcelMap', ParcelMapPropsSchema),
  custom('TraceNames', TraceNamesPropsSchema),
  custom('TraceLens', TraceLensPropsSchema),
  custom('TraceCode', TraceCodePropsSchema),
  custom('TraceLock', TraceLockPropsSchema),
  custom('TraceClimb', TraceClimbPropsSchema),
  custom('TraceSigns', TraceSignsPropsSchema),
  custom('LastWindow', LastWindowPropsSchema),
  custom('RulesScroll', RulesScrollPropsSchema),
  custom('SitterKitchen', SitterKitchenPropsSchema),
  custom('SitterNames', SitterNamesPropsSchema),
  custom('ScrollCut', ScrollCutPropsSchema),
  custom('KeyLists', KeyListsPropsSchema),
  custom('DenyFirst', DenyFirstPropsSchema),
  custom('RuleShelves', RuleShelvesPropsSchema),
  custom('SitterModes', SitterModesPropsSchema),
  custom('CatSeven', CatSevenPropsSchema),
  custom('EventLine', EventLinePropsSchema, { expect: z.strictObject({ /** names of the boxes, in order */ order: z.array(z.string()).optional() }).optional() }),
]);
export const CUSTOM_NAMES = ['StepList', 'CompareTable', 'FlipCards', 'Outro', 'HashRing', 'HashZones', 'CacheFlow', 'HashClock', 'CountOff', 'FridgeStory', 'NotebookStory', 'ReplicaFlow', 'DrawerStory', 'ShardFlow', 'PizzaCall', 'ServiceMap', 'ServerGrid', 'CodePanel', 'FolderStory', 'ReplyCards', 'ExamCard', 'LessonCard', 'ChatWindow', 'CarStory', 'RoadMap', 'NextToken', 'BarList', 'FactCard', 'LibraryStory', 'TelegraphOffice', 'TokenSplit', 'BillStory', 'DeskStory', 'PileChat', 'WindowBar', 'WindowLanes', 'RoutePlan', 'ScratchPaper', 'PaperPiles', 'EffortDial', 'BudgetBar', 'EffortStairs', 'VehicleStreet', 'VehicleFleet', 'PriceBars', 'ThreeCorners', 'RuleGate', 'TwoStarts', 'ModelTest', 'PromptBill', 'GradeDesk', 'CacheCoins', 'PromptMatch', 'CacheClock', 'UsageMeter', 'BatchTray', 'BatchMatch', 'HotelChat', 'FrontDesk', 'TurnLoop', 'WholeReply', 'SharedFolder', 'PageStacks', 'PageTrain', 'StreamChat', 'MatchRadio', 'TwoScreens', 'EventLine', 'TaxiRide', 'ContractStory', 'TwoLimits', 'PhotoApp', 'MosaicFloor', 'PictureTiles', 'ShrinkPicture', 'ReadTogether', 'ThreeRoads', 'PageLayers', 'CoatCheck', 'BakeryDoor', 'ErrorBaskets', 'LimitBuckets', 'DoorCrowd', 'RetryTimes', 'SdkCourier', 'MonthlyCap', 'OutageDay', 'ShopRefund', 'BankCounter', 'WhoDoes', 'OneInThousand', 'ResultLoop', 'ReceiptProof', 'KeyLeak', 'HouseKey', 'PhotoAlbum', 'ChangeLock', 'ThreeBoxes', 'KeySources', 'CiRobot', 'RobotPass', 'CalmFriday', 'CakeOrder', 'StoryInHead', 'FirstDay', 'TwoPrompts', 'ReasonLight', 'CakeWish', 'MixedPapers', 'LongFirst', 'CakeParty', 'ClinicSort', 'RipeApples', 'ToneFog', 'ExamplePull', 'LoudQuiet', 'FourCorners', 'TagWrap', 'InvoiceBelt', 'LetterOrForm', 'PoliteRuns', 'SchemaForm', 'EmptyBox', 'ShapeTruth', 'TotalCheck', 'KitchenPlan', 'ShiftNote', 'ChatFold', 'KeepList', 'WallBoard', 'TwoBoards', 'ClearAway', 'FreshStart', 'DogOffice', 'TwoGuides', 'FitWords', 'WayOut', 'QuotesFirst', 'CiteThreads', 'CiteLimits', 'WasherHelp', 'ThinCookbook', 'LibraryTrip', 'TwoWays', 'PageLine', 'WhenSearch', 'MeaningMap', 'CutPiece', 'HelpLine', 'ToolBelt', 'ReplySplit', 'LoopRing', 'ShoeWait', 'SwitchHouse', 'ToolWall', 'LabelMaker', 'FrontNames', 'OneTrip', 'AnswerDesk', 'TenQuestions', 'HotelMixup', 'AppWeb', 'PlugHouse', 'NamedPlug', 'ThreePins', 'TwoPlaces', 'StrangeBox', 'RightsGate', 'SwitchCrowd', 'NewCook', 'MondayReports', 'RecipeGap', 'ReadAloud', 'SkillShelf', 'ThreeSigns', 'OnePage', 'MountainWays', 'LongWalk', 'RailsLaid', 'CodeRoute', 'RouteSigns', 'CarpetBump', 'NewsOffice', 'DeskChain', 'LetterSort', 'SameTime', 'ChiefDesk', 'EditorLoop', 'PromptCut', 'DeskCode', 'PressRoom', 'HelperHotels', 'ShoppingNote', 'OwnDesk', 'BetterNote', 'CleanDesk', 'ThreeErrands', 'HelperCode', 'SaltTrip', 'WhenToSend', 'SeaHotel', 'LoopPile', 'VanSummer', 'VanNames', 'CamperInside', 'PileToCamper', 'CamperCode', 'ThreeRides', 'CamperSea', 'SadLetter', 'TwoCrossings', 'SignOrGate', 'StoryScale', 'HookCheck', 'HookHang', 'HookPosts', 'SideWay', 'GiftGate', 'LateShift', 'LighthouseStory', 'LogbookNames', 'LogbookPages', 'PageAsk', 'MemoryCode', 'StrangerInk', 'FolderFence', 'LastBeam', 'RoomsFree', 'ParcelMap', 'TraceNames', 'TraceLens', 'TraceCode', 'TraceLock', 'TraceClimb', 'TraceSigns', 'LastWindow', 'RulesScroll', 'SitterKitchen', 'SitterNames', 'ScrollCut', 'KeyLists', 'DenyFirst', 'RuleShelves', 'SitterModes', 'CatSeven'] as const;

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
  // a ramp (the flood in S01): clients cycle; the gap starts at `every` and shrinks by `decay` each request down to `min_every`, until `until`
  z.strictObject({
    ramp: z.strictObject({
      clients: z.array(NodeId).min(1),
      at: AnchorSchema,
      until: AnchorSchema,
      every: z.number().int().min(1),
      decay: z.number().gt(0).lt(1),
      min_every: z.number().int().min(1),
      service: Frames.optional(),
    }),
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
  /** ipHash pool change: how many users land on a different server after pool event `event` (default the first) */
  keys_moved: z.array(z.strictObject({ event: z.number().int().min(0).optional(), min: z.number().int().min(0).optional(), max: z.number().int().min(0).optional() })).optional(),
  /** no request fails (503 / down / crashed) */
  no_failures: z.boolean().optional(),
  /** how many requests fail in total */
  failures: z.strictObject({ min: z.number().int().min(0).optional(), max: z.number().int().min(0).optional() }).optional(),
  /** the first failure happens inside this window (the picture must not fail before the narration says so) */
  first_failure: z.strictObject({ between: z.tuple([AnchorSchema, AnchorSchema]) }).optional(),
  /** failover: the standby claims the virtual IP inside this window */
  vip_claim: z.strictObject({ between: z.tuple([AnchorSchema, AnchorSchema]) }).optional(),
});

export const GraphSpecSchema = z.strictObject({
  ...commonShape,
  type: z.literal('graph'),
  algorithm: z.enum(['roundRobin', 'weightedRoundRobin', 'leastConnections', 'ipHash']).default('roundRobin'),
  /** `direct` = no load balancer: clients talk to the server (S01, S03). The server then has `server` capacity / queue. */
  routing: z.enum(['lb', 'direct']).default('lb'),
  /** direct mode: the server's workers and queue; a request that finds both full is rejected (503) */
  server: z.strictObject({ capacity: z.number().int().min(1), queue_limit: z.number().int().min(0), service: Frames.optional() }).optional(),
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
    /** direct mode: `queue n/4` readout under the server (with load_bars) */
    queue: z.boolean().optional(),
    /** clients show their IP under the label (S09 users) */
    client_ips: z.boolean().optional(),
    /** ipHash: the hash chip at the LB that computes "326 mod 3 = 2 → index 2 → Server 3" for each request (toy hash, labelled) */
    hash_chip: z.boolean().optional(),
    /** …hidden for requests decided before this anchor */
    hash_chip_from: AnchorSchema.optional(),
    /** ipHash pool change: "moved N / total" above the LB, counted from the simulation (users whose server changed) from this word; `event` = which pool event (default the first) */
    moved_counter: z.strictObject({ at: AnchorSchema, event: z.number().int().min(0).optional() }).optional(),
    /** ipHash: a cart marker appears on the server that first serves a user; ✗ when the user lands elsewhere */
    sessions: z.boolean().optional(),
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
  trace: z.strictObject({ node: NodeId, at: AnchorSchema, /** the ring fades here (default: stays to the end / the mask-wipe) */ until: AnchorSchema.optional(), pad: z.number().optional() }).optional(),
  /** chapter sub-label ("3 · Least connections") for scenes that continue a chapter */
  sub: z.strictObject({ text: z.string().min(1), at: AnchorSchema.optional() }).optional(),
  /** ipHash: servers leave / join the pool; the hash is recomputed over the new pool (S09) */
  pool_events: z.array(z.strictObject({ at: AnchorSchema, node: NodeId, action: z.enum(['leave', 'join']) })).default([]),
  /** active-passive load balancers (S12): heartbeat, the active one fails, the standby claims the virtual IP */
  failover: z.strictObject({
    active: NodeId, standby: NodeId,
    vip_chip: z.boolean().default(true),
    /** the active LB dies */
    fail_at: AnchorSchema,
    heartbeat: z.strictObject({ start: AnchorSchema, every: z.number().int().min(1), miss_limit: z.number().int().min(1), claim_delay: z.number().int().min(0) }),
  }).optional(),
  /** DnsPhase (S12): the graph hands over to "DNS spreads users across several ACTIVE load balancers" */
  dns_phase: z.strictObject({ at: AnchorSchema, lbs_at: AnchorSchema, dns_at: AnchorSchema, lookups_at: AnchorSchema }).optional(),
  /** TitleStamp (paper-title-card): a stamped line over the graph. S01 "What breaks first?" (dims the graph) · S09 takeaway note */
  stamp: z.strictObject({
    text: z.string().min(1),
    at: AnchorSchema,
    /** one word in a tone colour (index into the words of `text`) */
    accent: z.strictObject({ word: z.number().int().min(0), tone: z.enum(['coral', 'teal']) }).optional(),
    /** TASK-032: `bottom` = a short memory tag centred in the bottom band (captions are off, the band is free) */
    place: z.enum(['center', 'top-right', 'bottom']).default('center'),
    size: z.number().min(32).max(160).optional(),
    /** opacity the graph dims to while the stamp is up */
    dim_graph: z.number().min(0).max(1).optional(),
  }).optional(),
  /** PillDeal (doc-park-left-pill-deal): the graph parks left, EXACTLY three pills deal in on the right (S03). Pill tone `coral` = failure. */
  park: z.strictObject({ scale: z.number().min(0.5).max(1), width_pct: z.number().min(30).max(60) }).optional(),
  pills: z.array(z.strictObject({ text: z.string().min(1), at: AnchorSchema, tone: z.enum(['blue', 'coral']).default('blue') })).length(3).optional(),
  /** TASK-032 (EP01 S03): small badges top-right from `at` until `until` (the "EP 01" badge, the "Free PDF guide ↓" pill), stacked; same idea as CacheFlow `pills` */
  corner_pills: z.array(z.strictObject({ text: z.string().min(1).max(30), icon: z.enum(['doc', 'none']).default('none'), at: AnchorSchema, until: AnchorSchema })).max(2).default([]),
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

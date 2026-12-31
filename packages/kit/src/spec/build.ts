// buildEpisode — scene specs + alignment → scenes.json (TASK-008). Pure TS, no I/O (tools/studio/build.mjs does the files).
// Every anchor is a word of the scene's narration; frames exist only in the OUTPUT. The simulation is the kit's simulate().
import { mergeVoSpans, type NarrationSpan } from '../audio/ducking';
import { resolveSfx, type SfxPlacement } from '../audio/sfx';
import type { SfxCue } from '../scenario/scenarios-json';
import { validateCameraKeys, type CameraKey } from '../camera/keys';
import { chapterDemoteAt } from '../chapter/timing';
import type { Badge, GraphShow } from '../network/NetworkGraph';
import type { GraphEdge, GraphNode } from '../network/graph';
import { simulate } from '../network/simulate';
import { poolMoves } from '../network/queries';
import type { SimInput, SimNode, SimRequest, StateEvent } from '../network/types';
import type { Look } from '../theme/look';
import { CORAL_FAILURE, COURSE_ONLY, WHITE_READY } from '../theme/palette';
import { interWidth } from '../theme/textWidth';
import { TALL } from '../theme/tall';
import { BASE_LAYOUT, CANVAS, chapterHue } from '../theme/tokens';
import { MASK_WIPE_FRAMES, MASK_WIPE_HOLD_AFTER } from '../transitions/timing';
import { CUSTOM_COMPONENTS } from '../custom/registry';
import { validateDnsPhase, type DnsPhaseSpec } from '../network/dnsPhase';
import { findPhraseSpan, normToken, parseAnchor, resolveAnchor, type AnchorCtx, type SceneWord, type SimFact } from './anchors';
import { cacheStoryChecks, clockStoryChecks, replicaStoryChecks, resolveCustomProps, ringStoryChecks } from './custom';
import { DEFAULT_EMPTY_STAGE_S, emptyStageWarnings, labelWarnings } from './lint';
import { ONE_TAKE } from './oneTake';
import { FEATURES, SIM_FEATURES, graphFeaturesUsed, pendingGraphFeatures } from './features';
import { BASE_EDGE_PAIRS, BASE_NODES, baseNode } from './base';
import { ChannelSchema, SceneSpecSchema, formatIssues, type Channel, type GraphSpec, type SceneSpec } from './schema';

export const DEFAULT_LEAD = 15;
export const DEFAULT_TAIL = 30;
export const INTRO_FRAMES = 170;
/** brand sting: the logo reveal is part of the card's entrance, so the card runs 10 frames (0.33 s) longer (TASK-016: ≤ +1.0 s) */
export const INTRO_STING_FRAMES = 180;
export const introFrames = (v: 'sting' | 'card' | 'classic'): number => (v === 'sting' ? INTRO_STING_FRAMES : INTRO_FRAMES);
/** logo-only sting (TASK-032): the fallback of the clip intro when the clip is not on disk */
export const INTRO_LOGO_FRAMES = 180;
/** media files the build cannot see itself (tools/studio build probes them in packages/kit/public): `null`/missing = not on disk */
export type BuildAssets = { introClip?: { durationS: number } | null; outroClip?: { durationS: number } | null };
/** intro variant actually rendered: a `clip` intro without the clip on disk falls back to `logo` (logo-only sting) */
export const resolveIntro = (branding: Channel['branding'], assets: BuildAssets | undefined, fps: number):
  { brand: 'sting' | 'card' | 'classic' | 'clip' | 'logo'; frames: number; clip?: { from: number; frames: number; durationS: number }; warning?: string } => {
  if (branding.intro !== 'clip') return { brand: branding.intro, frames: introFrames(branding.intro) };
  const clip = assets?.introClip;
  if (!clip) return { brand: 'logo', frames: INTRO_LOGO_FRAMES, warning: 'intro: the channel intro clip (packages/kit/public/brand/intro/channel-intro.mp4) is missing: using the logo-only sting' };
  const to = branding.clip_to;
  const from = branding.clip_from;
  if (to <= from + 1) throw new Error(`channel.branding: clip_to (${to}) must be at least 1 s after clip_from (${from})`);
  if (from >= clip.durationS - 1) throw new Error(`channel.branding: clip_from ${from} s is past the clip's end (${clip.durationS.toFixed(2)} s)`);
  // the scene is clip_to − clip_from long; past the clip's last frame the picture holds still (the clip's ring is still there anyway)
  return { brand: 'clip', frames: Math.round((to - from) * fps), clip: { from, frames: Math.round((to - from) * fps), durationS: clip.durationS } };
};
export const CHAPTER_CARD_FRAMES = 120;
export const WORDS_PER_SECOND = 2.5;
const LOOKS: readonly Look[] = ['classic', 'crisp', 'vivid', 'night', 'white'];

// ── input / output types ──────────────────────────────────────────────────────────────────────────────────
export type BuildInput = {
  episode: {
    id: string; title: string; series?: string; channel?: unknown; /** `classic` (default, EP01), `crisp` (TASK-024), `vivid` (TASK-031), `night` (TASK-A03, the AI course) or `white` (TASK-A01, not used any more) */ look?: Look; fps?: number; size?: { width: number; height: number };
    chapters: Array<{ no: number | string; title: string }>;
    bgm?: { track?: string; durationS?: number; /** TASK-038: seconds into the track where the video begins (shorts skip the quiet intro) */ start?: number; loop_start?: number; loop_end?: number };
    /** build lints (warnings only): empty_stage_s = longest silent-stage stretch during narration, default 3.0 */
    lint?: { empty_stage_s?: number };
    /** TASK-032: brand clips found on disk (intro clip, outro loop) */
    assets?: BuildAssets;
  };
  /** every scene of the script, in play order (also the ones not being built: chapter-intro and runtime estimates) */
  script: Array<{ id: string; title: string; chapter: number | null; audioNone: boolean; words: number }>;
  specs: Record<string, unknown>;
  alignment: null | { scenes: Array<{ id: string; duration: number; audio?: string; stats?: { missing?: number; extra?: number; changed?: number }; words: Array<{ w: string; start: number; end: number }> }> };
  options: { draft: boolean; scenes?: string[] };
};

export type BuiltGraph = {
  nodes: GraphNode[];
  edges: GraphEdge[];
  sim: SimInput | null;
  show: GraphShow;
  badges: Badge[];
  camera: CameraKey[];
  keyText?: { text: string; wordIndex: number; start: number; x: number; y: number; align: 'left' | 'right' };
  trace?: { node: string; start: number; pad: number; until?: number };
  sub?: { text: string; at: number };
  settleAt: number;
  /** direct mode: workers of the server (load-bar denominator) */
  capacity?: number;
  /** features the kit cannot render yet (spec/features.ts): carried as data for TASK-011 */
  extra?: {
    routing: 'lb' | 'direct';
    /** requests + state events of a scene whose simulation is pending (the sim is not run; TASK-011 feeds these to it) */
    requests?: Array<{ id: string; client: string; start: number; service?: number; tag?: string }>;
    stateEvents?: StateEvent[];
    server?: { capacity: number; queueLimit: number; service?: number };
    poolEvents: Array<{ at: number; node: string; action: 'leave' | 'join' }>;
    failover?: { active: string; standby: string; vipChip: boolean; failAt: number; heartbeat: { start: number; every: number; missLimit: number; claimDelay: number } };
    stamp?: { text: string; at: number; accent?: { word: number; tone: 'coral' | 'teal' }; place: 'center' | 'top-right' | 'bottom'; size?: number; dimGraph?: number };
    park?: { scale: number; widthPct: number };
    dnsPhase?: DnsPhaseSpec;
    pills?: Array<{ text: string; at: number; tone: 'blue' | 'coral' }>;
    /** TASK-032: top-right badges ("EP 01", "Free PDF guide ↓") */
    cornerPills?: Array<{ text: string; icon: 'doc' | 'none'; at: number; until: number }>;
    showExtra: { queue?: boolean; clientIps?: boolean; hashChip?: boolean; sessions?: boolean };
  };
};

export type BuiltScene = {
  id: string;
  title: string;
  type: SceneSpec['type'];
  chapter: { no: string; title: string; intro: boolean; demoteAt?: number } | null;
  hue: string;
  /** course looks: written only for a `glow` stage */
  stage?: 'glow';
  start: number;
  frames: number;
  lead: number;
  tail: number;
  transitionIn: 'cut' | 'crossfade';
  transitionOut: { type: 'cut' | 'crossfade' } | { type: 'mask-wipe'; at: number; target: string };
  /** `segments` (only when the scene has holds): play audio frames [from, from+frames) at scene frame `at` */
  vo: { file: string; durationS: number; at: number; segments?: Array<{ from: number; frames: number; at: number }> } | null;
  /** think-holds the video inserts (scene frames) */
  holds?: Array<{ at: number; frames: number; cue: 'pause' | 'none' }>;
  /** section label of a chapter-less scene ("Recap") */
  label?: { text: string; demoteAt: number };
  /** features / components the kit does not have yet: the scene builds but cannot be rendered (TASK-011) */
  pending?: string[];
  captions: boolean;
  karaoke: string[];
  words: Array<{ w: string; f: number }>;
  sfx: SfxPlacement[];
  intro?: {
    series: string; episode: string; title: string; subtitle: string; topics: string[]; runtime: string;
    /** clip = channel intro clip + logo (TASK-032) · logo = logo-only sting (its fallback) · sting | card | classic = the episode cards */
    brand: 'sting' | 'card' | 'classic' | 'clip' | 'logo';
    /** clip intro: start (s) in the clip, scene length, clip length (s) */
    clip?: { from: number; frames: number; durationS: number };
    /** clip / logo intro: the lockup under the mark */
    tagline?: string;
  };
  chapterCard?: { title: string; sub?: string };
  custom?: { component: string; props: Record<string, unknown> };
  graph?: BuiltGraph;
};

export type ScenesJson = {
  episode: { id: string; title: string; series: string; fps: number; width: number; height: number };
  /** resolved episode.yaml `channel` (defaults filled in): name, handle, tagline, branding */
  channel: Channel;
  /** episode.yaml `look`; written only when it is not `classic` (a classic episode's scenes.json is unchanged) */
  look?: Exclude<Look, 'classic'>;
  slice: boolean;
  totalFrames: number;
  /** bed file (relative to the public dir) + its length in frames (0 = unknown → played once); looped with a crossfade when shorter than the episode */
  bgm: { src: string; durationFrames: number; loopStartFrames?: number; startFrames?: number };
  /** narration spans in absolute frames, already merged across gaps < 2 s (BgmBed duck envelope input) */
  voSpans: NarrationSpan[];
  scenes: BuiltScene[];
};

export type BuildResult = { ok: boolean; errors: string[]; warnings: string[]; pending?: Array<{ scene: string; items: string[] }>; scenes?: ScenesJson; timeline?: string };

type LogRow = { scene: string; label: string; anchor: string; frame: number; note?: string };

const chapterKey = (n: number | string) => String(n).padStart(2, '0');
const sceneNo = (id: string) => parseInt(id.slice(1), 10);
export const fmtTime = (frames: number, fps = 30) => {
  const s = frames / fps;
  const t = Math.round(s * 10) / 10; // round first: 119.97 s must not print as 1:60.0
  return `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}`;
};
/** apply a scene's `caption_fix` to one script word, keeping its surrounding punctuation */
export const fixCaptionWord = (word: string, fix: Record<string, string>): string => {
  const m = word.match(/^([^A-Za-z0-9]*)(.*?)([^A-Za-z0-9]*)$/);
  if (!m) return word;
  const hit = fix[m[2]];
  return hit === undefined ? word : `${m[1]}${hit}${m[3]}`;
};
const normLine = (s: string) => s.replace(/[^\w']+/g, ' ').trim().toLowerCase();

/** TASK-A01: a StepList row must fit its box (checked for the course looks only, so finished episodes keep building as they are) */
const stepListProblems = (p: { mode: string; items: Array<{ title: string; gist?: string }> }): string[] => p.items.flatMap((it) => {
  const check = p.mode === 'checklist', room = check ? 1560 - 76 - 52 - 26 : 1380 - 76 - 64 - 26;
  const w = interWidth(it.title, check ? 46 : 60, 700) + (it.gist && !check ? 26 + interWidth(it.gist, 40, 500) : 0);
  return w > room ? [`StepList: "${it.title}"${it.gist ? ` + "${it.gist}"` : ''} is ${Math.round(w)} px wide, the row has ${room} px: shorten it`] : [];
});

/** Build guard of the course looks (TASK-A01, TASK-A03). `white`: only what has a white look (never teal on white). `night`: everything that works in `crisp`, but a component that
 *  still draws failures in coral stops the build, because coral looks like Claude's orange. The course components exist in these two looks only. `glow` is for title cards. */
export const lookProblems = (spec: SceneSpec, look: Look, spoken: boolean): string[] => {
  const name = spec.type === 'custom' ? spec.custom : spec.type === 'graph' ? 'NetworkGraph' : spec.type === 'intro' ? 'the channel intro' : 'ChapterTitle';
  const glow = spec.stage === 'glow' && name !== 'LessonCard' && name !== 'ChapterTitle' ? [`stage: glow is only for title cards, not for ${name}`] : [];
  if (look === 'night') return [...(CORAL_FAILURE.has(name) ? [`${name} draws failures in coral, which looks like Claude's orange in \`look: night\`: give it the palette's failure colour first (theme/palette.ts CORAL_FAILURE)`] : []), ...glow];
  if (look === 'white') return [
    ...(name !== 'ChapterTitle' && !WHITE_READY.has(name) ? [`${name} has no white look yet`] : []),
    ...(spec.captions === 'on' && spoken ? ['SentenceCaptions has no white look yet: set `captions: off`'] : []),
    ...glow,
  ];
  return [...(spec.stage ? ['stage: is only for the course looks (`look: night` or `white`)'] : []), ...(COURSE_ONLY.has(name) ? [`${name} is drawn for the course looks only (\`look: night\` or \`white\`)`] : [])];
};

/** made for 1080 × 1920; everything else in the kit is drawn on a fixed 1920 × 1080 (TASK-038) */
export const TALL_ONLY: ReadonlySet<string> = new Set(['HostStory', 'PizzaShare', 'PayRetry']);
export const sizeProblems = (spec: SceneSpec, tall: boolean, spoken: boolean): string[] => {
  const name = spec.type === 'custom' ? spec.custom : spec.type === 'graph' ? 'NetworkGraph' : spec.type === 'intro' ? 'the channel intro' : 'ChapterTitle';
  if (!tall) return TALL_ONLY.has(name) ? [`${name} is drawn for ${TALL.w} x ${TALL.h}, this video is wide`] : [];
  return [
    ...(TALL_ONLY.has(name) ? [] : [`${name} is drawn for ${CANVAS.width} x ${CANVAS.height}, a short needs a tall component (${[...TALL_ONLY].join(', ')})`]),
    ...(spec.captions === 'on' && spoken ? ['a short has no burned-in captions: set `captions: off`'] : []),
  ];
};

// ── the build ─────────────────────────────────────────────────────────────────────────────────────────────
export const buildEpisode = (input: BuildInput): BuildResult => {
  const errors: string[] = [];
  const warnings: string[] = [];
  const ep = input.episode;
  const chParsed = ChannelSchema.safeParse(ep.channel ?? {});
  if (!chParsed.success) return { ok: false, errors: [`episode.yaml channel: ${formatIssues(chParsed.error).join('; ')}`], warnings };
  const channel = chParsed.data;
  const look = ep.look ?? 'classic';
  if (!LOOKS.includes(look)) return { ok: false, errors: [`episode.yaml look: "${String(ep.look)}" is not ${LOOKS.join(' | ')}`], warnings };
  const white = look === 'white', course = white || look === 'night';
  if (white && channel.branding.bug.enabled) return { ok: false, errors: ['episode.yaml: the corner mark (channel.branding.bug) has no white look yet: turn it off'], warnings };
  const fps = ep.fps ?? 30;
  let introRes: ReturnType<typeof resolveIntro>;
  try { introRes = resolveIntro(channel.branding, ep.assets, fps); } catch (e) { return { ok: false, errors: [(e as Error).message], warnings }; }
  if (introRes.warning) warnings.push(introRes.warning);
  const size = ep.size ?? { width: 1920, height: 1080 }, tall = size.height > size.width;
  if (!(size.width === CANVAS.width && size.height === CANVAS.height) && !(size.width === TALL.w && size.height === TALL.h)) return { ok: false, errors: [`episode.yaml size: ${size.width} x ${size.height} is not ${CANVAS.width} x ${CANVAS.height} or ${TALL.w} x ${TALL.h}`], warnings };
  const chapters = new Map(ep.chapters.map((c) => [Number(c.no), c.title]));
  const ids = input.options.scenes?.length ? input.options.scenes : input.script.map((s) => s.id);
  const slice = !!input.options.scenes?.length;
  const scriptById = new Map(input.script.map((s) => [s.id, s]));
  const alignById = new Map((input.alignment?.scenes ?? []).map((s) => [s.id, s]));
  const log: LogRow[] = [];

  for (const id of ids) if (!scriptById.has(id)) errors.push(`${id}: not a scene of this episode's script`);
  if (errors.length) return { ok: false, errors, warnings };

  // first scene (in FULL script order) of each chapter = chapter-intro; the rest carry the label
  const firstOfChapter = new Map<number, string>();
  for (const s of input.script) if (s.chapter != null && !firstOfChapter.has(s.chapter)) firstOfChapter.set(s.chapter, s.id);

  // 1. parse + validate specs
  const specs = new Map<string, SceneSpec>();
  for (const id of ids) {
    const raw = input.specs[id];
    if (raw === undefined) { errors.push(`${id}: no \`\`\`scene spec in storyboard/${id}-*.md`); continue; }
    const r = SceneSpecSchema.safeParse(raw);
    if (!r.success) { for (const m of formatIssues(r.error)) errors.push(`${id}: ${m}`); continue; }
    if (r.data.id !== id) { errors.push(`${id}: spec says id ${r.data.id}`); continue; }
    specs.set(id, r.data);
  }

  // 2. timing (alignment is the ONLY source) — length of each scene
  type Timing = { lead: number; tail: number; frames: number; words: SceneWord[]; vo: BuiltScene['vo']; audioNone: boolean };
  const timing = new Map<string, Timing>();
  const holdFrames = new Map<string, { holds: NonNullable<BuiltScene['holds']>; total: number }>();
  const sceneWords = new Map<string, SceneWord[]>();
  const pendingAll: Array<{ scene: string; items: string[] }> = [];
  for (const id of ids) {
    const spec = specs.get(id);
    const sc = scriptById.get(id)!;
    if (!spec) continue;
    if (sc.audioNone) {
      const dur = spec.duration ?? (spec.type === 'intro' ? introRes.frames : spec.type === 'chapter' ? CHAPTER_CARD_FRAMES : undefined);
      if (dur === undefined) { errors.push(`${id}: a silent ${spec.type} scene needs \`duration:\` (frames)`); continue; }
      timing.set(id, { lead: 0, tail: 0, frames: dur, words: [], vo: null, audioNone: true });
      continue;
    }
    const al = alignById.get(id);
    if (!al) { errors.push(`${id}: no alignment (run: studio align ${ep.id}); timing comes only from build/alignment.json`); continue; }
    if (al.stats && ((al.stats.missing ?? 0) > 0 || (al.stats.extra ?? 0) > 0)) warnings.push(`${id}: alignment has ${al.stats.missing ?? 0} missing / ${al.stats.extra ?? 0} extra words — read build/alignment.md`);
    const lead = spec.lead ?? DEFAULT_LEAD;
    const tail = spec.tail ?? DEFAULT_TAIL;
    const voFrames = Math.ceil(al.duration * fps);
    let words: SceneWord[] = al.words.map((w) => ({ w: w.w, f: lead + Math.round(w.start * fps), fEnd: lead + Math.round(w.end * fps) }));
    const vo: NonNullable<BuiltScene['vo']> = { file: `vo/${id}.wav`, durationS: al.duration, at: lead };
    // think-holds: silence inserted by the video after a phrase (not in the VO file)
    const holds: NonNullable<BuiltScene['holds']> = [];
    if (spec.holds.length) {
      const cuts = spec.holds.map((h) => {
        const a = parseAnchor(h.after);
        if (a.kind !== 'phrase') { errors.push(`${id}: holds.after must be a phrase of the narration`); return null; }
        const span = findPhraseSpan(words, a.phrase, a.occurrence);
        if (!span) { errors.push(`${id}: holds.after "${a.phrase}": phrase not found in the narration`); return null; }
        return { at: words[span.last].fEnd + a.offset, frames: h.frames, cue: h.cue };
      }).filter((c): c is NonNullable<typeof c> => !!c).sort((x, y) => x.at - y.at);
      const orig = words;
      words = orig.map((w) => {
        const sh = cuts.filter((c) => w.f >= c.at).reduce((n, c) => n + c.frames, 0);
        return { w: w.w, f: w.f + sh, fEnd: w.fEnd + cuts.filter((c) => w.f >= c.at).reduce((n, c) => n + c.frames, 0) };
      });
      let cum = 0;
      let from = 0;
      vo.segments = [];
      for (const c of cuts) {
        vo.segments.push({ from, frames: c.at - lead - from, at: lead + from + cum });
        holds.push({ at: c.at + cum, frames: c.frames, cue: c.cue });
        cum += c.frames;
        from = c.at - lead;
      }
      vo.segments.push({ from, frames: voFrames - from, at: lead + from + cum });
      holdFrames.set(id, { holds, total: cum });
    }
    const extra = holdFrames.get(id)?.total ?? 0;
    sceneWords.set(id, words);
    timing.set(id, { lead, tail, frames: lead + voFrames + extra + tail, words, vo, audioNone: false });
  }

  // estimated total episode length (for the intro's runtime chip): real where aligned, else words ÷ 2.5 + lead + tail
  const estFrames = input.script.reduce((n, s) => {
    const t = timing.get(s.id);
    if (t) return n + t.frames;
    const al = alignById.get(s.id);
    if (al) return n + DEFAULT_LEAD + Math.ceil(al.duration * fps) + DEFAULT_TAIL;
    return n + (s.audioNone ? introRes.frames : DEFAULT_LEAD + Math.round((s.words / WORDS_PER_SECOND) * fps) + DEFAULT_TAIL);
  }, 0);
  const runtimeText = `${Math.floor(Math.round(estFrames / fps) / 60)}:${String(Math.round(estFrames / fps) % 60).padStart(2, '0')}`;

  // 3. build each scene
  const built: BuiltScene[] = [];
  for (const id of ids) {
    const spec = specs.get(id);
    const tm = timing.get(id);
    if (!spec || !tm) continue;
    const sc = scriptById.get(id)!;
    const errs0 = errors.length;
    const fail = (m: string) => errors.push(m.startsWith(id) ? m : `${id}: ${m}`);
    try {
      const chNo = spec.chapter ?? sc.chapter ?? null;
      if (chNo != null && !chapters.has(chNo)) fail(`chapter ${chNo} is not in episode.yaml`);
      const chTitle = chNo != null ? chapters.get(chNo) ?? '' : '';
      const intro = chNo != null && firstOfChapter.get(chNo) === id && spec.type !== 'intro';
      const demoteAt = intro ? chapterDemoteAt(chTitle, 0) : spec.label ? chapterDemoteAt(spec.label, 0) : undefined;
      const lessonCard = spec.type === 'custom' && spec.custom === 'LessonCard';
      for (const m of [...lookProblems(spec, look, tm.words.length > 0), ...sizeProblems(spec, tall, tm.words.length > 0)]) fail(m);
      const glow = course && (spec.stage ?? (lessonCard ? 'glow' : 'clean')) === 'glow';
      const hue = chapterHue(chNo != null ? chapterKey(chNo) : undefined, look);

      const wipe = typeof spec.transition_out === 'object' ? spec.transition_out : null;
      const defaultWipeAt = tm.frames - MASK_WIPE_FRAMES - MASK_WIPE_HOLD_AFTER;
      const mk = (extra: Partial<AnchorCtx> = {}): AnchorCtx => ({
        sceneId: id, frames: tm.frames, words: tm.words, demoteAt, transitionOutAt: wipe ? defaultWipeAt : undefined,
        log: (label, anchor, frame, note) => log.push({ scene: id, label, anchor, frame, note }), ...extra,
      });
      let ctx = mk();
      // the wipe start may itself be anchored to words
      let wipeAt = defaultWipeAt;
      if (wipe?.at !== undefined) { wipeAt = resolveAnchor(wipe.at, mk({ transitionOutAt: undefined }), 'transition_out.at'); ctx = mk({ transitionOutAt: wipeAt }); }
      if (wipe && wipeAt + MASK_WIPE_FRAMES > tm.frames) fail(`mask-wipe starts at f${wipeAt} but needs ${MASK_WIPE_FRAMES}f before the scene ends (f${tm.frames})`);
      const R = (a: Parameters<typeof resolveAnchor>[0], label: string, c: AnchorCtx = ctx) => resolveAnchor(a, c, label);

      // karaoke sentences must exist in the narration (typo = silent no-op otherwise)
      const spoken = normLine(tm.words.map((w) => w.w).join(' '));
      for (const k of spec.karaoke) if (!spoken.includes(normLine(k))) fail(`karaoke sentence not found in the narration: "${k}"`);

      let sfxCues: SfxCue[] = [];
      let schedule: ReturnType<typeof simulate> | undefined;
      const out: BuiltScene = {
        id, title: sc.title, type: spec.type,
        // a LessonCard IS the title card: no chapter title on top of it, and the scenes after it carry the settled label
        chapter: chNo != null && !lessonCard ? { no: chapterKey(chNo), title: chTitle, intro, ...(demoteAt !== undefined ? { demoteAt } : {}) } : null,
        hue, ...(glow ? { stage: 'glow' as const } : {}), start: 0, frames: tm.frames, lead: tm.lead, tail: tm.tail,
        transitionIn: spec.transition_in,
        transitionOut: wipe ? { type: 'mask-wipe', at: wipeAt, target: wipe.target } : { type: spec.transition_out as 'cut' | 'crossfade' },
        vo: tm.vo, captions: spec.captions === 'on' && tm.words.length > 0, karaoke: spec.karaoke,
        words: tm.words.map((w) => ({ w: fixCaptionWord(w.w, spec.caption_fix), f: w.f })), sfx: [],
        ...(holdFrames.has(id) ? { holds: holdFrames.get(id)!.holds } : {}),
        ...(spec.label && demoteAt !== undefined ? { label: { text: spec.label, demoteAt } } : {}),
      };
      const pending: string[] = [];

      if (spec.type === 'intro') {
        out.intro = {
          series: spec.props.series ?? ep.series ?? '',
          episode: spec.props.episode ?? `Episode ${ep.id.match(/^ep(\d+)/)?.[1] ?? ''}`.trim(),
          title: spec.props.title ?? ep.title,
          subtitle: spec.props.subtitle, topics: spec.props.topics, runtime: spec.props.runtime ?? runtimeText, brand: introRes.brand,
          ...(introRes.clip ? { clip: introRes.clip } : {}),
          ...(introRes.brand === 'clip' || introRes.brand === 'logo' ? { tagline: channel.tagline } : {}),
        };
        if ((introRes.brand === 'sting' || introRes.brand === 'card' || introRes.brand === 'classic') && (!spec.props.subtitle || !spec.props.topics.length))
          fail(`the ${introRes.brand} intro card needs props.subtitle and props.topics (only the clip intro shows neither)`);
      } else if (spec.type === 'chapter') {
        if (chNo == null) fail('a chapter scene needs a chapter');
        out.chapterCard = { title: spec.props.title ?? chTitle, ...(spec.props.sub ? { sub: spec.props.sub } : {}) };
      } else if (spec.type === 'custom') {
        const cprops = resolveCustomProps(spec, (a, l) => R(a, l), fail);
        if (spec.custom === 'Outro' && !cprops.series) cprops.series = ep.series ?? '';
        // channel branding comes from episode.yaml `channel` (docs/CHANNEL.md), never from the component
        if (spec.custom === 'Outro') {
          cprops.channel = channel;
          // TASK-032: the looping outro clip behind the card; not on disk → the orb stage
          if (cprops.background === 'clip') {
            if (ep.assets?.outroClip) cprops.bgClip = { durationS: ep.assets.outroClip.durationS };
            else warnings.push(`${id}: Outro background: clip — packages/kit/public/brand/outro/outro-loop.mp4 is missing: using the orb background`);
          }
          delete cprops.background;
        }
        if (spec.custom === 'HashZones') cprops.hue = hue;
        if (spec.custom === 'HashRing' || spec.custom === 'HashZones') { cprops.hue = hue; ringStoryChecks(spec, cprops, tm.frames, (a, l) => R(a, l), fail); }
        if (spec.custom === 'CacheFlow') { cprops.hue = hue; cacheStoryChecks(spec, cprops, tm.frames, (a, l) => R(a, l), fail); }
        if (spec.custom === 'HashClock' || spec.custom === 'CountOff') { cprops.hue = hue; clockStoryChecks(spec, cprops, tm.frames, (a, l) => R(a, l), fail); }   // TASK-033
        if (spec.custom === 'ReplicaFlow') replicaStoryChecks(spec, cprops, (a, l) => R(a, l), fail);   // TASK-035
        if (course && spec.custom === 'StepList') for (const m of stepListProblems(spec.props)) fail(m);
        out.custom = { component: spec.custom, props: cprops };
        if (!CUSTOM_COMPONENTS[spec.custom]) pending.push(`component ${spec.custom} (kit/custom registry)`);
      } else {
        const g = buildGraph(spec, ctx, mk, R, fail, tm.frames);
        out.graph = g.graph;
        schedule = g.schedule;
        for (const f of g.pending) pending.push(FEATURES[f]);
      }

      // sfx
      sfxCues = spec.sfx.map((c, i): SfxCue => {
        const a = parseAnchor(c.at);
        if (a.kind === 'reserved' && (a.word === 'landings' || a.word === 'failures')) {
          if (!schedule && !pending.length) fail(`sfx[${i}]: "${a.word}" needs a graph scene with traffic`);
          return { sound: c.sound, at: a.word, vol: c.vol, ...(c.first ? { first: c.first } : {}) };
        }
        const label = `sfx[${i}] ${c.sound}`;
        return { sound: c.sound, at: R(c.at, label, mk({ transitionOutAt: wipe ? wipeAt : undefined, sim: simFacts(schedule) })), vol: c.vol };
      });
      out.sfx = resolveSfx({ sfx: sfxCues.filter((c) => schedule || (c as any).at !== 'landings' && (c as any).at !== 'failures') } as any, { schedule });
      if (pending.length) { out.pending = pending; pendingAll.push({ scene: id, items: pending }); }
      for (const p of out.sfx) if (p.frame < 0 || p.frame > tm.frames) fail(`sfx ${p.sound} lands at f${p.frame}, outside the scene (0–${tm.frames})`);
      if (errors.length === errs0) built.push(out);
    } catch (e) {
      fail(String((e as Error).message));
    }
  }
  if (errors.length) return { ok: false, errors, warnings };

  // 4. episode layout + transitions that need a neighbour
  let at = 0;
  for (const s of built) { s.start = at; at += s.frames; }
  built.forEach((s, i) => {
    if (s.transitionOut.type === 'mask-wipe' && i === built.length - 1) errors.push(`${s.id}: mask-wipe needs a next scene`);
  });
  const spans: NarrationSpan[] = [];
  for (const s of built) for (let i = 0; i < s.words.length; i++) {
    const w = s.words[i];
    spans.push({ startFrame: s.start + w.f, endFrame: s.start + (sceneWords.get(s.id)?.[i]?.fEnd ?? w.f) });
  }
  // 4a. one take (TASK-038): the scenes of such a component share one timeline, so the picture never stops at a cut
  for (const [name, join] of Object.entries(ONE_TAKE)) {
    const mine = built.filter((s) => s.custom?.component === name);
    if (!mine.length) continue;
    if (slice) { errors.push(`${name} is one take: build all scenes, without --scenes`); continue; }
    const parts = mine.map((s) => ({ id: s.id, start: s.start, frames: s.frames, props: s.custom!.props })), take = join(parts, at);
    errors.push(...take.problems);
    mine.forEach((s, i) => { s.custom!.props = take.props(parts[i]); if (take.sfx) s.sfx = [...s.sfx, ...take.sfx(parts[i])].sort((a, b) => a.frame - b.frame); });
  }
  if (errors.length) return { ok: false, errors, warnings };

  // 4b. lints (TASK-017): warnings only
  for (const s of built) {
    warnings.push(...labelWarnings(s, fps));
    warnings.push(...emptyStageWarnings(s, fps, input.episode.lint?.empty_stage_s ?? DEFAULT_EMPTY_STAGE_S));
  }

  const scenes: ScenesJson = {
    episode: { id: ep.id, title: ep.title, series: ep.series ?? '', fps, width: size.width, height: size.height },
    channel,
    ...(ep.look !== undefined && ep.look !== 'classic' ? { look: ep.look } : {}),
    slice, totalFrames: at,
    bgm: { src: ep.bgm?.track ?? 'audio/bgm/g-eazy-nba-type.mp3', durationFrames: Math.round((ep.bgm?.loop_end !== undefined ? Math.min(ep.bgm.loop_end, ep.bgm.durationS ?? ep.bgm.loop_end) : (ep.bgm?.durationS ?? 0)) * fps), loopStartFrames: Math.round((ep.bgm?.loop_start ?? 0) * fps), ...(ep.bgm?.start ? { startFrames: Math.round(ep.bgm.start * fps) } : {}) },
    voSpans: mergeVoSpans(spans), scenes: built,
  };
  return { ok: true, errors, warnings, pending: pendingAll, scenes, timeline: timelineMd(scenes, log, input, estFrames, runtimeText, pendingAll) };
};

// ── graph scenes ──────────────────────────────────────────────────────────────────────────────────────────
const simFacts = (schedule?: ReturnType<typeof simulate>): Record<string, SimFact> | undefined => {
  if (!schedule) return undefined;
  const facts: Record<string, SimFact> = {};
  for (const r of schedule.requests) {
    const f: SimFact = { start: r.start, decision: r.decision, arrival: r.arrival, done: r.end };
    facts[r.id] = f;
    if (r.tag) facts[r.tag] = f;
  }
  return facts;
};

const buildGraph = (
  spec: GraphSpec, ctx: AnchorCtx, mk: (extra?: Partial<AnchorCtx>) => AnchorCtx,
  R: (a: any, label: string, c?: AnchorCtx) => number, fail: (m: string) => void, frames: number,
): { graph: BuiltGraph; schedule?: ReturnType<typeof simulate>; pending: ReturnType<typeof pendingGraphFeatures> } => {
  const pendingFeats = pendingGraphFeatures(spec);
  const simPending = graphFeaturesUsed(spec).some((f) => SIM_FEATURES.includes(f) && pendingFeats.includes(f));
  const hop = spec.hop ?? 18;
  // nodes ---------------------------------------------------------------------------------------------
  const nodeSpecs = spec.nodes === 'base' ? BASE_NODES.map((n) => ({ id: n.id })) : spec.nodes;
  const nodes: GraphNode[] = [];
  const simNodes: SimNode[] = [];
  const known = new Set<string>();
  for (const n of nodeSpecs as any[]) {
    const b = baseNode(n.id);
    const kind = n.kind ?? b?.kind;
    const label = n.label ?? b?.label;
    const pos = n.pos ?? BASE_LAYOUT[n.id];
    if (!kind || !label || !pos) { fail(`node ${n.id}: not in the BASE catalogue — give kind, label and pos`); continue; }
    if (known.has(n.id)) { fail(`duplicate node ${n.id}`); continue; }
    known.add(n.id);
    const node: GraphNode = { id: n.id, kind, label, pos, ...(spec.show.client_ips && kind === 'client' && (n.ip ?? b?.ip) ? { ip: n.ip ?? b?.ip } : {}) };
    if (n.enter) node.enter = { at: R(n.enter.at, `node ${n.id}.enter`), style: n.enter.style, ...(n.enter.from ? { from: n.enter.from } : {}) };
    if (n.move) {
      const to = n.move.to ?? BASE_LAYOUT[n.id];
      if (!to) fail(`node ${n.id}: move needs "to" (no BASE position)`);
      else node.moves = [{ at: R(n.move.at, `node ${n.id}.move`), to, ...(n.move.dur ? { dur: n.move.dur } : {}) }];
    }
    if (n.scale) node.scale = n.scale.map((s: any, i: number) => ({ at: R(s.at, `node ${n.id}.scale[${i}]`), to: s.to, ...(s.dur ? { dur: s.dur } : {}) }));
    nodes.push(node);
    simNodes.push({ id: n.id, kind, label, ...(n.weight ? { weight: n.weight } : {}), ...((n.ip ?? b?.ip) ? { ip: n.ip ?? b?.ip } : {}) });
  }
  const need = (id: string, where: string) => { if (!known.has(id)) fail(`${where}: unknown node "${id}"`); };

  // edges ---------------------------------------------------------------------------------------------
  const edges: GraphEdge[] = [];
  if (spec.edges === 'base') {
    for (const [a, b] of BASE_EDGE_PAIRS) if (known.has(a) && known.has(b)) edges.push({ id: `${a}-${b}`, from: a, to: b });
  } else {
    spec.edges.forEach((e, k) => {
      const from = Array.isArray(e.from) ? e.from : [e.from];
      const to = Array.isArray(e.to) ? e.to : [e.to];
      let i = 0;
      for (const a of from) for (const b of to) {
        need(a, `edges[${k}]`); need(b, `edges[${k}]`);
        const off = (e.stagger ?? 0) * i++;
        const ge: GraphEdge = { id: `${a}-${b}`, from: a, to: b, ...(e.axis ? { axis: e.axis } : {}) };
        if (e.draw) ge.draw = { at: R(e.draw.at, `edge ${ge.id}.draw`) + off, ...(e.draw.dur ? { dur: e.draw.dur } : {}) };
        if (e.remove) ge.remove = { at: R(e.remove.at, `edge ${ge.id}.remove`) + off, ...(e.remove.dur ? { dur: e.remove.dur } : {}), ...(e.remove.mode ? { mode: e.remove.mode } : {}) };
        edges.push(ge);
      }
    });
  }

  // traffic (word/scene anchors only) ---------------------------------------------------------------------
  const requests: SimRequest[] = [];
  const reqIds = new Set<string>();
  const addReq = (r: SimRequest) => {
    if (reqIds.has(r.id)) fail(`duplicate request id ${r.id}`);
    reqIds.add(r.id); need(r.clientId, `request ${r.id}`); requests.push(r);
  };
  spec.traffic.forEach((t, i) => {
    if ('ramp' in t) {
      const r = t.ramp;
      const from = R(r.at, `traffic[${i}] ramp start`);
      const until = R(r.until, `traffic[${i}] ramp until`);
      let start = from;
      for (let k = 0; start <= until; k++) {
        addReq({ id: `r${requests.length + 1}`, clientId: r.clients[k % r.clients.length], startFrame: start, ...(r.service ? { serviceFrames: r.service } : {}) });
        start += Math.max(r.min_every, Math.round(r.every * Math.pow(r.decay, k + 1)));
      }
    } else if ('clients' in t) {
      const start = R(t.at, `traffic[${i}] run`);
      t.clients.forEach((c, k) => addReq({ id: `r${requests.length + 1}`, clientId: c, startFrame: start + k * t.every, ...(t.service ? { serviceFrames: t.service } : {}) }));
    } else {
      const start = R(t.at, `traffic[${i}] ${t.id ?? t.tag ?? ''}`.trim());
      let service = t.service;
      if (t.service_until !== undefined) {
        const until = R(t.service_until, `traffic[${i}].service_until`);
        service = until - (start + 2 * hop);
        if (service <= 0) fail(`traffic[${i}]: service_until f${until} is not after the request lands (f${start + 2 * hop})`);
      }
      addReq({ id: t.id ?? `r${requests.length + 1}`, clientId: t.client, startFrame: start, ...(service ? { serviceFrames: service } : {}), ...(t.tag ? { tag: t.tag } : {}) });
    }
  });
  const stateEvents: StateEvent[] = spec.state_events.map((e, i) => {
    need(e.node, `state_events[${i}]`);
    const frame = R(e.at, `state_events[${i}] ${e.type}`);
    return e.type === 'slow' ? { frame, nodeId: e.node, type: 'slow', factor: e.factor } : { frame, nodeId: e.node, type: e.type };
  });
  const health = spec.health_checks
    ? { start: R(spec.health_checks.start, 'health_checks.start'), every: spec.health_checks.every, rtt: spec.health_checks.rtt, unhealthyAfter: spec.health_checks.unhealthy_after, healthyAfter: spec.health_checks.healthy_after, until: frames }
    : undefined;

  // pool events + failover are word-anchored facts the simulation needs (resolved before it runs)
  const poolEvents = spec.pool_events.map((e, i) => { need(e.node, `pool_events[${i}]`); return { at: R(e.at, `pool_events[${i}] ${e.action} ${e.node}`), node: e.node, action: e.action }; });
  let failoverRes: { active: string; standby: string; vipChip: boolean; failAt: number; heartbeat: { start: number; every: number; missLimit: number; claimDelay: number } } | undefined;
  if (spec.failover) {
    const f = spec.failover; need(f.active, 'failover.active'); need(f.standby, 'failover.standby');
    failoverRes = { active: f.active, standby: f.standby, vipChip: f.vip_chip, failAt: R(f.fail_at, 'failover.fail_at'), heartbeat: { start: R(f.heartbeat.start, 'failover.heartbeat.start'), every: f.heartbeat.every, missLimit: f.heartbeat.miss_limit, claimDelay: f.heartbeat.claim_delay } };
  }

  let sim: SimInput | null = null;
  let schedule: ReturnType<typeof simulate> | undefined;
  if (simPending) {
    // the kit cannot simulate this scene yet (direct mode / pool change / failover): requests stay data, story checks wait for TASK-011
  } else if (requests.length || health) {
    if (spec.routing === 'lb' && !simNodes.some((n) => n.kind === 'loadBalancer')) fail('traffic needs a loadBalancer node');
    if (spec.routing === 'direct' && !spec.server) fail('routing: direct needs `server: { capacity, queue_limit }`');
    sim = {
      nodes: simNodes, algorithm: spec.algorithm, requests, ...(stateEvents.length ? { stateEvents } : {}), ...(health ? { healthChecks: health } : {}), ...(spec.hop ? { timing: { hopFrames: spec.hop } } : {}),
      ...(spec.routing === 'direct' ? { routing: 'direct' as const, ...(spec.server ? { server: { capacity: spec.server.capacity, queueLimit: spec.server.queue_limit, ...(spec.server.service ? { service: spec.server.service } : {}) } } : {}) } : {}),
      ...(poolEvents.length ? { poolEvents: poolEvents.map((e) => ({ frame: e.at, nodeId: e.node, action: e.action })) } : {}),
      ...(failoverRes ? { failover: { active: failoverRes.active, standby: failoverRes.standby, failAt: failoverRes.failAt, heartbeat: failoverRes.heartbeat, until: frames } } : {}),
    };
    try { schedule = simulate(sim); } catch (e) { fail(`simulation: ${(e as Error).message}`); }
  }
  const facts = simFacts(schedule);
  const full = mk({ sim: facts });          // from here on, sim anchors work
  const RS = (a: any, label: string) => R(a, label, full);

  // camera ----------------------------------------------------------------------------------------------
  const camera: CameraKey[] = spec.camera.map((c, i) => {
    if (c.focus !== 'all') c.focus.forEach((n) => need(n, `camera[${i}]`));
    return { at: RS(c.at, `camera[${i}] ${c.focus === 'all' ? 'all' : c.focus.join('+')}`), focus: c.focus, ...(c.zoom ? { zoom: c.zoom } : {}), ...(c.dim !== undefined ? { dimOthers: c.dim } : {}), ...(c.dur ? { dur: c.dur } : {}) };
  });
  try { validateCameraKeys(camera); } catch (e) { fail(`camera: ${(e as Error).message} (keys must be in time order)`); }

  // show / badges / key text / trace / sub -----------------------------------------------------------------
  const s = spec.show;
  const show: GraphShow = {
    ...(s.counters !== undefined ? { counters: s.counters } : {}), ...(s.load_bars !== undefined ? { loadBars: s.load_bars } : {}),
    ...(s.health !== undefined ? { health: s.health } : {}), ...(s.health_path_label ? { healthPathLabel: s.health_path_label } : {}),
    ...(s.service_rings !== undefined ? { serviceRings: s.service_rings } : {}), ...(s.request_tags !== undefined ? { requestTags: s.request_tags } : {}),
    ...(s.rr_pointer !== undefined ? { rrPointer: s.rr_pointer } : {}), orbs: s.orbs,
    ...(s.queue ? { queue: true } : {}), ...(s.client_ips ? { clientIps: true } : {}), ...(s.hash_chip ? { hashChip: true } : {}), ...(s.hash_chip_from !== undefined ? { hashChipFrom: RS(s.hash_chip_from, 'show.hash_chip_from') } : {}), ...(s.sessions ? { sessions: true } : {}),
    ...(s.moved_counter ? { movedCounter: { at: RS(s.moved_counter.at, 'show.moved_counter'), ...(s.moved_counter.event !== undefined ? { event: s.moved_counter.event } : {}) } } : {}),
    ...(failoverRes?.vipChip ? { vipChip: true } : {}),
    ...(s.counter_highlight ? { counterHighlight: { at: RS(s.counter_highlight.at, 'show.counter_highlight'), ...(s.counter_highlight.dur ? { dur: s.counter_highlight.dur } : {}) } } : {}),
  };
  const badges: Badge[] = spec.badges.map((b, i) => {
    need(b.node, `badges[${i}]`);
    return { id: `badge${i}`, nodeId: b.node, text: b.text, at: RS(b.at, `badge "${b.text}"`), ...(b.until ? { until: RS(b.until, `badge "${b.text}".until`) } : {}), ...(b.placement ? { placement: b.placement } : {}), ...(b.tone ? { tone: b.tone } : {}), ...(b.gap !== undefined ? { gap: b.gap } : {}) };
  });
  const graph: BuiltGraph = { nodes, edges, sim, show, badges, camera, settleAt: frames - 45, ...(spec.server ? { capacity: spec.server.capacity } : {}) };
  if (spec.key_text) {
    const k = spec.key_text;
    graph.keyText = { text: k.text, wordIndex: k.word, start: RS(k.at, `key_text "${k.text}"`), x: k.x ?? 1824, y: k.y ?? 112, align: k.align ?? 'right' };
  }
  if (spec.trace) { need(spec.trace.node, 'trace'); graph.trace = { node: spec.trace.node, start: RS(spec.trace.at, 'trace'), pad: spec.trace.pad ?? 22, ...(spec.trace.until !== undefined ? { until: RS(spec.trace.until, 'trace.until') } : {}) }; }
  if (spec.sub) graph.sub = { text: spec.sub.text, at: spec.sub.at !== undefined ? RS(spec.sub.at, 'sub') : ctx.words[0]?.f ?? 0 };

  const at = (a: any, label: string) => RS(a, label);
  graph.extra = {
    routing: spec.routing,
    ...(spec.server ? { server: { capacity: spec.server.capacity, queueLimit: spec.server.queue_limit, ...(spec.server.service ? { service: spec.server.service } : {}) } } : {}),
    ...(simPending ? { requests: requests.map((r) => ({ id: r.id, client: r.clientId, start: r.startFrame, ...(r.serviceFrames ? { service: r.serviceFrames } : {}), ...(r.tag ? { tag: r.tag } : {}) })), stateEvents: stateEvents.map((e) => ({ ...e })) } : {}),
    poolEvents,
    ...(failoverRes ? { failover: failoverRes } : {}),
    ...(spec.stamp ? { stamp: { text: spec.stamp.text, at: at(spec.stamp.at, 'stamp'), ...(spec.stamp.accent ? { accent: spec.stamp.accent } : {}), place: spec.stamp.place, ...(spec.stamp.size ? { size: spec.stamp.size } : {}), ...(spec.stamp.dim_graph !== undefined ? { dimGraph: spec.stamp.dim_graph } : {}) } } : {}),
    ...(spec.park ? { park: { scale: spec.park.scale, widthPct: spec.park.width_pct } } : {}),
    ...(spec.pills ? { pills: spec.pills.map((p, i) => ({ text: p.text, at: at(p.at, `pill ${i + 1}`), tone: p.tone })) } : {}),
    ...(spec.corner_pills.length ? { cornerPills: spec.corner_pills.map((p, i) => {
      const a = at(p.at, `corner_pills[${i}] "${p.text}"`), u = at(p.until, `corner_pills[${i}].until`);
      if (u <= a + 30) fail(`corner_pills[${i}] "${p.text}": until (f${u}) must be at least 30 f after at (f${a})`);
      return { text: p.text, icon: p.icon, at: a, until: u };
    }) } : {}),
    showExtra: { ...(s.queue !== undefined ? { queue: s.queue } : {}), ...(s.client_ips !== undefined ? { clientIps: s.client_ips } : {}), ...(s.hash_chip !== undefined ? { hashChip: s.hash_chip } : {}), ...(s.sessions !== undefined ? { sessions: s.sessions } : {}) },
  };
  if (spec.dns_phase) {
    const d = spec.dns_phase;
    graph.extra.dnsPhase = { at: at(d.at, 'dns_phase.at'), lbsAt: at(d.lbs_at, 'dns_phase.lbs_at'), dnsAt: at(d.dns_at, 'dns_phase.dns_at'), lookupsAt: at(d.lookups_at, 'dns_phase.lookups_at') };
    try { validateDnsPhase(graph.extra.dnsPhase, frames); } catch (e) { fail((e as Error).message); }
  }

  // story checks: the build FAILS when the simulated story is not the one the narration tells --------------------
  const ex = spec.expect;
  if (ex) {
    if (simPending) { /* verified by TASK-011 when the simulation exists; listed as pending in timeline.md */ }
    else if (!schedule) fail('expect: needs traffic');
    else {
      const byId = new Map(schedule.requests.map((r) => [r.id, r] as const));
      for (const r of schedule.requests) if (r.tag) byId.set(r.tag, r);
      ex.no_request_to?.forEach((c, i) => {
        const a = RS(c.between[0], `expect.no_request_to[${i}].from`);
        const b = RS(c.between[1], `expect.no_request_to[${i}].to`);
        need(c.server, `expect.no_request_to[${i}]`);
        const bad = schedule!.requests.filter((r) => r.decision > a && r.decision <= b && r.server === c.server);
        if (bad.length) fail(`STORY CHECK failed: ${bad.map((r) => r.id).join(', ')} went to ${c.server} while decisions in (f${a}, f${b}] must avoid it`);
      });
      ex.request_to?.forEach((c) => {
        const r = byId.get(c.request);
        if (!r) fail(`STORY CHECK: no request "${c.request}"`);
        else if (r.server !== c.server) fail(`STORY CHECK failed: ${c.request} went to ${r.server}, expected ${c.server}`);
      });
      const failed = schedule.requests.filter((r) => r.failed);
      if (ex.failures) {
        if (ex.failures.min !== undefined && failed.length < ex.failures.min) fail(`STORY CHECK failed: ${failed.length} request(s) failed, expected at least ${ex.failures.min}`);
        if (ex.failures.max !== undefined && failed.length > ex.failures.max) fail(`STORY CHECK failed: ${failed.length} request(s) failed (${failed.map((r) => r.id).join(', ')}), expected at most ${ex.failures.max}`);
      }
      if (ex.first_failure) {
        const a = RS(ex.first_failure.between[0], 'expect.first_failure.from');
        const b = RS(ex.first_failure.between[1], 'expect.first_failure.to');
        const first = failed.map((r) => r.failedAt ?? r.end).sort((x, y) => x - y)[0];
        if (first === undefined) fail('STORY CHECK failed: nothing fails, but first_failure expects a failure');
        else if (first < a || first > b) fail(`STORY CHECK failed: the first failure is at f${first}, expected within f${a}–f${b}`);
      }
      if (ex.vip_claim) {
        const a = RS(ex.vip_claim.between[0], 'expect.vip_claim.from');
        const b = RS(ex.vip_claim.between[1], 'expect.vip_claim.to');
        const claim = schedule.failover?.claimAt;
        if (claim === undefined) fail('STORY CHECK failed: vip_claim expects a failover');
        else if (claim < a || claim > b) fail(`STORY CHECK failed: the standby claims the virtual IP at f${claim}, expected within f${a}–f${b}`);
      }
      ex.keys_moved?.forEach((c, i) => {
        const mv = poolMoves(schedule!, c.event ?? 0);
        if (!mv.length) { fail(`STORY CHECK: expect.keys_moved[${i}]: no user has requests both before and after pool event ${c.event ?? 0}`); return; }
        const n = mv.filter((x) => x.moved).length;
        const bad = c.min !== undefined && n < c.min ? `at least ${c.min}` : c.max !== undefined && n > c.max ? `at most ${c.max}` : '';
        if (bad) fail(`STORY CHECK failed: ${n} of ${mv.length} user(s) move on pool event ${c.event ?? 0} (${mv.filter((x) => x.moved).map((x) => x.client).join(', ') || 'none'}), expected ${bad}`);
      });
      if (ex.no_failures && schedule.requests.some((r) => r.failed)) fail(`STORY CHECK failed: requests failed: ${schedule.requests.filter((r) => r.failed).map((r) => r.id).join(', ')}`);
    }
  }
  return { graph, schedule, pending: pendingFeats };
};

// ── build/timeline.md ─────────────────────────────────────────────────────────────────────────────────────
const timelineMd = (sj: ScenesJson, log: LogRow[], input: BuildInput, estFrames: number, runtime: string, pendingAll: Array<{ scene: string; items: string[] }> = []): string => {
  const fps = sj.episode.fps;
  const L: string[] = [];
  L.push(`# Timeline — ${sj.episode.title} (${sj.episode.id})`, '', '> Generated by `studio build` — never edit. Timing comes only from `build/alignment.json`.', '');
  L.push(`- ${sj.slice ? 'SLICE of ' : ''}${sj.scenes.length} scenes · ${sj.totalFrames} frames · ${fmtTime(sj.totalFrames, fps)} @ ${fps} fps${sj.slice ? ` · full episode estimated ${runtime}` : ''}`);
  if (input.options.draft) L.push('- built with `--draft` (storyboard not APPROVED)');
  L.push('', '## Scenes', '', '| Scene | Type | Chapter | Start | End | Frames | Lead/Tail | In → Out |', '|---|---|---|---|---|---|---|---|');
  for (const s of sj.scenes) {
    const out = s.transitionOut.type === 'mask-wipe' ? `mask-wipe @f${s.transitionOut.at}` : s.transitionOut.type;
    L.push(`| ${s.id} | ${s.type}${s.chapter?.intro ? ' (chapter intro)' : ''} | ${s.chapter ? `${s.chapter.no} ${s.chapter.title}` : '—'} | ${fmtTime(s.start, fps)} (f${s.start}) | ${fmtTime(s.start + s.frames, fps)} | ${s.frames} | ${s.lead}/${s.tail} | ${s.transitionIn} → ${out} |`);
  }
  if (pendingAll.length) {
    L.push('', '## Component pending (cannot render yet — TASK-011)', '');
    for (const p of pendingAll) L.push(`- ${p.scene}: ${p.items.join('; ')}`);
  }
  const chaps = new Map<string, string[]>();
  for (const s of sj.scenes) if (s.chapter) chaps.set(`${s.chapter.no} ${s.chapter.title}`, [...(chaps.get(`${s.chapter.no} ${s.chapter.title}`) ?? []), s.id]);
  if (chaps.size) { L.push('', '## Chapters', ''); for (const [k, v] of chaps) L.push(`- ${k}: ${v.join(', ')}`); }
  L.push('', '## Beat frames (scene-relative → episode time)', '');
  for (const s of sj.scenes) {
    const rows = log.filter((r) => r.scene === s.id).sort((a, b) => a.frame - b.frame);
    if (!rows.length) continue;
    L.push(`### ${s.id} — ${s.title}`, '', '| What | Anchor | Frame | Episode time | Resolved to |', '|---|---|---|---|---|');
    for (const r of rows) L.push(`| ${r.label || '—'} | \`${r.anchor.replace(/\|/g, '\\|')}\` | ${r.frame} | ${fmtTime(s.start + r.frame, fps)} | ${r.note ?? ''} |`);
    L.push('');
  }
  void estFrames;
  return L.join('\n');
};

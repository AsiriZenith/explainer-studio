// Build-time lints (TASK-017). WARNINGS only: they never fail a build.
//   emptyStageWarnings  narration is running but nothing new appears or moves for longer than the threshold (episode.yaml `lint.empty_stage_s`, default 3.0)
//   labelWarnings       a request tag has no free position (labelLayout.ts: above → right → below → left, 12 px gap)
import { simulate } from '../network/simulate';
import { lintLabels } from '../network/labelLayout';
import { CUSTOM_TIMELINES } from '../custom/registry';
import { timeline as traceTimeline } from '../network/TraceCallout';
import type { BuiltScene } from './build';

export const DEFAULT_EMPTY_STAGE_S = 3.0;
const t = (frames: number, fps: number) => {
  const s = Math.round((frames / fps) * 10) / 10;
  return `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`;
};

/** [from, to] frame intervals in which something appears, moves or changes on screen (scene frames) */
const activity = (s: BuiltScene, fps: number): Array<[number, number]> => {
  const iv: Array<[number, number]> = [];
  const add = (a: unknown, len = 14) => { if (typeof a === 'number' && Number.isFinite(a)) iv.push([a, a + len]); };
  iv.push([0, 20]); // the scene's own entrance
  if (s.chapter?.intro && s.chapter.demoteAt !== undefined) add(s.chapter.demoteAt, 40);
  if (s.label) add(s.label.demoteAt, 40);
  for (const h of s.holds ?? []) add(h.at, h.frames);
  if (s.transitionOut.type === 'mask-wipe') add(s.transitionOut.at, 30);
  const g = s.graph;
  if (g) {
    for (const n of g.nodes) { add(n.enter?.at, 18); for (const m of n.moves ?? []) add(m.at, (m.dur ?? 12) + 2); for (const m of n.scale ?? []) add(m.at, (m.dur ?? 12) + 2); }
    for (const e of g.edges as Array<{ enter?: { at: number } }>) add(e.enter?.at, 18);
    for (const k of g.camera) add(k.at, (k as { dur?: number }).dur ?? 26);
    for (const b of g.badges as Array<{ at?: number }>) add(b.at, 20);
    if (g.keyText) add(g.keyText.start, 30);
    if (g.trace) for (const w of traceTimeline({ start: g.trace.start, ...(g.trace.until !== undefined ? { fadeAt: g.trace.until } : {}) })) iv.push([w.from, w.to]);
    if (g.sub) add(g.sub.at, 20);
    const ex = g.extra;
    if (ex?.stamp) add(ex.stamp.at, 24);
    if (ex?.dnsPhase) add((ex.dnsPhase as { at?: number }).at, 30);
    for (const p of ex?.pills ?? []) add(p.at, 20);
    for (const p of ex?.cornerPills ?? []) { add(p.at, 20); add(p.until, 14); }   // TASK-032
    for (const p of ex?.poolEvents ?? []) add(p.at, 20);
    for (const r of ex?.requests ?? []) add(r.start, 40);
    if (g.sim) {
      const sch = simulate(g.sim);
      for (const h of sch.hops) iv.push([h.start, h.end + 14]);
      for (const r of sch.requests) { iv.push([r.arrival, Math.min(r.end, r.arrival + 40) + 14]); if (r.failedAt !== undefined) add(r.failedAt, 40); }
      for (const c of sch.healthChecks) { add(c.sent, 20); add(c.resultAt, 20); }
      for (const c of sch.healthChanges as Array<{ frame?: number }>) add(c.frame, 30);
      for (const e of sch.stateEvents as Array<{ at?: number; frame?: number }>) add(e.at ?? e.frame, 30);
    }
  }
  // custom components: the component's own `timeline()` export (TASK-018) when it has one, else any numeric `at`-like prop is a reveal frame
  const tl = s.custom ? CUSTOM_TIMELINES[s.custom.component] : undefined;
  if (s.custom && tl) { for (const w of tl(s.custom.props, fps, s.frames)) iv.push([w.from, w.to]); return iv; }
  const walk = (o: unknown) => {
    if (Array.isArray(o)) o.forEach(walk);
    else if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) { if (typeof v === 'number' && /^(at|start|reveal|appear)$|At$/.test(k)) add(v, 20); else walk(v); }
  };
  if (s.custom) walk(s.custom.props);
  return iv;
};

export function emptyStageWarnings(s: BuiltScene, fps: number, thresholdS = DEFAULT_EMPTY_STAGE_S): string[] {
  if (s.type === 'intro' || !s.words.length) return [];
  const limit = Math.round(thresholdS * fps);
  const first = s.words[0].f;
  const last = s.words[s.words.length - 1].f;
  const iv = activity(s, fps).sort((a, b) => a[0] - b[0]);
  // merge, then look at the gaps that overlap the narration
  const merged: Array<[number, number]> = [];
  for (const x of iv) { const m = merged[merged.length - 1]; if (m && x[0] <= m[1]) m[1] = Math.max(m[1], x[1]); else merged.push([x[0], x[1]]); }
  const gaps: Array<[number, number]> = [];
  let cur = 0;
  for (const m of merged) { if (m[0] > cur) gaps.push([cur, m[0]]); cur = Math.max(cur, m[1]); }
  if (cur < s.frames) gaps.push([cur, s.frames]);
  const out: string[] = [];
  for (const [a0, b0] of gaps) {
    const a = Math.max(a0, first), b = Math.min(b0, last);
    if (b - a <= limit) continue;
    const said = s.words.filter((w) => w.f >= a && w.f <= b).map((w) => w.w).join(' ');
    out.push(`${s.id}: empty stage ${((b - a) / fps).toFixed(1)} s (${t(s.start + a, fps)}–${t(s.start + b, fps)}, scene f${a}–f${b}) while the voice says: "${said}"`);
  }
  return out;
}

export function labelWarnings(s: BuiltScene, fps: number): string[] {
  const g = s.graph;
  if (!g?.sim || !g.show?.requestTags) return [];
  try {
    const sch = simulate(g.sim);
    return lintLabels({ nodes: g.nodes, schedule: sch, show: g.show }, s.frames).map(
      (w) => `${s.id}: label "${w.text}" (${w.key}) has no free position at ${t(s.start + w.from, fps)}–${t(s.start + w.to, fps)} (scene f${w.from}–f${w.to})${w.blockedBy ? `, blocked by ${w.blockedBy}` : ''}; kept at its preferred spot`,
    );
  } catch (e) {
    return [`${s.id}: label lint skipped (${String((e as Error).message)})`];
  }
}

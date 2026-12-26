// SceneRenderer (TASK-008): renders build/scenes.json — no per-episode TSX. Each scene `type` maps to a kit component:
//   intro → GlowOrbIntro · chapter → ChapterTitle · graph → NetworkGraph + GraphCamera (+ key text, trace, badges, mask-wipe) · custom → kit registry.
// Adds captions, VO, SFX, BGM and the chapter hue. Everything frame-valued comes from scenes.json (resolved from words at build time).
import React from 'react';
import { Audio, Freeze, getInputProps, Sequence, Series, staticFile, useCurrentFrame } from 'remotion';
import {
  BgmBed, BrandBug, LookProvider, bugHiddenIntervals, CHAPTER_CONTENT_DELAY, ChannelIntro, ChapterTitle, CornerPills, CUSTOM_COMPONENTS, EASE, GlowOrbIntro, GraphCamera, GrowIn, MarkerKeyText, MaskWipe,
  DnsPhase, NetworkGraph, ParkFrame, PillDeal, SentenceCaptions, SeriesStage, SfxLayer, TitleStamp, TraceCallout, loadSeriesFonts, nodeMap, nodeRectAt, parkStartFor, ramp, simulate,
  type BuiltScene, type ScenesJson,
} from './kit';

/** a parked graph is drawn at ~0.68: its queue readout and badges are enlarged to stay legible on a phone */
const PARKED_READOUT_SCALE = 1.35;

loadSeriesFonts({ skip: Boolean((getInputProps() as { audioOnly?: boolean }).audioOnly) });

/** Which audio the render contains (stems are rendered separately for the level measurements; `all` is the product). */
export type Stem = 'all' | 'vo' | 'bgm' | 'sfx';
export type EpisodeViewProps = { stem?: Stem };

/** Captions are hidden during a think-hold (the pause cue is the only text then). */
const HoldAwareCaptions: React.FC<{ holds?: BuiltScene['holds']; words: BuiltScene['words']; karaoke: string[]; until: number }> = ({ holds, words, karaoke, until }) => {
  const f = useCurrentFrame();
  const options = React.useMemo(() => ({ karaoke, until }), [karaoke, until]);
  if (holds?.some((h) => f >= h.at && f < h.at + h.frames)) return null;
  return <SentenceCaptions words={words} options={options} />;
};

const Picture: React.FC<{ scene: BuiltScene; next?: BuiltScene; frozen?: boolean; stem: Stem }> = ({ scene: s, next, frozen = false, stem }) => {
  const frame = useCurrentFrame();
  const sound = (k: Stem) => !frozen && (stem === 'all' || stem === k);
  const fade = s.transitionIn === 'crossfade' && !frozen ? ramp(frame, 0, 10, EASE.out) : 1;
  const wipe = s.transitionOut.type === 'mask-wipe' ? s.transitionOut : null;
  const ch = s.chapter;

  const sfx = sound('sfx') ? <SfxLayer cues={s.sfx} /> : null;
  // think-holds (TASK-010/011): the VO file has no silence there — play it in segments around each pause
  const vo = s.vo && sound('vo') ? (
    s.vo.segments
      ? <>{s.vo.segments.map((g, i) => (
        <Sequence key={i} from={g.at} durationInFrames={g.frames} layout="none" name={`VO ${s.id} ${i + 1}/${s.vo!.segments!.length}`}>
          <Audio src={staticFile(s.vo!.file)} trimBefore={g.from} trimAfter={g.from + g.frames} />
        </Sequence>
      ))}</>
      : <Sequence from={s.vo.at} layout="none" name={`VO ${s.id}`}><Audio src={staticFile(s.vo.file)} /></Sequence>
  ) : null;
  const captions = s.captions && !frozen ? <HoldAwareCaptions holds={s.holds} words={s.words} karaoke={s.karaoke} until={wipe ? wipe.at : s.frames} /> : null;

  let body: React.ReactNode;
  if (s.type === 'intro' && s.intro) {
    // TASK-032: channel intro clip (or its logo-only fallback) — the same intro for every episode
    if (s.intro.brand === 'clip' || s.intro.brand === 'logo') return <div style={{ opacity: fade }}><ChannelIntro clip={s.intro.clip} tagline={s.intro.tagline} />{sfx}{vo}</div>;
    const { clip: _c, tagline: _t, ...card } = s.intro; void _c; void _t;
    return <div style={{ opacity: fade }}><GlowOrbIntro {...card} brand={card.brand as 'sting' | 'card' | 'classic'} />{sfx}{vo}</div>;
  } else if (s.type === 'chapter' && s.chapterCard && ch) {
    body = <ChapterTitle no={ch.no} title={s.chapterCard.title} reveal={0} sub={s.chapterCard.sub} subAt={s.frames - 60} />;
  } else if (s.type === 'custom' && s.custom) {
    const C = CUSTOM_COMPONENTS[s.custom.component];
    if (!C) throw new Error(`${s.id}: custom component "${s.custom.component}" is not registered in packages/kit/src/custom/registry.ts`);
    const el = <C sceneFrames={s.frames} props={s.custom.props} holds={s.holds} />;
    const growAt = ch?.intro ? (ch.demoteAt ?? 0) + CHAPTER_CONTENT_DELAY : s.label ? s.label.demoteAt + CHAPTER_CONTENT_DELAY : undefined;
    body = (
      <>
        {growAt !== undefined ? <GrowIn at={growAt}>{el}</GrowIn> : el}
        {ch && (ch.intro ? <ChapterTitle no={ch.no} title={ch.title} reveal={0} demote={ch.demoteAt} /> : <ChapterTitle no={ch.no} title={ch.title} settled />)}
        {!ch && s.label && <ChapterTitle no="" title={s.label.text} reveal={0} demote={s.label.demoteAt} />}
      </>
    );
  } else if (s.type === 'graph' && s.graph) {
    const g = s.graph;
    const schedule = g.sim ? simulate(g.sim) : undefined;
    const nodes = nodeMap(g.nodes);
    const traceNode = g.trace ? nodes.get(g.trace.node) : undefined;
    const graphEl = (
      <GraphCamera camera={g.camera} nodes={g.nodes} edges={g.edges} schedule={schedule} show={g.show} badges={g.badges} settleAt={g.settleAt} hue={s.hue} readoutScale={g.extra?.park ? PARKED_READOUT_SCALE : 1} capacity={g.capacity ?? 4}
        overlay={g.trace && traceNode ? <TraceCallout target={nodeRectAt(traceNode, wipe ? wipe.at : s.frames)} start={g.trace.start} pad={g.trace.pad} fadeAt={g.trace.until ?? wipe?.at} /> : undefined} />
    );
    const ex = g.extra;
    const stampDim = ex?.stamp?.dimGraph !== undefined ? 1 - (1 - ex.stamp.dimGraph) * ramp(frame, ex.stamp.at, 20, EASE.out) : 1;
    const grown = ch?.intro ? <GrowIn at={(ch.demoteAt ?? 0) + CHAPTER_CONTENT_DELAY}>{graphEl}</GrowIn> : graphEl;
    const parked = ex?.park && ex.pills?.length ? <ParkFrame park={ex.park} startAt={parkStartFor(ex.pills[0].at)} leftEdge={Math.min(...g.nodes.map((n) => nodeRectAt(n, s.frames).x))}>{grown}</ParkFrame> : grown;
    const wipeNode = wipe ? nodes.get(wipe.target) : undefined;
    body = (
      <>
        <div style={{ position: 'absolute', inset: 0, opacity: stampDim * (ex?.dnsPhase ? 1 - ramp(frame, ex.dnsPhase.at, 12, EASE.out) : 1) }}>{parked}</div>
        {ex?.dnsPhase && <DnsPhase spec={ex.dnsPhase} settleAt={g.settleAt} hue={s.hue} />}
        {ex?.pills && ex.park && <PillDeal pills={ex.pills} widthPct={ex.park.widthPct} />}
        {ex?.cornerPills && <CornerPills pills={ex.cornerPills} />}
        {ex?.stamp && <TitleStamp text={ex.stamp.text} at={ex.stamp.at} accentWord={ex.stamp.accent?.word} tone={ex.stamp.accent?.tone} place={ex.stamp.place} size={ex.stamp.size} />}
        {g.keyText && <MarkerKeyText text={g.keyText.text} wordIndex={g.keyText.wordIndex} start={g.keyText.start} x={g.keyText.x} y={g.keyText.y} align={g.keyText.align} />}
        {ch && (ch.intro
          ? <ChapterTitle no={ch.no} title={ch.title} reveal={0} demote={ch.demoteAt} sub={g.sub?.text} subAt={g.sub?.at} />
          : <ChapterTitle no={ch.no} title={ch.title} settled sub={g.sub?.text} subAt={g.sub?.at} />)}
        {captions}
        {wipe && wipeNode && next && (
          <MaskWipe start={wipe.at} rect={nodeRectAt(wipeNode, wipe.at)}
            face={<NetworkGraph nodes={[wipeNode]} edges={[]} show={{ counters: false }} settleAt={g.settleAt} />}
            inner={<Freeze frame={0}><Picture scene={next} frozen stem={stem} /></Freeze>} />
        )}
      </>
    );
    return <SeriesStage hue={s.hue}><div style={{ opacity: fade, position: 'absolute', inset: 0 }}>{body}</div>{vo}{sfx}</SeriesStage>;
  } else {
    throw new Error(`${s.id}: cannot render scene of type ${s.type}`);
  }
  return <SeriesStage hue={s.hue} variant={s.stage}><div style={{ opacity: fade, position: 'absolute', inset: 0 }}>{body}{captions}</div>{vo}{sfx}</SeriesStage>;
};

/** TASK-016: optional burned-in corner mark (channel.branding.bug) — off by default; positioned by absolute episode frame so chunks agree */
const Bug: React.FC<{ data: ScenesJson; offset: number }> = ({ data, offset }) => {
  const bug = data.channel?.branding?.bug;
  const hidden = React.useMemo(() => (bug?.enabled ? bugHiddenIntervals(data.scenes, bug.hide_during) : []), [data, bug]);
  return bug?.enabled ? <BrandBug bug={bug} hidden={hidden} offset={offset} /> : null;
};

export const SceneView: React.FC<{ data: ScenesJson; id: string; stem?: Stem }> = ({ data, id, stem = 'all' }) => {
  const i = data.scenes.findIndex((s) => s.id === id);
  if (i < 0) throw new Error(`scenes.json has no scene ${id}`);
  return <LookProvider look={data.look}><Picture scene={data.scenes[i]} next={data.scenes[i + 1]} stem={stem} /><Bug data={data} offset={data.scenes[i].start} /></LookProvider>;
};

/** The whole built episode (or slice): scenes in sequence + the BGM bed (ducked under the merged narration spans). */
export const EpisodeView: React.FC<{ data: ScenesJson } & EpisodeViewProps> = ({ data, stem = 'all' }) => (
  <LookProvider look={data.look}>
    <Series>
      {data.scenes.map((s, i) => (
        <Series.Sequence key={s.id} durationInFrames={s.frames} name={`${s.id} ${s.title}`}>
          <Picture scene={s} next={data.scenes[i + 1]} stem={stem} />
        </Series.Sequence>
      ))}
    </Series>
    <Bug data={data} offset={0} />
    {(stem === 'all' || stem === 'bgm') && <BgmBed src={data.bgm.src} total={data.totalFrames} spans={data.voSpans} durationFrames={data.bgm.durationFrames} loopStartFrames={data.bgm.loopStartFrames ?? 0} startFrames={data.bgm.startFrames ?? 0} />}
  </LookProvider>
);

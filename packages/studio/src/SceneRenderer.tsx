// SceneRenderer (TASK-008): renders build/scenes.json — no per-episode TSX. Each scene `type` maps to a kit component:
//   intro → GlowOrbIntro · chapter → ChapterTitle · graph → NetworkGraph + GraphCamera (+ key text, trace, badges, mask-wipe) · custom → kit registry.
// Adds captions, VO, SFX, BGM and the chapter hue. Everything frame-valued comes from scenes.json (resolved from words at build time).
import React from 'react';
import { Audio, Freeze, Sequence, Series, staticFile, useCurrentFrame } from 'remotion';
import {
  BgmBed, CHAPTER_CONTENT_DELAY, ChapterTitle, CUSTOM_COMPONENTS, EASE, GlowOrbIntro, GraphCamera, GrowIn, MarkerKeyText, MaskWipe,
  NetworkGraph, SentenceCaptions, SeriesStage, SfxLayer, TraceCallout, loadSeriesFonts, nodeMap, nodeRectAt, ramp, simulate,
  type BuiltScene, type ScenesJson,
} from './kit';

loadSeriesFonts();

/** Which audio the render contains (stems are rendered separately for the level measurements; `all` is the product). */
export type Stem = 'all' | 'vo' | 'bgm' | 'sfx';
export type EpisodeViewProps = { stem?: Stem };

const Picture: React.FC<{ scene: BuiltScene; next?: BuiltScene; frozen?: boolean; stem: Stem }> = ({ scene: s, next, frozen = false, stem }) => {
  const frame = useCurrentFrame();
  const sound = (k: Stem) => !frozen && (stem === 'all' || stem === k);
  const fade = s.transitionIn === 'crossfade' && !frozen ? ramp(frame, 0, 10, EASE.out) : 1;
  const wipe = s.transitionOut.type === 'mask-wipe' ? s.transitionOut : null;
  const ch = s.chapter;

  const sfx = sound('sfx') ? <SfxLayer cues={s.sfx} /> : null;
  const vo = s.vo && sound('vo') ? (
    <Sequence from={s.vo.at} layout="none" name={`VO ${s.id}`}><Audio src={staticFile(s.vo.file)} /></Sequence>
  ) : null;
  const captions = s.captions && !frozen ? <SentenceCaptions words={s.words} options={{ karaoke: s.karaoke, until: wipe ? wipe.at : s.frames }} /> : null;

  let body: React.ReactNode;
  if (s.type === 'intro' && s.intro) {
    return <div style={{ opacity: fade }}><GlowOrbIntro {...s.intro} />{sfx}{vo}</div>;
  } else if (s.type === 'chapter' && s.chapterCard && ch) {
    body = <ChapterTitle no={ch.no} title={s.chapterCard.title} reveal={0} sub={s.chapterCard.sub} subAt={s.frames - 60} />;
  } else if (s.type === 'custom' && s.custom) {
    const C = CUSTOM_COMPONENTS[s.custom.component];
    if (!C) throw new Error(`${s.id}: custom component "${s.custom.component}" is not registered in packages/kit/src/custom/registry.ts`);
    body = <C sceneFrames={s.frames} props={s.custom.props} />;
  } else if (s.type === 'graph' && s.graph) {
    const g = s.graph;
    const schedule = g.sim ? simulate(g.sim) : undefined;
    const graphEl = (
      <GraphCamera camera={g.camera} nodes={g.nodes} edges={g.edges} schedule={schedule} show={g.show} badges={g.badges} settleAt={g.settleAt} hue={s.hue} />
    );
    const nodes = nodeMap(g.nodes);
    const traceNode = g.trace ? nodes.get(g.trace.node) : undefined;
    const wipeNode = wipe ? nodes.get(wipe.target) : undefined;
    body = (
      <>
        {ch?.intro ? <GrowIn at={(ch.demoteAt ?? 0) + CHAPTER_CONTENT_DELAY}>{graphEl}</GrowIn> : graphEl}
        {g.trace && traceNode && <TraceCallout target={nodeRectAt(traceNode, wipe ? wipe.at : s.frames)} start={g.trace.start} pad={g.trace.pad} fadeAt={wipe?.at} />}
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
  return <SeriesStage hue={s.hue}><div style={{ opacity: fade, position: 'absolute', inset: 0 }}>{body}{captions}</div>{vo}{sfx}</SeriesStage>;
};

export const SceneView: React.FC<{ data: ScenesJson; id: string; stem?: Stem }> = ({ data, id, stem = 'all' }) => {
  const i = data.scenes.findIndex((s) => s.id === id);
  if (i < 0) throw new Error(`scenes.json has no scene ${id}`);
  return <Picture scene={data.scenes[i]} next={data.scenes[i + 1]} stem={stem} />;
};

/** The whole built episode (or slice): scenes in sequence + the BGM bed (ducked under the merged narration spans). */
export const EpisodeView: React.FC<{ data: ScenesJson } & EpisodeViewProps> = ({ data, stem = 'all' }) => (
  <>
    <Series>
      {data.scenes.map((s, i) => (
        <Series.Sequence key={s.id} durationInFrames={s.frames} name={`${s.id} ${s.title}`}>
          <Picture scene={s} next={data.scenes[i + 1]} stem={stem} />
        </Series.Sequence>
      ))}
    </Series>
    {(stem === 'all' || stem === 'bgm') && <BgmBed src={data.bgm.src} total={data.totalFrames} spans={data.voSpans} durationFrames={data.bgm.durationFrames} />}
  </>
);

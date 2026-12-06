import React from 'react';
import { Composition, Series } from 'remotion';
import { BgmBed, loadSeriesFonts, type NarrationSpan } from '../../kit';
import { scene } from './data';
import { S02Intro, S02_DEFAULTS, s02Duration } from './scenes/S02Intro';
import { S04LoadBalancer, s04Duration } from './scenes/S04LoadBalancer';
import { S08LeastConnections, S08_DEFAULTS, s08Duration } from './scenes/S08LeastConnections';

loadSeriesFonts();

const V = { fps: 30, width: 1920, height: 1080 } as const;

/** TASK-004 vertical slice: S02 → S04 → S08 (hard cut, then S04's mask-wipe opens onto S08's first frame). */
export const sliceDuration = () => s02Duration() + s04Duration() + s08Duration();

/** VO spans in absolute slice frames (S02 has no narration): the BGM bed ducks under these. */
export const sliceVoSpans = (): NarrationSpan[] => {
  const spans: NarrationSpan[] = [];
  let at = s02Duration();
  for (const [id, dur] of [['S04', s04Duration()], ['S08', s08Duration()]] as const) {
    const vo = scene(id).vo;
    if (vo) spans.push({ startFrame: at + vo.at, endFrame: at + vo.at + Math.round(vo.durationS * 30) });
    at += dur;
  }
  return spans;
};

export const BGM_TRACK = 'audio/bgm/g-eazy-nba-type.mp3';

export const Ep01Slice: React.FC = () => (
  <>
  <Series>
    <Series.Sequence durationInFrames={s02Duration()} name="S02 intro">
      <S02Intro />
    </Series.Sequence>
    <Series.Sequence durationInFrames={s04Duration()} name="S04 load balancer">
      <S04LoadBalancer />
    </Series.Sequence>
    <Series.Sequence durationInFrames={s08Duration()} name="S08 least connections">
      <S08LeastConnections />
    </Series.Sequence>
  </Series>
  <BgmBed src={BGM_TRACK} total={sliceDuration()} spans={sliceVoSpans()} />
  </>
);

export const Ep01LegacyRoot: React.FC = () => (
  <>
    <Composition id="Ep01Slice" component={Ep01Slice} durationInFrames={sliceDuration()} {...V} />
    <Composition id="EP01-S02" component={S02Intro} durationInFrames={s02Duration()} defaultProps={S02_DEFAULTS} {...V} />
    <Composition id="EP01-S04" component={S04LoadBalancer} durationInFrames={s04Duration()} {...V} />
    <Composition id="EP01-S08" component={S08LeastConnections} durationInFrames={s08Duration()} defaultProps={S08_DEFAULTS} {...V} />
  </>
);

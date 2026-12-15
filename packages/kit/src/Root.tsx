import React from 'react';
import { Composition } from 'remotion';
import { loadSeriesFonts } from './theme/fonts';
import { DEV_HASHRING_FRAMES, DevHashRing } from './dev/hashRingDev';
import { EP02_PREVIEW_DEFAULTS, Ep02Preview } from './dev/ep02Preview';
import {
  DEV_HC_FRAMES, DEV_LC_FRAMES, DEV_RR_FRAMES, DEV_S04_FRAMES, DEV_S08_FRAMES,
  DevEp01S04, DevEp01S08, DevHealthCheck, DevLeastConnections, DevRoundRobin,
} from './dev/compositions';

import { Thumbnail, THUMBNAIL_DEFAULTS } from './thumbnail/Thumbnail';
import { BANNER, ChannelBanner, ChannelProfile, PROFILE } from './brand/ChannelArt';

loadSeriesFonts();

const V = { fps: 30, width: 1920, height: 1080 } as const;

export const Root: React.FC = () => (
  <>
    <Composition id="Thumbnail" component={Thumbnail} defaultProps={THUMBNAIL_DEFAULTS} durationInFrames={1} {...V} />
    <Composition id="ChannelProfile" component={ChannelProfile} durationInFrames={1} fps={30} width={PROFILE.size} height={PROFILE.size} />
    <Composition id="ChannelBanner" component={ChannelBanner} durationInFrames={1} fps={30} width={BANNER.w} height={BANNER.h} />
    <Composition id="Dev-RoundRobin" component={DevRoundRobin} durationInFrames={DEV_RR_FRAMES} {...V} />
    <Composition id="Dev-LeastConnections" component={DevLeastConnections} durationInFrames={DEV_LC_FRAMES} {...V} />
    <Composition id="Dev-HealthCheck" component={DevHealthCheck} durationInFrames={DEV_HC_FRAMES} {...V} />
    <Composition id="Dev-EP01-S08" component={DevEp01S08} durationInFrames={DEV_S08_FRAMES} {...V} />
    <Composition id="Dev-HashRing" component={DevHashRing} durationInFrames={DEV_HASHRING_FRAMES} {...V} />
    <Composition id="Dev-EP02-Preview" component={Ep02Preview} defaultProps={EP02_PREVIEW_DEFAULTS} calculateMetadata={({ props }) => ({ durationInFrames: Math.max(30, props.total) })} durationInFrames={30} {...V} />
    <Composition id="Dev-EP01-S04" component={DevEp01S04} durationInFrames={DEV_S04_FRAMES} {...V} />
  </>
);

// CatSeven: the kitchen at the end. Half a page again, the study stays locked, the clock strikes seven, the sitter fills the bowl; a sound, the camera goes down to it: a cat that eats, and then a very happy cat.
import React from 'react';
import { usePalette } from '../theme/palette';
import { creamOf } from './cakeThings';
import { Walker } from './doorThings';
import { ROUND, lerp } from './flowShared';
import { Badge } from './hotelThings';
import { HOME, NOTE, catWindows, clockAt, minutesOf, type CatSevenProps } from './sitterModel';
import { Cat, CatBowl, FlatNote, HomeKitchen, KeyBunch, NoteSheet, SoundArcs, useBeat } from './sitterThings';
import { Band } from './whiteShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => catWindows(props as unknown as CatSevenProps);

export const CatSeven: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as CatSevenProps, { f, on, glow, sm } = useBeat(), c = usePalette(), cream = creamOf(c), H = HOME, T = H.table, B = { x: H.bowl.x + 90, y: H.bowl.y }, min = clockAt({ from: minutesOf(p.clock.from), to: minutesOf(p.clock.to), at: p.clock.at, until: p.clock.until }, f);
  const up = sm(p.at + 10, 24) * (1 - sm(p.study.at - 6, 20)), z = sm(p.closeAt, 60), Z = 1 + 0.62 * z, cx = 470, cy = 860, food = sm(p.foodAt, 22), eats = f >= p.soundAt && f < p.happyAt, happy = sm(p.happyAt, 20), left = food * lerp(1, 0.45, sm(p.soundAt, Math.max(1, p.happyAt - p.soundAt))), come = sm(p.clock.until - 34, 40), sx = lerp(H.sitter, B.x + 236, come), pour = f >= p.foodAt - 4 && f < p.foodAt + 26;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <g opacity={on(p.at, 16)} transform={`translate(${lerp(cx, 700, z).toFixed(1)} ${lerp(cy, 640, z).toFixed(1)}) scale(${Z.toFixed(4)}) translate(${-cx} ${-cy})`}>
          <HomeKitchen id="cs" f={f} min={min} clockHot={Math.max(glow(p.ringAt, 80), f >= p.ringAt ? 0.5 : 0)} study={p.study.name} doorHot={glow(p.study.at, 80)} shake={8 * Math.sin(f * 1.7) * glow(p.study.lockAt, 24)}>
            <SoundArcs x={H.clock.x} y={H.clock.y} r={H.clock.r + 16} t={f >= p.ringAt && f < p.ringAt + 60 ? ((f - p.ringAt) % 30) / 30 : 0} /><Badge x={H.clock.x + 74} y={H.clock.y - 74} is="ok" k={on(p.ringAt + 14)} r={34} />
            <FlatNote x={T.x - 90} y={T.top - 6} /><KeyBunch x={T.x + 130} y={T.top - 4} hot={glow(p.study.lockAt, 50)} /><Badge x={H.door.x + 104} y={H.floor - H.door.h * 0.46 - 70} is="ok" k={on(p.study.lockAt + 4)} r={36} />
          </HomeKitchen>
          <Walker x={sx} y={H.floor + lerp(22, 120, come)} s={lerp(0.92, 1, come)} hair="dev" tone="b" side={-1} arm={lerp(0.3, 0.7, on(p.foodAt - 16))} step={come > 0 && come < 1 ? f / 4 : 0} happy={0.9} />
          {pour && <g fill={cream}>{Array.from({ length: 9 }, (_, i) => { const t = ((f - p.foodAt + 4) / 13 + i / 9) % 1; return <circle key={i} cx={B.x + 34 - 40 * t + ((i * 13) % 26)} cy={lerp(B.y - 212, B.y - 74, t * t)} r={7} />; })}</g>}
          <CatBowl x={B.x} y={B.y} food={left} hot={glow(p.foodAt, 50)} />
          <Cat x={eats ? B.x - 150 : H.cat.x} y={H.cat.y} f={f} eat={eats ? 1 : 0} look={f < p.foodAt ? 0.5 : eats ? 0 : 0.1} happy={lerp(0.5, 1, happy)} hot={0} />
          {eats && <SoundArcs x={B.x - 20} y={B.y - 110} r={96} t={((f - p.soundAt) % 22) / 22} />}
          {/* a very happy cat */}
          {happy > 0.01 && [0, 1, 2].map((i) => { const t = ((f - p.happyAt) / 62 + i / 3) % 1; return <path key={i} transform={`translate(${H.cat.x + [-120, 6, 128][i] + 10 * Math.sin(f / 11 + i)} ${(H.cat.y - 262 - 96 * t).toFixed(1)}) scale(${[1, 1.3, 0.9][i]})`} d="M 0 20 C -40 -8 -22 -36 0 -16 C 22 -36 40 -8 0 20 Z" fill={c.activeHi} opacity={happy * Math.sin(Math.PI * t)} {...ROUND} />; })}
        </g>
        <NoteSheet x={NOTE.x} y={lerp(T.top - 24, NOTE.y, up)} s={up} opacity={up} rows={p.lines.map((text) => ({ text, k: 1 }))} hot={glow(p.noteAt, 60)} />
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

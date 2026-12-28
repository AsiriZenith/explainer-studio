// SitterModes: the plan mode is Claude with a lantern in a dark strange kitchen: it looks around and writes a plan, nothing in the house has changed. The other mode skips the questions: a house made of cardboard in a closed container with a fence around it, where things may fall.
import React from 'react';
import { usePalette } from '../theme/palette';
import { creamOf } from './cakeThings';
import { mixHex } from './color';
import { RunBot } from './errandThings';
import { ROUND, lerp } from './flowShared';
import { Badge } from './hotelThings';
import { NamePlate } from './lightThings';
import { BOX, HOME, modesWindows, type SitterModesProps } from './sitterModel';
import { Cat, DoorLock, HomeKitchen, NoteSheet, edgeTone, useBeat } from './sitterThings';
import { WoodFence } from './vanThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => modesWindows(props as unknown as SitterModesProps);

export const SitterModes: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as SitterModesProps, { f, on, glow, sm } = useBeat(), c = usePalette(), cream = creamOf(c), e = edgeTone(c), H = HOME, cut = p.skip.at - 14, k2 = sm(cut, 18), walk = sm(p.walk.at, p.walk.until - p.walk.at), moving = f > p.walk.at && f < p.walk.until, x = lerp(250, 1300, walk), lant = on(p.plan.at - 20), look = Math.sin((f - p.walk.at) / 15);
  const X = BOX, card = mixHex(mixHex(cream, c.structure, 0.45), c.bg[2], 0.3), run = (f - p.skip.at) / 34, rx = X.x + X.w / 2 + 330 * Math.sin(run), tip = Math.max(0, Math.min(1, (f - p.fallAt) / 20)), shut = sm(p.lockAt - 6, 16), plan = on(p.steps[0].at - 14);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {k2 < 0.99 && <g opacity={on(p.at, 16) * (1 - k2)}>
          <HomeKitchen id="sm" f={f} min={510} light={0} study="Study" doorHot={0.7 * glow(p.strangeAt, 60)}>
            {lant > 0.01 && <g opacity={lant}>{[330, 210, 120].map((r) => <circle key={r} cx={x + 150} cy={640} r={r} fill={cream} opacity={0.08} />)}</g>}
            <RunBot x={x} y={H.floor + 22} s={0.95} step={moving ? f / 4.5 : 0} look={moving ? 1.6 * look : lerp(0, -1.2, plan)}>
              <path d="M 118 -170 Q 160 -150 158 -238" fill="none" stroke={c.claude} strokeWidth={22} {...ROUND} /><g opacity={lant} stroke={c.ink} strokeWidth={7} {...ROUND}><path d="M 138 -240 Q 158 -276 178 -240" fill="none" /><path d="M 130 -238 H 186 L 180 -168 H 136 Z" fill={cream} /><path d="M 126 -166 H 190" /></g></RunBot>
          </HomeKitchen><rect x={-20} y={-20} width={1960} height={1120} fill={c.bg[2]} opacity={0.12} />
          <Cat x={H.cat.x + 60} y={H.cat.y} f={f} look={lerp(-0.2, 1, walk)} happy={0.2} />
          <NamePlate x={890} y={216} w={440} h={96} hot={glow(p.plan.at, 70)} opacity={on(p.plan.at)}><SvgText x={890} y={218} size={54} weight={750} fill={c.activeHi} halo={false}>{p.plan.text}</SvgText></NamePlate>
          <NoteSheet x={890} y={468} opacity={plan} s={lerp(0.85, 1, plan)} rows={p.steps.map((s, i) => ({ text: `${i + 1}. ${s.text}`, k: on(s.at), hot: glow(s.at, 40) }))} hot={glow(p.steps[0].at - 10, 60)} />
          <g opacity={on(p.stillAt)}><SvgText x={920} y={786} size={48} weight={750}>{p.still}</SvgText><Badge x={920 - 300} y={784} is="ok" k={on(p.stillAt)} r={36} /></g>
          {[0, 1, 2, 3].map((i) => <SvgText key={i} x={[230, 520, 1400, 1700][i]} y={[500, 440, 420, 210][i] - 9 * Math.sin(f / 12 + i)} size={84} weight={800} fill={c.activeHi} opacity={on(p.strangeAt + 6 * i)}>?</SvgText>)}
        </g>}
        {/* the closed box */}
        {k2 > 0.01 && <g opacity={k2}><rect x={-20} y={X.ground} width={1960} height={260} fill={mixHex(c.bg[2], c.structure, 0.16)} /><path d={`M -20 ${X.ground} H 1940`} stroke={mixHex(c.bg[2], c.structure, 0.42)} strokeWidth={7} />{[[150, 220], [330, 330], [1660, 240], [1800, 380], [1560, 180], [230, 460]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r={i % 2 ? 4 : 6} fill={c.ink} opacity={0.4 + 0.25 * Math.sin(f / 22 + i)} />)}
          <rect x={X.x} y={X.y} width={X.w} height={X.floor + 34 - X.y} rx={14} fill={mixHex(c.bg[2], c.structure, 0.3)} stroke={mixHex(e, c.activeHi, glow(p.lockAt, 70))} strokeWidth={14} />
          <g stroke={mixHex(card, c.bg[2], 0.4)} strokeWidth={7} fill={card} {...ROUND}><path d={`M ${X.x + 250} ${X.floor} V ${X.y + 190} L ${X.x + 470} ${X.y + 60} L ${X.x + 690} ${X.y + 190} V ${X.floor} Z`} /><rect x={X.x + 420} y={X.floor - 180} width={104} height={180} fill={mixHex(card, c.bg[2], 0.35)} /><rect x={X.x + 296} y={X.floor - 230} width={82} height={72} fill={mixHex(card, c.bg[2], 0.35)} /><rect x={X.x + 566} y={X.floor - 230} width={82} height={72} fill={mixHex(card, c.bg[2], 0.35)} /><path d={`M ${X.x + 470} ${X.y + 66} V ${X.y + 190}`} strokeDasharray="14 12" fill="none" /></g>
          {/* boxes that may fall */}
          <g stroke={mixHex(card, c.bg[2], 0.45)} strokeWidth={7} fill={card} {...ROUND}><rect x={X.x + 840} y={X.floor - 116} width={130} height={116} /><path d={`M ${X.x + 905} ${X.floor - 116} v 116`} /><g transform={`translate(${(X.x + 905 + 96 * tip).toFixed(1)} ${(X.floor - 116 + 66 * tip * tip).toFixed(1)}) rotate(${(96 * tip).toFixed(1)})`}><rect x={-50} y={-100} width={100} height={100} /><path d="M 0 -100 v 100" /></g></g>
          <RunBot x={rx} y={X.floor + 6} s={0.74} step={f / 2.6} look={2 * Math.cos(run)} lean={5 * Math.cos(run)} />
          {p.questionsAt.map((q, i) => { const t = Math.max(0, Math.min(1, (f - q) / 34)); return f < q || t >= 1 ? null : <g key={i} opacity={Math.min(1, 5 * t) * (1 - t * t)} transform={`translate(${(rx + [-150, 0, 150][i]).toFixed(1)} ${(X.y + 40 - 170 * t).toFixed(1)}) rotate(${([-10, 4, 12][i] * t).toFixed(1)})`}><rect x={-84} y={-44} width={168} height={88} rx={24} fill={c.surface} stroke={c.ink2} strokeWidth={6} /><SvgText x={0} y={3} size={52} weight={750} fill={c.ink2} halo={false}>OK?</SvgText><path d="M -74 30 L 74 -30" stroke={c.ink3} strokeWidth={9} {...ROUND} /></g>; })}
          <Badge x={X.x + 1000} y={X.floor - 210} is="ok" k={on(p.fallAt + 22)} r={44} />
          <NamePlate x={960} y={222} w={600} h={96} hot={glow(p.skip.at, 80)} opacity={on(p.skip.at)}><SvgText x={960} y={224} size={54} weight={750} fill={c.activeHi} halo={false}>{p.skip.text}</SvgText></NamePlate>
          <WoodFence x0={170} x1={1750} y={X.ground + 60} k={sm(p.fenceAt, 34)} h={118} hot={glow(p.fenceAt + 20, 50)} />
          <g opacity={shut} transform={`translate(0 ${(-46 * (1 - shut)).toFixed(1)})`}><path d={`M ${X.x + X.w - 200} ${X.y + 90} h 200`} stroke={e} strokeWidth={18} {...ROUND} /><DoorLock x={X.x + X.w - 6} y={X.y + 98} s={1.9} hot={glow(p.lockAt, 80)} open={1 - shut} /></g>
          <SvgText x={960} y={1000} size={50} weight={750} fill={c.activeHi} opacity={on(p.lockAt)}>{p.only}</SvgText>
        </g>}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

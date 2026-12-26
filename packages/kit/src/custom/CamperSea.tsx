// CamperSea: the last picture. The agent's count for a week, then the camper stands by the ocean in the dark, a small light inside, waves, stars, and the developer is there at last.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { creamOf } from './cakeThings';
import { mixHex } from './color';
import { Walker } from './doorThings';
import { DarkSea, RunBot } from './errandThings';
import { ROUND, bump, inOut, lerp } from './flowShared';
import { Badge } from './hotelThings';
import { BEACH, campWindows, type CamperSeaProps } from './vanModel';
import { CamperVan, SmallBug, VanPart } from './vanThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => campWindows(props as unknown as CamperSeaProps);

export const CamperSea: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as CamperSeaProps, f = useCurrentFrame(), c = usePalette(), on = (at: number, len = 16) => ramp(f, at, len, EASE.out);
  const B = BEACH, K = B.card, y = 890, cream = creamOf(c), card = inOut(f, p.count.at - 14, p.count.until), n = Math.round(p.count.n * ramp(f, p.count.at, 30, EASE.out)), walk = ramp(f, p.you.at, 60, EASE.smooth), x = lerp(B.van + 40, B.you, walk), glow = 0.85 + 0.15 * Math.sin(f / 18);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <DarkSea id="camp" x={0} w={1920} y={B.y} beach={B.beach} bottom={1080} f={f} moon={0.16} />
        <g opacity={on(p.at, 24)}><path d={`M ${B.van + 30} ${y - 110} L ${B.van - 330} ${y + 60} H ${B.van + 700} L ${B.van + 520} ${y - 110} Z`} fill={cream} opacity={0.09 * glow} />
          {/* a string of small lights from the roof to a pole */}
          <path d={`M ${B.van + 26} ${y - 470} Q ${B.van - 190} ${y - 330} 420 ${y - 420} M 420 ${y + 6} V ${y - 420}`} fill="none" stroke={mixHex(c.structure, c.ink, 0.3)} strokeWidth={7} {...ROUND} />{[0.12, 0.3, 0.48, 0.66, 0.84].map((t, i) => { const a = 1 - t, lx = a * a * (B.van + 26) + 2 * a * t * (B.van - 190) + t * t * 420, ly = a * a * (y - 470) + 2 * a * t * (y - 330) + t * t * (y - 420), q = 0.75 + 0.25 * Math.sin(f / 13 + i * 2); return <g key={t} fill={cream}><circle cx={lx} cy={ly + 18} r={36} opacity={0.12 * q} /><circle cx={lx} cy={ly + 18} r={12} opacity={q} /></g>; })}
          <CamperVan id="camp-van" camper x={B.van} y={y} s={1.02} f={f} lit={glow} engine={0}>{(['bed', 'lamp', 'tank', 'stove', 'lock'] as const).map((k) => <VanPart key={k} kind={k} f={f} />)}</CamperVan>
        </g>
        <Walker x={x} y={y + 12} s={0.8} hair="dev" tone="a" side={-1} arm={0.2 + 0.8 * on(p.okAt, 24)} step={walk > 0 && walk < 1 ? f / 3 : 0} happy={1} opacity={on(p.you.at, 8)} /><Badge x={x + 112} y={y - 372} is="ok" k={on(p.okAt)} r={50} />
        {/* the agent goes on at home */}
        <g opacity={card} transform={`translate(0 ${(-20 * (1 - card)).toFixed(1)})`} {...ROUND}><rect x={K.x} y={K.y} width={K.w} height={K.h} rx={26} fill={c.surface} stroke={mixHex(c.structure, c.activeHi, bump(f, p.count.at + 20, 50))} strokeWidth={7} /><RunBot x={K.x + 66} y={K.y + K.h - 14} s={0.25} look={0.8} /><SmallBug x={K.x + 150} y={K.y + K.h - 38} s={0.6} f={f} ok={1} /><SvgText x={K.x + 364} y={K.y + K.h / 2 + 4} size={96} weight={750} anchor="end" fill={c.activeHi} halo={false}>{n}</SvgText><SvgText x={K.x + 386} y={K.y + K.h / 2 + 10} size={56} weight={700} anchor="start" halo={false}>{p.count.text}</SvgText></g>
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

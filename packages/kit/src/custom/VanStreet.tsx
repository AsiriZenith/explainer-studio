// The street of lesson 5.4 (not a scene of its own): a city far away, a moon that gives way to the sun, trees that lose their leaves, the house next door, a sign to the ocean, the road. VanSummer and VanNames play here.
import React from 'react';
import { usePalette } from '../theme/palette';
import { creamOf } from './cakeThings';
import { mixHex } from './color';
import { House } from './keyThings';
import { Skyline } from './taxiThings';
import { ROAD, STREET } from './vanModel';
import { LeafTree, OceanSign } from './vanThings';

export const VanStreet: React.FC<{ f: number; autumn: number; day?: number; sign: string; signHot?: number; signK?: number; next?: number; moon?: number }> = ({ f, autumn, moon = 1, day = 0, sign, signHot = 0, signK = 1, next = 1 }) => {
  const c = usePalette(), cream = creamOf(c), sky = mixHex(c.structure, cream, 0.35);
  return <g>
    {day > 0.01 && <g><rect x={0} y={0} width={1920} height={ROAD} fill={mixHex(c.bg[0], sky, 0.35)} opacity={0.55 * day} />{[1, 0.7, 0.44].map((q) => <circle key={q} cx={1700} cy={700 - 260 * day} r={330 * q} fill={cream} opacity={0.12 * day} />)}<circle cx={1700} cy={700 - 260 * day} r={84} fill={cream} opacity={day} /></g>}
    <g fill={mixHex(c.structure, c.ink, 0.5)} opacity={1 - day}><path transform="translate(1784 236) scale(0.78)" d="M 6 -62 a 62 62 0 1 0 54 92 a 50 50 0 0 1 -54 -92 Z" opacity={0.85 * moon} />{[[470, 176], [610, 262], [760, 170], [1190, 180], [1290, 270], [1420, 170], [1640, 190], [250, 210], [90, 300]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r={i % 2 ? 4 : 6} opacity={0.4 + 0.25 * Math.sin(f / 24 + i * 1.7)} />)}</g>
    <Skyline y={ROAD} opacity={0.9} />
    <House x={STREET.house} y={ROAD} s={0.8} lit={next} open={0} />
    <LeafTree x={420} y={ROAD} s={1.28} autumn={autumn} f={f} seed={1} /><LeafTree x={1874} y={ROAD} s={1.2} autumn={autumn} f={f} seed={2} /><LeafTree x={1090} y={ROAD} s={1.06} autumn={autumn} f={f} seed={4} />
    <OceanSign x={STREET.sign} y={ROAD} s={0.92} text={sign} hot={signHot} opacity={signK} />
    <path d={`M 0 ${ROAD} H 1920`} stroke={c.structure} strokeWidth={9} /><rect x={0} y={ROAD + 4} width={1920} height={290} fill={mixHex(c.bg[2], c.structure, 0.08)} />
  </g>;
};

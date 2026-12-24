// StoryInHead: the baker had the skill. The note has empty places, and the answers are cards in a head; they do not get out onto the paper.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { HEAD, type StoryInHeadProps } from './cakeModel';
import { Baker, OrderNote } from './cakeThings';
import { mixHex } from './color';
import { ROUND, bump } from './flowShared';
import { Badge, Person } from './hotelThings';
import { frameWindows } from './keyModel';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => frameWindows(props);
const soft = (f: number, at: number, len: number) => ramp(f, at, len, EASE.smooth);

export const StoryInHead: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as StoryInHeadProps, f = useCurrentFrame(), c = usePalette(), H = HEAD, N = H.note, G = H.gap, C = H.cloud, K = H.card;
  const bk = ramp(f, p.baker.at, 20, EASE.out) * (1 - soft(f, p.person.at - 16, 18)), sk = ramp(f, p.baker.skill.at, 14, EASE.overshoot) * (1 - ramp(f, p.baker.until, 14, EASE.out)), nk = ramp(f, p.note.at, 20, EASE.out), lk = ramp(f, p.person.at, 20, EASE.out), cl = ramp(f, p.person.at + 8, 18, EASE.out), out = soft(f, p.tryAt, 24) * (1 - soft(f, p.failAt, 20)), fail = ramp(f, p.failAt, 14, EASE.out), cx = C.x + C.w / 2, y0 = C.y + (C.h - (p.cards.length - 1) * K.step) / 2;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {bk > 0.01 && <g opacity={bk}><Baker x={H.baker.x} y={H.baker.y} s={H.baker.s} happy={0.8 - 0.9 * ramp(f, p.baker.until, 20, EASE.out)} />{sk > 0.01 && <g opacity={Math.min(1, sk)} transform={`translate(${H.baker.x + 400} 420) scale(${(0.8 + 0.2 * sk).toFixed(3)})`}><rect x={-170} y={-66} width={340} height={132} rx={66} fill={mixHex(c.surface, c.activeSoft, 0.8)} stroke={c.ok} strokeWidth={6} /><SvgText x={-34} y={3} size={58} weight={700} fill={c.ink} halo={false}>{p.baker.skill.text}</SvgText><path d="M 72 2 l 18 19 l 36 -42" fill="none" stroke={c.ok} strokeWidth={11} {...ROUND} /></g>}</g>}
        <OrderNote x={N.x} y={N.y + 30 * (1 - nk)} w={N.w} h={N.h} size={N.size} line={N.line} top={76} opacity={nk} lines={p.note.lines.map((t) => ({ text: t }))}>{p.gaps.map((g, i) => { const k = ramp(f, g.at, 16, EASE.out), y = G.y - N.y + i * G.step, hot = bump(f, p.failAt + 6 * i, 60); return k <= 0.01 ? null : <g key={i} opacity={k}><rect x={34} y={y - G.h / 2 + 12} width={N.w - 68} height={G.h} rx={18} fill={mixHex(c.ink, c.structure, 0.28)} stroke={mixHex(c.bg[2], c.fail, hot)} strokeWidth={5} strokeDasharray="18 14" /><SvgText x={66} y={y + 14} size={G.size} weight={700} anchor="start" fill={mixHex(c.bg[2], c.structure, 0.25)} halo={false}>{g.text}</SvgText></g>; })}</OrderNote>
        {lk > 0.01 && <g opacity={lk}><Person x={H.lena.x} y={H.lena.y} s={H.lena.s} hair="long" tone="a" happy={0.7 - 1.1 * fail} /></g>}
        {cl > 0.01 && <g opacity={cl}>{[[424, 556, 16], [470, 520, 26]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} fill={c.surface} stroke={c.ink2} strokeWidth={5} />)}<rect x={C.x} y={C.y} width={C.w} height={C.h} rx={120} fill={c.surface} stroke={c.ink2} strokeWidth={6} />
          {p.cards.map((x, i) => { const k = ramp(f, x.at, 16, EASE.overshoot), y = y0 + i * K.step, dx = 130 * out; return k <= 0.01 ? null : <g key={i} opacity={Math.min(1, k)} transform={`translate(${(cx + dx).toFixed(2)} ${y}) scale(${(0.8 + 0.2 * k).toFixed(3)})`}><rect x={-K.w / 2} y={-K.h / 2} width={K.w} height={K.h} rx={22} fill={c.activeSoft} stroke={c.activeHi} strokeWidth={6} /><SvgText x={0} y={3} size={K.size} weight={700} fill={c.ink} halo={false}>{x.text}</SvgText></g>; })}
          <Badge x={(C.x + C.w + N.x) / 2} y={C.y + C.h / 2} is="fail" k={fail} r={48} /></g>}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

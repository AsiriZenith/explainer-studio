// WhenSearch: three reasons to search first: more pages than fit, pages that change all the time, and files that belong to one person only.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { ROUND, lerp } from './flowShared';
import { Padlock } from './formThings';
import { Folder, Person } from './hotelThings';
import { WHEN, whenWindows, type WhenSearchProps } from './searchModel';
import { PagePile, PieceCard } from './searchThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => whenWindows(props as unknown as WhenSearchProps);
const soft = (f: number, at: number, len: number) => ramp(f, at, len, EASE.smooth);

/** the picture of one reason; (0, 0) = the middle of its card, `t` = frames since its word */
const Reason: React.FC<{ sign: WhenSearchProps['cards'][number]['sign']; t: number }> = ({ sign, t }) => {
  const c = usePalette();
  if (sign === 'much') { const h = lerp(60, 400, ramp(t, 4, 60, EASE.swift)), box = 240, over = Math.max(0, h - box); return <g {...ROUND}><PagePile x={-110} base={190} w={220} h={Math.min(h, box)} />{over > 0 && <><PagePile x={-110} base={190 - box} w={220} h={over} edge={c.fail} /><rect x={-122} y={190 - box - over - 8} width={244} height={over + 8} rx={10} fill="none" stroke={c.fail} strokeWidth={7} strokeDasharray="18 13" /></>}<path d={`M -170 ${190 - box} V 206 H 170 V ${190 - box}`} fill="none" stroke={c.claude} strokeWidth={14} /></g>; }
  if (sign === 'change') { const step = 26, i = Math.floor(Math.max(0, t - 8) / step), u = soft(Math.max(0, t - 8) - i * step, 6, 18), turn = t * 2.2; return <g {...ROUND}><PieceCard x={-100} y={-130} w={200} h={262} seed={i + 1} /><g opacity={1 - u} transform={`translate(${(150 * u).toFixed(1)} ${(-60 * u).toFixed(1)}) rotate(${(16 * u).toFixed(1)})`}><PieceCard x={-100} y={-130} w={200} h={262} seed={i} hot={0.6} /></g><g transform={`rotate(${turn.toFixed(1)})`} fill="none" stroke={c.activeHi} strokeWidth={15}>{[0, 180].map((q) => <g key={q} transform={`rotate(${q})`}><path d="M -196 -66 A 207 207 0 0 1 100 -181" /><path d="M 60 -212 L 104 -180 L 64 -142" /></g>)}</g></g>; }
  return <g>{(['a', 'b', 'n'] as const).map((tone, i) => { const x = (i - 1) * 166, k = ramp(t, 2 + 7 * i, 18, EASE.out), shut = soft(t, 34 + 9 * i, 16); return <g key={tone} opacity={k} transform={`translate(0 ${(30 * (1 - k)).toFixed(1)})`}><Person x={x} y={-116} s={0.56} hair={(['long', 'short', 'dev'] as const)[i]} tone={tone} happy={0.7} /><Folder x={x} y={120} w={140} h={120} tone={tone} /><Padlock x={x} y={140} s={0.62} shut={shut} /></g>; })}</g>;
};

export const WhenSearch: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as WhenSearchProps, f = useCurrentFrame(), c = usePalette(), W = WHEN;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {p.cards.map((q, i) => { const x = 96 + i * (W.w + W.gap), base = ramp(f, p.at + 5 * i, 20, EASE.out), k = ramp(f, q.at, 18, EASE.out), next = p.cards[i + 1], hot = k * (next ? 1 - 0.75 * soft(f, next.at, 16) : 1); return <g key={i} opacity={base} transform={`translate(0 ${(30 * (1 - base)).toFixed(2)})`} {...ROUND}><rect x={x} y={W.y} width={W.w} height={W.h} rx={30} fill={mixHex(c.surface, c.activeSoft, 0.6 * hot)} stroke={k > 0.01 ? mixHex(c.structure, c.activeHi, hot) : c.ink3} strokeWidth={7 + 3 * hot} strokeDasharray={k > 0.01 ? undefined : '24 18'} />{k > 0.01 && <g opacity={k}><g transform={`translate(${x + W.w / 2} ${W.y + 288})`}><Reason sign={q.sign} t={f - q.at} /></g><SvgText x={x + W.w / 2} y={W.y + W.h - 68} size={W.size} weight={700} fill={c.ink} halo={false}>{q.name}</SvgText></g>}</g>; })}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

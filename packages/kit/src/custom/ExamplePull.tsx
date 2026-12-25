// ExamplePull: what examples are good for (a format, a tone, a line that is hard to explain), then a magnet: the examples pull the answer to them, and something that nobody meant sticks to it, too.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { creamOf } from './cakeThings';
import { PULL, type ExamplePullProps, type PullTile } from './exampleModel';
import { Apple, Magnet } from './exampleThings';
import { ROUND, bump, lerp } from './flowShared';
import { frameWindows } from './keyModel';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => frameWindows(props);
const soft = (f: number, at: number, len: number) => ramp(f, at, len, EASE.smooth);

/** the picture of one tile, its middle at (0, 0), about 440 wide and 340 high; `t` = frames since it came */
const TileArt: React.FC<{ kind: PullTile; t: number }> = ({ kind, t }) => {
  const c = usePalette(), cream = creamOf(c), k = (i: number, d = 7) => ramp(t, 4 + d * i, 16, EASE.out);
  if (kind === 'format') return <g {...ROUND}><rect x={-190} y={-170} width={380} height={340} rx={18} fill={cream} stroke={c.structure} strokeWidth={6} />{[0, 1, 2, 3].map((i) => <g key={i} opacity={k(i)}><rect x={-160} y={-138 + 74 * i} width={104} height={48} rx={10} fill={c.structure} /><path d={`M -30 ${-114 + 74 * i} h ${[170, 120, 150, 90][i] * k(i)}`} stroke={c.bg[2]} strokeWidth={16} opacity={0.6} /></g>)}</g>;
  if (kind === 'tone') return <g {...ROUND}>{[[-90, -80, 0], [80, 80, 1]].map(([x, y, i]) => <g key={i} opacity={k(i, 14)} transform={`translate(${x} ${y}) scale(${(0.8 + 0.2 * k(i, 14)).toFixed(3)})`}><path d={i ? 'M 60 50 L 96 104 L 16 60 Z' : 'M -60 50 L -96 104 L -16 60 Z'} fill={cream} stroke={c.structure} strokeWidth={6} /><rect x={-130} y={-74} width={260} height={138} rx={46} fill={cream} stroke={c.structure} strokeWidth={6} /><path d="M -34 -26 v 12 M 34 -26 v 12" stroke={c.bg[2]} strokeWidth={15} /><path d={`M -46 14 Q 0 ${lerp(14, 58, k(i + 1, 14))} 46 14`} fill="none" stroke={c.bg[2]} strokeWidth={11} /></g>)}</g>;
  const dots: Array<[number, number, number]> = [[-150, -120, 0], [-70, -140, 0], [-160, -30, 0], [-86, -56, 0], [-20, -96, 0], [-140, 70, 0], [150, 130, 1], [70, 140, 1], [160, 30, 1], [84, 60, 1], [10, 104, 1], [150, -70, 1], [-60, 24, 0], [70, -30, 1], [-60, 140, 1], [60, -140, 0]];
  return <g {...ROUND}>{dots.map(([x, y, b], i) => { const q = ramp(t, 2 + 2 * i, 14, EASE.overshoot); return b ? <rect key={i} x={x - 19 * q} y={y - 19 * q} width={38 * q} height={38 * q} rx={7} fill={c.code.keyword} /> : <circle key={i} cx={x} cy={y} r={21 * q} fill={c.structure} />; })}<path d="M -130 176 C -90 60 -30 96 -4 40 C 24 -20 14 -60 60 -84 C 110 -110 130 -130 140 -178" fill="none" stroke={c.activeHi} strokeWidth={11} strokeDasharray="520" strokeDashoffset={(520 * (1 - ramp(t, 26, 40, EASE.smooth))).toFixed(1)} /></g>;
};

export const ExamplePull: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as ExamplePullProps, f = useCurrentFrame(), c = usePalette(), T = PULL.tile, M = PULL.magnet, A = PULL.answer, cream = creamOf(c);
  const out = soft(f, p.magnet.at - 14, 22), mk = ramp(f, p.magnet.at, 22, EASE.out), ak = ramp(f, p.answer.at, 20, EASE.out), pull = soft(f, p.answer.pullAt, 40), ax = lerp(A.from, A.to, pull), ex = soft(f, p.extra.at, 34);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {out < 0.99 && p.tiles.map((t, i) => { const k = ramp(f, t.at, 20, EASE.out), x = 96 + i * (T.w + T.gap), now = i === p.tiles.length - 1 || f < p.tiles[i + 1].at; return k <= 0.01 ? null : <g key={t.kind} opacity={k * (1 - out)} transform={`translate(0 ${(40 * (1 - k) - 60 * out).toFixed(2)})`}><rect x={x} y={T.y} width={T.w} height={T.h} rx={28} fill={c.surface} stroke={now ? c.active : c.structure} strokeWidth={now ? 9 : 6} /><g transform={`translate(${x + T.w / 2} ${T.y + 262}) scale(1.18)`}><TileArt kind={t.kind} t={f - t.at} /></g><SvgText x={x + T.w / 2} y={T.y + T.h - 66} size={T.size} weight={700} fill={c.ink} halo={false}>{t.text}</SvgText></g>; })}
        {mk > 0.01 && <g><Magnet x={M.x - 120 * (1 - mk)} y={M.y} s={1.16} opacity={mk} pull={mk * (ak > 0.5 ? 1 - 0.7 * pull : 0.5)} f={f} />
          {[0, 1, 2].map((i) => { const k = ramp(f, p.magnet.cardsAt + 8 * i, 18, EASE.overshoot), y = M.y + (i - 1) * 178; return k <= 0.01 ? null : <g key={i} opacity={Math.min(1, k)} transform={`translate(${(M.x - 190 - 90 * (1 - k)).toFixed(2)} ${y}) rotate(${[-4, 0, 4][i]})`}><rect x={-140} y={-72} width={280} height={144} rx={18} fill={cream} stroke={c.structure} strokeWidth={6} /><SvgText x={0} y={-22} size={40} weight={700} fill={c.bg[2]} halo={false}>{p.magnet.cards}</SvgText><path d="M -104 22 h 200 M -104 48 h 130" stroke={c.bg[2]} strokeWidth={11} strokeLinecap="round" opacity={0.45} /></g>; })}</g>}
        {ak > 0.01 && <g opacity={ak} transform={`translate(${ax.toFixed(2)} ${A.y})`}><rect x={-A.w / 2} y={-A.h / 2} width={A.w} height={A.h} rx={30} fill={c.claudeSoft} stroke={c.claude} strokeWidth={8} /><SvgText x={0} y={-A.h / 2 + 62} size={54} weight={700} fill={c.claudeText} halo={false}>{p.answer.name}</SvgText>{[430, 340, 400, 240].map((w, i) => <path key={i} d={`M -220 ${-62 + 72 * i} h ${w}`} stroke={c.ink} strokeWidth={18} strokeLinecap="round" opacity={0.75} />)}</g>}
        {ex > 0.01 && [[-292, -216, 0], [290, -206, 6], [312, 40, 12], [-90, 236, 18], [214, 226, 9]].map(([dx, dy, d], i) => { const e = soft(f, p.extra.at + d, 34), x = lerp([1900, 1960, 1980, 1900, 1960][i], ax + dx, e), y = lerp([120, 330, 560, 900, 760][i], A.y + dy, e), b = 1 + 0.12 * bump(f, p.extra.at + 40 + 4 * i, 30); return <g key={i} transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${b.toFixed(3)})`} opacity={Math.min(1, 3 * e)}><Apple x={0} y={0} s={0.68} /><SvgText x={0} y={8} size={46} weight={700} fill="#ffffff" halo={false}>{p.extra.text}</SvgText></g>; })}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

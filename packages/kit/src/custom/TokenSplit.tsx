// TokenSplit: a sentence, large, that falls apart into its tokens word by word; small blocks for what counts too; then a field of squares: so many words, so many tokens.
// Any language model, so nothing is orange. The split is drawn as an example and says so (`label`).
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { ROUND, lerp } from './flowShared';
import { SPLIT, SPLIT_F, ratioLayout, splitLayout, splitWindows, tokenCount, wordCount, type TokenSplitProps } from './splitModel';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => splitWindows(props as unknown as TokenSplitProps);

export const TokenSplit: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as TokenSplitProps, f = useCurrentFrame(), c = usePalette(), l = splitLayout(p), enter = ramp(f, p.textAt, 18, EASE.out), r = p.ratio, rl = r ? ratioLayout(p) : undefined;
  const last = Math.max(...p.pieces.map((q) => q.at)), open = ramp(f, Math.min(...p.pieces.map((q) => q.at)), SPLIT_F, EASE.smooth), up = r ? ramp(f, r.at - 14, 24, EASE.smooth) : 0, rise = p.extras.length ? ramp(f, p.extras[0].at - 16, 24, EASE.smooth) : up, y = lerp(lerp(SPLIT.alone, SPLIT.y, rise), 236, up), count = p.countAt !== undefined ? ramp(f, p.countAt, 20, EASE.out) : 0;
  const extrasOut = r ? 1 - ramp(f, r.at - 14, 14, EASE.swift) : 1;
  const wordsN = r ? Math.round(r.words * ramp(f, r.at, 40, EASE.smooth)) : 0, tokensN = r ? Math.round(r.tokens * ramp(f, r.tokensAt, 60, EASE.smooth)) : 0, more = r?.more ? ramp(f, r.more.at, 36, EASE.smooth) : 0;
  const X0 = 96 + 340, sq = SPLIT.sq;
  const field = (n: number, yy: number, color: string, keyName: string) => Array.from({ length: n }, (_, i) => <rect key={`${keyName}${i}`} x={X0 + (i % SPLIT.cols) * 30} y={yy + Math.floor(i / SPLIT.cols) * sq} width={24} height={sq - 8} rx={5} fill={color} />);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <g opacity={enter * lerp(1, 0.8, up)} transform={`translate(${lerp(0, 960 * 0.2, up)} ${y}) scale(${lerp(1, 0.8, up)})`}>
          {p.pieces.map((q, i) => {
            const k = ramp(f, q.at, SPLIT_F, EASE.smooth), hot = k * (1 - ramp(f, Math.max(q.at + 34, Math.min(last, q.at + 60)), 24, EASE.out));
            return q.parts.map((_, j) => {
              // the line makes room on the first split, but a word stays one word until its own turn
              const A = l.whole[i].parts, B = l.split[i].parts, a = A[j], b = B[j], end = B[B.length - 1], shift = (B[0].x + end.x + end.w) / 2 - (A[0].x + A[A.length - 1].x + A[A.length - 1].w) / 2;
              const x = lerp(a.x + shift * open, b.x, k), w = lerp(a.w, b.w, k);
              return (
                <g key={`${i}${j}`}>
                  <rect x={x} y={-SPLIT.h / 2} width={w} height={SPLIT.h} rx={16} fill={mixHex(c.soft, c.activeSoft, hot)} stroke={mixHex(c.structure, c.active, hot)} strokeWidth={5} opacity={k} />
                  <SvgText x={x + w / 2} y={2} size={SPLIT.size} weight={700} fill={c.ink} halo={false}>{b.text}</SvgText>
                </g>
              );
            });
          })}
        </g>
        {p.label && <SvgText x={1824} y={92} size={34} weight={600} anchor="end" fill={c.ink2} opacity={enter} halo={false}>{p.label}</SvgText>}
        {count > 0.01 && extrasOut > 0.01 && <SvgText x={960} y={SPLIT.y + 126} size={48} weight={700} fill={c.activeHi} opacity={count * extrasOut} halo={false}>{`${wordCount(p)} words, ${tokenCount(p)} tokens`}</SvgText>}
        {p.extras.map((e, i) => {
          const k = ramp(f, e.at, 16, EASE.out) * extrasOut, n = p.extras.length, x = 960 + (i - (n - 1) / 2) * (SPLIT.extraW + 40), hot = 1 - ramp(f, e.at + 30, 24, EASE.out);
          return k <= 0.01 ? null : (
            <g key={i} opacity={k} transform={`translate(${x} ${SPLIT.extraY + (1 - k) * 24})`}>
              <rect x={-90} y={-70} width={180} height={128} rx={16} fill={mixHex(c.soft, c.activeSoft, hot)} stroke={mixHex(c.structure, c.active, hot)} strokeWidth={5} />
              {e.text === ' ' ? <path d="M -36 6 v 20 h 72 v -20" fill="none" stroke={c.ink} strokeWidth={8} {...ROUND} /> : <SvgText x={0} y={-6} size={76} weight={700} mono fill={c.ink} halo={false}>{e.text}</SvgText>}
              <SvgText x={0} y={98} size={40} weight={600} fill={c.ink2} halo={false}>{e.name}</SvgText>
            </g>
          );
        })}
        {r && rl && ([[r.words, wordsN, rl.yA, rl.hA, r.at, 'words', c.structure, c.ink], [r.tokens, tokensN, rl.yB, rl.hB, r.tokensAt, 'tokens', c.active, c.activeHi]] as const).map(([, n, yy, hh, at, name, color, ink]) => {
          const k = ramp(f, at, 14, EASE.out);
          return k <= 0.01 ? null : (
            <g key={name} opacity={k}>
              <SvgText x={X0 - 40} y={yy + hh / 2 - 34} size={84} weight={700} mono anchor="end" fill={ink} halo={false}>{name === 'tokens' ? `≈${n}` : n}</SvgText>
              <SvgText x={X0 - 40} y={yy + hh / 2 + 32} size={42} weight={600} anchor="end" fill={c.ink2} halo={false}>{name}</SvgText>
              {field(n, yy, color, name)}
            </g>
          );
        })}
        {r?.more && rl && more > 0.01 && (
          <g opacity={Math.min(1, more * 2)}>
            {Array.from({ length: Math.round(SPLIT.moreCols * more) * Math.ceil(r.tokens / SPLIT.cols) }, (_, i) => { const rows = Math.ceil(r.tokens / SPLIT.cols); return <rect key={i} x={X0 + (SPLIT.cols + Math.floor(i / rows)) * 30 + 2} y={rl.yB + (i % rows) * sq + 2} width={20} height={sq - 12} rx={5} fill="none" stroke={c.active} strokeWidth={3} strokeDasharray="7 6" />; })}
            <SvgText x={X0 + (SPLIT.cols + SPLIT.moreCols) * 30} y={rl.yB - 38} size={42} weight={600} anchor="end" fill={c.ink} halo={false}>{r.more.text}</SvgText>
          </g>
        )}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

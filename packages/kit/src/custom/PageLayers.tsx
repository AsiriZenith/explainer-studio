// PageLayers: one page of a PDF comes apart into two layers, its text and its picture. Both go to Claude, both cost tokens. Then a whole book, and only the pages of one chapter are sent.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { ROUND, bump, inOut, lerp } from './flowShared';
import { Bubble, Clerk } from './hotelThings';
import { LAYERS, askLines, bookSpot, pageWindows, type PageLayersProps } from './pictureModel';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => pageWindows(props as unknown as PageLayersProps);

export const PageLayers: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as PageLayersProps, f = useCurrentFrame(), c = usePalette(), S = LAYERS, G = { ...S.page, x: lerp(960 - S.page.w / 2, S.page.x, ramp(f, p.claude.at - 6, 34, EASE.smooth)) }, Y = S.layer, paper = mixHex(c.ink, c.structure, 0.1), dark = c.bg[2], grey = mixHex(paper, dark, 0.34), split = ramp(f, p.splitAt, 40, EASE.smooth), book = p.book ? ramp(f, p.book.at, 24, EASE.smooth) : 0, W = G.w, H = G.h;
  // the parts of a page, in page coordinates
  const text = (col: string) => <><path d={`M 34 54 H ${W * 0.7}`} stroke={col} strokeWidth={18} {...ROUND} /><path d={[104, 134, 164].map((y, i) => `M 34 ${y} h ${(W - 68) * [1, 0.92, 0.6][i]}`).join(' ')} stroke={col} strokeWidth={10} opacity={0.75} {...ROUND} /><path d={[H - 58, H - 30].map((y, i) => `M 34 ${y} h ${(W - 68) * [0.95, 0.5][i]}`).join(' ')} stroke={col} strokeWidth={10} opacity={0.75} {...ROUND} /></>;
  const chart = <><path d={`M 40 200 V 336 H ${W * 0.56}`} fill="none" stroke={dark} strokeWidth={6} {...ROUND} />{[52, 84, 66, 118].map((h, i) => <rect key={i} x={56 + i * 40} y={333 - h} width={28} height={h} rx={3} fill={i === 3 ? c.active : c.structure} />)}</>;
  const table = <g fill="none" stroke={mixHex(dark, paper, 0.25)} strokeWidth={4}><rect x={W * 0.63} y={204} width={W * 0.29} height={132} />{[1, 2, 3].map((i) => <path key={i} d={`M ${W * 0.63} ${204 + 33 * i} h ${W * 0.29}`} />)}<path d={`M ${W * 0.775} 204 v 132`} /></g>, frame = <path d={`M 34 370 h ${W - 68} v 66 h ${68 - W} z`} fill={mixHex(paper, c.structure, 0.3)} />;
  const partBox = { chart: [22, 184, W * 0.58, 170], table: [W * 0.6, 188, W * 0.36, 166], layout: [12, 12, W - 24, H - 24] } as const, z = Y.w / W, claude = ramp(f, p.claude.at, 18, EASE.out);
  const sheet = (i: 0 | 1) => { const l = p.layers[i], x = lerp(G.x, Y.x[i], split), y = lerp(G.y + (i ? 10 : 0), Y.y, split), s = lerp(1, z, split), hot = bump(f, l.at, 46), pay = p.pay ? ramp(f, p.pay.at, 30, EASE.smooth) : 0, read = i === 0 ? ramp(f, p.readAt, 46, EASE.linear) : 0; return (
    <g key={i} opacity={split < 0.02 ? 0 : 1} transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${s.toFixed(5)})`}>
      <rect x={0} y={0} width={W} height={H} rx={12} fill={i ? paper : mixHex(c.surface, c.structure, 0.12)} stroke={mixHex(c.structure, c.activeHi, Math.max(hot, 0.7 * pay))} strokeWidth={8 + 5 * hot} />
      {i === 0 ? <>{text(c.ink)}{[196, 226, 256, 286, 316].map((q, j) => <path key={q} d={`M 34 ${q} h ${(W - 68) * [0.8, 0.94, 0.7, 0.88, 0.5][j]}`} stroke={c.ink} strokeWidth={10} opacity={0.75} {...ROUND} />)}{[360, 390, 420].map((q, j) => <path key={q} d={`M 34 ${q} h ${(W - 68) * [0.9, 0.76, 0.96][j]}`} stroke={c.ink} strokeWidth={10} opacity={0.75} {...ROUND} />)}{read > 0 && read < 1 && <rect x={14} y={20 + (H - 80) * read} width={W - 28} height={44} rx={10} fill={c.claude} opacity={0.5} />}</>
        : <>{text(grey)}{chart}{table}{frame}{p.parts.map((q, j) => { const nx = p.parts[j + 1], k = inOut(f, q.at, nx ? nx.at : q.at + 44), b = partBox[q.part]; return k <= 0.01 ? null : <rect key={j} x={b[0]} y={b[1]} width={b[2]} height={b[3]} rx={12} fill={c.active} fillOpacity={q.part === 'layout' ? 0.08 : 0.22} stroke={mixHex(c.active, dark, 0.25)} strokeWidth={9} opacity={k} />; })}</>}
    </g>); };
  const K = p.book, B = S.book;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {(() => { const k = ramp(f, p.type.at, 16, EASE.out), sw = ramp(f, p.type.swap, 18, EASE.smooth), x = S.page.x, cw = S.code.size * 0.6, hot = bump(f, p.type.swap, 50); return <g opacity={k}><rect x={x} y={S.code.y} width={cw * 24 + 60} height={S.code.h} rx={20} fill={mixHex(c.surface, c.activeSoft, hot)} stroke={mixHex(c.structure, c.activeHi, hot)} strokeWidth={5} /><SvgText x={x + 30} y={S.code.y + S.code.h / 2 + 1} size={S.code.size} weight={600} anchor="start" mono fill={c.ink} halo={false}>"type":</SvgText><SvgText x={x + 30 + cw * 8} y={S.code.y + S.code.h / 2 + 1 - 22 * sw} size={S.code.size} weight={700} anchor="start" mono fill={c.code.string} opacity={1 - sw} halo={false}>{`"${p.type.from}"`}</SvgText><SvgText x={x + 30 + cw * 8} y={S.code.y + S.code.h / 2 + 1 + 22 * (1 - sw)} size={S.code.size} weight={700} anchor="start" mono fill={c.activeHi} opacity={sw} halo={false}>{`"${p.type.to}"`}</SvgText></g>; })()}
        <g opacity={claude}><Clerk x={S.claude.x} y={S.claude.y} s={S.claude.s} m={1} look={-1} /><SvgText x={S.claude.x} y={S.claude.y + 346} size={48} weight={700} fill={c.claudeText} halo={false}>{p.claude.name}</SvgText></g>
        {book < 0.99 && <g opacity={1 - book} transform={`translate(${(-60 * book).toFixed(2)} 0)`}>
          {(() => { const k = ramp(f, p.page.at, 18, EASE.out); return <g opacity={k * (1 - 0.45 * split)} transform={`translate(${G.x} ${(G.y + (1 - k) * 30).toFixed(2)})`}><rect width={W} height={H} rx={12} fill={paper} stroke={mixHex(paper, dark, 0.5)} strokeWidth={6} />{text(grey)}{chart}{table}{frame}<SvgText x={W / 2} y={H + 44} size={42} weight={700} fill={c.ink} halo={false}>{p.page.name}</SvgText></g>; })()}
          {split > 0.6 && <path d={`M ${G.x + W + 20} ${Y.y + 205} H ${Y.x[0] - 24} M ${Y.x[1] + Y.w + 24} ${Y.y + 205} H ${S.claude.x - 170}`} stroke={c.active} strokeWidth={8} strokeDasharray="20 16" strokeDashoffset={-f * 1.4} opacity={0.8 * ramp(split, 0.6, 0.4, EASE.linear)} />}
          {sheet(0)}{sheet(1)}
          {p.layers.map((l, i) => { const x = Y.x[i] + Y.w / 2, k = ramp(f, l.at, 16, EASE.out), q = ramp(f, l.cost.at, 34, EASE.smooth), top = Math.max(p.layers[0].max, p.layers[1].max), full = S.cost.bar * (l.max / top); return <g key={i}><SvgText x={x} y={Y.y + z * H + 46} size={46} weight={700} fill={c.ink} opacity={k} halo={false}>{l.name}</SvgText>{q > 0.01 && <g opacity={Math.min(1, 3 * q)}><rect x={x - S.cost.bar / 2} y={S.cost.y + 26} width={S.cost.bar} height={34} rx={10} fill={c.surface} stroke={c.structure} strokeWidth={4} /><rect x={x - S.cost.bar / 2 + 5} y={S.cost.y + 31} width={(full - 10) * q} height={24} rx={6} fill={c.active} /><SvgText x={x} y={S.cost.y + 92} size={S.cost.size} weight={700} fill={c.ink} halo={false}>{l.cost.text}</SvgText></g>}</g>; })}
        </g>}
        {K && book > 0.01 && <g opacity={book}>
          {Array.from({ length: K.pages }, (_, i) => { const a = ramp(f, K.at + 4 + i * 0.8, 14, EASE.out), kept = i + 1 >= K.keep[0] && i + 1 <= K.keep[1], hot = kept ? ramp(f, K.keepAt, 16, EASE.out) : 0, dim = kept ? 0 : ramp(f, K.keepAt, 20, EASE.out), go = kept ? ramp(f, K.goAt + (i + 1 - K.keep[0]) * 6, 34, EASE.smooth) : 0, q = bookSpot(i), x = lerp(q.x, S.claude.x - 140 + ((i + 1 - K.keep[0]) % 3) * 98, go), y = lerp(q.y - 12 * hot, S.claude.y + 70 + Math.floor((i + 1 - K.keep[0]) / 3) * (B.h + 10), go); return <g key={i} opacity={a * (1 - 0.72 * dim)} transform={`translate(${x.toFixed(2)} ${y.toFixed(2)})`}><rect width={B.w} height={B.h} rx={7} fill={mixHex(paper, c.active, 0.35 * hot)} stroke={hot > 0.3 ? c.activeHi : mixHex(paper, dark, 0.5)} strokeWidth={3 + 4 * hot} /><SvgText x={B.w / 2} y={B.h / 2} size={36} weight={700} fill={dark} halo={false}>{i + 1}</SvgText></g>; })}
          {(() => { const last = bookSpot(K.pages - 1), k = ramp(f, K.keepAt + 6, 14, EASE.out); return <SvgText x={B.x} y={last.y + B.h + 62} size={46} weight={700} anchor="start" fill={c.activeHi} opacity={k} halo={false}>{K.name}</SvgText>; })()}
        </g>}
        {p.ask && (() => { const k = inOut(f, p.ask.at, p.ask.until), l = askLines(p.ask.text), h = l.length * 52 + 40; return <Bubble x={S.ask.x} y={S.ask.y - 30} w={500} h={h} k={k} lines={l} size={S.ask.size} line={52} by="guest" tone="n" />; })()}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

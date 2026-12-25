// WhenToSend: two steps with many threads between them become one desk; two helpers pull at the same page until it tears; then three signs say when a helper is the right choice.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { LoosePage, PagePile60, ReportCard, RunBot } from './errandThings';
import { GROUND, WHEN, whenWindows, type WhenToSendProps } from './errandModel';
import { creamOf } from './cakeThings';
import { ROUND, bump, inOut, lerp } from './flowShared';
import { Badge } from './hotelThings';
import { deskTop } from './newsModel';
import { NewsDesk, NewsRoom, Plate } from './newsThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => whenWindows(props as unknown as WhenToSendProps);

export const WhenToSend: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as WhenToSendProps, f = useCurrentFrame(), c = usePalette(), on = (at: number | undefined, len = 16) => (at === undefined ? 0 : ramp(f, at, len, EASE.out)), hot = (at: number | undefined, len = 46) => (at === undefined ? 0 : bump(f, at, len));
  const G = WHEN, S = p.steps, Q = p.page, B = G.board, top = deskTop(G.s), one = ramp(f, S.togetherAt, 26, EASE.smooth), a = on(S.at) * (1 - on(S.until, 12)), x1 = lerp(G.xs[0], 960, one), x2 = lerp(G.xs[1], 960, one), b = on(Q.at) * (1 - on(Q.until, 12)), pull = ramp(f, Q.pullAt, Q.tearAt - Q.pullAt, EASE.smooth), tear = on(Q.tearAt, 12), tug = 10 * Math.sin(f / 3.4) * pull * (1 - tear), gap = 74 * tear, w = G.page.w / 2, h = G.page.h, zig = [0, 1, 2, 3, 4, 5, 6].map((i) => ({ x: i % 2 ? 20 : -20, y: -h / 2 + (h * i) / 6 }));
  const half = (left: boolean) => { const d = left ? -1 : 1, edge = zig.map((z) => `L ${z.x} ${z.y.toFixed(1)}`); return <g transform={`translate(${(G.page.x + tug + d * gap).toFixed(1)} ${G.page.y}) rotate(${(d * 5 * tear).toFixed(2)})`} {...ROUND}><path d={`M ${d * w} ${-h / 2} ${edge.join(' ')} L ${d * w} ${h / 2} Z`} fill={creamOf(c)} stroke={tear > 0.4 ? c.fail : c.structure} strokeWidth={7} strokeDasharray={tear > 0.4 ? '20 14' : undefined} />{[0, 1, 2].map((i) => <path key={i} d={`M ${left ? -w + 30 : 44} ${-26 + i * 54} h ${w - 84 - 22 * (i % 2)}`} stroke={c.bg[2]} strokeWidth={13} opacity={0.4} />)}</g>; };
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <NewsRoom f={f} id="when" windows={[{ x: 96, w: 560 }, { x: 1264, w: 560 }]} y={150} h={230} dim={on(p.signsAt)} />
        {/* step two needs every detail of step one */}
        {a > 0.01 && <g opacity={a}>
          <NewsDesk x={x2} s={G.s} w={G.w} who={1} claude={1} look={-0.8} opacity={1 - on(S.togetherAt + 14, 12)} hot={hot(S.at + 10, 50)} name={<Plate x={x2} s={G.s} text={S.names[1]} k={1 - one} />} /><NewsDesk x={x1} s={G.s} w={G.w} who={2} claude={1} look={0.8 * (1 - one)} hot={Math.max(hot(S.at, 50), hot(S.togetherAt + 20, 50))} ok={on(S.okAt)} name={<><Plate x={x1} s={G.s} text={S.names[0]} k={1 - one} /><Plate x={x1} s={G.s} text={S.both} k={on(S.togetherAt + 18)} color={c.activeHi} /></>} />
          {Array.from({ length: 7 }, (_, i) => { const k = ramp(f, S.threadsAt + 4 * i, 16, EASE.smooth), xa = x1 + 200, xb = x2 - 200, y0 = top - 250 + i * 38; return one > 0.6 ? null : <g key={i} opacity={(1 - one) * Math.min(1, 3 * k)}><path d={`M ${xa} ${y0} C ${lerp(xa, xb, 0.35)} ${y0 - 60 + 20 * i} ${lerp(xa, xb, 0.65)} ${y0 + 50 - 14 * i} ${xb} ${y0}`} fill="none" stroke={mixHex(c.active, c.structure, (i % 3) / 3)} strokeWidth={7} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - k} {...ROUND} /><circle cx={xb} cy={y0} r={10} fill={c.activeHi} opacity={k > 0.95 ? 1 : 0} /></g>; })}
          <Badge x={x1 + G.w * G.s * 0.5 - 6} y={top} is="ok" k={on(S.okAt)} r={46} /></g>}
        {/* two helpers, one page */}
        {b > 0.01 && <g opacity={b}><RunBot x={G.page.x - 430 + tug - 40 * tear} y={GROUND + 4} s={1.06} look={1} lean={-7 * pull * (1 - tear)} worry={tear} /><RunBot x={G.page.x + 430 + tug + 40 * tear} y={GROUND + 4} s={1.06} look={-1} lean={7 * pull * (1 - tear)} worry={tear} />{half(true)}{half(false)}<g opacity={1 - tear}><rect x={G.page.x + tug - w + 22} y={G.page.y - h / 2 + 18} width={2 * w - 44} height={74} rx={10} fill={creamOf(c)} /><SvgText x={G.page.x + tug} y={G.page.y - h / 2 + 56} size={44} weight={750} mono fill={c.bg[2]} halo={false}>{Q.name}</SvgText></g>
          {[-1, 1].map((d) => <path key={d} d={`M ${G.page.x + d * 318 + tug + d * 40 * tear} 620 Q ${G.page.x + d * 290 + tug} 540 ${G.page.x + d * (w + 4) + tug + d * gap} 480`} fill="none" stroke={c.claude} strokeWidth={24} {...ROUND} />)}<Badge x={G.page.x} y={G.page.y - h / 2 - 20} is="fail" k={tear} r={52} /></g>}
        {/* the right time */}
        {p.signs.map((k, i) => { const x = B.xs[i], stand = ramp(f, p.signsAt + 5 * i, 20, EASE.out), z = on(k.at), g = hot(k.at, 60), cy = B.y + 160; return stand <= 0.01 ? null : <g key={i} opacity={stand} transform={`translate(0 ${(70 * (1 - stand)).toFixed(1)})`} {...ROUND}><path d={`M ${x} ${B.y + B.h} V ${GROUND}`} stroke={mixHex(c.structure, c.ink, 0.25)} strokeWidth={24} /><rect x={x - B.w / 2} y={B.y} width={B.w} height={B.h} rx={30} fill={mixHex(c.surface, c.active, 0.14 * z)} stroke={mixHex(z > 0.5 ? c.active : c.structure, c.activeHi, g)} strokeWidth={8 + 3 * g} />
          <g opacity={0.35 + 0.65 * z}>{k.icon === 'pages' ? <><PagePile60 x={x} y={B.y + 262} n={lerp(4, 30, ramp(f, k.at, 26, EASE.smooth))} step={6} w={200} /></> : k.icon === 'alone' ? <RunBot x={x} y={B.y + 276} s={0.56} look={0.7 * Math.sin(f / 18) * z} /> : <><LoosePage x={x - 116 + 40 * z} y={cy} s={1} turn={-10} opacity={1 - 0.65 * z} /><ReportCard x={x + 40 * z} y={cy} s={1.2} hot={g} /></>}</g>
          <SvgText x={x} y={B.y + 336} size={G.size} weight={750} fill={mixHex(c.ink2, c.ink, z)} halo={false}>{k.text}</SvgText><Badge x={x + B.w / 2 - 8} y={B.y + 8} is="ok" k={z} r={46} /></g>; })}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

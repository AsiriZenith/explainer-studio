// ShrinkPicture: a function makes a picture much smaller before it is sent. The small copy is measured from the same drawing, so the lens shows what is really left of the number. Then the reply, a guess.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { ROUND, bump, lerp } from './flowShared';
import { Badge } from './hotelThings';
import { TOTAL, signs, tilesOf, totalBox, visualTokens } from './pictureArt';
import { SHRINK, shrinkWindows, thousands, type ShrinkPictureProps } from './pictureModel';
import { CellArt, Frame, Lens, SharpArt, TileLines } from './pictureThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => shrinkWindows(props as unknown as ShrinkPictureProps);

export const ShrinkPicture: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as ShrinkPictureProps, f = useCurrentFrame(), c = usePalette(), P = SHRINK.photo, L = SHRINK.lens, Q = SHRINK.press, A = SHRINK.reply, on = ramp(f, p.at, 18, EASE.out), go = ramp(f, p.press.go, 40, EASE.smooth), big = ramp(f, p.grid, 34, EASE.smooth), scale = lerp(lerp(1, p.small / p.full, go), 1, big), s = P.s * scale, x = P.x + (P.s - s) / 2, y = P.y + (P.s - s) / 2, tiny = go > 0.55, n = tilesOf(p.small);
  const lk = ramp(f, p.lens.at, 18, EASE.out), tb = totalBox(p.picture.total), box = { x: tb.x - 0.012, y: tb.y - 0.009, w: tb.w + 0.024, h: tb.h + 0.018 }, soft = ramp(f, p.press.go + 14, 20, EASE.linear), first = { x: tb.x - 0.005, w: 0.6 * TOTAL.h + 0.01 }, mark = ramp(f, p.lens.mark, 16, EASE.out), wrong = ramp(f, p.lens.wrong.at, 18, EASE.out) * (0.72 + 0.28 * Math.cos((f - p.lens.wrong.at) / 9));
  const pk = ramp(f, p.press.at, 18, EASE.out), rk = ramp(f, p.reply.at, 18, EASE.out), bad = ramp(f, p.reply.bad, 14, EASE.out), jaw = pk * (1 - ramp(f, p.press.go + 44, 16, EASE.swift)), gap = lerp(24, 8, ramp(f, p.press.go - 10, 14, EASE.smooth)), jw = Math.max(150, s * 0.7);
  const label = big > 0.5 && f >= p.countAt ? `${n} × ${n} = ${thousands(visualTokens(p.small))} tiles` : f >= p.sizeAt ? `${p.small} × ${p.small} pixels` : f < p.press.at ? `${thousands(p.full)} × ${thousands(p.full)} pixels` : '', hot = Math.max(bump(f, p.sizeAt, 40), bump(f, p.countAt, 40));
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {go > 0.02 && big < 0.98 && <g transform={`translate(${P.x} ${P.y})`} opacity={go * (1 - big)}><Frame s={P.s} color={c.ink3} w={4} dash /></g>}
        <g opacity={on} transform={`translate(${x.toFixed(2)} ${(y + (1 - on) * 30).toFixed(2)})`}>
          <g transform={`scale(${scale.toFixed(5)})`}>{!tiny ? <SharpArt picture={p.picture} s={P.s} id="shrinkArt" /> : <CellArt picture={p.picture} s={P.s} n={p.small} />}</g>
          <TileLines px={p.small} s={s} cols={big > 0.98 ? ramp(f, p.grid + 34, 26, EASE.linear) * n : 0} color={c.activeHi} w={5} opacity={0.95} /><Frame s={s} color={c.ink2} w={lerp(6, 4, go * (1 - big))} />
        </g>
        {jaw > 0.01 && [-1, 1].map((d) => <g key={d} opacity={jaw} transform={`translate(${P.x + P.s / 2} ${(P.y + P.s / 2 + d * (s / 2 + gap + 16)).toFixed(2)})`}><rect x={-jw / 2} y={-15} width={jw} height={30} rx={8} fill={mixHex(c.structure, c.bg[2], 0.25)} stroke={c.ink} strokeWidth={5} /><path d={`M 0 ${d * 15} v ${d * 0} `} fill="none" stroke={c.activeHi} strokeWidth={6} {...ROUND} opacity={P.s / 2 + 60 > s / 2 + gap + 60 ? 1 : 0} /></g>)}
        {label && <SvgText x={P.x + P.s / 2} y={P.y + P.s + 54} size={SHRINK.label + 5 * hot} weight={700} fill={mixHex(c.ink, c.activeHi, hot)} opacity={on} halo={false}>{label}</SvgText>}
        {lk > 0.01 && <g opacity={lk}>
          {(() => { const a = { x: x + box.x * s, y: y + box.y * s, w: box.w * s, h: box.h * s }; return <g stroke={c.structure} fill="none" strokeWidth={4}><rect x={a.x} y={a.y} width={a.w} height={a.h} rx={4} stroke={c.activeHi} /><path d={`M ${a.x + a.w} ${a.y} L ${L.x} ${L.y + 24} M ${a.x + a.w} ${a.y + a.h} L ${L.x} ${L.y + L.h - 24}`} opacity={0.6} /></g>; })()}
          <rect x={L.x} y={L.y} width={L.w} height={L.h} rx={24} fill={c.surface} />
          <Lens x={L.x} y={L.y} w={L.w} h={L.h} box={box} id="shrinkLens">{(z) => <>
            {soft < 1 && <SharpArt picture={p.picture} s={z} id="shrinkLensArt" />}{soft > 0 && <g opacity={soft}><CellArt picture={p.picture} s={z} n={p.small} /></g>}
            {mark > 0.01 && <rect x={first.x * z} y={(tb.y - 0.0055) * z} width={first.w * z} height={(tb.h + 0.011) * z} rx={16} fill="none" stroke={c.activeHi} strokeWidth={9} opacity={mark} />}
            {p.lens.wrong.at <= f && signs(p.lens.wrong.text, tb.x, tb.y, tb.h, 0.0045).map((q, i) => q.k === 'line' && <polyline key={i} points={q.p.map(([a, b]) => `${a * z},${b * z}`).join(' ')} fill="none" stroke={c.fail} strokeWidth={q.w * z} opacity={wrong} {...ROUND} />)}
          </>}</Lens>
          <rect x={L.x} y={L.y} width={L.w} height={L.h} rx={24} fill="none" stroke={c.structure} strokeWidth={6} />
        </g>}
        {pk > 0.01 && rk < 0.99 && <g opacity={pk * (1 - rk)} transform={`translate(0 ${((1 - pk) * 24).toFixed(2)})`}><rect x={Q.x} y={Q.y} width={Q.w} height={Q.h} rx={24} fill={mixHex(c.surface, c.activeSoft, bump(f, p.press.go, 50))} stroke={mixHex(c.structure, c.activeHi, bump(f, p.press.go, 50))} strokeWidth={6} /><SvgText x={Q.x + 40} y={Q.y + Q.h / 2 + 1} size={48} weight={700} anchor="start" mono fill={c.ink} halo={false}>{p.press.name}</SvgText>{p.press.gist && <SvgText x={Q.x + Q.w - 40} y={Q.y + Q.h / 2 + 1} size={40} weight={600} anchor="end" fill={c.ink2} opacity={ramp(f, p.press.gist.at, 14, EASE.out)} halo={false}>{p.press.gist.text}</SvgText>}</g>}
        {rk > 0.01 && <g opacity={rk} transform={`translate(0 ${((1 - rk) * 24).toFixed(2)})`}><rect x={A.x} y={A.y} width={A.w} height={A.h} rx={28} fill={c.claudeSoft} stroke={bad > 0.5 ? c.fail : c.claude} strokeWidth={6} strokeDasharray={bad > 0.5 ? '20 14' : undefined} /><SvgText x={A.x + 48} y={A.y + 62} size={42} weight={700} anchor="start" fill={c.claudeText} halo={false}>Claude</SvgText><SvgText x={A.x + 48} y={A.y + 150} size={110} weight={700} anchor="start" fill={c.ink} halo={false}>{p.reply.text}</SvgText><SvgText x={A.x + A.w - 48} y={A.y + 154} size={40} weight={600} anchor="end" fill={c.ink2} halo={false}>{p.reply.note}</SvgText><Badge x={A.x + A.w - 8} y={A.y + 6} is="fail" k={bad} r={40} /></g>}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

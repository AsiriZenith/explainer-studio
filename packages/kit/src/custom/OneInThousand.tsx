// OneInThousand: a thousand answers as dots, one of them is wrong. If that is only annoying, Claude may decide; if it is costly, a line of code has to.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { wrapInter } from '../theme/textWidth';
import { THOUSAND, dotAt, riskWindows, type OneInThousandProps } from './bankModel';
import { CodeBot, DutySign } from './bankThings';
import { mixHex } from './color';
import { Cross, bump, lerp } from './flowShared';
import { Face } from './deskThings';
import { Clerk } from './hotelThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => riskWindows(props as unknown as OneInThousandProps);

export const OneInThousand: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as OneInThousandProps, f = useCurrentFrame(), c = usePalette(), O = THOUSAND, L = O.lane, F = O.figure, T = O.tile, shown = 1000 * ramp(f, p.at, p.over, EASE.smooth), wk = ramp(f, p.wrongAt, 18, EASE.out), d0 = dotAt(O.wrong);
  const mk = ramp(f, p.mild.at, 18, EASE.out), hk = ramp(f, p.hard.at, 18, EASE.out), mw = ramp(f, p.mild.whoAt, 18, EASE.out), hw = ramp(f, p.hard.whoAt, 18, EASE.out), toA = ramp(f, p.mild.at, 26, EASE.smooth), toB = ramp(f, p.hard.at, 26, EASE.smooth), a = { x: L.x, y: L.y[0] + L.h / 2 }, b = { x: L.x, y: L.y[1] + L.h / 2 }, wx = lerp(lerp(d0.x, a.x, toA), b.x, toB), wy = lerp(lerp(d0.y, a.y, toA), b.y, toB), wr = lerp(O.r, 34, wk);
  const good = mixHex(c.active, c.bg[2], 0.42), rows = Array.from({ length: O.rows }, (_, r) => { const n = Math.min(O.cols, Math.max(0, Math.ceil(shown - r * O.cols))); return Array.from({ length: n }, (_x, k) => r * O.cols + k); });
  const lane = (i: 0 | 1, k: number, edge: string, w: number, who: string, fig: React.ReactNode, body: React.ReactNode) => k <= 0.01 ? null : <g opacity={k} transform={`translate(${((1 - k) * 40).toFixed(2)} 0)`}><rect x={L.x} y={L.y[i]} width={L.w} height={L.h} rx={30} fill={mixHex(c.surface, edge, 0.06 + 0.08 * w)} stroke={mixHex(c.structure, edge, w)} strokeWidth={6} />{body}<g opacity={w} transform={`translate(${((1 - w) * 30).toFixed(2)} 0)`}>{fig}<SvgText x={F.x} y={L.y[i] + L.h - 38} size={F.name} weight={700} fill={i ? c.activeHi : c.claudeText} halo={false}>{who}</SvgText></g></g>;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {rows.map((r, i) => <g key={i}>{r.map((k) => { const d = dotAt(k); return k === O.wrong && wk > 0 ? null : <circle key={k} cx={d.x} cy={d.y} r={O.r} fill={good} opacity={1 - 0.45 * wk} />; })}</g>)}
        {wk > 0 && <circle cx={d0.x} cy={d0.y} r={O.r + 3} fill="none" stroke={c.fail} strokeWidth={4} opacity={toA} />}
        <SvgText x={O.x + (O.cols - 1) * O.d / 2} y={O.say.y} size={O.say.size} weight={700} fill={c.ink} opacity={ramp(f, p.at + 6, 16, EASE.out)} halo={false}>{p.say}</SvgText>
        {lane(0, mk, c.claude, mw, p.mild.who, <Clerk x={F.x} y={L.y[0] + F.dy - 4} s={F.s} m={1} />, <><Face x={L.x + 142} y={L.y[0] + 122} s={0.86} happy={0.12} />{wrapInter(p.mild.text, O.mild, 330, 700).map((l, i, all) => <SvgText key={i} x={L.x + 270} y={L.y[0] + L.h / 2 + (i - (all.length - 1) / 2) * 62} size={O.mild} weight={700} anchor="start" fill={c.ink} halo={false}>{l}</SvgText>)}</>)}
        {lane(1, hk, c.active, hw, p.hard.who, <CodeBot x={F.x} y={L.y[1] + F.dy - 4} s={F.s} hot={bump(f, p.hard.whoAt, 60)} />, <>{p.hard.items.map((x, i) => { const k = ramp(f, x.at, 16, EASE.out), tx = T.x + 32 + i * (T.w + T.gap), ty = L.y[1] + (L.h - T.h) / 2; return k <= 0.01 ? null : <g key={i} opacity={k} transform={`translate(0 ${((1 - k) * 20).toFixed(2)})`}><rect x={tx} y={ty} width={T.w} height={T.h} rx={22} fill={mixHex(c.surface, c.fail, 0.12)} stroke={c.fail} strokeWidth={5} strokeDasharray="16 12" /><DutySign x={tx + T.w / 2} y={ty + 74} icon={x.icon} s={1.3} />{wrapInter(x.text, T.size, T.w - 12, 700).map((l, j) => <SvgText key={j} x={tx + T.w / 2} y={ty + 160 + j * 44} size={T.size} weight={700} fill={c.ink} halo={false}>{l}</SvgText>)}</g>; })}</>)}
        {wk > 0 && <g transform={`translate(${wx.toFixed(2)} ${wy.toFixed(2)})`}><circle r={wr} fill={c.bg[2]} stroke={c.fail} strokeWidth={6} strokeDasharray="12 9" /><Cross x={0} y={0} s={1.1 * wk} w={8} /></g>}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

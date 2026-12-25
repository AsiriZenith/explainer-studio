// CiteLimits: two things to know. A real quote can be read wrongly, so a person looks at it. And two settings do not go into the same request: an error comes back.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { interWidth } from '../theme/textWidth';
import { usePalette } from '../theme/palette';
import { creamOf } from './cakeThings';
import { mixHex } from './color';
import { ROUND, bump, lerp } from './flowShared';
import { LIMITS, type CiteLimitsProps } from './groundModel';
import { NoDot, QuoteSlip } from './groundThings';
import { Badge, Bubble, Person } from './hotelThings';
import { frameWindows } from './keyModel';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => frameWindows(props, 30);
const soft = (f: number, at: number, len: number) => ramp(f, at, len, EASE.smooth);

export const CiteLimits: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as CiteLimitsProps, f = useCurrentFrame(), c = usePalette(), L = LIMITS, O = L.one, T = L.two, Q = p.quote, M = p.claim, R = p.pair, dark = c.bg[2];
  const k = ramp(f, p.at, 18, EASE.out), mid = lerp(960 - O.x - O.w / 2, 0, soft(f, R.at - 12, 30)), qk = ramp(f, Q.at, 18, EASE.out), mk = ramp(f, M.at, 18, EASE.out), bad = ramp(f, M.failAt, 14, EASE.overshoot), pk = soft(f, p.person.at, 26), find = soft(f, p.person.findAt, 24), rk = ramp(f, R.at, 18, EASE.out), bk = ramp(f, R.bAt, 18, EASE.out), xk = ramp(f, R.boxAt, 18, EASE.out), meet = soft(f, R.meetAt, 26), err = ramp(f, R.failAt, 16, EASE.overshoot);
  const mx = O.x + 40 + 36 + interWidth(`“${Q.text.slice(0, Q.text.indexOf(Q.missed))}`, L.quote.size, 700), mw = interWidth(Q.missed, L.quote.size, 700), px = O.x + L.person.x, py = L.person.floor - 190 * L.person.s, cx = T.x + T.w / 2;
  const chip = (x: number, y: number, t: string, o: number, tone: string) => o <= 0.01 ? null : <g opacity={o} {...ROUND}><rect x={x - L.chip.w / 2} y={y - L.chip.h / 2} width={L.chip.w} height={L.chip.h} rx={22} fill={mixHex(tone, dark, 0.62)} stroke={err > 0.5 ? c.ink3 : tone} strokeWidth={7} /><SvgText x={x} y={y + 3} size={L.chip.size} weight={700} fill={c.ink} halo={false}>{t}</SvgText></g>;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <g transform={`translate(${mid.toFixed(2)} 0)`} opacity={k}>
          <rect x={O.x} y={L.y} width={O.w} height={L.h} rx={28} fill={c.surface} stroke={c.structure} strokeWidth={6} /><NoDot x={O.x + 66} y={L.y + L.head.y} no={1} r={36} hot={1 - 0.6 * rk} />
          <SvgText x={O.x + 124} y={L.y + L.head.y + 3} size={L.head.size} weight={700} anchor="start" fill={c.ink} opacity={qk} halo={false}>{Q.name}</SvgText>
          <QuoteSlip x={O.x + 40} y={L.quote.y} w={O.w - 80} h={L.quote.h} text={Q.text} size={L.quote.size} opacity={qk} hot={bump(f, Q.at, 50)} />
          {find > 0.01 && <path d={`M ${mx} ${L.quote.y + 116} h ${mw * find}`} stroke={c.active} strokeWidth={14} {...ROUND} />}
          <g opacity={mk} transform={`translate(0 ${(-30 * (1 - mk)).toFixed(2)})`} {...ROUND}><path d={`M ${O.x + 110} ${L.quote.y + L.quote.h + 6} V ${L.claim.y - 6}`} stroke={c.active} strokeWidth={9} /><rect x={O.x + 40} y={L.claim.y} width={O.w - 80} height={L.claim.h} rx={24} fill={c.claudeSoft} stroke={bad > 0.5 ? c.fail : c.claude} strokeWidth={7} strokeDasharray={bad > 0.5 ? '20 14' : undefined} /><SvgText x={O.x + 80} y={L.claim.y + L.claim.h / 2 + 3} size={L.claim.size} weight={700} anchor="start" fill={c.ink} halo={false}>{M.text}</SvgText></g>
          <Badge x={O.x + O.w - 46} y={L.claim.y + 4} is="fail" k={bad} r={46} />
          {/* a person with a magnifying glass */}
          {pk > 0.01 && <g opacity={pk}><Bubble x={O.x + L.bubble.x} y={L.bubble.y} w={L.bubble.w} h={L.bubble.h} k={ramp(f, p.person.findAt + 18, 16, EASE.overshoot)} lines={[`${Q.missed}!`]} size={L.bubble.size} line={60} by="guest" tone="a" tail={{ x: px + 104, y: py + 96 }} /><Person x={px - 120 * (1 - pk)} y={py} s={L.person.s} hair="long" tone="a" happy={0.7} />{(() => { const gx = lerp(px + 190, mx + mw / 2, find), gy = lerp(py + 40, L.quote.y + L.quote.h / 2, find); return <g transform={`translate(${gx.toFixed(1)} ${gy.toFixed(1)})`} fill="none" {...ROUND}><path d="M 62 62 L 126 132" stroke={c.ink} strokeWidth={24} /><circle r={86} fill={c.active} fillOpacity={0.14} stroke={c.activeHi} strokeWidth={14} /></g>; })()}</g>}
        </g>
        {rk > 0.01 && <g opacity={rk} transform={`translate(${(60 * (1 - rk)).toFixed(2)} 0)`}><rect x={T.x} y={L.y} width={T.w} height={L.h} rx={28} fill={c.surface} stroke={c.structure} strokeWidth={6} />
          <NoDot x={T.x + 66} y={L.y + L.head.y} no={2} r={36} hot={1} /><SvgText x={T.x + 124} y={L.y + L.head.y + 3} size={L.head.size} weight={700} anchor="start" fill={c.ink} halo={false}>{R.name}</SvgText>
          {xk > 0.01 && <g opacity={xk} {...ROUND}><rect x={T.x + 44} y={L.box.y} width={T.w - 88} height={L.box.h} rx={26} fill={dark} stroke={err > 0.5 ? c.fail : mixHex(c.structure, c.active, meet)} strokeWidth={8} strokeDasharray={err > 0.5 ? '24 17' : undefined} /><SvgText x={cx} y={L.box.y + 70} size={54} weight={700} fill={c.ink} halo={false}>{R.box}</SvgText></g>}
          {chip(lerp(cx - 192, cx - 179, meet), L.box.y + 250, R.a, rk, c.active)}{chip(lerp(cx + 192 + 70 * (1 - bk), cx + 179, meet), L.box.y + 250, R.b, bk, c.code.keyword)}
          {err > 0.01 && <g opacity={Math.min(1, err)}><SvgText x={cx + 50} y={L.box.y + 480} size={110} weight={700} fill={c.ink} halo={false}>{R.code}</SvgText><Badge x={cx - interWidth(R.code, 110, 700) / 2 - 34} y={L.box.y + 476} is="fail" k={err} r={58} /></g>}</g>}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

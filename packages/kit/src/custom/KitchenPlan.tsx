// KitchenPlan: a kitchen from above, planned with an assistant. One rule is pinned to the left wall; hours later the final plan has no wall. The same picture at the end: the wall stands, its rule on a board.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { Check, ROUND, bump, lerp } from './flowShared';
import { Badge, Clerk } from './hotelThings';
import { KITCHEN, hoursAt, kitchenWindows, type KitchenPlanProps } from './sessionModel';
import { Flame, KitchenArt, RuleCard, WallBoardArt } from './sessionThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => kitchenWindows(props as unknown as KitchenPlanProps);
const soft = (f: number, at: number, len: number) => ramp(f, at, len, EASE.smooth);

export const KitchenPlan: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as KitchenPlanProps, f = useCurrentFrame(), c = usePalette(), K = KITCHEN, S = K.sheet, W = p.wall, end = p.title.then?.at, never = 1e9;
  const sk = ramp(f, p.title.at, 22, EASE.out), fin = end === undefined ? 0 : soft(f, end, 20), thing = (kind: string) => { const t = p.things.find((x) => x.kind === kind); return t ? soft(f, t.at, 26) : 0; }, gone = soft(f, W.goneAt ?? never, 26), wall = soft(f, W.at - 8, 24) * (1 - gone), pipe = W.pipe ? soft(f, W.pipe.at, 26) : f >= W.at ? 1 : 0, stand = W.standsAt ?? never;
  const hot = Math.max(bump(f, W.hotAt ?? never, 70), bump(f, W.standsAt ?? never, 70), W.goneAt === undefined && f >= stand + 34 ? 0.35 : 0), rk = ramp(f, p.rule.at, 16, EASE.overshoot), C = p.claude, ck = ramp(f, C.at, 18, EASE.out), ak = C.agree ? ramp(f, C.agree.at, 14, EASE.overshoot) : 0, ask = ramp(f, C.askAt ?? never, 16, EASE.overshoot), known = bump(f, C.knownAt ?? never, 60);
  const shine = Math.max(fin * 0.55, soft(f, p.shineAt ?? never, 30)), clk = p.clock ? ramp(f, p.clock.at, 16, EASE.out) * (1 - (end === undefined ? 0 : soft(f, end - 6, 14))) : 0, hrs = p.clock ? hoursAt(p.clock, f) : 0;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <g opacity={sk} transform={`translate(0 ${(30 * (1 - sk)).toFixed(2)})`} {...ROUND}>
          <rect x={S.x} y={S.y} width={S.w} height={S.h} rx={24} fill={c.surface} stroke={mixHex(c.structure, c.activeHi, bump(f, end ?? never, 50))} strokeWidth={7} />
          <SvgText x={S.x + S.w / 2} y={S.y + 48 - 16 * fin} size={50} weight={700} fill={c.ink} opacity={1 - fin} halo={false}>{p.title.name}</SvgText>{p.title.then && <SvgText x={S.x + S.w / 2} y={S.y + 48 + 16 * (1 - fin)} size={50} weight={700} fill={c.activeHi} opacity={fin} halo={false}>{p.title.then.name}</SvgText>}
          <KitchenArt id="kp" wall={wall} hot={hot} ghost={gone} pipe={pipe * (1 - gone)} cupboards={thing('cupboards')} lamps={thing('lamps')} tiles={thing('tiles')} light={shine} />
          <Flame x={K.wall.x + K.wall.w / 2} y={K.house.y + 400} s={1.05} opacity={pipe * (1 - gone)} />
          {W.pipe && <SvgText x={K.wall.x + 78} y={K.house.y + 402} size={46} weight={700} anchor="start" fill={c.ink} opacity={ramp(f, W.pipe.at + 8, 14, EASE.out) * (1 - soft(f, (p.things[0]?.at ?? never) - 10, 14))}>{W.pipe.text}</SvgText>}
          <RuleCard x={K.rule.x} y={K.rule.y} w={K.rule.w} h={K.rule.h} text={p.rule.text} size={K.rule.size} pinX={K.wall.x + K.wall.w / 2 - K.rule.x} s={0.8 + 0.2 * rk} opacity={Math.min(1, rk) * (1 - soft(f, (W.goneAt ?? never) - 4, 20))} hot={Math.max(bump(f, p.rule.at, 50), bump(f, stand, 70))} ok={ramp(f, stand + 26, 14, EASE.overshoot)} okX={-K.rule.w / 2 + 6} />
          <Badge x={K.wall.x + K.wall.w / 2} y={K.house.y + 290} is="fail" k={ramp(f, (W.goneAt ?? never) + 18, 14, EASE.overshoot)} r={58} />
          {ask > 0.01 && <g opacity={Math.min(1, ask)} transform={`translate(${K.rule.x} ${K.rule.y}) scale(${(0.8 + 0.2 * ask).toFixed(3)})`}><rect x={-K.rule.w / 2} y={-K.rule.h / 2} width={K.rule.w} height={K.rule.h} rx={14} fill={c.bg[2]} stroke={c.activeHi} strokeWidth={6} strokeDasharray="18 13" /><SvgText x={0} y={4} size={68} weight={700} fill={c.activeHi} halo={false}>?</SvgText></g>}
        </g>
        <Clerk x={K.claude.x} y={K.claude.y + 26 * (1 - ck)} s={K.claude.s * (1 + 0.03 * known)} m={1} opacity={ck} look={-1} worry={ask} />
        {C.agree && ak > 0.01 && <g opacity={Math.min(1, ak)} transform={`translate(${K.claude.x} ${K.agree.y}) scale(${(0.86 + 0.14 * ak + 0.05 * known).toFixed(3)})`} {...ROUND}><rect x={-K.agree.w / 2} y={-46} width={K.agree.w} height={92} rx={26} fill={c.claudeSoft} stroke={mixHex(c.claude, c.ink, 0.5 * known)} strokeWidth={6 + 4 * known} /><SvgText x={-22} y={3} size={K.agree.size} weight={700} fill={c.ink} halo={false}>{C.agree.text}</SvgText><Check x={K.agree.w / 2 - 50} y={2} s={1.2} w={9} color={c.ok} /></g>}
        {p.clock && clk > 0.01 && <g opacity={clk}><g transform={`translate(${K.clock.x} ${K.clock.y})`} stroke={c.ink} {...ROUND}><circle r={K.clock.r} fill={c.surface} strokeWidth={9} />{Array.from({ length: 12 }, (_, i) => <path key={i} d={`M 0 ${-K.clock.r + 14} v 10`} strokeWidth={6} transform={`rotate(${30 * i})`} opacity={0.7} />)}<path d="M 0 0 V -46" strokeWidth={12} transform={`rotate(${(30 * hrs).toFixed(2)})`} /><path d="M 0 0 V -68" strokeWidth={8} stroke={c.active} transform={`rotate(${(360 * hrs).toFixed(2)})`} /><circle r={9} fill={c.ink} stroke="none" /></g>
          <SvgText x={K.clock.x + 134} y={K.clock.y - 26} size={110} weight={700} anchor="start" fill={c.activeHi} halo={false}>{String(Math.floor(hrs + 1e-6))}</SvgText><SvgText x={K.clock.x + 134} y={K.clock.y + 56} size={50} weight={700} anchor="start" fill={c.ink} halo={false}>{Math.floor(hrs + 1e-6) === 1 ? 'hour' : 'hours'}</SvgText></g>}
        {p.words.map((w, i) => { const k = ramp(f, w.at, 14, EASE.out); return k <= 0.01 ? null : <g key={w.text} opacity={k} transform={`translate(${lerp(24, 0, k).toFixed(2)} 0)`}><circle cx={K.words.x + 30} cy={K.words.y + 58 + i * K.words.line} r={29} fill={c.activeSoft} /><Check x={K.words.x + 28} y={K.words.y + 59 + i * K.words.line} s={0.95} w={8} color={c.ok} /><SvgText x={K.words.x + 84} y={K.words.y + 60 + i * K.words.line} size={K.words.size} weight={700} anchor="start" fill={c.ink} halo={false}>{w.text}</SvgText></g>; })}
        {p.board && (() => { const k = ramp(f, p.board.at, 18, EASE.out); return <WallBoardArt {...K.board} title={p.board.title} titleSize={46} opacity={k} hot={bump(f, stand, 70)}><RuleCard x={K.board.x + K.board.w / 2} y={K.board.y + 186} w={418} h={110} text={p.board.rule ?? p.rule.text} size={43} /></WallBoardArt>; })()}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

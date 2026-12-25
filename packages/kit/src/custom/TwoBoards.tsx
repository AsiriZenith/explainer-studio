// TwoBoards: the two places in an app that a summary cannot touch. Above: the system prompt travels with every request while the chat beside it folds. Below: a rule is saved in a file and comes back word for word.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { DbIcon, ROUND, bump, lerp } from './flowShared';
import { Badge, Clerk, Person } from './hotelThings';
import { frameWindows } from './keyModel';
import { BOARDS, type TwoBoardsProps } from './sessionModel';
import { ChatBar, RuleCard, Slip, WallBoardArt } from './sessionThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => frameWindows(props);
const soft = (f: number, at: number, len: number) => ramp(f, at, len, EASE.smooth);

export const TwoBoards: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as TwoBoardsProps, f = useCurrentFrame(), c = usePalette(), B = BOARDS, A = p.first, S = p.second, O = B.one, H = B.chat, F = B.file;
  const ak = ramp(f, A.at, 20, EASE.out), hk = ramp(f, A.sends[0] - 24, 18, EASE.out), g = soft(f, A.foldAt, 30), rk = ramp(f, A.rule.at, 18, EASE.overshoot), ck = ramp(f, p.claude.at, 18, EASE.out), sk = ramp(f, S.at, 20, EASE.out), ork = ramp(f, S.or.at, 16, EASE.out), say = ramp(f, S.says.at, 16, EASE.overshoot), save = soft(f, S.saveAt, 34), back = soft(f, S.backAt, 40), same = ramp(f, S.sameAt, 14, EASE.overshoot);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {/* two empty places first */}
        {[[O.x, O.y, O.w, O.h, ak], [F.x, F.y, F.w, 310, sk]].map(([x, y, w, h, there], i) => { const k = ramp(f, p.bothAt + 8 * i, 16, EASE.out) * (1 - there); return k > 0.01 && <g key={i} opacity={k}><rect x={x} y={y} width={w} height={h} rx={22} fill="none" stroke={c.ink3} strokeWidth={7} strokeDasharray="24 18" /><SvgText x={x + w / 2} y={y + h / 2 + 4} size={130} weight={700} fill={c.ink3} halo={false}>{String(i + 1)}</SvgText></g>; })}
        {/* the first board and the chat beside it */}
        <WallBoardArt {...O} title={A.name} titleSize={56} opacity={ak} hot={Math.max(bump(f, A.at, 50), bump(f, A.okAt, 60), ...A.sends.map((a) => bump(f, a, 40)))}>{rk > 0.01 ? <RuleCard x={O.x + O.w / 2} y={O.y + 212} w={O.w - 70} h={124} text={A.rule.text} size={B.size} s={0.85 + 0.15 * rk} opacity={Math.min(1, rk)} hot={bump(f, A.rule.at, 50)} /> : [0, 1].map((i) => <path key={i} d={`M ${O.x + 70} ${O.y + 176 + 66 * i} h ${[500, 380][i]}`} stroke={c.ink2} strokeWidth={16} opacity={0.4} {...ROUND} />)}</WallBoardArt>
        <Badge x={O.x + O.w - 6} y={O.y + 10} is="ok" k={ramp(f, A.okAt, 14, EASE.overshoot)} r={46} />
        <g opacity={hk} {...ROUND}><rect x={H.x} y={H.y} width={H.w} height={H.h} rx={20} fill={c.surface} stroke={c.structure} strokeWidth={6} />{[0, 1, 2, 3].map((i) => <ChatBar key={i} x={H.x + 28} y={lerp(H.y + 26 + i * 58, H.y + H.h / 2 - 20, g)} w={H.w - 56} h={42} i={i} k={1 - g} />)}<Slip x={H.x + H.w / 2} y={H.y + 138} w={H.w - 80} h={200} opacity={ramp(g, 0.5, 0.5, EASE.out)} /><SvgText x={H.x + H.w / 2} y={H.y + H.h - 38} size={46} weight={700} fill={c.ink2} halo={false}>chat</SvgText></g>
        {/* both travel to Claude */}
        {A.sends.map((a) => { const t = soft(f, a, B.fly); return t <= 0 || t >= 1 ? null : <g key={a} opacity={Math.min(1, 4 * (1 - t), 6 * t)} transform={`translate(${lerp(H.x + H.w / 2, B.claude.x - 60, t).toFixed(2)} ${lerp(H.y + H.h / 2, B.claude.y, t).toFixed(2)}) scale(${lerp(1, 0.72, t).toFixed(4)})`} {...ROUND}><rect x={-120} y={-92} width={240} height={76} rx={14} fill={c.activeSoft} stroke={c.active} strokeWidth={8} /><path d="M -84 -54 h 168" stroke={c.ink} strokeWidth={14} /><rect x={-120} y={-4} width={240} height={96} rx={14} fill={c.surface} stroke={c.structure} strokeWidth={6} /><path d="M -88 28 h 110 M -20 60 h 110" stroke={c.ink2} strokeWidth={12} /></g>; })}
        <Clerk x={B.claude.x} y={B.claude.y + 26 * (1 - ck)} s={B.claude.s * (1 + 0.04 * Math.max(0, ...A.sends.map((a) => bump(f, a + B.fly - 4, 26)), bump(f, S.sameAt, 40)))} m={1} opacity={ck} look={-1} />
        {/* the second board: a file outside the chat */}
        <Person x={B.person.x} y={B.person.y + 24 * (1 - say)} s={B.person.s} hair="long" tone="b" happy={0.7} opacity={Math.min(1, say)} /><SvgText x={B.person.x} y={B.person.y + 184} size={44} weight={700} fill={c.ink} opacity={Math.min(1, say)} halo={false}>{S.who}</SvgText>
        {sk > 0.01 && <g opacity={sk} transform={`translate(0 ${(30 * (1 - sk)).toFixed(2)})`} {...ROUND}><path d={`M ${F.x} ${F.y + 64} V ${F.y + 18} Q ${F.x} ${F.y} ${F.x + 18} ${F.y} H ${F.x + 210} L ${F.x + 250} ${F.y + 44} H ${F.x + F.w - 18} Q ${F.x + F.w} ${F.y + 44} ${F.x + F.w} ${F.y + 62} V ${F.y + 292} Q ${F.x + F.w} ${F.y + 310} ${F.x + F.w - 18} ${F.y + 310} H ${F.x + 18} Q ${F.x} ${F.y + 310} ${F.x} ${F.y + 292} Z`} fill={mixHex(c.surface, c.structure, 0.2)} stroke={mixHex(c.structure, c.active, Math.max(bump(f, S.at, 50), bump(f, S.saveAt + 30, 50)))} strokeWidth={9} /><SvgText x={F.x + F.w / 2} y={F.y + 100} size={54} weight={700} fill={c.ink} halo={false}>{S.name}</SvgText>
          {save < 1 && <rect x={F.x + 40} y={F.y + 164} width={F.w - 80} height={104} rx={14} fill="none" stroke={c.ink3} strokeWidth={5} strokeDasharray="14 12" />}
          <g opacity={ork}><DbIcon x={F.x + 74} y={F.y + 366} size={64} color={c.structure} /><SvgText x={F.x + 130} y={F.y + 368} size={46} weight={700} anchor="start" fill={c.ink2} halo={false}>{S.or.text}</SvgText></g></g>}
        {say > 0.01 && <RuleCard x={lerp(B.says.x, F.x + F.w / 2, save)} y={lerp(B.says.y, F.y + 216, save) - 60 * Math.sin(Math.PI * save)} w={B.says.w} h={B.says.h} text={S.says.text} size={44} pin={save > 0.9} s={0.85 + 0.15 * say} opacity={Math.min(1, say)} hot={bump(f, S.says.at, 50)} />}
        {back > 0.01 && <RuleCard x={lerp(F.x + F.w / 2, B.claude.x - 40, back)} y={lerp(F.y + 216, 800, back) - 20 * Math.sin(Math.PI * back)} w={B.says.w} h={B.says.h} text={S.back} size={44} pin={false} opacity={Math.min(1, 3 * back)} hot={Math.max(0.4, bump(f, S.sameAt, 60))} ok={same} />}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

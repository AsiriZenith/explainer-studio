// MatchRadio: one football match, two ways to follow it. The ball runs along the pitch; under it, on the same time axis, the newspaper lands at the very end and the radio speaks the whole time.
// Later Claude writes instead of the match, and the two lanes get their real names. The last picture compares only the waiting.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { interWidth } from '../theme/textWidth';
import { mixHex } from './color';
import { ROUND, bump } from './flowShared';
import { Clerk, SwapName } from './hotelThings';
import { MATCH, matchWindows, pieceOn, pieceX, runAt, type MatchRadioProps } from './radioModel';
import { Football, Newspaper, Radio, StopClock, Waves } from './radioThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => matchWindows(props as unknown as MatchRadioProps);
const go = (f: number, at: number, len: number) => ramp(f, at, len, EASE.out);

export const MatchRadio: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as MatchRadioProps, f = useCurrentFrame(), c = usePalette(), M = MATCH, W = M.x1 - M.x0, [A, B] = M.lanes, cx = M.col.cx;
  const { i, u } = runAt(p, f), run = p.runs[i], firstC = p.runs.find((r) => r.claude), cl = firstC ? ramp(f, firstC.at - 14, 20, EASE.smooth) : 0, headX = M.x0 + W * u, moving = u > 0 && u < 1, on = ramp(f, 0, 18, EASE.out);
  const big = 1 - ramp(f, p.news.at - 12, 24, EASE.smooth), P = { y: M.pitch.y, h: M.pitch.h + 470 * big }; // the match alone fills the frame, then it becomes the time axis
  const nk = go(f, p.news.at, 20), rk = go(f, p.radio.at, 20), land = ramp(f, run.until - 8, 16, EASE.out), rStart = ramp(f, run.at, 10, EASE.out), was = i > 0 && p.runs[i - 1].until > p.news.at ? 1 - rStart : 0;
  const wait = go(f, p.waiting.at, 18), lis = go(f, p.listening.at, 18), short = p.short ? ramp(f, p.short.at, 30, EASE.smooth) : 0, shown = rk > 0.5 && run.at >= (run.claude ? p.radio.then.at : p.radio.at);
  const items = run.claude ? p.pieces : p.calls, n = items.length, wx = M.x1 - M.paper.w / 2 - 8, air = shown && moving ? 1 : 0, grass = mixHex(c.active, c.surface, 0.7);
  const lane = (y: number, h: number, k: number, hot: number) => <rect x={M.x0} y={y} width={W} height={h} rx={22} fill={mixHex(c.surface, c.active, 0.1 * hot)} stroke={mixHex(c.structure, c.active, hot)} strokeWidth={5} opacity={k} />;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <defs><clipPath id="matchNew"><rect x={M.x0} y={P.y} width={Math.max(0, headX - M.x0)} height={P.h} /></clipPath></defs>
        {/* the pitch: also the time axis of both lanes */}
        <g opacity={on * (1 - cl)}>
          <rect x={M.x0} y={P.y} width={W} height={P.h} rx={14} fill={grass} />{Array.from({ length: 5 }, (_, j) => <rect key={j} x={M.x0 + (W / 10) * (2 * j + 1)} y={P.y} width={W / 10} height={P.h} fill={c.surface} opacity={0.22} />)}
          <g stroke={c.ink} strokeWidth={5} fill="none" opacity={0.75} {...ROUND}><rect x={M.x0 + 12} y={P.y + 12} width={W - 24} height={P.h - 24} /><path d={`M ${M.x0 + W / 2} ${P.y + 12} v ${P.h - 24}`} /><circle cx={M.x0 + W / 2} cy={P.y + P.h / 2} r={54 + 60 * big} />{[0, 1].map((d) => <path key={d} d={`M ${d ? M.x1 - 12 : M.x0 + 12} ${P.y + 46 + 90 * big} h ${d ? -118 : 118} v ${P.h - 92 - 180 * big} h ${d ? 118 : -118} M ${d ? M.x1 - 12 : M.x0 + 12} ${P.y + 80 + 150 * big} h ${d ? -46 : 46} v ${P.h - 160 - 300 * big} h ${d ? 46 : -46}`} />)}</g>
          <Football x={M.x0 + 44 + (W - 88) * u} y={P.y + P.h / 2 + (50 + 170 * big) * Math.sin(u * 19)} r={30 + 26 * big} turn={u * 1500} />
          <StopClock x={cx} y={P.y + P.h / 2 + 12} r={88 + 62 * big} sec={p.minutes * u} max={p.minutes} k={1} size={76 + 44 * big} unit="'" />
        </g>
        {cl > 0.01 && <g opacity={cl}>
          <Clerk x={cx} y={P.y + 84} s={0.56} m={1} look={1} />
          <rect x={M.x0} y={P.y} width={W} height={P.h} rx={22} fill={c.claudeSoft} stroke={c.claude} strokeWidth={5} />
          <SvgText x={M.x0 + 34} y={P.y + 42} size={42} weight={700} anchor="start" fill={c.claudeText} halo={false}>Claude writes</SvgText>
          <g clipPath="url(#matchNew)"><path d={[92, 136, 180].map((dy, j) => `M ${M.x0 + 36} ${P.y + dy} H ${M.x1 - 40 - [0, 60, 20][j]}`).join(' ')} stroke={c.claude} strokeWidth={12} strokeDasharray={'74 26 120 26 50 26 96 26'} fill="none" {...ROUND} /></g>
        </g>}
        {/* the newspaper lane */}
        <g opacity={nk}>
          {lane(A.y, A.h, 1, 0)}
          <g transform={`translate(0 ${(1 - nk) * 24})`}>{(() => { const k = ramp(f, p.news.then.at, 20, EASE.smooth); return <Newspaper x={cx} y={A.y + 74} w={170} h={132} head={p.result} claude={k} />; })()}<SwapName x={cx} y={A.y + 176} f={f} n={p.news} size={M.name} to={c.ink} ramp={go} /></g>
          {short < 0.99 && <g opacity={1 - short}>
            {moving && headX > M.x0 + 60 && <path d={`M ${M.x0 + 40} ${A.y + A.h / 2} H ${Math.min(headX, M.x1 - M.paper.w - 50)}`} stroke={c.ink3} strokeWidth={8} strokeDasharray="2 26" {...ROUND} />}
            {wait > 0.01 && u < 1 && moving && <SvgText x={(M.x0 + M.x1 - M.paper.w) / 2} y={A.y + A.h / 2 - 52} size={44} weight={700} fill={c.ink2} opacity={wait} halo={false}>{p.waiting.text}</SvgText>}
          </g>}
          <Newspaper x={wx} y={A.y + A.h / 2 - (1 - land) * 120} w={M.paper.w} h={M.paper.h} head={p.result} claude={run.claude ? 1 : 0} opacity={land} hot={bump(f, run.until, 40)} />
          {was > 0.01 && land < 0.01 && <Newspaper x={wx} y={A.y + A.h / 2} w={M.paper.w} h={M.paper.h} head={p.result} claude={p.runs[i - 1].claude ? 1 : 0} opacity={was} />}
        </g>
        {/* the radio lane */}
        <g opacity={rk}>
          {lane(B.y, B.h, 1, 0.8 * Math.max(lis * (cl < 0.5 ? 1 : 0), short))}
          <g transform={`translate(0 ${(1 - rk) * 24})`}><Radio x={cx} y={B.y + 88} w={186} h={112} on={Math.max(0.3, air)} /><Waves x={cx + 104} y={B.y + 88} k={air} u={(f % 36) / 36} color={c.active} s={0.62} /><SwapName x={cx} y={B.y + 178} f={f} n={p.radio} size={M.name} to={c.ink} ramp={go} /></g>
          {(shown || i > 0) && items.map((t, j) => { const from = run.at + ((j + 0.5) / n) * (run.until - run.at), k = shown && pieceOn(j, n, u) ? go(f, from, 12) : 0, tw = interWidth(t, M.piece, 700) + 40, x = pieceX(j, n), y = B.y + B.h / 2 + 18; return k <= 0.01 ? null : <g key={`${i}${j}`} opacity={k} transform={`translate(${x} ${y + (1 - k) * 16 - 26 * (p.hot !== undefined ? bump(f, p.hot + j * 12, 24) : 0)})`}><rect x={-tw / 2} y={-44} width={tw} height={88} rx={26} fill={run.claude ? c.claudeSoft : c.activeSoft} stroke={run.claude ? c.claude : c.active} strokeWidth={5} /><SvgText x={0} y={1} size={M.piece} weight={700} fill={c.ink} halo={false}>{t}</SvgText></g>; })}
          {lis > 0.01 && cl < 0.5 && <SvgText x={(M.x0 + M.x1) / 2} y={B.y + 34} size={42} weight={700} fill={c.activeHi} opacity={lis * (1 - 2 * cl)} halo={false}>{p.listening.text}</SvgText>}
        </g>
        {/* the playhead goes through everything */}
        {nk > 0.3 && moving && <path d={`M ${headX} ${P.y - 6} V ${rk > 0.3 ? B.y + B.h + 6 : A.y + A.h + 6}`} stroke={c.ink} strokeWidth={5} opacity={0.65} {...ROUND} />}
        {p.same && (() => { const k = ramp(f, p.same.at, 26, EASE.smooth) * (1 - ramp(f, p.same.at + 130, 14, EASE.swift)), y = 397 + 240; return k <= 0.01 ? null : <g opacity={Math.min(1, k * 2)}><path d={`M ${M.x0 + 4} ${y - 15} v 30 M ${M.x0 + 4} ${y} H ${M.x0 + 4 + (W - 8) * k} v -15 v 30`} stroke={c.activeHi} strokeWidth={8} fill="none" {...ROUND} /><rect x={(M.x0 + M.x1) / 2 - interWidth(p.same.text, 42, 700) / 2 - 26} y={y - 32} width={interWidth(p.same.text, 42, 700) + 52} height={64} rx={32} fill={c.bg[2]} stroke={c.activeHi} strokeWidth={5} /><SvgText x={(M.x0 + M.x1) / 2} y={y + 1} size={42} weight={700} fill={c.ink} halo={false}>{p.same.text}</SvgText></g>; })()}
        {p.short && short > 0.01 && <g>
          <rect x={M.x0 + 18} y={A.y + 36} width={(W - M.paper.w - 60) * short} height={A.h - 72} rx={18} fill={mixHex(c.surface, c.ink2, 0.28)} stroke={c.ink2} strokeWidth={5} /><SvgText x={M.x0 + 18 + (W - M.paper.w - 60) / 2} y={A.y + A.h / 2 + 1} size={52} weight={700} fill={c.ink} opacity={short} halo={false}>{p.waiting.text}</SvgText>
          <g opacity={short}><rect x={M.x0 + 6} y={B.y + 18} width={18} height={B.h - 36} rx={8} fill={mixHex(c.surface, c.ink2, 0.28)} stroke={c.ink2} strokeWidth={5} /></g>
        </g>}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

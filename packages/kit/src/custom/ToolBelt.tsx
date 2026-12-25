// ToolBelt: Claude has no hands of its own. Your app hangs up a board with hands: each one is a tool with a name. One of them opens into a card: name, description, the values it needs.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { CodeBot } from './bankThings';
import { mixHex } from './color';
import { ROUND, bump, lerp } from './flowShared';
import { Clerk } from './hotelThings';
import { BELT, beltWindows, type ToolBeltProps } from './toolModel';
import { ToolHand } from './toolThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => beltWindows(props as unknown as ToolBeltProps);

export const ToolBelt: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as ToolBeltProps, f = useCurrentFrame(), c = usePalette(), T = BELT, B = T.board, K = T.card, ck = ramp(f, p.claude.at, 20, EASE.out), ak = ramp(f, p.app.at, 20, EASE.out), bk = ramp(f, p.board.at, 34, EASE.smooth), open = ramp(f, p.open.at, 28, EASE.smooth), nk = ramp(f, p.board.nameAt, 16, EASE.overshoot);
  const by = T.floor - 254 * T.claude.s, bx = lerp(T.app.x - B.w / 2, B.x, bk), rowY = (i: number) => B.y + B.head + B.row * (i + 0.5) + 6, src = { x: B.x + 24, y: rowY(p.open.tool - 1) - 80, w: B.w - 48, h: 160 };
  const kx = lerp(src.x, K.x, open), ky = lerp(src.y, K.y, open), kw = lerp(src.w, K.w, open), kh = lerp(src.h, K.h, open);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <path d={`M 96 ${T.floor} H 1824`} stroke={c.structure} strokeWidth={9} {...ROUND} />
        <CodeBot x={T.app.x} y={T.floor - 254 * T.app.s} s={T.app.s} hot={bump(f, p.app.at + 10, 60)} opacity={ak * (1 - open)} /><SvgText x={T.app.x} y={T.name} size={48} weight={700} fill={c.activeHi} opacity={ak * (1 - open)} halo={false}>{p.app.name}</SvgText>
        <Clerk x={T.claude.x} y={by} s={T.claude.s} m={1} look={0.9} opacity={ck} /><SvgText x={T.claude.x} y={T.name} size={48} weight={700} fill={c.claudeText} opacity={ck} halo={false}>{p.claude.name}</SvgText>
        {bk > 0.01 && <g opacity={Math.min(1, bk * 2)} transform={`translate(${(bx - B.x).toFixed(2)} 0)`} {...ROUND}><rect x={B.x} y={B.y} width={B.w} height={B.h} rx={24} fill={mixHex(c.bg[2], c.structure, 0.2)} stroke={c.structure} strokeWidth={8} />
          {Array.from({ length: 40 }, (_, i) => <circle key={i} cx={B.x + 40 + (i % 5) * 115} cy={B.y + B.head + 24 + Math.floor(i / 5) * 74} r={5} fill={c.structure} opacity={0.3} />)}
          <path d={`M ${B.x} ${B.y + B.head} H ${B.x + B.w}`} stroke={c.structure} strokeWidth={6} /><SvgText x={B.x + B.w / 2} y={B.y + B.head / 2 + 3} size={56 * (0.8 + 0.2 * nk)} weight={700} fill={c.activeHi} opacity={Math.min(1, nk)} halo={false}>{p.board.name}</SvgText>
          {p.tools.map((t, i) => { const k = ramp(f, t.at, 18, EASE.overshoot), mine = i === p.open.tool - 1, hot = mine ? open : Math.max(bump(f, t.at, 40), bump(f, p.board.nameAt + 5 * i, 40)); return <g key={i}><path d={`M ${B.x + 92} ${rowY(i) - 92} v 14`} stroke={c.ink} strokeWidth={8} /><g opacity={Math.min(1, k) * (mine ? 1 : 1 - 0.5 * open)}><ToolHand x={B.x + 92} y={rowY(i) + 6 - 24 * (1 - Math.min(1, k))} s={0.86} sign={t.sign} hot={hot} /><SvgText x={B.x + 176} y={rowY(i) + 4} size={40} weight={700} mono anchor="start" fill={mixHex(c.ink, c.activeHi, hot)} halo={false}>{t.name}</SvgText></g></g>; })}</g>}
        {open > 0.01 && <g {...ROUND}><rect x={kx} y={ky} width={kw} height={kh} rx={24} fill={c.surface} stroke={c.active} strokeWidth={8} opacity={Math.min(1, 2 * open)} />
          {p.open.rows.map((r, i) => { const k = ramp(f, r.at, 16, EASE.out), y = K.y + 26 + i * K.row, h = bump(f, r.at, 50); return k <= 0.01 ? null : <g key={i} opacity={k} transform={`translate(0 ${((1 - k) * 14).toFixed(2)})`}><rect x={K.x + 22} y={y} width={K.w - 44} height={K.row - 16} rx={18} fill={mixHex(c.surface, c.active, 0.12 + 0.24 * h)} /><SvgText x={K.x + 52} y={y + 54} size={K.label} weight={600} mono anchor="start" fill={c.code.keyword} halo={false}>{r.label}</SvgText><SvgText x={K.x + 52} y={y + 126} size={K.size} weight={700} mono={r.code} anchor="start" fill={c.ink} halo={false}>{r.text}</SvgText></g>; })}</g>}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

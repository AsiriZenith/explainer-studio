// ThreePins: one large plug, three pins light up: what the model can do, what it can read, what a user can pick. Each pin has a small picture that does it.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { creamOf } from './cakeThings';
import { mixHex } from './color';
import { ROUND, bump, lerp } from './flowShared';
import { PINS, pinsWindows, type PinKind, type ThreePinsProps } from './plugModel';
import { Magnify, ServiceArt } from './plugThings';
import { PointHand } from './switchThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => pinsWindows(props as unknown as ThreePinsProps);

/** find a gap · read a week · press a button; `t` = frames since its word */
const PinPic: React.FC<{ kind: PinKind; x: number; y: number; t: number; text: string }> = ({ kind, x, y, t, text }) => {
  const c = usePalette(), cream = creamOf(c), d = c.bg[2], k = (a: number, n = 18) => ramp(t, a, n, EASE.smooth), busy = mixHex(c.structure, c.ink, 0.2);
  if (kind === 'tool') { const g = k(34, 14), sx = lerp(x - 150, x + 52, k(4, 32)); return <g {...ROUND}><rect x={x - 200} y={y - 62} width={400} height={124} rx={16} fill={cream} stroke={c.structure} strokeWidth={6} />{[[-184, 92], [-82, 76], [120, 64]].map(([dx, w]) => <rect key={dx} x={x + dx} y={y - 44} width={w} height={88} rx={10} fill={busy} />)}<rect x={x + 4} y={y - 44} width={106} height={88} rx={10} fill={mixHex(cream, c.active, 0.75 * g)} stroke={mixHex(d, c.active, g)} strokeWidth={6} strokeDasharray={g > 0.5 ? undefined : '12 10'} /><Magnify x={sx} y={y + 4} s={1.05} opacity={k(0, 10)} /></g>; }
  if (kind === 'resource') { const u = k(4, 60) * 5; return <g {...ROUND}><rect x={x - 200} y={y - 76} width={400} height={152} rx={16} fill={cream} stroke={c.structure} strokeWidth={6} /><path d={`M ${x - 200} ${y - 42} H ${x + 200}`} stroke={mixHex(c.structure, d, 0.2)} strokeWidth={6} />{[0, 1, 2, 3, 4].map((i) => { const on = Math.max(0, Math.min(1, u - i)), now = u > i && u < i + 1.01 ? 1 : 0; return <g key={i}><rect x={x - 190 + i * 77} y={y - 34} width={70} height={102} rx={8} fill={c.active} opacity={0.18 * on + 0.35 * now} />{i > 0 && <path d={`M ${x - 194 + i * 77} ${y - 34} V ${y + 70}`} stroke={d} strokeWidth={3} opacity={0.3} />}{[[0, 26], [40, 34], [74, 18]].slice(0, 2 + (i % 2)).map(([dy, h], j) => <rect key={j} x={x - 180 + i * 77} y={y - 26 + dy + ((i * 13) % 16)} width={50} height={h} rx={6} fill={mixHex(busy, c.active, 0.6 * on)} />)}</g>; })}</g>; }
  const press = bump(t, 26, 18), done = k(34, 12); return <g {...ROUND}><rect x={x - 200} y={y - 50 + 6 * press} width={400} height={100} rx={50} fill={mixHex(mixHex(c.structure, d, 0.45), c.activeSoft, done)} stroke={mixHex(c.ink, c.activeHi, done)} strokeWidth={7} /><SvgText x={x - 22} y={y + 2 + 6 * press} size={46} weight={700} fill={c.ink} opacity={k(0, 10)} halo={false}>{text}</SvgText><PointHand x={x + 146} y={y + 10 + 20 * (1 - k(8, 16)) - 6 * press} s={0.6} opacity={k(4, 12)} /></g>;
};

export const ThreePins: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as ThreePinsProps, f = useCurrentFrame(), c = usePalette(), G = PINS, B = G.body, on = (at: number | undefined, len = 16) => (at === undefined ? 0 : ramp(f, at, len, EASE.out)), k0 = ramp(f, p.plug.at, 22, EASE.out), pins = on(p.pinsAt, 20), only = on(p.startAt, 16), slide = -60 * (1 - k0);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <g transform={`translate(${slide.toFixed(1)} 0)`} opacity={k0} {...ROUND}><path d={`M -20 505 H ${B.x + 6}`} stroke={c.ink2} strokeWidth={46} />
          {p.pins.map((q, i) => { const w = lerp(26, G.pin.w, pins), h = Math.max(on(q.at) * (1 - 0.6 * (i ? only : 0)), bump(f, q.at, 40)); return <rect key={i} x={G.pin.x - 8} y={G.ys[i] - G.pin.h / 2} width={w + 8} height={G.pin.h} rx={12} fill={mixHex(c.ink2, c.active, h)} stroke={mixHex(c.bg[2], c.activeHi, h)} strokeWidth={6} />; })}
          <path d={`M ${B.x} ${B.y + 150} Q ${B.x} ${B.y} ${B.x + 130} ${B.y} H ${B.x + B.w - 34} Q ${B.x + B.w} ${B.y} ${B.x + B.w} ${B.y + 34} V ${B.y + B.h - 34} Q ${B.x + B.w} ${B.y + B.h} ${B.x + B.w - 34} ${B.y + B.h} H ${B.x + 130} Q ${B.x} ${B.y + B.h} ${B.x} ${B.y + B.h - 150} Z`} fill={mixHex(c.active, c.bg[2], 0.66)} stroke={c.ink} strokeWidth={9} /><ServiceArt x={B.x + B.w / 2} y={452} s={1.9} kind="calendar" /><SvgText x={B.x + B.w / 2} y={640} size={48} weight={700} fill={c.ink} halo={false}>{p.plug.name}</SvgText></g>
        {p.pins.map((q, i) => { const y = G.ys[i], D = G.card, k = on(q.at, 18), dim = 1 - 0.62 * (i ? only : 0), hot = Math.max(bump(f, q.at, 44), i ? 0 : only); return pins <= 0.01 ? null : <g key={i} opacity={Math.max(0.32 * pins, k) * dim} transform={`translate(${(-40 * (1 - pins)).toFixed(1)} 0)`}><rect x={D.x} y={y - D.h / 2} width={D.w} height={D.h} rx={24} fill={mixHex(c.surface, c.activeSoft, hot)} stroke={mixHex(c.structure, c.activeHi, hot)} strokeWidth={6 + 3 * hot} />
          <SvgText x={G.text.x} y={y - 40} size={G.text.name} weight={700} anchor="start" opacity={k} halo={false}>{q.name}</SvgText><SvgText x={G.text.x + 6} y={y + 34} size={G.text.who} weight={700} anchor="start" fill={c.activeHi} opacity={on(q.whoAt)} halo={false}>{q.who}</SvgText>
          <g opacity={on(q.at + 14)}><PinPic kind={q.kind} x={G.pic} y={y} t={f - q.exampleAt} text={q.example} /></g>{q.kind !== 'prompt' && <SvgText x={G.pic - 224} y={y + 34} size={42} weight={650} anchor="end" opacity={on(q.exampleAt)} halo={false}>{q.example}</SvgText>}</g>; })}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

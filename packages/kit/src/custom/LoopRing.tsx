// LoopRing: Claude on the left, your code on the right. The way there and back lies on one line; every round brings a result. Then the line bends into a ring. With a limit: a counter that stops, and a bill that doesn't when there is no limit.
// With a runner: a machine closes over the ring and turns it for you; then its wall becomes glass.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { CodeBot } from './bankThings';
import { creamOf } from './cakeThings';
import { mixHex } from './color';
import { ROUND, bump, inOut, lerp } from './flowShared';
import { Badge, Clerk } from './hotelThings';
import { RING, countAt, ringGeo, ringPoint, ringWindows, roundLen, type LoopRingProps } from './toolModel';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => ringWindows(props as unknown as LoopRingProps);
const soft = (f: number, at: number, len: number) => ramp(f, at, len, EASE.smooth);
const Gear: React.FC<{ x: number; y: number; r: number; turn: number; color: string; fill: string }> = ({ x, y, r, turn, color, fill }) => <g transform={`translate(${x} ${y}) rotate(${turn.toFixed(2)})`} stroke={color} strokeWidth={8} {...ROUND}>{Array.from({ length: 8 }, (_, i) => <rect key={i} x={-r * 0.16} y={-r * 1.22} width={r * 0.32} height={r * 0.4} rx={5} transform={`rotate(${i * 45})`} fill={fill} />)}<circle r={r} fill={fill} /><circle r={r * 0.36} fill="none" /></g>;

export const LoopRing: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as LoopRingProps, f = useCurrentFrame(), c = usePalette(), R = RING, g = ringGeo(p), open = p.openAt === undefined ? 1 : soft(f, p.openAt, 40), cy = R.cy, ry = R.ry * open, ck = ramp(f, p.claude.at, 20, EASE.out), bk = ramp(f, p.code.at, 20, EASE.out), lk = soft(f, Math.min(p.claude.at, p.code.at) + 6, 30);
  const L = p.limit, X = p.runner, endless = L ? ramp(f, L.endlessAt, 16, EASE.out) : 0, stopped = L ? ramp(f, L.stopAt, 14, EASE.overshoot) * (1 - endless) : 0, n = L ? countAt(L, f) : 0, wrong = p.wrongAt === undefined || p.openAt === undefined ? 0 : ramp(f, p.wrongAt, 12, EASE.out) * (1 - ramp(f, p.openAt, 12, EASE.out)), edge = endless > 0.5 || wrong > 0.5 ? c.fail : mixHex(c.structure, c.activeHi, Math.max(0.25, p.openAt !== undefined ? bump(f, p.openAt + 10, 80) : 0));
  const cur = p.rounds.reduce((b, r, i) => (f >= r.at ? i : b), -1), u = cur < 0 ? -1 : (f - p.rounds[cur].at) / roundLen(p, cur), spinning = p.spin && f >= p.spin.at && (p.spin.until === undefined || f < p.spin.until) && !(L && f >= L.stopAt && f < L.endlessAt), once = p.once ? inOut(f, p.once.at, p.once.until) : 0, first = p.once ? (f - p.once.at) / 60 : -1;
  const t = u >= 0 && u < 1 ? EASE.smooth(u) : spinning ? ((f - p.spin!.at) / R.turn) % 1 : first > 0 && first < 1 ? EASE.smooth(first) : -1, dot = t >= 0 ? ringPoint(g, t, open) : null, hotC = Math.max(p.decideAt === undefined ? 0 : bump(f, p.decideAt, 70), t >= 0 ? Math.max(0, 1 - 6 * Math.min(t, 1 - t)) : 0), hotB = t >= 0 ? Math.max(0, 1 - 6 * Math.abs(t - 0.5)) : 0;
  const cx1 = g.cx - g.rx - R.gap, cx2 = g.cx + g.rx + R.gap, py = cy - 85 * R.s, C = R.chip, q = p.rounds.length, chipX = (i: number) => g.cx + (i - (q - 1) / 2) * (C.w + C.gap), title = p.title ? ramp(f, p.title.at, 16, EASE.overshoot) : 0, lanes = p.lanes ? ramp(f, p.lanes.at, 16, EASE.out) : 0;
  const G = R.box, xk = X ? soft(f, X.at, 30) : 0, glass = X ? soft(f, X.glassAt, 34) : 0, runs = X && f >= X.runAt ? f - X.runAt : 0;
  const ring = (o: number) => <g opacity={o} fill="none" {...ROUND}><ellipse cx={g.cx} cy={cy} rx={g.rx * lk} ry={Math.max(0.01, ry)} stroke={mixHex(edge, c.bg[2], 0.35)} strokeWidth={26} /><ellipse cx={g.cx} cy={cy} rx={g.rx * lk} ry={Math.max(0.01, ry)} stroke={edge} strokeWidth={12} strokeDasharray={endless > 0.5 || wrong > 0.5 ? '30 20' : undefined} />
    {open > 0.6 && [0.13, 0.37, 0.63, 0.87].map((v) => { const a = ringPoint(g, v, open), b = ringPoint(g, v + 0.004, open), r = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI; return <path key={v} transform={`translate(${a.x.toFixed(1)} ${a.y.toFixed(1)}) rotate(${r.toFixed(1)})`} d="M -14 -22 L 14 0 L -14 22" stroke={edge} strokeWidth={13} opacity={(open - 0.6) * 2.5} />; })}
    {dot && <><circle cx={dot.x} cy={dot.y} r={38} fill={mixHex(c.activeHi, c.bg[2], 0.55)} stroke="none" opacity={0.6} /><circle cx={dot.x} cy={dot.y} r={25} fill={endless > 0.5 ? c.fail : c.activeHi} stroke={c.ink} strokeWidth={6} /></>}</g>;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {ring(1)}<Badge x={g.cx} y={cy} is="fail" k={wrong} r={48} />
        {/* one request, one answer */}
        {p.once && once > 0.01 && <g opacity={once}><SvgText x={g.cx} y={cy - 110} size={56} weight={700} fill={c.ink} halo={false}>{p.once.text}</SvgText></g>}
        {/* what every round brought back */}
        {p.rounds.map((r, i) => { const v = (f - r.at) / roundLen(p, i), half = ramp(v, 0.5, 0.14, EASE.out), land = ramp(v, 0.62, 0.38, EASE.smooth), from = { x: g.cx + g.rx - 80, y: C.y }, x = lerp(from.x, chipX(i), land), y = lerp(from.y, C.y, land), ok = ramp(f, r.at + roundLen(p, i), 12, EASE.overshoot); return half <= 0.01 ? null : <g key={i} opacity={half} transform={`translate(${x.toFixed(2)} ${y.toFixed(2)})`} {...ROUND}><rect x={-C.w / 2} y={-44} width={C.w} height={88} rx={20} fill={creamOf(c)} stroke={ok > 0.5 ? c.ok : c.active} strokeWidth={7} /><SvgText x={0} y={2} size={C.size} weight={700} fill={c.bg[2]} halo={false}>{r.text}</SvgText><Badge x={C.w / 2 - 6} y={-42} is="ok" k={ok} r={28} /></g>; })}
        {p.title && title > 0.01 && <g opacity={Math.min(1, title)}><SvgText x={g.cx} y={cy - 74} size={104 * (0.86 + 0.14 * title)} weight={700} fill={c.activeHi} halo={false}>{p.title.text}</SvgText></g>}
        {p.lanes && lanes > 0.01 && [[p.lanes.up, cy - R.ry - 54], [p.lanes.down, cy + R.ry + 56]].map(([s, y], i) => <SvgText key={i} x={g.cx} y={y as number} size={42} weight={600} mono fill={i ? c.activeHi : c.claudeText} opacity={lanes * (1 - 0.7 * endless) * (1 - Math.min(1, 3 * xk))} halo={false}>{s as string}</SvgText>)}
        {/* the counter and the bill */}
        {L && (() => { const k = ramp(f, L.at, 16, EASE.out), hot = Math.max(bump(f, L.at, 50), ...L.pulses.map((a) => bump(f, a, 50))), B = R.bill, rows = Math.min(16, n), from = Math.max(0, n - 16), roll = L.endlessAt <= f ? Math.max(0, n - 10) : 0, bh = B.head + 26 + (Math.min(10, n) + Math.min(6, roll)) * B.row, w = 24 * L.code.length + 48; return <>
          <g opacity={k}><rect x={g.cx - w / 2} y={cy - 150} width={w} height={80} rx={18} fill={mixHex(c.surface, c.active, 0.15 + 0.4 * hot)} stroke={mixHex(c.structure, c.activeHi, hot)} strokeWidth={5 + 4 * hot} opacity={1 - 0.7 * endless} /><SvgText x={g.cx} y={cy - 109} size={40} weight={700} mono fill={c.ink} opacity={1 - 0.6 * endless} halo={false}>{L.code}</SvgText></g>
          <SvgText x={g.cx} y={cy + 42} size={190} weight={700} fill={endless > 0.5 ? c.fail : stopped > 0.5 ? c.activeHi : c.ink} opacity={ramp(f, L.runAt - 10, 14, EASE.out)} halo={false}>{endless > 0.5 && n > 99 ? '∞' : String(n)}</SvgText><SvgText x={g.cx} y={cy + 160} size={48} weight={700} fill={c.ink} opacity={ramp(f, L.runAt - 10, 14, EASE.out)} halo={false}>{endless > 0.5 ? 'no limit' : stopped > 0.5 ? 'stop' : n === 1 ? 'round' : 'rounds'}</SvgText><Badge x={g.cx + 184} y={cy + 32} is="ok" k={stopped} r={42} />
          <g opacity={ramp(f, L.runAt - 10, 14, EASE.out)} {...ROUND}><path d={`M ${B.x} ${B.y} H ${B.x + B.w} V ${B.y + bh} ${Array.from({ length: 12 }, (_, i) => `l ${-B.w / 24} ${i % 1 === 0 ? 16 : 0} l ${-B.w / 24} -16`).join(' ')} Z`} fill={creamOf(c)} stroke={endless > 0.5 ? c.fail : c.ink} strokeWidth={6} /><SvgText x={B.x + B.w / 2} y={B.y + 46} size={46} weight={700} fill={c.bg[2]} halo={false}>{L.bill}</SvgText><path d={`M ${B.x + 24} ${B.y + B.head - 4} h ${B.w - 48}`} stroke={c.bg[2]} strokeWidth={5} />{Array.from({ length: rows }, (_, i) => <g key={i}><SvgText x={B.x + 32} y={B.y + B.head + 34 + i * B.row} size={40} weight={600} anchor="start" fill={from + i + 1 > L.n ? mixHex(c.fail, c.bg[2], 0.35) : c.bg[2]} halo={false}>{`round ${from + i + 1}`}</SvgText><circle cx={B.x + B.w - 48} cy={B.y + B.head + 33 + i * B.row} r={19} fill="none" stroke={c.bg[2]} strokeWidth={5} /><SvgText x={B.x + B.w - 48} y={B.y + B.head + 35 + i * B.row} size={26} weight={700} fill={c.bg[2]} halo={false}>$</SvgText></g>)}</g></>; })()}
        {/* the machine that does the rounds */}
        {X && xk > 0.01 && <g opacity={Math.min(1, xk * 1.6)} transform={`translate(0 ${(-90 * (1 - xk)).toFixed(2)})`} {...ROUND}><rect x={G.x} y={G.y} width={G.w} height={G.h} rx={36} fill={c.surface} fillOpacity={1 - 0.88 * glass} stroke={mixHex(c.structure, c.activeHi, Math.max(glass, bump(f, X.at + 20, 50)))} strokeWidth={10} />
          <g opacity={1 - glass}><Gear x={G.x + 330} y={G.y + 372} r={104} turn={runs * 1.7} color={mixHex(c.ink, c.active, 0.2)} fill={mixHex(c.structure, c.bg[2], 0.4)} /><Gear x={G.x + 566} y={G.y + 346} r={74} turn={-runs * 2.4 + 20} color={mixHex(c.ink, c.active, 0.2)} fill={mixHex(c.structure, c.bg[2], 0.55)} />{[0, 1, 2].map((i) => <circle key={i} cx={G.x + 730 + i * 62} cy={G.y + 470} r={20} fill={runs > 0 && Math.floor(runs / 14) % 3 === i ? c.activeHi : mixHex(c.structure, c.bg[2], 0.5)} stroke={c.ink} strokeWidth={5} />)}</g>
          <rect x={G.x + 60} y={G.y + 44} width={G.w - 120} height={112} rx={24} fill={mixHex(c.activeSoft, c.active, 0.15)} stroke={c.active} strokeWidth={6} opacity={1 - glass} /><SvgText x={G.x + G.w / 2} y={lerp(G.y + 103, cy, glass)} size={60} weight={700} fill={c.ink} halo={false}>{X.name}</SvgText><Badge x={G.x + G.w - 10} y={G.y + 10} is="ok" k={ramp(f, X.glassAt + 28, 14, EASE.overshoot)} r={44} /></g>}
        <Clerk x={cx1} y={py + 6 * (1 - ck)} s={R.s} m={1} look={0.9} opacity={ck} /><CodeBot x={cx2} y={py} s={R.s} hot={hotB} opacity={bk} />
        {hotC > 0.02 && <circle cx={cx1} cy={py - 2} r={118 + 10 * hotC} fill="none" stroke={c.claude} strokeWidth={8} opacity={0.75 * hotC * (p.decideAt !== undefined && f >= p.decideAt && f < p.decideAt + 70 ? 1 : 0)} />}
        <SvgText x={cx1} y={R.name - 40} size={48} weight={700} fill={c.claudeText} opacity={ck} halo={false}>{p.claude.name}</SvgText><SvgText x={cx2} y={R.name - 40} size={48} weight={700} fill={c.activeHi} opacity={bk} halo={false}>{p.code.name}</SvgText>
        {p.decideAt !== undefined && (() => { const k = ramp(f, p.decideAt, 14, EASE.overshoot) * (p.openAt !== undefined ? 1 - ramp(f, p.openAt - 10, 12, EASE.swift) : 1); return k <= 0.01 ? null : <g opacity={Math.min(1, k)} transform={`translate(${cx1 + 20} ${py - 186})`} {...ROUND}><rect x={-112} y={-50} width={224} height={92} rx={24} fill={c.claudeSoft} stroke={c.claude} strokeWidth={6} /><path d="M -16 40 L 0 66 L 16 40" fill={c.claudeSoft} stroke={c.claude} strokeWidth={6} /><SvgText x={0} y={-3} size={44} weight={700} fill={c.ink} halo={false}>next?</SvgText></g>; })()}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

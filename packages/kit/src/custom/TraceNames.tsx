// TraceNames: the tracking page of the parcel gets its real name, line by line it becomes the trace of an agent; beside it the door, where somebody blames the driver, until an arrow climbs up the list.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { interWidth } from '../theme/textWidth';
import { creamOf } from './cakeThings';
import { mixHex } from './color';
import { Walker } from './doorThings';
import { ROUND, bump, inOut, lerp } from './flowShared';
import { Bubble, SwapName } from './hotelThings';
import { NAMES, traceNamesWindows, type TraceNamesProps } from './traceModel';
import { Courier, DarkStreet, SmallHouse, StepSign } from './traceThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => traceNamesWindows(props as unknown as TraceNamesProps);

export const TraceNames: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as TraceNamesProps, f = useCurrentFrame(), c = usePalette(), on = (at: number, len = 16) => ramp(f, at, len, EASE.out), hot = (at: number, len = 46) => bump(f, at, len), sm = (at: number, len = 26) => ramp(f, at, len, EASE.smooth);
  const N = NAMES, D = N.door, cream = creamOf(c), y = (i: number) => N.y + N.head + N.row * i, up = sm(p.upAt, 54), last = p.rows.length - 1, ay = lerp(y(last) + N.row / 2, y(p.stopRow - 1) + N.row / 2, up), arrow = on(p.blame.at + 24), bw = interWidth(p.blame.text, 48, 700) + 76, blame = on(p.blame.at) * (1 - on(p.upAt - 4)), numbers = on(p.time.at - 6), ring = on(p.rows[last].at) * (1 - on(p.upAt));
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <g opacity={on(p.at, 20)}><DarkStreet f={f} moon={{ x: 1330, y: 210 }} /><SmallHouse x={D.x} y={D.ground} s={1} /></g>
        {/* the door */}
        <Courier x={1406} y={D.ground + 34} s={0.9} side={1} opacity={on(p.doorAt)} happy={lerp(0.6, -0.5, blame)} /><Walker x={1730} y={D.ground + 34} s={0.9} hair="long" tone="a" side={-1} arm={0.95 * blame} happy={lerp(0.2, -0.9, blame) + 0.7 * up} opacity={on(p.doorAt)} />
        <Bubble x={1640} y={296} w={bw} h={100} k={inOut(f, p.blame.at, p.upAt - 4)} lines={[p.blame.text]} size={48} line={58} by="guest" tone="a" tail={{ x: 1724, y: 420 }} />
        {ring > 0.01 && <path d={`M ${N.x + N.w + 8} ${y(last) + N.row / 2} Q 1250 ${y(last) + 40} 1286 ${D.ground - 168}`} stroke={c.activeHi} strokeWidth={8} strokeDasharray="3 18" fill="none" opacity={ring} {...ROUND} />}
        {/* the list */}
        <g opacity={on(p.at)} {...ROUND}><rect x={N.x} y={N.y} width={N.w} height={N.head + N.row * p.rows.length + 14} rx={30} fill={c.surface} stroke={mixHex(c.structure, c.activeHi, hot(p.title.then.at, 60))} strokeWidth={7} /><path d={`M ${N.x + 4} ${N.y + N.head - 6} h ${N.w - 8}`} stroke={c.structure} strokeWidth={5} />
          <g transform={`translate(${N.x + 44 + interWidth(f < p.title.then.at + 10 ? p.title.name : p.title.then.name, 58, 700) / 2} ${N.y + 54})`}><SwapName x={0} y={0} f={f} n={p.title} size={58} ramp={(a, b, q) => ramp(a, b, q, EASE.smooth)} /></g>
          {(() => { const k = sm(p.unit.at, 20), t = k > 0.5 ? p.unit.then : p.unit.name; return <SvgText x={N.x + N.w - (numbers > 0 ? 400 : 44)} y={N.y + 56} size={44} weight={700} anchor="end" fill={k > 0.5 ? c.activeHi : c.ink2} opacity={on(p.at + 8) * (1 - bump(f, p.unit.at, 20) * 0.9)} halo={false}>{t}</SvgText>; })()}<SvgText x={N.x + N.w - 34} y={N.y + 56} size={38} weight={650} anchor="end" fill={c.ink2} opacity={numbers} halo={false}>{p.toy}</SvgText>
          <path d={`M ${N.x + 62} ${y(0) + N.row / 2} V ${y(last) + N.row / 2}`} stroke={c.structure} strokeWidth={7} opacity={0.7} />
          {p.rows.map((r, i) => { const k = sm(r.at, 18), yy = y(i) + N.row / 2, h = Math.max(hot(r.at, 60), arrow * up * (Math.abs(ay - yy) < N.row / 2 ? 1 : 0), i === last ? 0.8 * ring : 0), claude = r.kind === 'write' || r.kind === 'answer', o = on(p.at + 6 + 5 * i); return <g key={i} opacity={o}><rect x={N.x + 112} y={y(i) + 8} width={N.w - 132} height={N.row - 16} rx={18} fill={mixHex(c.surface, c.activeSoft, 0.95 * h)} stroke={c.activeHi} strokeWidth={5 * h} strokeOpacity={h} />
            <circle cx={N.x + 62} cy={yy} r={38} fill={mixHex(c.bg[2], c.structure, 0.24)} stroke={k > 0.5 && claude ? c.claude : mixHex(c.structure, c.activeHi, h)} strokeWidth={6} /><StepSign x={N.x + 62} y={yy} s={0.56} kind="tick" opacity={1 - k} /><StepSign x={N.x + 62} y={yy} s={0.62} kind={r.kind} color={claude ? c.claude : c.ink} opacity={k} />
            {k < 1 && <SvgText x={N.x + 140} y={yy + 2 - 14 * k} size={N.size} weight={700} anchor="start" fill={c.ink2} opacity={1 - k} halo={false}>{r.from}</SvgText>}{k > 0.01 && <SvgText x={N.x + 140} y={yy + 2 + 14 * (1 - k)} size={N.size} weight={700} anchor="start" opacity={k} halo={false}>{r.to}</SvgText>}
            {p.time.values[i] && <SvgText x={N.x + N.w - 206} y={yy + 2} size={N.sum} weight={650} mono anchor="end" fill={cream} opacity={on(Math.max(p.time.at + 4 * i, r.at))} halo={false}>{p.time.values[i]}</SvgText>}{p.cost.values[i] && <SvgText x={N.x + N.w - 40} y={yy + 2} size={N.sum} weight={650} mono anchor="end" fill={cream} opacity={on(Math.max(p.cost.at + 4 * i, r.at))} halo={false}>{p.cost.values[i]}</SvgText>}</g>; })}
          {/* the way up the list */}
          {arrow > 0.01 && <g opacity={arrow}><path d={`M ${N.x + N.w + 34} ${y(last) + N.row / 2} V ${ay + 26}`} stroke={c.activeHi} strokeWidth={14} opacity={up > 0.02 ? 1 : 0} /><path d={`M ${N.x + N.w + 6} ${ay + 30} L ${N.x + N.w + 34} ${ay - 8} L ${N.x + N.w + 62} ${ay + 30}`} fill="none" stroke={c.activeHi} strokeWidth={14} opacity={up > 0.02 ? 1 : 0} /></g>}</g>
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

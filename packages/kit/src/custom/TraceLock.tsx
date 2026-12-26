// TraceLock: traces travel from a service over a wire to a monitoring room. Then one of them opens: a name, an address, a whole chat are in it. A lock goes on, one person may read it and one may not, and two lines are not stored.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { interWidth } from '../theme/textWidth';
import { Key } from './bankThings';
import { creamOf } from './cakeThings';
import { mixHex } from './color';
import { ROUND, bump, lerp } from './flowShared';
import { Padlock } from './formThings';
import { Badge, Clerk, Person } from './hotelThings';
import { ServerHouse } from './plugThings';
import { LOCK, traceLockWindows, type TraceLockProps } from './traceModel';
import { SmallHouse, StepSign, edgeOf } from './traceThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => traceLockWindows(props as unknown as TraceLockProps);

export const TraceLock: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as TraceLockProps, f = useCurrentFrame(), c = usePalette(), on = (at: number, len = 16) => ramp(f, at, len, EASE.out), hot = (at: number, len = 46) => bump(f, at, len), sm = (at: number, len = 26) => ramp(f, at, len, EASE.smooth);
  const M = LOCK.monitor, S = LOCK.sheet, cream = creamOf(c), dark = c.bg[2], open = sm(p.careAt, 30), room = 1 - open, mon = on(p.monitor.at - 10), wire = on(p.wire.at - 20, 30), shut = sm(p.lock.at, 18), yes = on(p.lock.okAt), no = on(p.lock.noAt), store = (i: number) => (i < p.store.keep ? 0 : sm(p.store.at + 10 * (i - p.store.keep), 20)), wx0 = 520, wx1 = M.x - 10, wy = 520, rowY = (i: number) => S.y + 190 + 156 * i;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {room > 0.01 && <g opacity={room}>
          <path d="M 0 868 H 1920" stroke={mixHex(c.structure, dark, 0.2)} strokeWidth={6} /><rect x={0} y={868} width={1920} height={212} fill={mixHex(dark, c.structure, 0.12)} />
          {/* the service with its agent */}
          <g opacity={on(p.at)} {...ROUND}><rect x={110} y={250} width={410} height={618} rx={28} fill={c.surface} stroke={edgeOf(c)} strokeWidth={8} /><rect x={110} y={250} width={410} height={92} rx={28} fill={mixHex(c.structure, dark, 0.4)} stroke={edgeOf(c)} strokeWidth={8} /><SvgText x={315} y={298} size={46} weight={750} halo={false}>{p.service}</SvgText><Clerk x={315} y={530} s={1.02} m={1} look={0.6} /></g>
          {/* the wire, and the traces on it */}
          <path d={`M ${wx0} ${wy} H ${lerp(wx0, wx1, wire)}`} stroke={c.structure} strokeWidth={14} {...ROUND} /><SvgText x={(wx0 + wx1) / 2} y={wy + 108} size={46} weight={750} fill={c.activeHi} opacity={on(p.wire.at)}>{p.wire.text}</SvgText>
          {[0, 1, 2, 3, 4, 5].map((i) => { const t = (f - p.wire.at + 34 - 34 * i) / 74; return t <= 0 || t >= 1 ? null : <g key={i} transform={`translate(${lerp(wx0 + 40, wx1 - 40, t)} ${wy - 6 * Math.sin(Math.PI * t)})`} opacity={Math.min(1, 6 * t, 6 * (1 - t))} {...ROUND}><rect x={-46} y={-58} width={92} height={116} rx={10} fill={cream} stroke={c.activeHi} strokeWidth={6} /><path d="M -26 -30 h 52 M -26 -4 h 36 M -26 22 h 46" stroke={mixHex(c.structure, dark, 0.3)} strokeWidth={9} /></g>; })}
          {/* the monitoring room */}
          <g opacity={mon} {...ROUND}><path d={`M ${M.x + M.w / 2 - 70} ${M.y + M.h} V 700 M ${M.x + M.w / 2 + 70} ${M.y + M.h} V 700`} stroke={edgeOf(c)} strokeWidth={12} /><ServerHouse x={M.x + M.w / 2} y={868} w={530} h={178} f={f} /><rect x={M.x} y={M.y} width={M.w} height={M.h} rx={28} fill={mixHex(dark, c.structure, 0.16)} stroke={edgeOf(c)} strokeWidth={10} /><SvgText x={M.x + M.w / 2} y={M.y + 56} size={46} weight={750} halo={false}>{p.monitor.text}</SvgText>{[0, 1, 2, 3, 4].map((i) => { const k = on(p.monitor.at + 8 + 12 * i, 18), w = [420, 300, 500, 220, 380][i]; return <g key={i} opacity={k}><StepSign x={M.x + 66} y={M.y + 130 + 68 * i} s={0.6} kind={(['message', 'write', 'call', 'result', 'answer'] as const)[i]} color={i === 1 || i === 4 ? c.claude : undefined} /><rect x={M.x + 116} y={M.y + 112 + 68 * i} width={w * k} height={36} rx={10} fill={mixHex(c.active, dark, 0.25 + 0.1 * i)} /></g>; })}</g>
        </g>}
        {/* one trace, open */}
        {open > 0.01 && <g opacity={open} transform={`translate(${S.x + S.w / 2} ${S.y + S.h / 2}) scale(${(0.5 + 0.5 * open).toFixed(3)}) translate(${-(S.x + S.w / 2)} ${-(S.y + S.h / 2)})`} {...ROUND}><rect x={S.x} y={S.y} width={S.w} height={S.h} rx={26} fill={c.surface} stroke={mixHex(c.structure, c.activeHi, shut)} strokeWidth={10} />{[0, 1, 2, 3].map((i) => <StepSign key={i} x={S.x + 90 + 90 * i} y={S.y + 76} s={0.76} kind={(['message', 'write', 'call', 'result'] as const)[i]} color={i === 1 ? c.claude : undefined} />)}<path d={`M ${S.x + 5} ${S.y + 140} h ${S.w - 10}`} stroke={c.structure} strokeWidth={5} />
          {p.inside.map((x, i) => { const k = on(x.at), b = store(i), yy = rowY(i); return <g key={x.text}><rect x={S.x + 34} y={yy - 30} width={S.w - 68} height={134} rx={20} fill={mixHex(mixHex(mixHex(c.surface, c.structure, 0.3), cream, k), c.surface, b)} stroke={b > 0.4 ? c.ink2 : 'none'} strokeWidth={5} strokeDasharray="20 14" /><path d={`M ${S.x + 70} ${yy + 18} h ${[420, 560, 480][i]} M ${S.x + 70} ${yy + 60} h ${[300, 380, 600][i]}`} stroke={mixHex(c.structure, dark, 0.15)} strokeWidth={18} opacity={0.6 * (1 - k)} /><g opacity={k}><g opacity={1 - 0.62 * b}>{x.kind === 'name' && <><clipPath id="tl-face"><rect x={S.x + 50} y={yy - 22} width={120} height={118} rx={12} /></clipPath><g clipPath="url(#tl-face)"><Person x={S.x + 110} y={yy + 34} s={0.52} hair="long" tone="a" happy={0.6} /></g></>}{x.kind === 'address' && <SmallHouse x={S.x + 110} y={yy + 92} s={0.215} />}{x.kind === 'chat' && <g><rect x={S.x + 54} y={yy - 14} width={84} height={42} rx={14} fill={c.active} /><rect x={S.x + 84} y={yy + 40} width={84} height={42} rx={14} fill={c.claude} /></g>}</g>
            <SvgText x={S.x + 206} y={yy + 39} size={S.size} weight={750} anchor="start" fill={b > 0.5 ? c.ink : dark} halo={false}>{x.text}</SvgText>{b > 0.01 && <path d={`M ${S.x + 192} ${yy + 40} h ${((interWidth(x.text, S.size, 700) + 34) * b).toFixed(1)}`} stroke={c.ink2} strokeWidth={6} />}</g></g>; })}
        </g>}
        <Padlock x={S.x + S.w - 40} y={S.y + 24} s={1.05} shut={shut} opacity={on(p.lock.at - 14)} />
        {/* who may read it */}
        {open > 0.01 && <g opacity={open}><Person x={290} y={430} s={1.12} hair="dev" tone="a" happy={lerp(0.1, 0.9, yes)} /><g opacity={yes}><Key x={300} y={756} s={0.9} hot={1} /></g><Badge x={420} y={330} is="ok" k={yes} r={46} /><g opacity={1 - 0.55 * no}><Person x={1620} y={430} s={1.12} hair="short" tone="n" happy={lerp(0.1, -0.6, no)} /></g>{no > 0.01 && <g opacity={no} {...ROUND}><circle cx={1500} cy={330} r={42} fill={dark} stroke={c.ink2} strokeWidth={7} /><path d="M 1478 330 h 44" stroke={c.ink2} strokeWidth={11} /></g>}</g>}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

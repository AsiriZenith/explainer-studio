// TwoPlaces: a house in the evening, cut open: app and server on one desk, joined by a short cable. Far away a house full of servers; a wire runs over poles to it, with an address and a key.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { Key } from './bankThings';
import { creamOf } from './cakeThings';
import { mixHex } from './color';
import { ROUND, bump, lerp } from './flowShared';
import { Badge } from './hotelThings';
import { PLACES, placesWindows, type TwoPlacesProps } from './plugModel';
import { AppIcon, MoonSky, PlugHead, ServerHouse, ServiceArt, SocketSide } from './plugThings';
import { Skyline } from './taxiThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => placesWindows(props as unknown as TwoPlacesProps);

export const TwoPlaces: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as TwoPlacesProps, f = useCurrentFrame(), c = usePalette(), G = PLACES, H = G.home, on = (at: number | undefined, len = 16) => (at === undefined ? 0 : ramp(f, at, len, EASE.out));
  const hk = on(p.home.at, 24), ak = on(p.app.at, 18), nk = on(p.near.at, 20), fk = on(p.far.at, 24), wire = ramp(f, p.reachAt, 44, EASE.smooth), join = ramp(f, p.near.at + 12, 20, EASE.smooth), calm = 1 - 0.55 * fk, deskY = 772, A = G.app, N = G.near, F = G.far, appR = A.x + A.w / 2;
  // the poles carry the wire from the house to the servers
  const poles = [1040, 1250], topY = 470, path = `M ${H.x + H.w} 420 Q ${(H.x + H.w + poles[0]) / 2} 510 ${poles[0]} ${topY} Q ${(poles[0] + poles[1]) / 2} 560 ${poles[1]} ${topY} Q ${(poles[1] + F.x - F.w / 2) / 2} 570 ${F.x - F.w / 2} 520`;
  const dot = (t: number) => { const s = [{ a: [H.x + H.w, 420], m: [(H.x + H.w + poles[0]) / 2, 510], b: [poles[0], topY] }, { a: [poles[0], topY], m: [(poles[0] + poles[1]) / 2, 560], b: [poles[1], topY] }, { a: [poles[1], topY], m: [(poles[1] + F.x - F.w / 2) / 2, 570], b: [F.x - F.w / 2, 520] }], i = Math.max(0, Math.min(2, Math.floor(t * 3))), u = t * 3 - i, q = s[i]; return [0, 1].map((j) => (1 - u) * (1 - u) * q.a[j] + 2 * u * (1 - u) * q.m[j] + u * u * q.b[j]); };
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <Skyline y={G.floor} opacity={0.35 + 0.65 * hk} /><MoonSky x={1004} y={336} s={0.68} opacity={hk} /><path d={`M 72 ${G.floor} H 1848`} stroke={c.structure} strokeWidth={10} {...ROUND} />
        {/* the house, cut open; it stands in the middle until there is something far away */}
        <g transform={`translate(${(464 * (1 - ramp(f, p.far.at - 24, 34, EASE.smooth))).toFixed(1)} 0)`}>
        <g opacity={hk} {...ROUND}><path d={`M ${H.x - 24} ${H.y + 96} L ${H.x + H.w / 2} ${H.y - 56} L ${H.x + H.w + 24} ${H.y + 96}`} fill={mixHex(c.structure, c.bg[2], 0.45)} stroke={c.ink} strokeWidth={9} /><rect x={H.x} y={H.y + 96} width={H.w} height={G.floor - H.y - 96} fill={mixHex(c.bg[1], creamOf(c), 0.1 + 0.12 * calm)} stroke={c.ink} strokeWidth={9} />
          <path d={`M ${H.x + 40} ${deskY} H ${H.x + H.w - 40} M ${H.x + 90} ${deskY} V ${G.floor - 6} M ${H.x + H.w - 90} ${deskY} V ${G.floor - 6}`} stroke={mixHex(c.structure, c.ink, 0.3)} strokeWidth={17} /></g>
        {/* the app, and the server right beside it */}
        <g opacity={ak} {...ROUND}><rect x={A.x - A.w / 2} y={A.y - A.h / 2} width={A.w} height={A.h - 6} rx={20} fill={mixHex(c.surface, c.activeSoft, 0.4)} stroke={mixHex(c.structure, c.activeHi, Math.max(bump(f, p.app.at, 40), bump(f, p.talkAt, 60)))} strokeWidth={8} /><path d={`M ${A.x} ${A.y + A.h / 2 - 2} v 16 M ${A.x - 60} ${deskY - 12} h 120`} stroke={c.ink} strokeWidth={11} /><AppIcon x={A.x} y={A.y - 34} s={1.35} sign="office" /><SvgText x={A.x} y={A.y + 58} size={44} weight={700} halo={false}>{p.app.name}</SvgText></g>
        <g opacity={nk * (0.45 + 0.55 * calm)} {...ROUND}><rect x={N.x - N.w / 2} y={N.y - N.h / 2 + 10} width={N.w} height={N.h - 14} rx={20} fill={mixHex(c.active, c.bg[2], 0.68)} stroke={mixHex(c.ink, c.activeHi, bump(f, p.near.at, 40))} strokeWidth={8} /><path d={`M ${N.x - 70} ${deskY - 14} h 140`} stroke={c.ink} strokeWidth={11} /><ServiceArt x={N.x} y={N.y - 26} s={1.05} kind="calendar" /><SvgText x={N.x} y={N.y + 66} size={42} weight={700} halo={false}>{p.near.name}</SvgText>
          <path d={`M ${N.x - N.w / 2} ${A.y} H ${lerp(N.x - N.w / 2 - 6, appR + 134, join)}`} stroke={c.activeHi} strokeWidth={11} opacity={join} /><PlugHead x={lerp(540, appR + 46, join)} y={A.y} s={0.72} turn={180} hot={join} /></g><SocketSide x={appR + 46} y={A.y} s={0.72} turn={180} hot={join} opacity={ak} />
        {f >= p.talkAt && fk < 0.9 && [0, 1].map((i) => { const u = ((f - p.talkAt) / 34 + i / 2) % 1, t = i ? u : 1 - u; return <circle key={i} cx={lerp(appR + 100, N.x - N.w / 2, t)} cy={A.y - 46 + i * 92} r={12} fill={c.activeHi} opacity={Math.sin(Math.PI * u) * (1 - fk)} />; })}
        {/* no network needed */}
        {(() => { const k = on(p.noNet.at, 16) * (1 - fk); return k <= 0.01 ? null : <g opacity={k} transform="translate(376 400)" {...ROUND}><g fill="none" stroke={c.ink2} strokeWidth={13}><path d="M -66 -8 Q 0 -66 66 -8" /><path d="M -38 24 Q 0 -10 38 24" /></g><circle cy={52} r={11} fill={c.ink2} /><path d={`M -58 62 L ${lerp(-58, 58, k)} ${lerp(62, -52, k)}`} stroke={c.ink} strokeWidth={13} /><SvgText x={96} y={12} size={42} weight={700} anchor="start" halo={false}>{p.noNet.text}</SvgText></g>; })()}
          <SvgText x={H.x + H.w / 2} y={G.name} size={46} weight={700} opacity={hk * (0.5 + 0.5 * calm)} halo={false}><tspan>{p.home.name}</tspan><tspan fill={c.ink2}>{` (${p.nearHow})`}</tspan></SvgText></g>
        {/* far away */}
        <ServerHouse x={F.x} y={G.floor - 6} w={F.w} h={452} rows={4} hot={Math.max(bump(f, p.far.at, 50), 0.6 * on(p.key.at + 40))} opacity={fk} f={f} />{fk > 0.01 && <g opacity={fk}><rect x={F.x - 124} y={G.floor - 104} width={248} height={76} rx={14} fill={c.bg[2]} stroke={c.ink} strokeWidth={6} /><SvgText x={F.x} y={G.floor - 64} size={38} weight={700} halo={false}>{p.near.name}</SvgText></g>}
        {fk > 0.01 && <g opacity={fk} {...ROUND}>{poles.map((x) => <path key={x} d={`M ${x} ${G.floor - 6} V ${topY - 30} M ${x - 46} ${topY - 6} H ${x + 46}`} stroke={mixHex(c.structure, c.ink, 0.25)} strokeWidth={13} />)}<path d={path} fill="none" stroke={c.activeHi} strokeWidth={9} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - wire} opacity={wire > 0.01 ? 1 : 0} /></g>}
        {f >= p.reachAt + 44 && [0, 1, 2].map((i) => { const u = ((f - p.reachAt - 44) / 96 + i / 3) % 1, [x, y] = dot(i % 2 ? 1 - u : u); return <circle key={i} cx={x} cy={y} r={12} fill={c.ink} stroke={c.activeHi} strokeWidth={5} opacity={0.4 + 0.6 * ramp(f, p.key.at + 24, 12, EASE.out)} />; })}
        {(() => { const k = on(p.address.at, 16), B = G.address, w = p.address.text.length * B.size * 0.602 + 80; return <g opacity={k} transform={`translate(0 ${(18 * (1 - k)).toFixed(1)})`}><rect x={B.x - w / 2} y={B.y - 44} width={w} height={88} rx={44} fill={c.bg[2]} stroke={c.activeHi} strokeWidth={7} /><SvgText x={B.x} y={B.y + 2} size={B.size} weight={700} mono fill={c.ink} halo={false}>{p.address.text}</SvgText></g>; })()}
        {(() => { const k = on(p.key.at, 18), go = ramp(f, p.key.at + 14, 26, EASE.smooth); return k <= 0.01 ? null : <g opacity={k}><Key x={lerp(1120, 1270, go)} y={352} s={1.05} hot={1} turn={0} /><SvgText x={lerp(1232, 1382, go)} y={352} size={42} weight={700} anchor="start" halo={true}>{p.key.text}</SvgText><Badge x={F.x + F.w / 2 - 8} y={410} is="ok" k={ramp(f, p.key.at + 38, 14, EASE.overshoot)} r={38} /></g>; })()}
        <SvgText x={1420} y={G.name} size={46} weight={700} opacity={fk} halo={false}><tspan>{p.far.name}</tspan><tspan fill={c.ink2}>{` (${p.farHow})`}</tspan></SvgText>
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

// KeySources: a program asks its surroundings for the key. On a laptop it comes from a small file that no photo may show; on a server from a safe.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { Key, Safe } from './bankThings';
import { mixHex } from './color';
import { bump, lerp } from './flowShared';
import { Badge } from './hotelThings';
import { SOURCE, frameWindows, type KeySourcesProps } from './keyModel';
import { Camera, CodeFile } from './keyThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => frameWindows(props as unknown as KeySourcesProps);
const soft = (f: number, at: number, len: number) => ramp(f, at, len, EASE.smooth);

export const KeySources: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as KeySourcesProps, f = useCurrentFrame(), c = usePalette();
  const A = SOURCE.area, F = SOURCE.file, S = SOURCE.slot, L = SOURCE.laptop, K = SOURCE.card, Q = SOURCE.photo, V = SOURCE.server, Z = SOURCE.safe, on = ramp(f, p.program.at, 22, EASE.out), vk = ramp(f, p.variable.at, 20, EASE.out), ask = Math.max(0, ...p.program.asks.map((a) => bump(f, a, 50))), ek = ramp(f, p.env.at, 22, EASE.out), swap = soft(f, p.server.at - 6, 24), give = ramp(f, p.env.giveAt, SOURCE.fly, EASE.smooth), give2 = ramp(f, p.server.giveAt, SOURCE.fly, EASE.smooth), has = f < p.server.at - 6 ? (give >= 1 ? 1 : 0) : give2 >= 1 ? 1 : 0, ik = ramp(f, p.ignore.at, 20, EASE.out), lk = ramp(f, p.ignore.lineAt, 16, EASE.out), ph = ramp(f, p.photo.at, 18, EASE.out), flash = f >= p.photo.at - 6 && f < p.photo.at + 14 ? 1 - Math.max(0, f - p.photo.at) / 14 : 0, ck = ramp(f, p.photo.at - 40, 18, EASE.out), okk = ramp(f, p.photo.okAt, 14, EASE.out), sv = ramp(f, p.server.at + 4, 22, EASE.out);
  const mid = 464 * (1 - soft(f, p.env.at - 26, 26)), slotKey = { x: S.x + 70, y: S.y + S.h / 2 }, cardY = L.y + 70, envX = L.x + 40, ignX = L.x + L.w - 40 - K.w, from = { x: envX + 100, y: cardY + 190 };
  const fly = (t: number, a: { x: number; y: number }) => t <= 0.001 || t >= 1 ? null : <Key x={lerp(a.x, slotKey.x, Math.min(1, t / 0.75))} y={t < 0.75 ? lerp(a.y, S.y - 27, EASE.smooth(Math.min(1, Math.max(0, (t - 0.1) / 0.45)))) : lerp(S.y - 27, slotKey.y, (t - 0.75) / 0.25)} s={lerp(1, 0.58, t)} hot={1} turn={-12} />;
  const file = (x: number, name: string, k: number, hot: number, children: React.ReactNode) => k <= 0.01 ? null : <g opacity={k} transform={`translate(0 ${((1 - k) * 34).toFixed(2)})`}><path d={`M ${x} ${cardY + 20} Q ${x} ${cardY} ${x + 20} ${cardY} H ${x + K.w - 64} L ${x + K.w} ${cardY + 64} V ${cardY + K.h - 20} Q ${x + K.w} ${cardY + K.h} ${x + K.w - 20} ${cardY + K.h} H ${x + 20} Q ${x} ${cardY + K.h} ${x} ${cardY + K.h - 20} Z`} fill={mixHex(c.surface, c.activeSoft, hot)} stroke={mixHex(c.structure, c.activeHi, hot)} strokeWidth={6 + 3 * hot} strokeLinejoin="round" /><path d={`M ${x + K.w - 64} ${cardY} V ${cardY + 64} H ${x + K.w}`} fill="none" stroke={mixHex(c.structure, c.activeHi, hot)} strokeWidth={5} strokeLinejoin="round" /><SvgText x={x + 30} y={cardY + 52} size={K.size + 4} weight={700} mono anchor="start" fill={c.ink} halo={false}>{name}</SvgText>{children}</g>;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <g transform={`translate(${mid.toFixed(2)} 0)`}>
        {p.program.asks.map((a, i) => { const t = (f - a) / 44; return t <= 0 || t >= 1 ? null : <rect key={i} x={A.x - 90 * t} y={A.y - 40 * t} width={A.w + 180 * t} height={A.h + 80 * t} rx={44 + 40 * t} fill="none" stroke={c.activeHi} strokeWidth={7} opacity={1 - t} />; })}
        <rect x={A.x} y={A.y} width={A.w} height={A.h} rx={44} fill={mixHex(c.bg[2], c.structure, 0.08 + 0.1 * ask)} stroke={mixHex(c.structure, c.activeHi, ask)} strokeWidth={6 + 3 * ask} strokeDasharray="6 18" strokeLinecap="round" opacity={on} />
        <CodeFile x={F.x} y={F.y + (1 - on) * 30} w={F.w} h={F.h} name={p.program.name} size={F.size} row={F.row} rows={[{ len: 0.5 }, { len: 0.68 }, { text: 'key: ask outside', hot: Math.max(ask, 0.35 * vk) }, { len: 0.76 }]} hot={0.5 * ask} opacity={on} />
        <path d={`M ${S.x + S.w / 2} ${F.y + F.h + 4} V ${S.y - 6}`} stroke={mixHex(c.structure, c.activeHi, Math.max(ask, has))} strokeWidth={9} strokeDasharray={has ? undefined : '14 14'} opacity={on} />
        <g opacity={on}><rect x={S.x} y={S.y} width={S.w} height={S.h} rx={26} fill={mixHex(c.bg[2], c.activeSoft, has)} stroke={has ? c.active : mixHex(c.ink2, c.activeHi, ask)} strokeWidth={6} strokeDasharray={has ? undefined : '18 14'} />{!has && <SvgText x={slotKey.x} y={slotKey.y + 2} size={62} weight={700} fill={c.activeHi} opacity={0.5 + 0.5 * Math.abs(Math.sin(f / 16))} halo={false}>?</SvgText>}<SvgText x={S.x + 136} y={S.y + S.h / 2 + 2} size={S.size} weight={700} anchor="start" mono fill={c.ink} opacity={vk} halo={false}>{p.variable.text}</SvgText></g>
        {has > 0 && <Key x={slotKey.x} y={slotKey.y} s={0.58} turn={-12} hot={Math.max(bump(f, p.env.giveAt + SOURCE.fly, 50), bump(f, p.server.giveAt + SOURCE.fly, 60))} />}
        <SvgText x={A.x + A.w / 2} y={SOURCE.name.y} size={SOURCE.name.size} weight={700} fill={c.activeHi} opacity={vk} halo={false}>{p.variable.name}</SvgText>
        </g>
        {swap < 0.99 && <g opacity={1 - swap} transform={`translate(${(90 * swap).toFixed(2)} 0)`}><g opacity={ek}><rect x={L.x} y={L.y} width={L.w} height={L.h} rx={30} fill={c.bg[2]} stroke={c.ink} strokeWidth={9} /><path d={`M ${L.x - 34} ${L.y + L.h + 34} H ${L.x + L.w + 34} L ${L.x + L.w + 4} ${L.y + L.h + 76} H ${L.x - 4} Z`} fill={mixHex(c.structure, c.bg[2], 0.5)} stroke={c.ink} strokeWidth={8} strokeLinejoin="round" /></g>
          {file(envX, p.env.name, ek, Math.max(bump(f, p.env.at + 10, 60), bump(f, p.env.giveAt, 40)), <><Key x={from.x} y={from.y} s={0.86} turn={-12} /><SvgText x={envX + 184} y={from.y + 2} size={38} weight={600} mono anchor="start" fill={c.ink2} halo={false}>sk-…</SvgText></>)}<SvgText x={envX + K.w / 2} y={cardY + K.h + 44} size={36} weight={600} fill={c.ink2} opacity={ek * (1 - ph)} halo={false}>{p.env.note}</SvgText>
          {file(ignX, p.ignore.name, ik, bump(f, p.ignore.at + 6, 50), <g opacity={lk}><rect x={ignX + 24} y={cardY + 138} width={K.w - 48} height={92} rx={16} fill={c.activeSoft} stroke={c.active} strokeWidth={5} /><SvgText x={ignX + 50} y={cardY + 186} size={48} weight={700} mono anchor="start" fill={c.ink} halo={false}>{p.env.name}</SvgText><Badge x={ignX + K.w - 66} y={cardY + 184} is="ok" k={lk} r={30} /></g>)}
          {ck > 0.01 && <g opacity={ck}><Camera x={1560} y={650} s={1.02 + 0.06 * flash} flash={flash} opacity={1 - ph} /></g>}
          {ph > 0.01 && (() => { const x = Q.x - Q.w / 2, y = Q.y - Q.h / 2, paper = mixHex(c.ink, c.structure, 0.1); return <g opacity={Math.min(1, 2 * ph)} transform={`translate(${Q.x} ${Q.y}) scale(${lerp(0.3, 1, ph).toFixed(4)}) rotate(${(-2 * ph).toFixed(2)}) translate(${-Q.x} ${-Q.y})`}><rect x={x} y={y} width={Q.w} height={Q.h} rx={18} fill={paper} stroke={c.structure} strokeWidth={6} /><rect x={x + 26} y={y + 26} width={Q.w - 52} height={Q.h - 118} rx={10} fill={c.surface} />{p.photo.files.map((n, i) => <g key={n}><path d={`M ${x + 74} ${y + 66 + i * 96} h 36 l 16 16 v 44 h -52 Z`} fill="none" stroke={c.structure} strokeWidth={6} strokeLinejoin="round" /><SvgText x={x + 156} y={y + 98 + i * 96} size={42} weight={600} mono anchor="start" fill={c.ink} halo={false}>{n}</SvgText></g>)}
            {(() => { const yy = y + 98 + p.photo.files.length * 96; return <g opacity={okk}><rect x={x + 56} y={yy - 40} width={Q.w - 112} height={80} rx={14} fill="none" stroke={c.ok} strokeWidth={5} strokeDasharray="16 13" /><SvgText x={x + Q.w / 2} y={yy + 2} size={42} weight={700} fill={c.ok} halo={false}>{`no ${p.env.name}`}</SvgText></g>; })()}<SvgText x={Q.x} y={y + Q.h - 44} size={44} weight={700} fill={c.bg[2]} halo={false}>photo in Git</SvgText><Badge x={x + Q.w - 6} y={y + 8} is="ok" k={okk} r={42} /></g>; })()}</g>}
        {sv > 0.01 && <g opacity={sv} transform={`translate(${((1 - sv) * 80).toFixed(2)} 0)`}><rect x={V.x} y={V.y} width={V.w} height={V.h - 74} rx={22} fill={mixHex(c.structure, c.bg[2], 0.62)} stroke={c.ink} strokeWidth={8} />{[0, 1, 2, 3].map((i) => <g key={i}><rect x={V.x + 30} y={V.y + 34 + i * 142} width={V.w - 60} height={112} rx={14} fill={c.bg[2]} stroke={c.structure} strokeWidth={5} /><path d={`M ${V.x + 60} ${V.y + 90 + i * 142} h 120`} stroke={c.structure} strokeWidth={13} strokeLinecap="round" /><circle cx={V.x + V.w - 72} cy={V.y + 90 + i * 142} r={13} fill={(f + i * 9) % 48 < 30 ? c.activeHi : c.activeSoft} /></g>)}<SvgText x={V.x + V.w / 2} y={V.y + V.h - 30} size={48} weight={700} fill={c.ink} halo={false}>{p.server.name}</SvgText>
          <Safe x={Z.x} y={Z.y} w={Z.w} h={Z.h} name={p.server.safe} open={soft(f, p.server.giveAt - 22, 18) * (1 - soft(f, p.server.giveAt + SOURCE.fly + 14, 20))} inside={<Key x={Z.x + Z.w * 0.62} y={Z.y + 280} s={1.1} turn={-12} />} hot={bump(f, p.server.giveAt - 20, 50)} /></g>}
        {fly(give, from)}{fly(give2, { x: Z.x + Z.w * 0.62, y: Z.y + 280 })}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

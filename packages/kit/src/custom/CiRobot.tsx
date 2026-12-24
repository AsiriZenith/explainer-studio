// CiRobot: a robot tests the code after every change and needs a key. In its instructions stands only the name of the key; the value comes from a safe.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { Key, Safe } from './bankThings';
import { mixHex } from './color';
import { ROUND, bump, inOut, lerp } from './flowShared';
import { Badge, Bubble } from './hotelThings';
import { CI, ciWindows, type CiRobotProps } from './keyModel';
import { Camera, CiBot } from './keyThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => ciWindows(props as unknown as CiRobotProps);
const soft = (f: number, at: number, len: number) => ramp(f, at, len, EASE.smooth);

export const CiRobot: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as CiRobotProps, f = useCurrentFrame(), c = usePalette();
  const R = CI.robot, S = CI.sheet, L = CI.belt, K = CI.card, Z = CI.safe, on = ramp(f, p.robot.at, 24, EASE.out), hot = Math.max(0, ...p.robot.pulses.map((a) => bump(f, a, 46)), bump(f, p.safe.giveAt + CI.fly, 60)), bk = ramp(f, p.belt.at, 20, EASE.out) * (1 - soft(f, p.sheet.at - 10, 18)), sk = ramp(f, p.sheet.at, 22, EASE.out), named = soft(f, p.sheet.nameAt, 18), bad = ramp(f, p.sheet.badAt, 16, EASE.out) * (1 - ramp(f, p.safe.fillAt, 14, EASE.out)), ph = ramp(f, p.sheet.photoAt, 16, EASE.out) * (1 - soft(f, p.safe.at - 12, 14)), flash = f >= p.sheet.photoAt - 5 && f < p.sheet.photoAt + 14 ? 1 - Math.max(0, f - p.sheet.photoAt) / 14 : 0, zk = ramp(f, p.safe.at, 22, EASE.out), give = ramp(f, p.safe.giveAt, CI.fly, EASE.smooth), hand = { x: R.x + 214 * R.s, y: R.y + 30 };
  const last = p.sheet.lines.length - 1, mid = 614 * (1 - soft(f, p.belt.at - 26, 26)), fill = ramp(f, p.safe.fillAt, 34, EASE.smooth), indent = (l: string) => S.x + S.pad + (l.length - l.trimStart().length) * S.size * 0.6, rowY = (i: number) => S.y + S.head + 40 + i * S.row, span = (K.end - K.stop) + 700;
  const cards = Array.from({ length: 12 }, (_, i) => { const t = f - p.belt.at - i * p.belt.every; return { i, t, x: 700 + (t / 100) * span * 0.55 }; }).filter((q) => q.t > 0 && q.x < 1800 && p.belt.at + q.i * p.belt.every < p.sheet.at);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <g opacity={on} transform={`translate(${mid.toFixed(2)} 0)`}><path d={`M 96 ${R.y + 380} H 600`} stroke={c.ink2} strokeWidth={7} strokeLinecap="round" /></g>
        {bk > 0.01 && <g opacity={bk}><rect x={654} y={640} width={1170} height={56} rx={28} fill={mixHex(c.structure, c.bg[2], 0.6)} stroke={c.structure} strokeWidth={6} />{Array.from({ length: 11 }, (_, i) => <circle key={i} cx={690 + i * 110} cy={668} r={15} fill={c.bg[2]} stroke={c.ink2} strokeWidth={5} />)}<path d="M 760 696 V 800 M 1718 696 V 800" stroke={c.structure} strokeWidth={14} strokeLinecap="round" />
          {cards.map(({ i, t, x }) => { const ok = ramp(t, 44, 12, EASE.out); return <g key={i} opacity={Math.min(1, t / 10, (1800 - x) / 80)}><rect x={x - 130} y={346} width={260} height={286} rx={20} fill={c.surface} stroke={ok > 0.4 ? c.ok : c.structure} strokeWidth={7} /><SvgText x={x} y={396} size={48} weight={700} mono fill={c.ink} halo={false}>{'</>'}</SvgText>{[0.8, 0.55, 0.7].map((w, j) => <path key={j} d={`M ${x - 92} ${456 + j * 50} h ${184 * w}`} stroke={c.structure} strokeWidth={15} strokeLinecap="round" />)}<Badge x={x + 122} y={354} is="ok" k={ok} r={42} /></g>; })}
          {(() => { const q = cards.find((z) => z.t < 56); return q ? <path d={`M ${hand.x} ${hand.y + 40} L ${q.x - 130} 400 V 590 Z`} fill={c.activeHi} opacity={0.18 * Math.min(1, q.t / 14)} /> : null; })()}</g>}
        <g transform={`translate(${mid.toFixed(2)} 0)`}><CiBot x={R.x} y={R.y + (1 - on) * 30} s={R.s} opacity={on} hot={hot} look={f >= p.belt.at ? 1 : 0} arm={Math.max(bk, ramp(f, p.safe.giveAt - 14, 16, EASE.out))} sign={p.robot.name} />
        <SvgText x={R.x} y={CI.name.y + 42} size={CI.long} weight={700} fill={c.activeHi} opacity={ramp(f, p.robot.long.at, 16, EASE.out)} halo={false}>{p.robot.long.text}</SvgText>
        <Bubble x={R.x + 210} y={214} w={250} h={108} k={inOut(f, p.asks.at, p.asks.until)} lines={[p.asks.text]} size={52} line={56} by="guest" tone="a" tail={{ x: R.x + 100, y: R.y - 88 }} /></g>
        {sk > 0.01 && <g opacity={sk} transform={`translate(${((1 - sk) * 60).toFixed(2)} 0)`}><rect x={S.x} y={S.y} width={S.w} height={S.h} rx={24} fill={c.surface} stroke={bad > 0.4 ? c.fail : mixHex(c.structure, c.ok, named)} strokeWidth={6} strokeDasharray={bad > 0.4 ? '22 15' : undefined} /><path d={`M ${S.x} ${S.y + S.head - 8} h ${S.w}`} stroke={c.structure} strokeWidth={5} /><SvgText x={S.x + S.w / 2} y={S.y + 36} size={42} weight={700} fill={c.ink} halo={false}>{p.sheet.name}</SvgText>
          {Math.max(bad, named) > 0.01 && <rect x={S.x + 12} y={rowY(last) - 28} width={S.w - 24} height={58} rx={12} fill={named > 0.5 ? c.activeSoft : mixHex(c.surface, c.fail, 0.3 * bad)} opacity={Math.max(bad, named)} />}
          {p.sheet.lines.map((l, i) => i < last ? <SvgText key={i} x={indent(l)} y={rowY(i) + 1} size={S.size} weight={600} mono anchor="start" fill={c.ink} halo={false}>{l.trimStart()}</SvgText> : <g key={i}><SvgText x={indent(l)} y={rowY(i) + 1} size={S.size} weight={600} mono anchor="start" fill={c.ink} opacity={(1 - named) * Math.max(0.0, ramp(f, p.sheet.badAt - 14, 12, EASE.out))} halo={false}>{f >= p.safe.fillAt ? p.sheet.raw.trimStart().split(' ')[0] : p.sheet.raw.trimStart()}</SvgText><SvgText x={indent(l)} y={rowY(i) + 1} size={S.size} weight={700} mono anchor="start" fill={c.ink} opacity={named} halo={false}>{l.trimStart()}</SvgText></g>)}<Badge x={S.x + S.w - 10} y={S.y + 10} is="fail" k={bad} r={42} /><Badge x={S.x + S.w - 10} y={S.y + 10} is="ok" k={ramp(f, p.sheet.nameAt + 16, 14, EASE.out)} r={42} /></g>}
        {(() => { const k = ramp(f, p.sheet.photoAt - 30, 16, EASE.out) * (1 - soft(f, p.safe.at - 12, 14)); return k <= 0.01 ? null : <g opacity={k}><Camera x={900} y={680} s={1.25} flash={flash} />{ph > 0.01 && <g opacity={ph} transform={`translate(${lerp(900, 1400, ph).toFixed(2)} 672) scale(${lerp(0.3, 1, ph).toFixed(3)}) rotate(4)`}><rect x={-250} y={-150} width={500} height={310} rx={16} fill={mixHex(c.ink, c.structure, 0.1)} stroke={c.fail} strokeWidth={7} strokeDasharray="20 14" /><rect x={-226} y={-126} width={452} height={196} rx={8} fill={c.surface} /><path d="M -190 -86 h 160 M -190 -42 h 90" stroke={c.structure} strokeWidth={14} strokeLinecap="round" /><rect x={-200} y={-8} width={400} height={62} rx={10} fill={mixHex(c.surface, c.fail, 0.3)} /><Key x={-140} y={24} s={0.6} turn={-12} /><SvgText x={46} y={24} size={38} weight={600} mono fill={c.ink} halo={false}>sk-ant-…</SvgText><SvgText x={0} y={116} size={44} weight={700} fill={c.bg[2]} halo={false}>photo in Git</SvgText></g>}</g>; })()}
        {zk > 0.01 && <g><Safe x={Z.x} y={Z.y + (1 - zk) * 30} w={Z.w} h={Z.h} name={p.safe.name} opacity={zk} open={Math.max(soft(f, p.safe.fillAt - 18, 16) * (1 - soft(f, p.safe.fillAt + 40, 16)), soft(f, p.safe.giveAt - 22, 18))} inside={fill < 1 ? <></> : <Key x={Z.x + Z.w * 0.62} y={Z.y + 210} s={1.1} turn={-12} />} hot={Math.max(bump(f, p.safe.at + 10, 50), bump(f, p.sheet.nameAt, 50))} />
          <g opacity={named * (1 - 0.5 * give)}><path d={`M ${S.x + 590} ${S.y + S.h + 16} V 640 H ${Z.x - 26}`} fill="none" stroke={c.active} strokeWidth={8} strokeDasharray="18 15" {...ROUND} /><path d={`M ${Z.x - 48} 618 l 24 22 l -24 22`} fill="none" stroke={c.active} strokeWidth={8} {...ROUND} /></g></g>}
        {fill > 0.001 && fill < 1 && <Key x={lerp(S.x + 560, Z.x + Z.w * 0.62, fill)} y={lerp(rowY(last), Z.y + 210, fill)} s={lerp(0.6, 1.1, fill)} hot={1} turn={-12} />}
        {give > 0.001 && <Key x={lerp(Z.x + Z.w * 0.62, hand.x + 8, give)} y={lerp(Z.y + 210, hand.y + 60, give) - 40 * Math.sin(Math.PI * give)} s={lerp(1.1, 0.96, give)} hot={give < 1 ? 1 : bump(f, p.safe.giveAt + CI.fly, 60)} turn={-14} />}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

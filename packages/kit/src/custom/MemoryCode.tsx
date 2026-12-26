// MemoryCode: the memory tool in Python, large, and beside it what the lines do: one folder for each customer with a wall between them (and what happens with one folder for all), then the loop, and Claude looks into /memories by itself.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { CodeSheet } from './CodeSheet';
import { creamOf } from './cakeThings';
import { mixHex } from './color';
import { codeFit } from './crossModel';
import { ROUND, bump, inOut, lerp } from './flowShared';
import { Badge, Clerk, Person } from './hotelThings';
import { monoWidth } from '../theme/textWidth';
import { MEM, memoryWindows, type MemoryCodeProps } from './lightModel';
import { MemFolder } from './lightThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => memoryWindows(props as unknown as MemoryCodeProps);

export const MemoryCode: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as MemoryCodeProps, f = useCurrentFrame(), c = usePalette(), on = (at: number, len = 16) => ramp(f, at, len, EASE.out), hot = (at: number, len = 46) => bump(f, at, len), sm = (at: number, len = 26) => ramp(f, at, len, EASE.smooth);
  const K = MEM.code, V = MEM.view, cream = creamOf(c), size = codeFit(p.lines, K.w, MEM.sizes) ?? 36, bottom = K.y + p.lines.length * size * MEM.lineH + 2 * K.pad, cx = V.x + V.w / 2, one = sm(p.shared.at, 24) * (1 - sm(p.shared.until, 24)), split = sm(p.splitAt, 24) * (1 - one), bad = on(p.shared.readAt) * one, off = lerp(0, 126, split), fy = 700, loop = on(p.loopAt), ring = (f - p.loopAt) / 24, look = on(p.look.at), tone = ['a', 'b'] as const, lw = monoWidth(p.look.text, 40) + 60, fly = sm(p.shared.readAt, 24);
  const faces = on(p.splitAt) * (1 - loop);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <rect x={V.x} y={V.y} width={V.w} height={V.h} rx={28} fill={mixHex(c.bg[2], c.structure, 0.12)} stroke={c.structure} strokeWidth={5} opacity={on(p.at)} />
        {/* the two customers */}
        {faces > 0.01 && [0, 1].map((i) => { const x = cx + (i ? 126 : -126); return <g key={i} opacity={faces}><Person x={x} y={284} s={0.72} hair={i ? 'short' : 'long'} tone={tone[i]} happy={i ? lerp(0.7, -0.8, bad) : 0.7} />{f >= p.shared.at - 30 && <path d={`M ${x} 440 L ${lerp(x, cx, one)} 520`} stroke={mixHex(c.structure, c.ink, 0.3)} strokeWidth={7} strokeDasharray="3 18" {...ROUND} />}</g>; })}
        <Clerk x={cx} y={300} s={0.62} m={1} opacity={on(p.at + 8) * (1 - on(p.splitAt - 6))} />
        {/* the folders */}
        {on(p.folderAt) > 0.01 && [0, 1].map((i) => { const o = i === 0 ? 1 : Math.max(split, 0); return o <= 0.01 ? null : <MemFolder key={i} x={cx + (i ? off : -off)} y={fy} w={lerp(300, 206, split)} h={lerp(250, 220, split)} opacity={on(p.folderAt) * o} hot={Math.max(hot(p.folderAt, 60), hot(p.splitAt, 60), look > 0 && i === 0 ? hot(p.look.at + 16, 70) : 0)} bad={bad} name={split > 0.5 ? p.owners[i] : one > 0.5 ? 'for all' : 'memory'} size={44} mono pocket={0.36}><g opacity={split}><path d="M -66 -60 h 110 M -66 -30 h 84" stroke={i ? c.code.keyword : c.active} strokeWidth={13} {...ROUND} /></g><g opacity={one}><path d="M -110 -70 h 90 M -110 -36 h 66" stroke={c.active} strokeWidth={13} {...ROUND} /><path d="M 26 -70 h 90 M 26 -36 h 66" stroke={c.code.keyword} strokeWidth={13} {...ROUND} /></g></MemFolder>; })}
        <g opacity={split} {...ROUND}><path d={`M ${cx} ${fy - 150} V ${fy + 128}`} stroke={mixHex(c.structure, c.activeHi, Math.max(hot(p.splitAt, 60), hot(p.shared.until, 60)))} strokeWidth={18} />{[-116, -60, -4, 52, 108].map((d) => <path key={d} d={`M ${cx - 9} ${fy + d} h 18`} stroke={c.bg[2]} strokeWidth={5} />)}</g>
        {/* one folder for all: a note of the one goes to the other */}
        {bad > 0.01 && <g opacity={bad} transform={`translate(${lerp(cx + 70, cx - 100, fly).toFixed(1)} ${lerp(620, 494, fly).toFixed(1)}) rotate(${(-8 * fly).toFixed(1)})`} {...ROUND}><rect x={-84} y={-42} width={168} height={84} rx={12} fill={mixHex(c.bg[2], c.fail, 0.32)} stroke={c.fail} strokeWidth={6} strokeDasharray="16 11" /><SvgText x={0} y={2} size={40} weight={700} mono halo={false}>{p.owners[1]}</SvgText></g>}<Badge x={cx + 4} y={494} is="fail" k={bad * fly} r={36} />
        {/* the loop: Claude looks into the folder by itself */}
        {loop > 0.01 && <g opacity={loop}><g transform={`translate(${cx} 318) rotate(${((f - p.loopAt) * 2.4).toFixed(1)})`} fill="none" stroke={c.activeHi} strokeWidth={10} {...ROUND} opacity={0.9}>{[0, 180].map((a) => <g key={a} transform={`rotate(${a})`}><path d="M 138 0 A 138 138 0 0 1 -112 80" /><path d="M -112 80 l 4 -34 M -112 80 l 32 8" /></g>)}</g><Clerk x={cx} y={300} s={0.56} m={1} look={0} /></g>}
        {look > 0.01 && <g opacity={look} transform={`translate(${cx} ${lerp(470, 512, look)})`}><rect x={-lw / 2} y={-38} width={lw} height={76} rx={20} fill={c.claudeSoft} stroke={c.claude} strokeWidth={6} /><SvgText x={0} y={2} size={40} weight={700} mono halo={false}>{p.look.text}</SvgText></g>}
        {ring > 0 && null}
      </svg>
      <CodeSheet box={K} sizes={MEM.sizes} lineH={MEM.lineH} lines={p.lines} focus={p.focus} opacity={on(p.at)} />
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}><g opacity={inOut(f, p.note.at)}><path d={`M ${K.x + 10} ${bottom + 34} v 40`} stroke={c.active} strokeWidth={9} {...ROUND} /><SvgText x={K.x + 34} y={bottom + 55} size={MEM.note} weight={650} anchor="start" fill={mixHex(cream, c.ink, 0.5)}>{p.note.text}</SvgText></g></svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

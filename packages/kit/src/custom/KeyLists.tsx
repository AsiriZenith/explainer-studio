// KeyLists: a door in a hall with a sign "please stay out"; the sign falls, the key goes away, the lock shuts. Then the settings file, large, and beside it its three lists: a key that opens, a telephone, a locked door. A command travels in each row to the place where its list stops it.
import React from 'react';
import { usePalette } from '../theme/palette';
import { interWidth } from '../theme/textWidth';
import { CodeSheet } from './CodeSheet';
import { Key } from './bankThings';
import { creamOf } from './cakeThings';
import { mixHex } from './color';
import { codeFit } from './crossModel';
import { ROUND, lerp } from './flowShared';
import { Badge } from './hotelThings';
import { LISTS, listsWindows, type KeyListsProps } from './sitterModel';
import { CommandTile, DoorLock, NamedDoor, SoundArcs, useBeat } from './sitterThings';
import { WallPhone } from './toolThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => listsWindows(props as unknown as KeyListsProps);

export const KeyLists: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as KeyListsProps, { f, on, glow, sm } = useBeat(), c = usePalette(), cream = creamOf(c), cut = p.file.at - 34, k2 = sm(cut, 20), sign = on(p.sign.at), fall = Math.max(0, Math.min(1, (f - p.takeAt + 4) / 24)), take = sm(p.takeAt + 4, 30), lock = on(p.takeAt + 26), R = LISTS.row, K = LISTS.code, size = codeFit(p.lines, K.w, LISTS.sizes) ?? 36, h = p.lines.length * size * LISTS.lineH + 2 * K.pad, wall = mixHex(c.bg[1], c.structure, 0.12), sw = interWidth(p.sign.text, 46, 700) + 60;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {/* the hall */}
        {k2 < 0.99 && <g opacity={on(p.at, 16) * (1 - k2)}><rect x={-20} y={-20} width={1960} height={900} fill={wall} /><rect x={-20} y={868} width={1960} height={240} fill={mixHex(c.bg[2], c.structure, 0.15)} /><path d="M -20 868 H 1940" stroke={mixHex(c.bg[2], c.structure, 0.42)} strokeWidth={7} /><path d="M -20 640 H 650 M 1270 640 H 1940" stroke={mixHex(c.bg[2], c.structure, 0.36)} strokeWidth={6} />
          {[300, 1620].map((x) => <g key={x} {...ROUND}><circle cx={x} cy={300} r={190} fill={cream} opacity={0.07} /><circle cx={x} cy={300} r={110} fill={cream} opacity={0.1} /><path d={`M ${x - 52} 330 L ${x - 32} 250 H ${x + 32} L ${x + 52} 330 Z`} fill={mixHex(c.structure, cream, 0.6)} stroke={c.structure} strokeWidth={7} /><path d={`M ${x} 330 V 372`} stroke={c.structure} strokeWidth={9} /></g>)}
          <NamedDoor x={960} y={868} w={420} h={640} lock={0} hot={Math.max(glow(p.at + 24, 50), lock * 0.8)} shake={6 * Math.sin(f * 1.6) * glow(p.takeAt + 26, 26)} /><DoorLock x={960} y={600} s={2.3} hot={lock} open={1 - lock} />
          <g opacity={sign * (1 - Math.max(0, fall * 2 - 1))} transform={`translate(960 ${(400 + 330 * fall * fall).toFixed(1)}) rotate(${(-4 + 30 * fall).toFixed(1)}) scale(${lerp(0.8, 1, sign).toFixed(3)})`}><rect x={-sw / 2} y={-62} width={sw} height={124} rx={12} fill={cream} stroke={c.structure} strokeWidth={7} /><SvgText x={0} y={3} size={46} weight={700} fill={c.bg[2]} halo={false}>{p.sign.text}</SvgText></g>
          <Key x={lerp(1052, 1660, take)} y={lerp(620, 560, take) - 120 * Math.sin(Math.PI * take)} s={lerp(1.1, 2.2, take)} hot={glow(p.takeAt, 60)} turn={-16 * take} opacity={on(p.at + 10)} />
        </g>}
        {/* the three lists as pictures */}
        {k2 > 0.01 && <g opacity={k2}>{p.rows.map((q, i) => { const y = R.ys[i], my = y + R.h / 2, a = on(q.at), hot = glow(q.at, 70), end = on(q.endAt), stop = q.list === 'allow' ? R.x + R.w - 150 : R.x + 176, go = sm(q.goAt, Math.max(12, q.endAt - q.goAt)), back = q.list === 'deny' ? 26 * glow(q.endAt, 24) : 0, gx = q.list === 'allow' ? R.x + 150 : R.x + R.w - 118, tone = c.structure, w = q.text.length * R.tile * 0.6 + 44, x = q.list === 'allow' ? lerp(R.x + 160, stop - 6, go) : lerp(R.x + 150, stop, go) - back;
          return <g key={q.list} opacity={lerp(0.28, 1, a)}><rect x={R.x} y={y} width={R.w} height={R.h} rx={26} fill={mixHex(c.bg[2], c.structure, 0.14)} stroke={mixHex(tone, c.activeHi, hot)} strokeWidth={7} />
            {q.list === 'allow' && <g opacity={a}><Key x={R.x + 96} y={my - 40} s={0.95} hot={hot} turn={-10} /></g>}
            {q.list === 'ask' && <g opacity={a}><WallPhone x={gx} y={my - 4 + 3 * Math.sin(f * 1.5) * glow(q.at, 60)} s={1.12} hot={Math.max(hot, glow(q.endAt, 50))} /><SoundArcs x={gx} y={my - 4} r={74} t={f >= q.at ? ((f - q.at) % 26) / 26 * (f < q.endAt + 60 ? 1 : 0) : 0} /></g>}
            {q.list === 'deny' && <g opacity={a}><NamedDoor x={gx} y={y + R.h - 12} w={150} h={184} s={1} lock={0} /><DoorLock x={gx} y={my + 8} s={1.05} hot={hot} /></g>}
            <SvgText x={q.list === 'allow' ? R.x + 172 : R.x + 40} y={my - 48} size={R.word} weight={750} anchor="start" fill={mixHex(c.ink, c.activeHi, hot)} opacity={a} halo={false}>{q.word}</SvgText>
            {f >= q.goAt - 8 && <g opacity={on(q.goAt - 8, 10)}><CommandTile x={q.list === 'allow' ? x : Math.max(R.x + 24 + w / 2, x)} y={my + 46} w={w} text={q.text} tone={end < 0.5 ? 'claude' : q.list === 'allow' ? 'ok' : q.list === 'deny' ? 'fail' : 'wait'} /></g>}
            <Badge x={q.list === 'allow' ? R.x + R.w - 48 : R.x + 24 + w + 26} y={q.list === 'allow' ? my - 46 : my + 46} is={q.list === 'deny' ? 'fail' : 'ok'} k={q.list === 'ask' ? 0 : end} r={34} /></g>; })}
          <g opacity={on(p.file.at - 10)}><path d={`M ${K.x + 14} ${LISTS.name.y - 34} h 46 l 24 24 v 46 h -70 Z M ${K.x + 60} ${LISTS.name.y - 34} v 24 h 24`} fill="none" stroke={mixHex(c.ink2, c.activeHi, glow(p.file.at, 70))} strokeWidth={7} {...ROUND} /><SvgText x={K.x + 116} y={LISTS.name.y + 2} size={LISTS.name.size} weight={700} mono anchor="start" fill={mixHex(c.ink, c.activeHi, glow(p.file.at, 70))}>{p.file.name}</SvgText></g></g>}
      </svg>
      {k2 > 0.01 && <CodeSheet box={{ ...K, y: K.y + 30 * (1 - k2) }} sizes={LISTS.sizes} lineH={LISTS.lineH} lines={p.lines} focus={p.focus} opacity={k2} />}
      {h > 0 && <Band tags={p.tags} chips={p.chips} f={f} />}
    </>
  );
};

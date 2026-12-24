// PageStacks: every request as a stack of pages at true scale: 1, 3, 5 … because the whole conversation travels every time. What the guest typed is one page in each stack, what Claude reads is
// all of them. Then the old pages turn pale (the cache), and the last stack folds its old part, or with keep 0 all of it, into one summary.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { interWidth } from '../theme/textWidth';
import { mixHex } from './color';
import { ROUND, bump, inOut, lerp } from './flowShared';
import { Folder } from './hotelThings';
import { STACK, sheetAt, sheetsOf, stackTotals, stacksWindows, thousands, type PageStacksProps } from './hotelModel';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => stacksWindows(props as unknown as PageStacksProps);

export const PageStacks: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as PageStacksProps, f = useCurrentFrame(), c = usePalette(), S = STACK, G = S.big, t = stackTotals(p), z = lerp(S.zoom, 1, ramp(f, p.restAt - 4, 34, EASE.smooth)), on = ramp(f, p.intro ? p.firstAt - 10 : p.at, 18, EASE.out);
  const typed = ramp(f, p.typed.at, 34, EASE.smooth), read = ramp(f, p.read.at, 44, EASE.smooth), cache = p.cache ? ramp(f, p.cache.at, 22, EASE.out) : 0, fold = p.fold ? ramp(f, p.fold.at, S.go, EASE.smooth) : 0, old = p.fold ? ramp(f, p.fold.oldAt, 34, EASE.smooth) : 0, news = p.fold?.newsAt !== undefined ? ramp(f, p.fold.newsAt, 18, EASE.out) : 0, side = 1 - fold, all = p.fold?.keep === 0, lift = all ? 0 : 130 * old;
  const N = sheetsOf(p.count), keep = p.fold?.keep ?? N, oldN = N - keep, focus = typed * (1 - read);
  const note = all ? S.all : { x: G.x, y: S.base - G.note, w: G.w, h: G.note }, by = p.fold?.by ? ramp(f, p.fold.by.at, 18, EASE.out) : 0, hot = p.fold?.by ? bump(f, p.fold.by.at, 44) : 0;
  const sheet = (n: number, s: number) => {
    const k = ramp(f, sheetAt(p, n, s), 14, EASE.out); if (k <= 0.01) return null;
    const last = n === p.count, mine = s === 2 * n - 2, app = s % 2 === 1, x0 = S.x + (n - 1) * S.step * z, y0 = S.base - (s + 1) * S.pitch * z, go = last ? fold : 0, isOld = last && s < oldN;
    const bigY = s < oldN ? lerp(S.base - (s + 1) * G.pitch, all ? note.y + note.h - 40 - (s + 1) * 13 : note.y + 18 + s * 3, old) : lerp(S.base - (s + 1) * G.pitch, S.base - G.note - 14 - (s - oldN + 1) * G.pitch, old);
    const x = lerp(x0, all ? lerp(G.x, note.x + 40, old) : G.x, go), y = lerp(y0, bigY, go), wd = lerp(S.w * z, all ? lerp(G.w, note.w - 80, old) : G.w, go), h = lerp(S.h * z, G.h, go), hue = app ? c.claude : c.active, wave = p.travel !== undefined ? bump(f, p.travel + n * 3, 34) : 0;
    const pale = cache * (s < 2 * n - 3 ? 1 : 0) * (1 - go), o = k * (last ? 1 : 1 - fold) * (isOld ? 1 - old : 1) * (1 - 0.72 * focus * (mine ? 0 : 1)) * (1 - 0.35 * pale);
    const label = z > 1.05 && n <= 3; return o <= 0.01 ? null : <g key={`${n}-${s}`} opacity={o}><rect x={x} y={y - (1 - k) * 46 - 8 * wave} width={wd} height={h} rx={5 * Math.min(2.4, z)} fill={mixHex(mixHex(hue, c.surface, app ? 0.36 : mine ? 0.02 : 0.4), c.surface, 0.72 * pale)} stroke={pale > 0.4 ? mixHex(hue, c.surface, 0.35) : 'none'} strokeWidth={3} />{label && <SvgText x={x + wd / 2} y={y - (1 - k) * 46 + h / 2 + 1} size={40} weight={700} fill={app ? c.ink : mine ? c.bg[2] : c.ink} opacity={(z - 1) / (S.zoom - 1)} halo={false}>{`${app ? 'answer' : 'question'} ${Math.floor(s / 2) + 1}`}</SvgText>}</g>;
  };
  const sumAt = (n: number) => (n === 1 ? p.firstAt + 6 : n === 2 ? p.second.sumAt : n === 3 ? p.third.sumAt : sheetAt(p, n, sheetsOf(n) - 1) + 4);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <g transform={`translate(0 ${-lift})`}>
        {p.intro && f < p.firstAt + 16 && (() => { const q = p.intro, k = ramp(f, p.at, 18, EASE.out), g = ramp(f, q.growAt, 44, EASE.smooth), u = ramp(f, q.unitAt, 22, EASE.smooth), out = ramp(f, p.firstAt - 4, 18, EASE.swift), nPages = 1 + Math.floor(g * 8); return <g>
          <g opacity={k * (1 - u)} transform={`translate(${-500 * u} 0)`}>{Array.from({ length: nPages }, (_, i) => <rect key={i} x={760 + i * 13} y={330 - i * 15} width={400} height={300} rx={14} fill={mixHex(c.ink, i % 2 ? c.claude : c.active, 0.3)} stroke={c.bg[2]} strokeWidth={5} />)}<Folder x={960} y={600} w={520} h={400} tone="b" name="Lena" size={92} /></g>
          {u > 0.01 && <g opacity={u * (1 - out)} transform={`translate(${lerp(0, -810, out)} ${lerp(0, 330, out)}) translate(960 520) scale(${lerp(1, 0.1, out)})`}><rect x={-560} y={-110} width={1120} height={220} rx={26} fill={mixHex(c.active, c.surface, 0.3)} stroke={c.active} strokeWidth={6} /><SvgText x={0} y={2} size={64} weight={700} fill={c.ink} halo={false}>{q.unit}</SvgText></g>}
        </g>; })()}
        {on > 0.01 && <path d={`M ${S.x - 10} ${S.base + 8} H ${lerp(S.x - 10, S.x + 9 * S.step + S.w + 10, on)}`} stroke={c.structure} strokeWidth={7} opacity={1 - fold} {...ROUND} />}
        {z > 1.05 && [1, 2, 3].map((n) => <SvgText key={n} x={S.x + (n - 1) * S.step * z + (S.w * z) / 2} y={S.base + 50} size={42} weight={700} fill={c.ink2} opacity={ramp(f, sheetAt(p, n, 0), 14, EASE.out) * ((z - 1) / (S.zoom - 1))} halo={false}>{`request ${n}`}</SvgText>)}
        {Array.from({ length: p.count }, (_, i) => Array.from({ length: sheetsOf(i + 1) }, (_, s) => sheet(i + 1, s)))}
        {Array.from({ length: p.count }, (_, i) => { const n = i + 1, k = ramp(f, sumAt(n), 14, EASE.out) * (1 - fold), big = n <= 3 || n === p.count; return k <= 0.01 ? null : <SvgText key={i} x={S.x + i * S.step * z + (S.w * z) / 2} y={S.base - sheetsOf(n) * S.pitch * z - lerp(26, 44, (z - 1) / (S.zoom - 1)) - (p.travel !== undefined ? 8 * bump(f, p.travel + n * 3, 34) : 0)} size={big ? lerp(42, 74, (z - 1) / (S.zoom - 1)) : 40} weight={700} fill={big ? c.ink : c.ink2} opacity={k * (1 - 0.6 * focus)} halo={false}>{thousands(sheetsOf(n) * p.each)}</SvgText>; })}
        <g opacity={on * side}><SvgText x={S.side.x} y={216} size={46} weight={600} anchor="start" fill={c.ink2} halo={false}>{p.label}</SvgText></g>
        {([['typed', p.typed, typed, 470, c.activeHi], ['read', p.read, read, 700, c.claudeText]] as const).map(([k, q, v, y, col]) => v <= 0.001 && f < q.at ? null : <g key={k} opacity={ramp(f, q.at, 14, EASE.out) * side}><SvgText x={S.side.x} y={y - 78} size={44} weight={700} anchor="start" fill={c.ink} halo={false}>{q.text}</SvgText><SvgText x={S.side.x} y={y} size={92} weight={700} anchor="start" fill={col} halo={false}>{thousands(t[k] * v)}</SvgText><SvgText x={S.side.x} y={y + 76} size={38} weight={600} anchor="start" fill={c.ink2} halo={false}>tokens</SvgText></g>)}
        {p.cache && cache > 0.01 && fold < 1 && (() => { const k = inOut(f, p.cache.at, p.fold?.at); return <g opacity={k}><rect x={S.x} y={262} width={interWidth(p.cache.text, 44, 700) + 160} height={92} rx={24} fill={c.surface} stroke={c.active} strokeWidth={5} /><rect x={S.x + 30} y={296} width={70} height={24} rx={5} fill={mixHex(c.active, c.surface, 0.8)} stroke={mixHex(c.active, c.surface, 0.35)} strokeWidth={3} /><SvgText x={S.x + 124} y={309} size={44} weight={700} anchor="start" fill={c.ink} halo={false}>{p.cache.text}</SvgText></g>; })()}
        </g><g transform={`translate(0 ${-lift})`}>
        {p.fold && old > 0.01 && <g opacity={old}>
          <rect x={note.x} y={note.y} width={note.w} height={note.h} rx={18} fill={c.activeSoft} stroke={mixHex(c.active, c.activeHi, hot)} strokeWidth={6 + 4 * hot} /><SvgText x={note.x + note.w / 2} y={note.y + (all ? 76 : 50)} size={all ? 76 : 52} weight={700} fill={c.activeHi} halo={false}>{p.fold.old}</SvgText>
          {(all ? [1, 0.9, 0.55] : [1, 0.62]).map((q, j) => <path key={j} d={`M ${note.x + 60} ${all ? note.y + 160 + j * 52 : S.base - 56 + j * 28} h ${(note.w - 120) * q * ramp(f, p.fold!.oldAt + 20 + j * 6, 16, EASE.out)}`} stroke={c.ink} strokeWidth={all ? 13 : 9} opacity={0.8} {...ROUND} />)}
          {p.fold.by && by > 0.01 && <SvgText x={note.x + note.w / 2} y={note.y + note.h + 64 + 14 * (1 - by)} size={52} weight={700} fill={c.ink} opacity={by} halo={false}>{p.fold.by.text}</SvgText>}
        </g>}
        {p.fold && fold > 0.5 && (() => { const k = ramp(f, p.fold.at + 18, 14, EASE.out), yo = lerp(S.base - oldN * G.pitch, note.y, old), yb = lerp(S.base, note.y + note.h, old), bx = lerp(G.x, note.x, old), top = lerp(S.base - N * G.pitch, S.base - G.note - 14 - keep * G.pitch, old), split = S.base - G.note - 14; return <g opacity={k}>
          <path d={`M ${bx - 40} ${yo + 4} h -26 V ${yb - 4} h 26`} fill="none" stroke={c.active} strokeWidth={7} {...ROUND} /><SvgText x={bx - 96} y={(yo + yb) / 2} size={48} weight={700} anchor="end" fill={c.ink} halo={false}>{p.fold.part}</SvgText>
          {p.fold.news && news > 0.01 && <g opacity={news}><path d={`M ${G.x + G.w + 40} ${top + 4} h 26 V ${split - 4} h -26`} fill="none" stroke={c.ok} strokeWidth={7} {...ROUND} /><SvgText x={G.x + G.w + 96} y={(top + split) / 2} size={48} weight={700} anchor="start" fill={c.ink} halo={false}>{p.fold.news}</SvgText></g>}
        </g>; })()}
        </g>
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

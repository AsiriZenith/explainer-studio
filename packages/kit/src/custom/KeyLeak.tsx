// KeyLeak: a small project on a Friday night. A key goes into the code, the file goes to a public page, the line is deleted, and two days later the meter of the account runs to its limit.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { Key } from './bankThings';
import { mixHex } from './color';
import { ROUND, bump, inOut, lerp } from './flowShared';
import { Badge, Person, SwapName } from './hotelThings';
import { LEAK, leakWindows, pageHasKey, spentAt, type KeyLeakProps } from './keyModel';
import { CodeFile, KEY_LINE, LaptopBack, PLAIN_ROWS, PlaceSign, SkyWindow, withLine, type FileRow } from './keyThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => leakWindows(props as unknown as KeyLeakProps);
const soft = (f: number, at: number, len: number) => ramp(f, at, len, EASE.smooth);

export const KeyLeak: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as KeyLeakProps, f = useCurrentFrame(), c = usePalette();
  const W = LEAK.window, B = LEAK.ben, F = LEAK.file, P = LEAK.page, T = LEAK.tube, N = LEAK.note, on = ramp(f, p.day.at, 20, EASE.out), day = p.day.then ? soft(f, p.day.then.at - 24, 44) : 0, awake = 1 - soft(f, p.who.bedAt, 22) * (1 - soft(f, p.who.backAt, 20)), oops = ramp(f, p.who.oopsAt, 12, EASE.out) * (1 - ramp(f, p.file.cutAt + 24, 16, EASE.out)), shock = ramp(f, p.message.at, 12, EASE.out), happy = 0.6 + 0.4 * bump(f, p.file.worksAt, 60) - 1.3 * Math.max(oops, shock);
  const typed = ramp(f, p.file.pasteAt, 18, EASE.linear), strike = ramp(f, p.file.cutAt, 12, EASE.out), gone = soft(f, p.file.cutAt + 14, 14), ask = ramp(f, p.ask.at, 16, EASE.out), fk = ramp(f, p.file.at, 20, EASE.out), glow = Math.max(bump(f, p.file.pasteAt, 70), 0.55 * typed) * (1 - oops), works = inOut(f, p.file.worksAt, p.page.sends[0]);
  const keyRow: FileRow = ask > 0.01 ? { k: ask, hole: ask } : { text: KEY_LINE, typed, k: typed > 0 ? Math.min(1, 4 * typed) * (1 - gone) : 0, hot: glow, bad: oops, strike };
  const meter = soft(f, p.meter.at, 24), pk = ramp(f, p.page.at, 20, EASE.out) * (1 - meter), seen = p.page.sends.some((a) => f >= a + LEAK.fly), dirty = pageHasKey(p, f), look = bump(f, p.page.lookAt, 70), spent = spentAt(p.meter, f), full = spent >= 1 ? 1 : 0, tk = ramp(f, p.thief.at, 18, EASE.out), mini = { x: P.x + 32, y: P.y + 96, w: P.w - 64, h: 572 };
  const small = (x: number, y: number, s: number, key: boolean, o: number, hot = 0) => <g opacity={o} transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${s.toFixed(4)})`}><CodeFile x={0} y={0} w={mini.w} h={mini.h} name={p.file.name} size={32} row={54} rows={key ? withLine({ text: KEY_LINE, hot: 0.7 }) : PLAIN_ROWS} hot={hot} /></g>;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <SkyWindow x={W.x} y={W.y} w={W.w} h={W.h} day={day} id="leakSky" opacity={on} />
        <g opacity={on}>{shock < 0.99 && <g opacity={1 - shock}><SwapName x={N.x + N.w / 2} y={N.y + 48} f={f} n={p.day} size={46} to={c.ink} ramp={soft} /></g>}</g>
        <Person x={B.x} y={B.y + 40 * (1 - awake)} s={B.s} hair="dev" tone="a" happy={happy} opacity={on * awake} /><path d={`M 96 ${LEAK.desk} H 536`} stroke={c.ink2} strokeWidth={9} strokeLinecap="round" opacity={on} /><LaptopBack x={B.x} y={LEAK.desk - 4} s={LEAK.laptop} opacity={on} glow={awake} />
        {shock > 0.01 && <g opacity={shock} transform={`translate(0 ${((1 - shock) * -26).toFixed(2)})`}><rect x={N.x} y={N.y} width={N.w} height={N.h} rx={22} fill={mixHex(c.surface, c.fail, 0.2)} stroke={c.fail} strokeWidth={6} strokeDasharray="20 14" /><g transform={`translate(${N.x + 52} ${N.y + N.h / 2}) rotate(${(12 * Math.sin(f / 3) * bump(f, p.message.at, 40)).toFixed(2)})`} fill="none" stroke={c.ink} strokeWidth={6} {...ROUND}><path d="M -22 14 Q -16 6 -16 -6 Q -16 -24 0 -24 Q 16 -24 16 -6 Q 16 6 22 14 Z M -5 24 h 10" /></g><SvgText x={N.x + 92} y={N.y + N.h / 2 + 2} size={N.size} weight={700} anchor="start" fill={c.ink} halo={false}>{p.message.text}</SvgText></g>}
        <CodeFile x={F.x} y={F.y + (1 - fk) * 30} w={F.w} h={F.h} name={p.file.name} size={F.size} row={F.row} rows={withLine(keyRow, PLAIN_ROWS.map((r, i) => ({ ...r, len: (r.len ?? 0) * Math.max(0.02, ramp(f, p.file.at + (i * (p.file.pasteAt - p.file.at - 30)) / PLAIN_ROWS.length, 20, EASE.out)) })))} hot={0.4 * bump(f, p.file.pasteAt, 60)} ok={works} opacity={fk} />
        {typed > 0.5 && <Key x={F.x + F.w - 92} y={F.y + 70 + F.row * 2.72} s={0.62 * (1 - gone) + 0.001} hot={glow} opacity={(1 - gone) * (f < p.ask.at ? 1 : 0)} turn={-12} color={oops > 0.4 ? c.fail : undefined} />}<Badge x={F.x + F.w - 8} y={F.y + 8} is="ok" k={works} r={40} />
        {(() => { const k = inOut(f, p.gone.at, p.message.at); return k <= 0.01 ? null : <g opacity={k}><rect x={F.x + 90} y={F.y + F.h - 128} width={F.w - 180} height={92} rx={46} fill={mixHex(c.surface, c.activeSoft, 0.8)} stroke={c.ok} strokeWidth={5} /><SvgText x={F.x + F.w / 2 - 26} y={F.y + F.h - 80} size={48} weight={700} fill={c.ink} halo={false}>{p.gone.text}</SvgText><path d={`M ${F.x + F.w - 164} ${F.y + F.h - 80} l 13 14 l 25 -31`} fill="none" stroke={c.ok} strokeWidth={9} {...ROUND} /></g>; })()}
        {ask > 0.01 && <g opacity={ask}><circle cx={F.x + F.w / 2} cy={F.y + 70 + F.row * 2.72} r={34 + 4 * Math.sin(f / 9)} fill={c.bg[2]} stroke={c.activeHi} strokeWidth={6} /><SvgText x={F.x + F.w / 2} y={F.y + 72 + F.row * 2.72} size={46} weight={700} fill={c.activeHi} halo={false}>?</SvgText></g>}
        {pk > 0.01 && <g opacity={pk}><rect x={P.x} y={P.y} width={P.w} height={P.h} rx={26} fill={mixHex(c.structure, c.bg[2], 0.8)} stroke={mixHex(c.structure, c.activeHi, look)} strokeWidth={6 + 3 * look} /><PlaceSign x={P.x + 62} y={P.y + 48} icon="real" s={0.78} /><SvgText x={P.x + 110} y={P.y + 50} size={P.size} weight={700} anchor="start" fill={c.ink} halo={false}>{p.page.name}</SvgText>
          {!seen && <rect x={mini.x} y={mini.y} width={mini.w} height={mini.h} rx={22} fill="none" stroke={c.structure} strokeWidth={5} strokeDasharray="18 14" />}{seen && small(mini.x, mini.y, 1, dirty, 1)}{look > 0.01 && <PlaceSign x={P.x + P.w - 62} y={P.y + 48} icon="eye" s={0.86} opacity={Math.min(1, 2 * look)} color={c.activeHi} />}</g>}
        {p.page.sends.map((a, i) => { const t = (f - a) / LEAK.fly; if (t <= 0 || t >= 1) return null; const e = EASE.smooth(t), s = lerp(0.9, 1, e); return <g key={i}>{small(lerp(F.x + 60, mini.x, e), lerp(F.y + 60, mini.y, e) - 60 * Math.sin(Math.PI * e), s, a >= p.file.pasteAt && a < p.file.cutAt, Math.min(1, 5 * t), 0.8)}</g>; })}
        {meter > 0.01 && (() => { const y0 = lerp(T.base, T.top + 34, spent), edge = full ? c.fail : c.ink, fill = full ? c.fail : c.active; return <g opacity={meter} transform={`translate(${((1 - meter) * 60).toFixed(2)} 0)`}><rect x={P.x} y={P.y} width={P.w} height={P.h} rx={26} fill={c.surface} stroke={full ? c.fail : c.structure} strokeWidth={6 + 2 * full} strokeDasharray={full ? '24 16' : undefined} /><SvgText x={P.x + P.w / 2} y={P.y + 66} size={52} weight={700} fill={c.ink} halo={false}>{p.meter.name}</SvgText>
          <rect x={T.x - T.w / 2} y={T.top} width={T.w} height={T.base - T.top} rx={26} fill={c.bg[2]} /><clipPath id="leakTube"><rect x={T.x - T.w / 2} y={T.top} width={T.w} height={T.base - T.top} rx={26} /></clipPath><rect clipPath="url(#leakTube)" x={T.x - T.w / 2} y={y0} width={T.w} height={T.base - y0} fill={fill} fillOpacity={0.85} /><rect x={T.x - T.w / 2} y={T.top} width={T.w} height={T.base - T.top} rx={26} fill="none" stroke={edge} strokeWidth={8} />
          <path d={`M ${T.x - T.w / 2 - 34} ${T.top + 34} h ${T.w + 68}`} stroke={c.ink} strokeWidth={9} strokeDasharray="20 13" /><SvgText x={T.x + T.w / 2 + 50} y={T.top + 36} size={48} weight={700} anchor="start" fill={c.ink} halo={false}>{p.meter.limit}</SvgText><Badge x={P.x + P.w - 14} y={P.y + 14} is="fail" k={full ? ramp(f, p.meter.fullAt, 12, EASE.out) : 0} r={44} />
          {tk > 0.01 && <g opacity={tk} transform={`translate(${((1 - tk) * 50).toFixed(2)} 0)`}><Person x={P.x + 390} y={P.y + 420} s={0.74} hair="short" tone="b" happy={0.9} /><g transform={`translate(${P.x + 390} ${P.y + 420}) scale(0.74)`}><path d="M -72 -6 H 72 V 22 H 12 L 0 8 L -12 22 H -72 Z" fill={c.bg[2]} stroke={c.ink} strokeWidth={6} {...ROUND} /><path d="M -34 8 v .1 M 34 8 v .1" stroke={c.ink} strokeWidth={14} strokeLinecap="round" /></g><Key x={P.x + 392} y={P.y + 588} s={0.92} hot={0.4 + 0.6 * bump(f, p.thief.at, 60)} turn={-16 + 5 * Math.sin(f / 14)} /></g>}</g>; })()}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

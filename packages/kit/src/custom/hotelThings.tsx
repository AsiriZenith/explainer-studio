// Things of lesson 2.2, flat lines: a person, the assistant, a folder with a tab, a speech bubble, a badge. For use in other components. Orange only for Claude.
import React from 'react';
import { usePalette, type Palette } from '../theme/palette';
import { mixHex } from './color';
import { Check, Cross, ROUND, lerp } from './flowShared';
import type { Hair, Tone } from './hotelModel';
import { SvgText } from './zonesShared';

/** a guest's own colour: teal, violet or neutral blue; the name always stands beside it */
export const toneOf = (c: Palette, t: Tone) => (t === 'a' ? c.active : t === 'b' ? c.code.keyword : c.structure);

/** head and shoulders; (x, y) is the middle of the head, the shoulders end 190 below it */
export const Person: React.FC<{ x: number; y: number; s?: number; hair: Hair; tone: Tone; happy?: number; opacity?: number }> = ({ x, y, s = 1, hair, tone, happy = 0.5, opacity = 1 }) => {
  const c = usePalette(), shirt = mixHex(toneOf(c, tone), c.surface, 0.42), skin = mixHex(c.soft, c.ink, 0.13), hc = hair === 'long' ? mixHex(c.structure, c.bg[2], 0.45) : hair === 'dev' ? mixHex(c.ink2, c.bg[2], 0.35) : mixHex(c.structure, c.ink, 0.12);
  return opacity <= 0.01 ? null : (
    <g opacity={opacity} transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${s})`} stroke={c.ink} strokeWidth={7} fill="none" {...ROUND}>
      {hair === 'long' && <path d="M -98 6 Q -110 -108 0 -108 Q 110 -108 98 6 L 106 104 Q 70 124 50 92 H -50 Q -70 124 -106 104 Z" fill={hc} strokeWidth={6} />}
      <path d="M -132 190 Q -132 106 -46 96 L -26 78 H 26 L 46 96 Q 132 106 132 190 Z" fill={shirt} />
      <path d="M -40 98 Q 0 140 40 98" fill={skin} strokeWidth={5} />
      <circle r={86} fill={skin} />
      {hair === 'long' ? <path d="M -84 -14 Q -76 -98 0 -98 Q 76 -98 84 -14 Q 52 -26 34 -62 Q -14 -22 -84 -14 Z" fill={hc} strokeWidth={5} /> : <path d="M -87 -16 Q -74 -104 0 -100 Q 74 -104 87 -16 Q 44 -32 22 -60 Q -20 -24 -87 -16 Z" fill={hc} strokeWidth={5} />}
      <path d="M -29 6 v 5 M 29 6 v 5" strokeWidth={10} />
      {hair === 'dev' && <path d="M -52 8 a 22 22 0 1 0 44 0 a 22 22 0 1 0 -44 0 M 8 8 a 22 22 0 1 0 44 0 a 22 22 0 1 0 -44 0 M -8 6 h 16" strokeWidth={5} />}
      <path d={`M -30 ${47 - 9 * happy} Q 0 ${44 + 32 * happy} 30 ${47 - 9 * happy}`} strokeWidth={6} />
    </g>
  );
};
/** the clerk; `m` 0..1 = the clerk becomes Claude (orange, a simple friendly machine, no logo) */
export const Clerk: React.FC<{ x: number; y: number; s?: number; m: number; look?: number; opacity?: number; /** 0..1: Claude's mouth goes straight */ worry?: number; /** 0..1: Claude's eyes are closed */ asleep?: number }> = ({ x, y, s = 1, m, look = 0, opacity = 1, worry = 0, asleep = 0 }) => {
  const c = usePalette();
  return opacity <= 0.01 ? null : (
    <g opacity={opacity}>
      {m < 0.99 && <g opacity={1 - m}><Person x={x} y={y} s={s} hair="short" tone="n" happy={0.8} /><g transform={`translate(${x} ${y}) scale(${s})`}><path d="M -20 128 L 0 116 L 20 128 L 20 146 L 0 134 L -20 146 Z" fill={c.ink} />{/* the cap: the clerk must not look like a guest */}<path d="M -66 -74 L -58 -132 H 58 L 66 -74 Q 0 -92 -66 -74 Z" fill={mixHex(c.structure, c.bg[2], 0.35)} stroke={c.ink} strokeWidth={6} {...ROUND} /><path d="M -62 -92 Q 0 -108 62 -92" fill="none" stroke={c.ink} strokeWidth={6} {...ROUND} /></g></g>}
      {m > 0.01 && (
        <g opacity={m} transform={`translate(${x} ${y}) scale(${s})`} stroke={c.claude} strokeWidth={7} fill={c.claudeSoft} {...ROUND}>
          <path d="M 0 -84 V -112" fill="none" /><circle cy={-120} r={9} fill={c.claude} stroke="none" />
          <rect x={-128} y={104} width={256} height={150} rx={34} /><path d="M -22 80 v 24 M 22 80 v 24" fill="none" /><rect x={-92} y={-84} width={184} height={166} rx={42} />
          {asleep > 0.5 ? <path d={`M ${-52 + 10 * look} -10 q 16 14 32 0 M ${20 + 10 * look} -10 q 16 14 32 0`} fill="none" /> : <><circle cx={-36 + 10 * look} cy={-8} r={12} fill={c.claude} stroke="none" /><circle cx={36 + 10 * look} cy={-8} r={12} fill={c.claude} stroke="none" /></>}<path d={`M -28 ${34 + 6 * worry} Q 0 ${54 - 14 * worry} 28 ${34 + 6 * worry}`} fill="none" strokeWidth={6} />
        </g>
      )}
    </g>
  );
};
export type FolderLook = { x: number; y: number; w: number; h: number; name?: string; size?: number; tone: Tone; /** 0 closed .. 1 two sides open */ open?: number; lines?: number; /** 0..1: one more line is being written */ write?: number; /** 0..1: a bright line runs down while somebody reads */ read?: number; hot?: number; dim?: number; opacity?: number; tilt?: number };
/** a folder with a tab in the guest's colour; it opens to the left like a book and stays centred on (x, y) */
export const Folder: React.FC<FolderLook> = ({ x, y, w, h, name, size = 42, tone, open = 0, lines = 0, write = 0, read = 0, hot = 0, dim = 0, opacity = 1, tilt = 0 }) => {
  const c = usePalette(), t = mixHex(toneOf(c, tone), c.surface, 0.75 * dim), body = mixHex(mixHex(t, c.surface, 0.62), c.activeSoft, 0.35 * hot), edge = mixHex(t, c.ink, 0.55 * hot), paper = mixHex(c.ink, c.structure, 0.1), dark = c.bg[2], u = w / 204, tab = 30 * u, cs = Math.cos(Math.PI * open), top = -h / 2 + 34 * u, gap = (h - 60 * u) / 6;
  const shell = <><path d={`M 0 ${-h / 2 + 10 * u} V ${-h / 2 - tab + 14 * u} Q 0 ${-h / 2 - tab} ${14 * u} ${-h / 2 - tab} H ${w * 0.46} L ${w * 0.56} ${-h / 2} H ${w - 12 * u} Q ${w} ${-h / 2} ${w} ${-h / 2 + 12 * u} V ${h / 2 - 12 * u} Q ${w} ${h / 2} ${w - 12 * u} ${h / 2} H 0 Z`} fill={body} stroke={edge} strokeWidth={5 + 3 * hot} {...ROUND} /></>;
  const line = (j: number, k: number, bright: boolean) => k <= 0.01 ? null : <path key={j} d={`M ${24 * u} ${top + j * gap} h ${(w - 62 * u) * [0.94, 0.78, 1, 0.66, 0.88, 0.72][j % 6] * k}`} stroke={bright ? mixHex(dark, c.active, 0.35) : dark} strokeWidth={9 * u} opacity={bright ? 1 : 0.42} {...ROUND} />;
  return opacity <= 0.01 ? null : (
    <g opacity={opacity} transform={`translate(${(x - (w / 2) * (1 - open)).toFixed(2)} ${y.toFixed(2)}) rotate(${tilt})`}>
      {shell}
      {open > 0.02 && <g><rect x={8 * u} y={-h / 2 + 10 * u} width={w - 22 * u} height={h - 22 * u} rx={6 * u} fill={paper} />{Array.from({ length: Math.min(6, lines) }, (_, j) => line(j, 1, false))}{write > 0 && line(Math.min(5, lines), write, true)}{read > 0 && <rect x={12 * u} y={-h / 2 + 14 * u + (h - 74 * u) * read} width={w - 30 * u} height={40 * u} rx={8 * u} fill={c.active} opacity={0.42} />}</g>}
      <g transform={`scale(${(Math.abs(cs) < 0.01 ? 0.01 : cs).toFixed(4)} 1)`}>
        <rect x={0} y={-h / 2 + 12 * u} width={w} height={h - 12 * u} rx={12 * u} fill={cs > 0 ? body : mixHex(body, c.bg[1], 0.3)} stroke={edge} strokeWidth={5 + 3 * hot} />
        {cs > 0 && <rect x={0} y={-h / 2 + 12 * u} width={16 * u} height={h - 12 * u} rx={7 * u} fill={t} />}
        {cs > 0.05 && name && <SvgText x={w / 2 + 8 * u} y={8 * u} size={size} weight={700} fill={mixHex(c.ink, c.ink3, dim)} halo={false}>{name}</SvgText>}
      </g>
    </g>
  );
};
/** ✓ or ✗ on a dark disc, so it reads on every ground */
export const Badge: React.FC<{ x: number; y: number; is: 'ok' | 'fail'; k: number; r?: number }> = ({ x, y, is, k, r = 40 }) => {
  const c = usePalette();
  return k <= 0.01 ? null : <g opacity={Math.min(1, k)} transform={`translate(${x} ${y}) scale(${(0.6 + 0.4 * k) * (r / 40)})`}><circle r={40} fill={c.bg[2]} stroke={is === 'ok' ? c.ok : c.fail} strokeWidth={5} />{is === 'ok' ? <Check x={0} y={2} s={1.15} w={9} /> : <Cross x={0} y={0} s={1.15} w={9} />}</g>;
};
/** a speech bubble with its middle at (x, y) and a small tail that points to `tail` */
export const Bubble: React.FC<{ x: number; y: number; w: number; h: number; k: number; lines: string[]; size: number; line: number; by: 'guest' | 'claude' | 'clerk' | 'thought'; tone?: Tone; tail?: { x: number; y: number }; bad?: number; ok?: number }> = ({ x, y, w, h, k, lines, size, line, by, tone = 'n', tail, bad = 0, ok = 0 }) => {
  const c = usePalette(), th = by === 'thought', edge = bad > 0.4 ? c.fail : ok > 0.4 ? c.ok : by === 'claude' ? c.claude : th ? c.ink2 : toneOf(c, tone), fill = by === 'claude' ? c.claudeSoft : mixHex(c.surface, edge, th ? 0 : 0.18), tx = tail ? Math.max(x - w / 2 + 50, Math.min(x + w / 2 - 50, tail.x)) : x;
  return k <= 0.01 ? null : (
    <g opacity={Math.min(1, k)} transform={`translate(0 ${lerp(16, 0, Math.min(1, k)).toFixed(2)})`}>
      {tail && !th && <path d={`M ${tx - 22} ${y + h / 2 - 4} L ${tail.x} ${tail.y} L ${tx + 22} ${y + h / 2 - 4}`} fill={fill} stroke={edge} strokeWidth={5} {...ROUND} />}
      {tail && th && [0.35, 0.75].map((t, i) => <circle key={t} cx={lerp(tx, tail.x, t)} cy={lerp(y + h / 2, tail.y, t)} r={13 - 5 * i} fill={fill} stroke={edge} strokeWidth={5} />)}
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={th ? h / 2.2 : 28} fill={fill} stroke={edge} strokeWidth={5} strokeDasharray={th || bad > 0.4 ? '16 12' : undefined} />
      {tail && !th && <rect x={tx - 20} y={y + h / 2 - 8} width={40} height={8} fill={fill} />}
      {lines.map((l, i) => <SvgText key={i} x={x} y={y + (i - (lines.length - 1) / 2) * line + 1} size={size} weight={700} fill={th ? c.ink2 : c.ink} halo={false}>{l}</SvgText>)}
      {bad > 0.01 && <Badge x={x + w / 2 - 6} y={y - h / 2 + 4} is="fail" k={bad} r={36} />}{ok > 0.01 && <Badge x={x + w / 2 - 6} y={y - h / 2 + 4} is="ok" k={ok} r={36} />}
    </g>
  );
};
/** two names for one thing, one after the other */
export const SwapName: React.FC<{ x: number; y: number; f: number; n: { name: string; at: number; then?: { name: string; at: number } }; size: number; to?: string; /** colour of the first name, default: ink */ base?: string; ramp: (f: number, at: number, len: number) => number }> = ({ x, y, f, n, size, to, base, ramp }) => {
  const c = usePalette(), k = n.then ? ramp(f, n.then.at, 20) : 0, o = ramp(f, n.at, 16);
  return <>{k < 1 && <SvgText x={x} y={y - 14 * k} size={size} weight={700} fill={base ?? c.ink} opacity={o * (1 - k)} halo={false}>{n.name}</SvgText>}{n.then && k > 0.01 && <SvgText x={x} y={y + 14 * (1 - k)} size={size} weight={700} fill={to ?? c.activeHi} opacity={k} halo={false}>{n.then.name}</SvgText>}</>;
};

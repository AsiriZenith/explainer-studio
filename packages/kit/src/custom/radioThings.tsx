// Things of lesson 2.3, flat lines: a radio, a newspaper, a football, a heart with four chambers, a stop clock. For use in other components. No orange: they are not Claude.
import React from 'react';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { ROUND } from './flowShared';
import { SvgText } from './zonesShared';

/** sound waves to one side; `u` runs 0..1 again and again while something is on the air */
export const Waves: React.FC<{ x: number; y: number; dir?: 1 | -1; k: number; u: number; color: string; s?: number }> = ({ x, y, dir = 1, k, u, color, s = 1 }) => k <= 0.01 ? null : (
  <g opacity={k} transform={`translate(${x} ${y}) scale(${dir * s} ${s})`} stroke={color} strokeWidth={8} fill="none" {...ROUND}>
    {[0, 1, 2].map((i) => { const on = 1 - Math.min(1, Math.abs(((u * 3 - i + 3) % 3) - 0.5) / 1.2), r = 30 + i * 28; return <path key={i} d={`M ${(r * 0.72).toFixed(1)} ${(-r * 0.7).toFixed(1)} A ${r} ${r} 0 0 1 ${(r * 0.72).toFixed(1)} ${(r * 0.7).toFixed(1)}`} opacity={0.3 + 0.7 * on} />; })}
  </g>
);
/** a radio, `w` × `h`, middle at (x, y); with `lines` it has a display instead of a dial. `on` 0..1, `bad` 0..1 = silent */
export const Radio: React.FC<{ x: number; y: number; w: number; h: number; on?: number; bad?: number; ok?: number; lines?: string[]; size?: number }> = ({ x, y, w, h, on = 1, bad = 0, ok = 0, lines, size = 40 }) => {
  const c = usePalette(), edge = bad > 0.4 ? c.fail : ok > 0.4 ? c.ok : mixHex(c.structure, c.active, on), body = mixHex(c.surface, c.structure, 0.24), dark = c.bg[2], u = h / 180;
  return (
    <g transform={`translate(${x} ${y})`} {...ROUND}>
      <path d={`M ${w * 0.3} ${-h / 2} L ${w * 0.42} ${-h / 2 - 74 * u}`} stroke={edge} strokeWidth={7} /><circle cx={w * 0.42} cy={-h / 2 - 78 * u} r={8} fill={edge} />
      {!lines && <path d={`M ${-w * 0.36} ${-h / 2} v ${-14 * u} q 0 ${-16 * u} ${16 * u} ${-16 * u} h ${w * 0.3} q ${16 * u} 0 ${16 * u} ${16 * u} v ${14 * u}`} fill="none" stroke={edge} strokeWidth={7} />}
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={24} fill={body} stroke={edge} strokeWidth={6} strokeDasharray={bad > 0.4 ? '20 14' : undefined} />
      {lines ? (
        <>
          <rect x={-w / 2 + 22} y={-h / 2 + 22} width={w - 44} height={h * 0.52} rx={14} fill={dark} stroke={mixHex(c.structure, dark, 0.4)} strokeWidth={4} />
          {lines.map((t, i) => <SvgText key={i} x={-w / 2 + 40} y={-h / 2 + 22 + (h * 0.52) / 2 + (i - (Math.max(1, lines.length) - 1) / 2) * size * 1.25 + 1} size={size} weight={600} anchor="start" fill={mixHex(c.ink, c.ink2, bad)} halo={false}>{t}</SvgText>)}
          <path d={Array.from({ length: 7 }, (_, i) => `M ${-w / 2 + 36 + i * 24} ${h / 2 - 62} v 34`).join(' ')} stroke={edge} strokeWidth={8} opacity={0.8} />
          <circle cx={w / 2 - 54} cy={h / 2 - 45} r={24} fill={dark} stroke={edge} strokeWidth={5} /><circle cx={w / 2 - 124} cy={h / 2 - 45} r={12} fill={on > 0.5 && bad < 0.4 ? c.active : dark} stroke={edge} strokeWidth={5} />
        </>
      ) : (
        <>
          <circle cx={-w * 0.24} cy={4} r={h * 0.32} fill={dark} stroke={edge} strokeWidth={6} /><circle cx={-w * 0.24} cy={4} r={h * 0.13} fill={mixHex(dark, c.active, 0.8 * on)} />
          <rect x={w * 0.06} y={-h * 0.3} width={w * 0.36} height={h * 0.24} rx={8} fill={dark} stroke={edge} strokeWidth={4} /><path d={`M ${w * 0.26} ${-h * 0.26} v ${h * 0.16}`} stroke={c.ink} strokeWidth={5} />
          <circle cx={w * 0.14} cy={h * 0.22} r={h * 0.1} fill={dark} stroke={edge} strokeWidth={5} /><circle cx={w * 0.34} cy={h * 0.22} r={h * 0.1} fill={dark} stroke={edge} strokeWidth={5} />
        </>
      )}
    </g>
  );
};
/** the finished report: a newspaper with a headline, or (`claude`) one whole answer */
export const Newspaper: React.FC<{ x: number; y: number; w: number; h: number; head?: string; claude?: number; hot?: number; tilt?: number; opacity?: number }> = ({ x, y, w, h, head, claude = 0, hot = 0, tilt = 0, opacity = 1 }) => {
  const c = usePalette(), paper = mixHex(mixHex(c.ink, c.structure, 0.1), c.claudeSoft, claude), dark = mixHex(c.bg[2], c.claudeText, claude), l = -w / 2 + 20, n = 4;
  return opacity <= 0.01 ? null : (
    <g opacity={opacity} transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${tilt})`} {...ROUND}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={10} fill={paper} stroke={mixHex(mixHex(c.structure, c.claude, claude), c.ink, hot)} strokeWidth={5 + 3 * hot} />
      {head && <g opacity={1 - claude}><SvgText x={0} y={-h / 2 + h * 0.2} size={h * 0.25} weight={700} fill={c.bg[2]} halo={false}>{head}</SvgText></g>}
      <g opacity={0.5 + 0.4 * claude}><path d={claude > 0.5 ? Array.from({ length: 5 }, (_, i) => `M ${l} ${-h / 2 + h * (0.17 + 0.165 * i)} h ${(w - 40) * [1, 0.86, 0.94, 0.78, 0.55][i]}`).join(' ') : Array.from({ length: n }, (_, i) => `M ${l + w * 0.42} ${-h / 2 + h * (0.44 + 0.135 * i)} h ${(w - 40) * 0.5 * [1, 0.86, 1, 0.6][i]}`).join(' ')} stroke={dark} strokeWidth={8} fill="none" />
        {claude <= 0.5 && <rect x={l} y={-h / 2 + h * 0.4} width={w * 0.34} height={h * 0.46} rx={6} fill={dark} opacity={0.6} />}</g>
    </g>
  );
};
export const Football: React.FC<{ x: number; y: number; r: number; turn?: number }> = ({ x, y, r, turn = 0 }) => {
  const c = usePalette(), pt = (a: number, q: number) => `${(Math.cos(a) * q).toFixed(1)} ${(Math.sin(a) * q).toFixed(1)}`, A = (i: number) => (i * 2 * Math.PI) / 5 - Math.PI / 2;
  return <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${turn.toFixed(1)})`} {...ROUND}><circle r={r} fill={c.ink} stroke={c.bg[2]} strokeWidth={5} /><path d={`M ${[0, 1, 2, 3, 4].map((i) => pt(A(i), r * 0.4)).join(' L ')} Z`} fill={c.bg[2]} /><path d={[0, 1, 2, 3, 4].map((i) => `M ${pt(A(i), r * 0.4)} L ${pt(A(i), r * 0.9)}`).join(' ')} stroke={c.bg[2]} strokeWidth={5} fill="none" /></g>;
};
const HEART = 'M 0 118 C -58 76 -122 28 -122 -34 C -122 -84 -86 -112 -52 -112 C -26 -112 -8 -96 0 -76 C 8 -96 26 -112 52 -112 C 86 -112 122 -84 122 -34 C 122 28 58 76 0 118 Z';
/** a heart with four chambers, drawn from left to right; `k` 0..1, 0.5 = exactly half. `broken` 0..1: the missing half is a dashed failure edge; `beat` = size */
export const Heart: React.FC<{ x: number; y: number; s?: number; k: number; broken?: number; ok?: number; beat?: number; id: string }> = ({ x, y, s = 1, k, broken = 0, ok = 0, beat = 1, id }) => {
  const c = usePalette(), violet = c.code.keyword, left = mixHex(violet, c.surface, 0.35), right = mixHex(violet, c.surface, 0.62);
  return (
    <g transform={`translate(${x} ${y}) scale(${(s * beat).toFixed(4)})`} {...ROUND}>
      <defs><clipPath id={`${id}k`}><rect x={-140} y={-160} width={280 * k} height={320} /></clipPath><clipPath id={`${id}h`}><path d={HEART} /></clipPath><clipPath id={`${id}r`}><rect x={-140 + 280 * k} y={-160} width={300} height={320} /></clipPath></defs>
      <path d={HEART} fill="none" stroke={broken > 0.4 ? c.fail : c.ink3} strokeWidth={broken > 0.4 ? 7 : 5} strokeDasharray="14 14" clipPath={`url(#${id}r)`} opacity={k > 0.001 ? 0.5 + 0.5 * broken : 0} />
      <g clipPath={`url(#${id}k)`}>
        <g clipPath={`url(#${id}h)`}><rect x={-130} y={-120} width={130} height={240} fill={left} /><rect x={0} y={-120} width={130} height={240} fill={right} /></g>
        <path d={HEART} fill="none" stroke={ok > 0.4 ? c.ok : c.ink} strokeWidth={8} /><path d="M 0 -76 V 116 M -116 -14 H -16 M 16 -14 H 116" stroke={c.ink} strokeWidth={7} fill="none" />
        <path d="M -50 -114 v -28 M -24 -104 v -38 M 24 -104 v -38 M 50 -114 v -28" stroke={c.ink} strokeWidth={7} fill="none" />
      </g>
    </g>
  );
};
/** a stop clock; the ring fills up to `max` seconds */
export const StopClock: React.FC<{ x: number; y: number; r: number; sec: number; max: number; k: number; size?: number; unit?: string }> = ({ x, y, r, sec, max, k, size = 84, unit = 's' }) => {
  const c = usePalette(), L = 2 * Math.PI * r;
  return k <= 0.01 ? null : (
    <g opacity={k} transform={`translate(${x} ${y})`} {...ROUND}>
      <path d={`M -18 ${-r - 26} h 36 M 0 ${-r - 26} v 18 M ${r * 0.76} ${-r * 0.82} l 14 -14`} stroke={c.structure} strokeWidth={9} />
      <circle r={r} fill={c.surface} stroke={mixHex(c.structure, c.bg[2], 0.45)} strokeWidth={16} /><circle r={r} fill="none" stroke={c.active} strokeWidth={16} strokeDasharray={`${(L * Math.min(1, sec / max)).toFixed(2)} ${L.toFixed(2)}`} transform="rotate(-90)" opacity={sec > 0.05 ? 1 : 0} />
      <SvgText x={0} y={3} size={size} weight={700} fill={c.ink} halo={false}>{`${Math.floor(sec + 1e-6)}${unit.length > 0 && /[a-z]/.test(unit) ? " " : ""}${unit}`}</SvgText>
    </g>
  );
};

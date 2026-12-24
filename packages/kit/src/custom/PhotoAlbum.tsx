// PhotoAlbum: every saved version is a photo in an album. The newest page has no key on it. One page back, the key is there, and small programs look through public albums.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { Key } from './bankThings';
import { mixHex } from './color';
import { bump, lerp } from './flowShared';
import { Badge, SwapName } from './hotelThings';
import { ALBUM, frameWindows, topPage, type PhotoAlbumProps } from './keyModel';
import { Camera, CodeFile, KEY_LINE, PLAIN_ROWS, Snoop, VersionPhoto, withLine } from './keyThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => frameWindows(props as unknown as PhotoAlbumProps);
const soft = (f: number, at: number, len: number) => ramp(f, at, len, EASE.smooth);

export const PhotoAlbum: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as PhotoAlbumProps, f = useCurrentFrame(), c = usePalette();
  const A = ALBUM, G = A.page, Q = A.photo, F = A.file, M = A.camera, n = p.pages.length - 1, on = ramp(f, p.name.at, 24, EASE.out), fk = ramp(f, p.file.at, 20, EASE.out), away = p.bots.length ? soft(f, p.bots[0] - 20, 20) : 0, found = ramp(f, p.foundAt, 18, EASE.out), empty = ramp(f, p.emptyAt, 18, EASE.out);
  const flash = Math.max(0, ...p.pages.map((g) => (f >= g.at - 6 && f < g.at + 14 ? 1 - Math.max(0, f - g.at) / 14 : 0))), top = topPage(p, f), next = p.pages.reduce((b, g, i) => (f >= g.at - 40 ? i : b), 0), fileKey = f < p.backAt && p.pages[next].key;
  const page = (i: number) => { const g = p.pages[i], came = g.turnAt === undefined ? 1 : soft(f, g.turnAt, A.turn), left = i === n ? soft(f, p.backAt, A.turn + 6) : 0, k = came * (1 - left), sx = i === 0 ? 1 : lerp(-0.22, 1, k), o = i === 0 ? 1 : Math.min(1, 3.4 * k), t = ramp(f, g.at, A.fly, EASE.out); return o <= 0.01 ? null : (
    <g key={i} opacity={o} transform={`translate(${G.x} 0) scale(${(Math.abs(sx) < 0.01 ? 0.01 : sx).toFixed(4)} 1) translate(${-G.x} 0)`}><rect x={G.x} y={G.y} width={G.w} height={G.h} rx={14} fill={mixHex(c.structure, c.bg[2], 0.64)} stroke={mixHex(c.structure, c.ink, 0.35)} strokeWidth={6} />{t < 0.2 && <rect x={G.x + Q.dx} y={G.y + Q.dy} width={Q.w} height={Q.h + 78} rx={14} fill="none" stroke={c.structure} strokeWidth={5} strokeDasharray="18 14" />}
      {t > 0.01 && <VersionPhoto x={lerp(M.x - Q.w / 2, G.x + Q.dx, t)} y={lerp(M.y - Q.h / 2, G.y + Q.dy, t)} s={lerp(0.16, 1, t)} w={Q.w} h={Q.h + 78} caption={g.caption} size={A.caption} keyOn={g.key} empty={i === n ? empty : 0} found={g.key && i === top ? found : 0} hot={bump(f, g.at + 8, 40)} />}</g>); };
  const ky = G.y + Q.dy + 118;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <g opacity={on} transform={`translate(${((1 - on) * 60).toFixed(2)} 0)`}><rect x={A.x} y={A.y} width={A.w} height={A.h} rx={26} fill={mixHex(c.structure, c.bg[2], 0.42)} stroke={c.ink} strokeWidth={8} /><SwapName x={A.name.x} y={A.name.y} f={f} n={p.name} size={A.name.size} ramp={soft} />{p.pages.map((_, i) => page(i))}
          {[0.14, 0.38, 0.62, 0.86].map((q) => <g key={q} stroke={c.ink} strokeWidth={9} fill="none" strokeLinecap="round"><path d={`M ${A.x + 34} ${A.y + A.h * q} q -4 -30 34 -30 q 34 0 34 26`} /><circle cx={A.x + 102} cy={A.y + A.h * q} r={9} fill={c.bg[2]} strokeWidth={6} /></g>)}</g>
        <g opacity={1 - away}><CodeFile x={F.x} y={F.y + (1 - fk) * 30} w={F.w} h={F.h} name={p.file.name} size={F.size} row={F.row} rows={fileKey ? withLine({ text: KEY_LINE }, PLAIN_ROWS.slice(0, 4)) : PLAIN_ROWS.slice(0, 4)} opacity={fk} /><Camera x={M.x} y={M.y} opacity={on} flash={flash} s={1 + 0.05 * flash} /></g>
        <Badge x={G.x + Q.dx + Q.w - 6} y={ky - 40} is="fail" k={found} r={44} />
        {p.bots.map((a, i) => { const b = A.bots[i], k = ramp(f, a, 20, EASE.out), sweep = i === 0 ? soft(f, a + 14, 40) : 0.5 + 0.5 * Math.sin((f - a) / 13 + i), ty = lerp(G.y + G.h - 120, ky, i === 0 ? sweep : 0.4 * sweep + 0.55), got = ramp(f, p.copyAt + 10 * i, 18, EASE.out); return <Snoop key={i} x={b.x - (1 - k) * 220} y={b.y} s={b.s} opacity={k} f={f} tx={G.x + 60} ty={ty} beam={k * (1 - 0.6 * got)} got={got} />; })}
        {p.bots.map((a, i) => { const t = (f - p.copyAt - 10 * i + 24) / 24, b = A.bots[i]; return t <= 0 || t >= 1 ? null : <Key key={i} x={lerp(G.x + 700, b.x + 82 * b.s, EASE.smooth(t))} y={lerp(ky, b.y + 40 * b.s, EASE.smooth(t)) - 50 * Math.sin(Math.PI * t)} s={0.62} hot={1} turn={-24} />; })}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

// MosaicFloor: a mosaic on a floor. The tiles are laid, the camera goes close, then the same picture with far fewer tiles beside it. Every tile has the measured colour of the picture under it.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { inOut, lerp } from './flowShared';
import { LASH } from './pictureArt';
import { MOSAIC, mosaicWindows, thousands, type MosaicFloorProps } from './pictureModel';
import { CellArt } from './pictureThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => mosaicWindows(props as unknown as MosaicFloorProps);

export const MosaicFloor: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as MosaicFloorProps, f = useCurrentFrame(), c = usePalette(), M = MOSAIC, back = ramp(f, p.few.at - 22, 38, EASE.smooth), close = ramp(f, p.closeAt, 44, EASE.smooth) * (1 - back), O = M.one, L = M.left, s = lerp(O.s, L.s, back), x0 = lerp(O.x, L.x, back), y0 = lerp(O.y, L.y, back);
  // the window: a square, wide while the camera is close
  const W = { x: lerp(x0, 110, close), y: lerp(y0, 140, close), w: lerp(s, 1700, close), h: lerp(s, 730, close) }, z = lerp(1, M.zoom, close), fx = lerp(0.5, M.look.x, close), fy = lerp(0.5, M.look.y, close), tx = W.x + W.w / 2 - fx * s * z, ty = W.y + W.h / 2 - fy * s * z;
  const wave = (at: number, n: number, len: number) => { const u = ramp(f, at, len, EASE.linear) * 0.76; return u >= 0.76 ? undefined : (col: number, row: number) => Math.hypot((col + 0.5) / n - 0.5, (row + 0.5) / n - 0.5) < u; };
  const ring = p.detail ? inOut(f, p.detail.at, p.detail.until) : 0, grout = mixHex(c.structure, c.bg[2], 0.86), R = M.right, few = ramp(f, p.few.at, 18, EASE.out), slab = 190;
  const name = (x: number, w: number, t: { text: string; at: number }, n: number) => { const k = ramp(f, t.at, 16, EASE.out); return <g opacity={k}><SvgText x={x + w / 2} y={L.y + L.s + 52} size={M.name} weight={700} fill={c.ink}>{t.text}</SvgText><SvgText x={x + w / 2} y={L.y + L.s + 106} size={38} weight={600} fill={c.ink2}>{`${n} × ${n} = ${thousands(n * n)} tiles`}</SvgText></g>; };
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <defs><clipPath id="mosaicWin"><rect x={W.x} y={W.y} width={W.w} height={W.h} rx={10} /></clipPath></defs>
        <path d={`${Array.from({ length: 11 }, (_, i) => `M ${10 + i * slab} 130 V 1080`).join(' ')} ${Array.from({ length: 5 }, (_, i) => `M 0 ${130 + i * slab} H 1920`).join(' ')}`} stroke={c.structure} strokeWidth={4} opacity={0.16 * ramp(f, 0, 20, EASE.out)} />
        <rect x={W.x - 14} y={W.y - 14} width={W.w + 28} height={W.h + 28} rx={16} fill={grout} stroke={mixHex(c.structure, c.bg[2], 0.2)} strokeWidth={6} opacity={ramp(f, p.many.at - 10, 16, EASE.out)} />
        <g clipPath="url(#mosaicWin)"><g transform={`translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${(z * s / O.s).toFixed(5)})`}>
          {f >= p.many.at && <CellArt picture={p.picture} s={O.s} n={p.many.n} gap={0.16} show={wave(p.many.at, p.many.n, 84)} />}
          {ring > 0.01 && <rect x={LASH.x * O.s - 0.1 * O.s} y={0.385 * O.s} width={0.21 * O.s} height={0.105 * O.s} rx={14} fill="none" stroke={c.activeHi} strokeWidth={4} opacity={ring} />}
        </g></g>
        {few > 0.01 && <g opacity={few}><rect x={R.x - 14} y={R.y - 14} width={R.s + 28} height={R.s + 28} rx={16} fill={grout} stroke={mixHex(c.structure, c.bg[2], 0.2)} strokeWidth={6} /><g transform={`translate(${R.x} ${R.y})`}><CellArt picture={p.picture} s={R.s} n={p.few.n} gap={0.05} show={wave(p.few.at, p.few.n, 50)} /></g></g>}
        {name(L.x, L.s, p.many.name, p.many.n)}{name(R.x, R.s, p.few.name, p.few.n)}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

// PictureTiles: a picture is cut into tiles of 28 × 28 pixels. One tile comes out and shows its pixels, it gets its real name, and all tiles are counted. The count is calculated from the size of the picture.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { lerp } from './flowShared';
import { TILE, cellPaths, cropArt, measure, tilesOf, visualTokens } from './pictureArt';
import { TILES, countAt, gridAt, thousands, tilesWindows, type PictureTilesProps } from './pictureModel';
import { Frame, SharpArt, TileLines, artOf, artTable } from './pictureThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => tilesWindows(props as unknown as PictureTilesProps);
/** the tile that comes out: on one eye of the face, on the first digit of the total, on the first words of the letter */
const PICK = { face: [0.655, 0.49], receipt: [0.6, 0.57], letter: [0.24, 0.25] } as const;

export const PictureTiles: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as PictureTilesProps, f = useCurrentFrame(), c = usePalette(), H = TILES.photo, T = TILES.tile, N = TILES.count, B = TILES.bill, on = ramp(f, p.at, 18, EASE.out), P = { ...H, x: lerp(960 - H.s / 2, H.x, ramp(f, p.tile.at - 26, 36, EASE.smooth)) }, cols = gridAt(p, f), side = tilesOf(p.px), all = visualTokens(p.px), u = TILE / p.px, col = Math.floor(PICK[p.picture.art][0] / u), row = Math.floor(PICK[p.picture.art][1] / u);
  const pixels = React.useMemo(() => cellPaths(measure(cropArt(artOf(p.picture), `t${col}-${row}`, col * u, row * u, u), TILE, artTable(c)), T.s, 0.1), [p.picture.art, p.picture.total, col, row, u, c, T.s]);
  const k = ramp(f, p.tile.at, 30, EASE.smooth), step = u * P.s, tx = lerp(P.x + col * step, T.x, k), ty = lerp(P.y + row * step, T.y, k), ts = lerp(step, T.s, k), then = p.tile.then ? ramp(f, p.tile.then.at, 18, EASE.out) : 0, front = Math.min(P.s, cols * step);
  const n = countAt(p, f), nk = ramp(f, p.count.at, 14, EASE.out), sk = ramp(f, p.side.at, 16, EASE.out), bk = p.bill ? ramp(f, p.bill.at, 16, EASE.out) : 0, grow = p.bill ? ramp(f, p.bill.at + 10, 40, EASE.smooth) : 0;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <g opacity={on} transform={`translate(${P.x} ${(P.y + (1 - on) * 30).toFixed(2)})`}>
          <SharpArt picture={p.picture} s={P.s} id="tilesArt" /><Frame s={P.s} color={c.ink2} />
          <TileLines px={p.px} s={P.s} cols={cols} color={c.ink} w={2.5} opacity={0.62} />
          {cols > 0 && cols < side && <rect x={Math.max(0, front - step * 1.6)} y={0} width={Math.min(front, step * 1.6)} height={P.s} fill={c.activeHi} opacity={0.4} />}
          {k > 0 && <rect x={col * step} y={row * step} width={step} height={step} fill="none" stroke={c.activeHi} strokeWidth={5} />}
        </g>
        {sk > 0.01 && <g opacity={sk}><path d={`M ${P.x} ${P.y + P.s + 26} H ${P.x + P.s} M ${P.x} ${P.y + P.s + 16} v 20 M ${P.x + P.s} ${P.y + P.s + 16} v 20 M ${P.x - 26} ${P.y} V ${P.y + P.s} M ${P.x - 36} ${P.y} h 20 M ${P.x - 36} ${P.y + P.s} h 20`} stroke={c.activeHi} strokeWidth={4} /><SvgText x={P.x + P.s / 2} y={P.y + P.s + 64} size={40} weight={700} fill={c.ink} halo={false}>{p.side.text}</SvgText><g transform={`translate(${P.x - 64} ${P.y + P.s / 2}) rotate(-90)`}><SvgText x={0} y={0} size={40} weight={700} fill={c.ink} halo={false}>{p.side.text}</SvgText></g></g>}
        {k > 0.001 && <>
          <path d={`M ${P.x + (col + 1) * step} ${P.y + row * step} L ${tx} ${ty} M ${P.x + (col + 1) * step} ${P.y + (row + 1) * step} L ${tx} ${ty + ts}`} stroke={c.activeHi} strokeWidth={3} opacity={0.55 * k} />
          <g transform={`translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${(ts / T.s).toFixed(5)})`}><rect width={T.s} height={T.s} fill={c.bg[2]} />{pixels.map((q) => <path key={q.c} d={q.d} fill={q.c} />)}<Frame s={T.s} color={c.activeHi} w={7} /></g>
          <SvgText x={T.x + T.s + 44} y={T.y + 104 - 12 * then} size={TILES.name} weight={700} anchor="start" fill={c.ink} opacity={ramp(f, p.tile.nameAt, 14, EASE.out) * (1 - then)} halo={false}>{p.tile.name}</SvgText>
          {p.tile.then && <SvgText x={T.x + T.s + 44} y={T.y + 104 + 12 * (1 - then)} size={TILES.name} weight={700} anchor="start" fill={c.activeHi} opacity={then} halo={false}>{p.tile.then.text}</SvgText>}
          <SvgText x={T.x + T.s + 44} y={T.y + 172} size={TILES.note} weight={600} anchor="start" fill={c.ink2} opacity={ramp(f, p.tile.size.at, 14, EASE.out)} halo={false}>{p.tile.size.text}</SvgText>
        </>}
        {nk > 0.01 && <g opacity={nk}><SvgText x={N.x} y={N.y} size={TILES.size} weight={700} fill={c.ink} halo={false}>{n >= all ? `${side} × ${side} = ${thousands(all)}` : thousands(n)}</SvgText><SvgText x={N.x} y={N.y + 62} size={44} weight={700} fill={c.activeHi} halo={false}>{p.count.unit}</SvgText></g>}
        {p.bill && bk > 0.01 && <g opacity={bk} transform={`translate(${B.x} ${B.y})`}>
          <SvgText x={0} y={-6} size={40} weight={700} anchor="start" fill={c.ink2} halo={false}>{p.bill.title}</SvgText>
          <rect y={30} width={B.w} height={B.h} rx={18} fill={c.surface} stroke={c.structure} strokeWidth={5} /><rect x={8} y={38} width={130} height={B.h - 16} rx={12} fill={mixHex(c.structure, c.bg[2], 0.3)} /><SvgText x={73} y={30 + B.h / 2} size={38} weight={700} fill={c.ink} halo={false}>{p.bill.text}</SvgText>
          <rect x={146} y={38} width={(B.w - 154) * grow} height={B.h - 16} rx={12} fill={mixHex(c.active, c.bg[2], 0.35)} /><SvgText x={146 + (B.w - 154) / 2} y={30 + B.h / 2} size={42} weight={700} fill={c.ink} opacity={ramp(grow, 0.6, 0.4, EASE.linear)} halo={false}>{countAt(p, f) >= all ? `${p.bill.picture}: ${thousands(all)}` : p.bill.picture}</SvgText>
        </g>}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

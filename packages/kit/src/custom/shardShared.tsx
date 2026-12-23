// Drawing parts shared by EP05's two pictures, DrawerStory and ShardFlow (TASK-036). Same places, new names: a drawer and its shard sit in the same slot.
import React from 'react';
import { alpha } from '../fixtures/Look';
import { COLORS } from '../theme/tokens';
import { SvgText } from './zonesShared';
import { ROUND, UserIcon, lerp, mixHex } from './flowShared';

/** the slots on the right: three high ones, or four lower ones (n = 3…4, also in between while the fourth slides in) */
export const SLOT = { x: 640, w: 1180, top: 140 } as const;
export const slotRect = (i: number, n = 3) => { const k = Math.max(0, Math.min(1, n - 3)), h = lerp(215, 160, k); return { x: SLOT.x, y: SLOT.top + i * lerp(237.5, 176.7, k), w: SLOT.w, h }; };
export const slotCy = (i: number, n = 3) => { const r = slotRect(i, n); return r.y + r.h / 2; };
/** the app box on the left; the gap between app and slots is where tokens ride */
export const APP = { x: 90, y: 140, w: 280, h: 690 } as const;
export const GAP = { x0: 384, x1: 626 } as const;

/** a paper receipt with a torn (zigzag) bottom; origin = centre */
export const Receipt: React.FC<{ x: number; y: number; w?: number; h?: number; text?: string; size?: number; color?: string; hot?: number; opacity?: number; scale?: number; rot?: number }> = ({ x, y, w = 78, h = 112, text, size = 34, color = COLORS.ink2, hot = 0, opacity = 1, scale = 1, rot = 0 }) => {
  if (opacity <= 0.01) return null;
  const n = 5, z = w / n, x0 = -w / 2, y0 = -h / 2, b = h / 2 - 7;
  const teeth = Array.from({ length: n }, (_, i) => `L${(x0 + w - z * (i + 0.5)).toFixed(1)} ${b + 8} L${(x0 + w - z * (i + 1)).toFixed(1)} ${b}`).join(' ');
  const c = mixHex(color, COLORS.tealHi, hot);
  return (
    <g opacity={opacity} transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale})`}>
      <path d={`M${x0} ${y0} H${x0 + w} V${b} ${teeth} Z`} fill={mixHex(COLORS.surface2, c, 0.18 + 0.2 * hot)} stroke={c} strokeWidth={4} {...ROUND} />
      {text && <SvgText x={0} y={y0 + size * 0.86} size={size} weight={780} fill={COLORS.ink} halo={false}>{text}</SvgText>}
      <path d={`M${x0 + 14} ${y0 + (text ? size * 1.72 : 26)} H${x0 + w - 14} M${x0 + 14} ${y0 + (text ? size * 1.72 : 26) + 17} H${x0 + w - 28}`} stroke={c} strokeWidth={4} opacity={0.55} {...ROUND} />
    </g>
  );
};

/** a paper folder with a tab; origin = centre */
export const Folder: React.FC<{ x: number; y: number; w?: number; h?: number; n: number | string; hot?: number; ring?: number; opacity?: number; scale?: number }> = ({ x, y, w = 104, h = 84, n, hot = 0, ring = 0, opacity = 1, scale = 1 }) => {
  if (opacity <= 0.01) return null;
  const x0 = -w / 2, y0 = -h / 2, c = mixHex(COLORS.teal, COLORS.tealHi, hot);
  return (
    <g opacity={opacity} transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d={`M${x0} ${y0 + 8} a8 8 0 0 1 8 -8 H${x0 + w * 0.36} l12 14 H${x0 + w - 8} a8 8 0 0 1 8 8 V${-y0 - 8} a8 8 0 0 1 -8 8 H${x0 + 8} a8 8 0 0 1 -8 -8 Z`} fill={mixHex(COLORS.surface2, c, 0.16 + 0.34 * hot)} stroke={c} strokeWidth={4 + hot} {...ROUND} />
      <SvgText x={0} y={9} size={h * 0.5} mono weight={780} halo={false}>{n}</SvgText>
      {ring > 0.01 && <rect x={x0 - 10} y={y0 - 10} width={w + 20} height={h + 20} rx={18} fill="none" stroke={COLORS.ink} strokeWidth={5} opacity={ring} />}
    </g>
  );
};

/** a customer: small person + number, the name below when it is known; origin = centre */
export const Customer: React.FC<{ x: number; y: number; w?: number; h?: number; n: number; name?: string; nameK?: number; hot?: number; ring?: number; opacity?: number; scale?: number }> = ({ x, y, w = 112, h = 102, n, name, nameK = 0, hot = 0, ring = 0, opacity = 1, scale = 1 }) => {
  if (opacity <= 0.01) return null;
  const c = mixHex(COLORS.blueSoft, COLORS.tealHi, hot), k = name ? nameK : 0;
  return (
    <g opacity={opacity} transform={`translate(${x} ${y}) scale(${scale})`}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={16} fill={mixHex(COLORS.surface2, c, 0.14 + 0.3 * hot)} stroke={c} strokeWidth={4 + hot} />
      <UserIcon x={-24} y={-23 * k} size={38} color={mixHex(COLORS.ink2, COLORS.ink, hot)} />
      <SvgText x={22} y={-22 * k + 1} size={n > 9 ? 38 : 42} mono weight={780} halo={false}>{n}</SvgText>
      {k > 0.01 && <SvgText x={0} y={22} size={33} weight={750} fill={COLORS.tealHi} opacity={k} halo={false}>{name}</SvgText>}
      {ring > 0.01 && <rect x={-w / 2 - 10} y={-h / 2 - 10} width={w + 20} height={h + 20} rx={24} fill="none" stroke={COLORS.ink} strokeWidth={5} opacity={ring} />}
    </g>
  );
};

/** a load bar with a word above it; `v` 0…1; coral only when it is overloaded */
export const LoadBar: React.FC<{ x: number; y: number; w: number; v: number; hot?: number; label: string; value?: string; size?: number; h?: number; color?: string }> = ({ x, y, w, v, hot = 0, label, value, size = 34, h = 28, color = COLORS.teal }) => (
  <g>
    <SvgText x={x} y={y - 26} size={size} weight={700} anchor="start" fill={mixHex(COLORS.ink2, COLORS.coral, hot)} halo={false}>{label}</SvgText>
    {value !== undefined && <SvgText x={x + w} y={y - 26} size={size + 4} mono weight={780} anchor="end" fill={mixHex(COLORS.ink, COLORS.coral, hot)} halo={false}>{value}</SvgText>}
    <rect x={x} y={y + 2} width={w} height={h} rx={h / 2} fill={alpha(COLORS.ink3, 0.24)} />
    {v > 0.004 && <rect x={x} y={y + 2} width={Math.max(h * 0.6, w * Math.min(1, v))} height={h} rx={h / 2} fill={mixHex(color, COLORS.coral, hot)} />}
  </g>
);

/** an open drawer seen from the front: receipts stand behind the front panel, which has a handle; origin = the slot's top left */
export const DRAWER_FRONT = 0.47;
export const DrawerBox: React.FC<{ x: number; y: number; w: number; h: number; color?: string; hot?: number; handle?: number; children?: React.ReactNode; front?: React.ReactNode; opacity?: number; ring?: number }> = ({ x, y, w, h, color = COLORS.teal, hot = 0, handle = 1, children, front, opacity = 1, ring = 0 }) => {
  if (opacity <= 0.01) return null;
  const fh = h * DRAWER_FRONT, fy = h - fh, c = mixHex(color, COLORS.coral, hot);
  return (
    <g opacity={opacity} transform={`translate(${x} ${y})`}>
      <path d={`M14 ${fy} V30 a12 12 0 0 1 12 -12 H${w - 26} a12 12 0 0 1 12 12 V${fy}`} fill={alpha(COLORS.bg[1], 0.9)} stroke={alpha(c, 0.55)} strokeWidth={4} {...ROUND} />
      {children}
      <rect x={0} y={fy} width={w} height={fh} rx={18} fill={mixHex(COLORS.bg[1], c, 0.17)} stroke={c} strokeWidth={5} />
      {handle > 0.01 && <path d={`M${w / 2 - 62} ${fy + fh * 0.4} v${fh * 0.2} a10 10 0 0 0 10 10 h104 a10 10 0 0 0 10 -10 v${-fh * 0.2}`} fill="none" stroke={c} strokeWidth={9} opacity={handle} {...ROUND} />}
      {front}
      {ring > 0.01 && <rect x={-13} y={-2} width={w + 26} height={h + 15} rx={30} fill="none" stroke={COLORS.ink} strokeWidth={5} opacity={ring} />}
    </g>
  );
};

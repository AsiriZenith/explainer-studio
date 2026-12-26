// LastBeam: the lighthouse at the end. Fog and a dark lamp; inside, one line in an open book, one lever; then the beam turns again, a ship passes safely, and the open book stays on the table.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { creamOf } from './cakeThings';
import { mixHex } from './color';
import { ROUND, bump, lerp } from './flowShared';
import { Badge } from './hotelThings';
import { interWidth } from '../theme/textWidth';
import { fifthRuns, fifthWindows, insideK, lampAngle, lampLight, type LastBeamProps } from './lightModel';
import { Beams, Keep, LampLever, LampRoom, LightTower, LitShip, OUTSIDE, ROOM, RoomTable, SeaFog, SeaSky } from './lightThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => fifthWindows(props as unknown as LastBeamProps);

/** an open book that lies on the table; one line on it is lit. (x, y) = the middle of its lower edge */
const OpenLog: React.FC<{ x: number; y: number; s?: number; hot: number }> = ({ x, y, s = 1, hot }) => { const c = usePalette(), cream = creamOf(c); return <g transform={`translate(${x} ${y}) scale(${s})`} {...ROUND}><path d="M 0 0 Q -80 -22 -190 4 L -150 -92 Q -70 -112 0 -88 Q 70 -112 150 -92 L 190 4 Q 80 -22 0 0 Z" fill={cream} stroke={mixHex(c.structure, c.activeHi, hot)} strokeWidth={8} /><path d="M 0 0 V -88" stroke={c.bg[2]} strokeWidth={6} opacity={0.5} /><path d="M -132 -66 q 50 -16 104 -4 M -146 -36 q 58 -16 116 -4 M 36 -36 q 60 -12 112 4" stroke={c.bg[2]} strokeWidth={8} fill="none" opacity={0.5} /><path d="M 32 -68 q 52 -12 98 2" stroke={mixHex(c.bg[2], c.active, 0.7 * hot)} strokeWidth={11} fill="none" /></g>; };

export const LastBeam: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as LastBeamProps, f = useCurrentFrame(), c = usePalette(), on = (at: number, len = 16) => ramp(f, at, len, EASE.out), hot = (at: number, len = 46) => bump(f, at, len), sm = (at: number, len = 26) => ramp(f, at, len, EASE.smooth);
  const runs = fifthRuns(p), angle = lampAngle(runs, f), light = lampLight(runs, f), k = insideK([{ at: p.insideAt, to: 1 }, { at: p.outsideAt, to: 0 }], f), L = OUTSIDE.lamp, cream = creamOf(c), lampX = 1290, T = 430, walk = sm(p.readAt + 14, 20), kx = lerp(800, 842, walk), down = sm(p.pushAt, 16), sail = (f - p.ship.at) / 300, w = interWidth(p.line, 48, 700) + 70, bk = on(p.bookAt, 22), fog = lerp(1, 0.6, sm(p.outsideAt, 80));
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {k < 0.99 && <g opacity={on(p.at, 20)} transform={`translate(${L.x} ${L.y}) scale(${(1 + 2.4 * k).toFixed(4)}) translate(${-L.x} ${-L.y})`}><SeaSky id="fn" f={f} y={OUTSIDE.horizon} clear={0.35} /><Beams id="fn-b" x={L.x} y={L.y} angle={angle} on={light} fog={fog} /><LitShip x={lerp(-190, 820, Math.min(1, Math.max(0, sail)) ** 0.9)} y={764} s={0.98} f={f} opacity={f >= p.outsideAt ? 1 : 0} /><LightTower f={f} on={light} /><Beams id="fn-f" x={L.x} y={L.y} angle={angle} on={light} fog={fog} front /><SeaFog f={f} k={fog} /></g>}
        {k > 0.01 && <g opacity={k}><LampRoom id="fr" f={f} on={light} angle={angle} lampX={lampX} fog={0.9}><LampLever x={lampX - 184} y={700} s={1.08} f={f} down={down} hot={Math.max(hot(p.readAt + 14, 50), hot(p.pushAt, 50))} />
          <RoomTable x={T} /><OpenLog x={T} y={ROOM.floor - ROOM.table.h + 8} hot={on(p.readAt)} /><Keep x={kx} y={ROOM.floor + 28} s={0.92} hair="short" tone="n" side={walk > 0.5 ? 1 : -1} lantern={walk > 0.4 ? 0 : 1 - light} arm={walk > 0.5 ? lerp(0.95, 0.35, down) : 0.5} step={walk > 0 && walk < 1 ? f / 3 : 0} happy={lerp(0.2, 1, on(p.onAt))} /></LampRoom>
          <g opacity={on(p.readAt)} {...ROUND}><path d={`M ${T - 40} ${ROOM.floor - ROOM.table.h - 84} L ${T - w / 2 + 60} 420 H ${T + w / 2 - 60} L ${T + 60} ${ROOM.floor - ROOM.table.h - 84} Z`} fill={cream} opacity={0.16} /><rect x={T - w / 2} y={320} width={w} height={106} rx={18} fill={mixHex(cream, c.active, 0.2)} stroke={c.activeHi} strokeWidth={7} /><SvgText x={T} y={375} size={48} weight={750} fill={c.bg[2]} halo={false}>{p.line}</SvgText></g></g>}
        <Badge x={lerp(-190, 820, Math.min(1, Math.max(0, sail)) ** 0.9) + 20} y={486} is="ok" k={on(p.ship.okAt) * (1 - k)} r={48} />
        {/* the book stays */}
        {bk > 0.01 && <g opacity={bk} transform={`translate(0 ${(30 * (1 - bk)).toFixed(1)})`}><circle cx={1660} cy={820} r={158} fill={mixHex(c.bg[2], c.structure, 0.24)} stroke={c.activeHi} strokeWidth={8} /><path d="M 1536 868 H 1784" stroke={mixHex(c.structure, cream, 0.4)} strokeWidth={16} {...ROUND} /><OpenLog x={1660} y={856} s={0.62} hot={1} /><Badge x={1776} y={716} is="ok" k={on(p.bookAt + 12)} r={42} /></g>}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

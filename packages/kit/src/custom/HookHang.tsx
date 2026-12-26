// HookHang: the lines that hang a hook in front of one tool, and under them the road from the side: the workshop of the tool, the barrier that drops in front of it, a car that waits, and a hook that crashes while its arm stays down.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { CodeSheet } from './CodeSheet';
import { HANG, hangWindows, type HookHangProps } from './crossModel';
import { SideGate, SideLand, SideVan, ToolHouse } from './crossThings';
import { ROUND, bump, lerp } from './flowShared';
import { Badge } from './hotelThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => hangWindows(props as unknown as HookHangProps);

export const HookHang: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as HookHangProps, f = useCurrentFrame(), c = usePalette(), on = (at: number, len = 16) => ramp(f, at, len, EASE.out), hot = (at: number, len = 46) => bump(f, at, len);
  const H = HANG, G = H.ground, drop = ramp(f, p.gate.at, 24, EASE.overshoot), bad = on(p.crash.at), x = lerp(-240, H.stop, ramp(f, p.car.at, Math.max(20, p.car.stopAt - p.car.at), EASE.out)), bk = on(p.before.at), shut = ramp(f, p.car.stopAt - 24, 26, EASE.smooth), stay = hot(p.downAt, 90), sparks = bad * (f < p.crash.at + 80 ? 1 : 0.35);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <SideLand f={f} ground={G} moon={false} top={520} />
        <ToolHouse x={H.tool} y={G} s={0.8} name={p.tool.name} back f={f} opacity={on(p.tool.at)} lit={0.7} /><ToolHouse x={H.tool} y={G} s={0.8} name={p.tool.name} f={f} hot={hot(p.tool.at, 60)} opacity={0.35 + 0.65 * on(p.tool.at)} />
        <SideVan id="hang" x={x} y={G} s={H.s} text={p.car.text} turn={x * 1.5} brake={on(p.car.stopAt - 20)} worry={bad * 0.6} opacity={f >= p.car.at ? 1 : 0} />
        {drop > 0.01 && <g opacity={Math.min(1, 2 * drop)} transform={`translate(0 ${(-260 * (1 - drop)).toFixed(1)})`}><SideGate x={H.gate} y={G} s={H.s} f={f} up={1 - shut} blink={shut > 0.5 ? 1 : 0} hot={Math.max(hot(p.gate.at + 14, 60), stay)} bad={bad} /><SvgText x={H.gate + 54} y={G - 48} size={42} weight={750} anchor="start" opacity={1 - bk}>{p.gate.name}</SvgText></g>}
        {/* before the tool */}
        {bk > 0.01 && <g opacity={bk} {...ROUND}><path d={`M ${H.gate + 104} ${G - 134} H ${lerp(H.gate + 110, H.tool - 210, bk)} m -26 -22 l 26 22 l -26 22`} fill="none" stroke={c.activeHi} strokeWidth={11} opacity={1 - bad} /><SvgText x={(H.gate + 80 + H.tool - 196) / 2} y={G - 184} size={46} weight={800} fill={c.activeHi} opacity={1 - bad}>{p.before.text}</SvgText><SvgText x={(H.gate + 80 + H.tool - 196) / 2} y={G - 184} size={46} weight={800} fill={c.ink} opacity={bad}>{p.crash.text}</SvgText></g>}
        {/* the hook itself breaks */}
        {bad > 0.01 && <g {...ROUND}>{[0, 1, 2, 3, 4].map((i) => { const a = -2.7 + i * 0.55, r = 66 + 12 * Math.abs(Math.sin(f / 4 + i)); return <path key={i} d={`M ${H.gate + 44 * Math.cos(a)} ${G - 44 + 44 * Math.sin(a)} L ${H.gate + r * Math.cos(a)} ${G - 44 + r * Math.sin(a)}`} stroke={c.fail} strokeWidth={8} opacity={sparks} />; })}<Badge x={H.gate + 88} y={G - 52} is="fail" k={bad} r={32} /></g>}
      </svg>
      <CodeSheet box={H.code} sizes={H.sizes} lineH={H.lineH} lines={p.lines} focus={p.focus} opacity={on(p.at)} />
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

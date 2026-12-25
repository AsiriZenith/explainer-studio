// ShapeTruth: two sides. Left the form: every box is filled neatly, the lock is shut. Right the real life: the birthday is another day. A form checks the shape, not the truth.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { VanillaCake } from './cakeThings';
import { mixHex } from './color';
import { ROUND, bump } from './flowShared';
import { TRUTH, type ShapeTruthProps } from './formModel';
import { FormSheet, Padlock, Pencil } from './formThings';
import { Badge, Person } from './hotelThings';
import { frameWindows } from './keyModel';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => frameWindows(props);

export const ShapeTruth: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as ShapeTruthProps, f = useCurrentFrame(), c = usePalette(), T = TRUTH, xs = [96, 1920 - 96 - T.w], k = ramp(f, p.at, 20, EASE.out), shape = ramp(f, p.shape.at, 16, EASE.out), lock = ramp(f, p.shape.okAt, 18, EASE.out), truth = ramp(f, p.truth.at, 16, EASE.out), ask = ramp(f, p.truth.askAt, 14, EASE.overshoot), wr = ramp(f, p.written.at, 40, EASE.linear), real = ramp(f, p.real.at, 18, EASE.out), bad = ramp(f, p.wrongAt, 14, EASE.overshoot), text = p.written.text.slice(0, Math.round(p.written.text.length * wr)), fx = xs[0] + 60, fy = T.y + 210, fw = T.w - 120, fh = 400, rx = xs[1];
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {[0, 1].map((i) => { const x = xs[i], on = i ? truth : shape, edge = i ? (bad > 0.4 ? c.fail : c.structure) : mixHex(c.structure, c.ok, lock); return <g key={i} opacity={k} transform={`translate(${((i ? 60 : -60) * (1 - k)).toFixed(2)} 0)`} {...ROUND}><rect x={x} y={T.y} width={T.w} height={T.h} rx={34} fill={mixHex(c.surface, edge, 0.06)} stroke={edge} strokeWidth={8} strokeDasharray={i && bad > 0.4 ? '26 17' : undefined} /><SvgText x={x + 66} y={T.y + 100} size={T.head} weight={700} anchor="start" fill={c.ink} opacity={on} halo={false}>{i ? p.truth.name : p.shape.name}</SvgText></g>; })}
        <Padlock x={xs[0] + T.w - 130} y={T.y + 98} s={0.74} shut={lock} opacity={shape} />
        <FormSheet x={fx} y={fy} w={fw} h={fh} title="Form" head={104} size={T.box} value={118} opacity={k} rows={[{ name: p.box, value: text, hot: Math.max(bump(f, p.written.at, 70), 0) }]} />
        <Pencil x={fx + 66 + 380 * wr} y={fy + fh - 88 + 5 * Math.sin(f / 2.2)} s={1.25} opacity={Math.min(1, 4 * bump(f, p.written.at - 6, 58))} />
        {/* the real day */}
        <g opacity={k}><Person x={rx + 230} y={T.y + 340} s={1.16} hair="long" tone="b" happy={0.8 - 1.1 * bad} /><VanillaCake x={rx + 590} base={T.y + 652} s={0.7} /></g>
        {real > 0.01 && <g opacity={real} transform={`translate(${rx + 590} ${T.y + 314 - 40 * (1 - real)})`} {...ROUND}><rect x={-184} y={-112} width={368} height={224} rx={22} fill="#ffffff" stroke={c.structure} strokeWidth={7} /><path d="M -180 -56 V -92 Q -180 -108 -164 -108 H 164 Q 180 -108 180 -92 V -56 Z" fill={c.structure} /><path d="M -92 -132 v 44 M 92 -132 v 44" stroke={c.ink} strokeWidth={13} /><SvgText x={0} y={32} size={86} weight={700} fill={c.bg[2]} halo={false}>{p.real.text}</SvgText></g>}
        {ask > 0.01 && bad < 0.99 && <g opacity={Math.min(1, ask) * (1 - bad)} transform={`translate(${rx + T.w - 112} ${T.y + 100}) scale(${(0.7 + 0.3 * ask).toFixed(3)}) rotate(${(5 * Math.sin(f / 11)).toFixed(2)})`}><circle r={62} fill={c.bg[2]} stroke={c.activeHi} strokeWidth={8} /><SvgText x={0} y={5} size={88} weight={700} fill={c.activeHi} halo={false}>?</SvgText></g>}
        <Badge x={rx + T.w - 112} y={T.y + 100} is="fail" k={bad} r={64} />
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

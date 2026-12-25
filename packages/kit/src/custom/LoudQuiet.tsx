// LoudQuiet: the three examples again. The shouted words light up, all three are loud: that is what the model learned. Then the polite message beside the green pear of RipeApples: quiet, and dangerous.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { LOUD, isLoud, type LoudQuietProps } from './exampleModel';
import { Clinic, Cloud, Label, Meter, MsgCard, Pear, labelTone } from './exampleThings';
import { bump, lerp } from './flowShared';
import { Badge, Clerk } from './hotelThings';
import { frameWindows } from './keyModel';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => frameWindows(props);
const soft = (f: number, at: number, len: number) => ramp(f, at, len, EASE.smooth);

export const LoudQuiet: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as LoudQuietProps, f = useCurrentFrame(), c = usePalette(), R = LOUD.row, M = LOUD.msg, D = LOUD.meter, red = ramp(f, p.loudAt, 18, EASE.out), ln = soft(f, p.learned.at - 6, 26), mv = soft(f, p.message.at - 14, 28), mk = ramp(f, p.message.at, 22, EASE.out), s = lerp(1, LOUD.small, mv), ask = ramp(f, p.askAt, 14, EASE.overshoot) * (1 - red), pear = ramp(f, p.pearAt, 20, EASE.out), quiet = ramp(f, p.quietAt, 16, EASE.out), said = ramp(f, p.message.at + 4, 50, EASE.linear);
  const level = (at: number, text: string) => { const up = ramp(f, at, 10, EASE.out) * (1 - 0.3 * ramp(f, at + 46, 26, EASE.smooth)); return isLoud(text) ? Math.max(up, red) : 0.2; }, off = soft(f, p.learned.at - 6, 20), hot = p.pulses.reduce((m, q) => Math.max(m, bump(f, q, 44)), 0);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <SvgText x={1824} y={110} size={42} weight={600} anchor="end" fill={c.ink2} halo={false}>{p.note}</SvgText>
        <Clinic x={960} base={862} s={1.2} name={p.clinic.name} opacity={1 - soft(f, p.clinic.until - 8, 18)} />
        {p.examples.map((x, i) => { const k = ramp(f, p.cardsAt + 16 * i, 18, EASE.out), h = R.h + R.gap, y = lerp(R.y + i * h, R.y + i * (R.h * LOUD.small + 34), mv), typed = x.text.length * ramp(f, x.at, Math.max(16, Math.round(x.text.length * 0.9)), EASE.linear); return k <= 0.01 ? null : <g key={i}><MsgCard x={R.x - 50 * (1 - k)} y={y} s={s} w={R.w} h={R.h} text={x.text} size={R.size} line={R.line} typed={typed} red={red} opacity={k} label={{ text: x.label, k: 1 }} />
          {off < 0.99 && <g opacity={1 - off}><Meter x={D.x} y={y + R.h / 2} level={level(x.at, x.text)} f={f + 9 * i} k={k} s={1.12} /></g>}</g>; })}
        {ask > 0.01 && <g opacity={Math.min(1, ask)} transform={`translate(960 946) scale(${(0.7 + 0.3 * ask).toFixed(3)}) rotate(${(5 * Math.sin(f / 11)).toFixed(2)})`}><circle r={76} fill={c.bg[2]} stroke={c.activeHi} strokeWidth={8} /><SvgText x={0} y={5} size={106} weight={700} fill={c.activeHi} halo={false}>?</SvgText></g>}
        {ln > 0.01 && <g>{(() => { const cx = lerp(1540, 268, mv), cy = lerp(620, 716, mv), cs = lerp(1, 0.56, mv), qx = lerp(1532, 548, mv), qy = lerp(300, 700, mv), w = lerp(560, 372, mv); return <g opacity={Math.min(1, ln)}><Clerk x={cx} y={cy} s={cs} m={1} look={-0.8} worry={quiet} /><Cloud x={qx} y={qy} w={w} h={lerp(210, 150, mv)} k={ln} tail={{ x: cx + (mv > 0.5 ? 70 : 20), y: cy - 130 * cs }} id="loudCloud" edge={mixHex(c.ink2, c.activeHi, hot)} red={soft(f, p.learned.at, 26)}><SvgText x={0} y={3} size={lerp(66, 48, mv)} weight={700} fill="#ffffff" halo={false}>{p.learned.text}</SvgText></Cloud></g>; })()}</g>}
        {mk > 0.01 && <g><MsgCard x={M.x + 70 * (1 - mk)} y={M.y} w={M.w} h={M.h} text={p.message.text} size={M.size} line={M.line} typed={p.message.text.length * said} opacity={mk} lit={[{ part: p.message.polite.part, soft: true, k: ramp(f, p.message.polite.at, 16, EASE.out) * (1 - ramp(f, p.pearAt, 20, EASE.out)) }, { part: p.message.danger.part, k: ramp(f, p.message.danger.at, 20, EASE.out) }]} edge={quiet > 0.4 ? c.active : undefined} hot={0.6 * bump(f, p.quietAt, 50)} />
          <Meter x={M.x + 30} y={LOUD.eq.y + 104} level={0.2} f={f} k={mk} s={1.12} />
          {pear > 0.01 && <Pear x={1410} y={LOUD.eq.y + 118 - 90 * (1 - pear)} s={0.7} opacity={pear} turn={6 * Math.sin(f / 12) * bump(f, p.pearAt, 50)} />}<Label x={1650} y={LOUD.eq.y + 118} text="urgent" tone={labelTone(c, 'urgent')} size={64} k={ramp(f, p.message.danger.at + 14, 16, EASE.overshoot)} /><Badge x={1788} y={LOUD.eq.y + 74} is="ok" k={ramp(f, p.message.danger.at + 24, 14, EASE.overshoot)} r={38} /></g>}
        {mv > 0.9 && quiet > 0.01 && <g opacity={quiet}><Badge x={706} y={772} is="fail" k={quiet} r={42} /></g>}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

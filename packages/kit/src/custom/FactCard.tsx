// FactCard (TASK-A04): facts that can change, with the month they were true: title and date on top, numbers in boxes, up to three lines below. The strong line (for example
// "Unofficial course") is the largest text under the title. No logo.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, FONT, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { FACT, FACT_PULSE_F, dateW, factWindows, tileW, valueSize, type FactCardProps } from './factModel';
import { bump } from './flowShared';
import { Abs } from './whiteShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => factWindows(props as unknown as FactCardProps);

export const FactCard: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as FactCardProps, f = useCurrentFrame(), c = usePalette(), w = tileW(p.facts.length), size = valueSize(p);
  const text: React.CSSProperties = { fontFamily: FONT.sans, whiteSpace: 'nowrap', color: c.ink }, date = ramp(f, p.date.at, 14, EASE.out), title = ramp(f, p.titleAt, 14, EASE.out);
  const newest = p.facts.reduce((n, x, i) => (x.at <= f ? i : n), -1), done = p.notes.length > 0 && f >= p.notes[0].at;
  return (
    <>
      <Abs x={FACT.x} y={FACT.top} w={FACT.w} h={FACT.head} opacity={ramp(f, 0, 16, EASE.out)} style={{ background: c.soft, borderRadius: 26 }}>
        <div style={{ ...text, position: 'absolute', left: FACT.padX, top: 26, fontSize: FACT.eyebrow, lineHeight: '46px', fontWeight: 600, color: c.ink2 }}>{p.eyebrow}</div>
        <div style={{ ...text, position: 'absolute', left: FACT.padX, top: 80, fontSize: FACT.title, lineHeight: '74px', fontWeight: 700, letterSpacing: '-0.01em', opacity: title }}>{p.title}</div>
        <div style={{ ...text, position: 'absolute', right: FACT.padX - 12, top: 22, width: dateW(p.date.text), height: 58, boxSizing: 'border-box', borderRadius: 29, background: c.activeSoft, border: `3px solid ${c.active}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: FACT.date - 4, fontWeight: 700, color: c.activeHi, opacity: date }}>{p.date.text}</div>
      </Abs>
      {p.facts.map((x, i) => {
        const k = ramp(f, x.at, 14, EASE.out), hot = i === newest && !done ? 1 : 0;
        return (
          <Abs key={i} x={FACT.x + i * (w + FACT.gap)} y={FACT.tileY + (1 - k) * 16} w={w} h={FACT.tileH} opacity={k} style={{ background: c.surface, border: `4px solid ${mixHex(c.structure, c.active, hot)}`, borderRadius: 24, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ ...text, fontSize: size, lineHeight: '112px', fontWeight: 700, letterSpacing: '-0.02em', color: c.activeHi }}>{x.value}</div>
            <div style={{ ...text, fontSize: FACT.label, lineHeight: '50px', fontWeight: 600 }}>{x.label}</div>
          </Abs>
        );
      })}
      {p.notes.map((x, i) => {
        const k = ramp(f, x.at, 14, EASE.out), pulse = Math.max(0, ...p.pulses.filter((y) => y.note === i + 1).map((y) => bump(f, y.at, FACT_PULSE_F)));
        return (
          <Abs key={i} x={FACT.x} y={FACT.noteY + i * (FACT.noteH + FACT.noteGap) + (1 - k) * 14} w={FACT.w} h={FACT.noteH} opacity={k} style={{ background: x.strong ? c.activeSoft : c.surface, border: `${x.strong ? 5 : 4}px solid ${mixHex(x.strong ? c.active : c.structure, c.ink, pulse)}`, borderRadius: 22, display: 'flex', alignItems: 'center', padding: `0 ${FACT.padX}px`, justifyContent: x.strong ? 'center' : 'flex-start' }}>
            <div style={{ ...text, fontSize: x.strong ? FACT.strong : FACT.note, fontWeight: x.strong ? 700 : 600 }}>{x.text}</div>
          </Abs>
        );
      })}
    </>
  );
};

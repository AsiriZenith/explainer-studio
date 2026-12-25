// OnePage: the last Monday. One page lands on the desk, three ticks, and the boss has a cup and nothing to say.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { ReportSheet } from './cookThings';
import { ONEPAGE, onePageWindows, type OnePageProps } from './cookModel';
import { Walker } from './doorThings';
import { Check, ROUND, bump } from './flowShared';
import { SkyWindow } from './keyThings';
import { CoffeeCup } from './pictureThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => onePageWindows(props as unknown as OnePageProps);

export const OnePage: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as OnePageProps, f = useCurrentFrame(), c = usePalette(), G = ONEPAGE, P = G.page, on = (at: number, len = 16) => ramp(f, at, len, EASE.out), k = ramp(f, p.page.at, 26, EASE.out), start = ramp(f, -8, 18, EASE.out), smile = on(p.boss.smileAt, 24), q = ramp(f, p.quietAt, 16, EASE.overshoot), [one, two, three] = p.checks.map((t) => t.at), hand = { x: G.boss.x + 196 * G.boss.s, y: G.floor - (404 - 118) * G.boss.s };
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <g opacity={start}><SkyWindow x={1150} y={176} w={170} h={190} day={1} id="one-page-window" /><path d={`M 96 ${G.floor} H 1824`} stroke={c.structure} strokeWidth={11} {...ROUND} /></g>
        <ReportSheet x={P.x} y={P.y + 56 - 140 * (1 - k)} w={P.w} h={P.h} money="$" returns chart={ramp(f, p.page.at + 18, 26, EASE.out)} money2={0.25 + 0.75 * on(two)} row={0.25 + 0.75 * on(three)} ok={on(three)} opacity={k} />
        {p.checks.map((t, i) => { const o = on(t.at, 14), y = G.checks.ys[i], x = G.checks.x, h = bump(f, t.at, 40); return o <= 0.01 ? null : <g key={t.text} opacity={o} transform={`translate(${(-30 * (1 - o)).toFixed(1)} 0)`}><circle cx={x - 40} cy={y} r={38 + 5 * h} fill={c.activeSoft} stroke={c.ok} strokeWidth={5} /><Check x={x - 42} y={y + 1} s={1.2} w={10} color={c.ok} /><SvgText x={x + 26} y={y + 2} size={G.checks.size} weight={700} anchor="start" halo={false}>{t.text}</SvgText></g>; })}
        <Walker x={G.boss.x} y={G.floor} s={G.boss.s} hair="dev" tone="n" side={1} arm={0.98} happy={0.15 + 0.85 * smile} opacity={on(p.boss.at, 18)} /><g opacity={on(p.boss.at, 18)}><CoffeeCup x={hand.x + 34} y={hand.y - 34} s={1} t={f / 30} /></g>
        {/* nothing to say */}
        {q > 0.01 && <g opacity={Math.min(1, q)} {...ROUND}><path d={`M ${G.bubble.x - 70} ${G.bubble.y + 50} L ${G.boss.x + 108} ${G.bubble.y + 116} L ${G.bubble.x - 20} ${G.bubble.y + 54}`} fill={mixHex(c.surface, c.structure, 0.2)} stroke={c.structure} strokeWidth={6} /><rect x={G.bubble.x - G.bubble.w / 2} y={G.bubble.y - G.bubble.h / 2} width={G.bubble.w} height={G.bubble.h} rx={34} fill={mixHex(c.surface, c.structure, 0.2)} stroke={c.structure} strokeWidth={6} />{[0, 1, 2].map((i) => <circle key={i} cx={G.bubble.x - 50 + 50 * i} cy={G.bubble.y - 8 * Math.max(0, Math.sin((f - p.quietAt) / 6 - i)) * (1 - on(p.quietAt + 60, 20))} r={12} fill={c.ink} />)}</g>}
        <SvgText x={G.boss.x} y={G.name} size={48} weight={700} opacity={on(p.boss.at, 18)} halo={false}>{p.boss.name}</SvgText>
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

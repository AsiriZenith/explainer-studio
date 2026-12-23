// WindowLanes: two ways to run out of space, one below the other. Above, a request that is longer than the window: it never starts. Below, a request that fits, and an answer
// that grows until it reaches the edge: it just stops. Failure = rose, dashed, ✗. The answer is orange (the model writes it).
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { interWidth, monoWidth } from '../theme/textWidth';
import { mixHex } from './color';
import { Cross, ROUND, bump } from './flowShared';
import { LANES, SLIDE_F, answerK, cardW, lanesWindows, type Lane, type WindowLanesProps } from './windowModel';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => lanesWindows(props as unknown as WindowLanesProps);

const LaneView: React.FC<{ l: Lane; i: number; frame: string; f: number }> = ({ l, i, frame, f }) => {
  const c = usePalette(), L = LANES, y = L.y[i], by = y + L.bar, k = ramp(f, l.at, 18, EASE.out), s = ramp(f, l.requestAt, SLIDE_F, EASE.smooth), fail = l.failAt !== undefined ? ramp(f, l.failAt, 18, EASE.out) : 0;
  const rw = l.request * L.w, rx = L.x - (1 - s) * (rw + 140), a = answerK(l, f), aw = (L.w - rw) * a, stopped = l.answer ? ramp(f, l.answer.edgeAt, 14, EASE.out) : 0, card = ramp(f, l.card.at, 18, EASE.out), hot = Math.max(0, ...l.pulses.map((q) => bump(f, q, 44)));
  const text = l.answer ? l.answer.text.slice(0, Math.floor(l.answer.text.length * a)) : '', tw = l.answer ? interWidth(l.answer.text, L.text, 600) + 60 : 0, cx = L.x + (l.answer ? tw + 24 : 0), cy = y + L.row, edge = L.x + L.w, m = l.measure ? ramp(f, l.measure.at, 40, EASE.smooth) : 0;
  return k <= 0.01 ? null : (
    <g opacity={k}>
      <SvgText x={L.x} y={y + 26} size={L.title} weight={700} mono anchor="start" fill={c.activeHi} halo={false}>{String(i + 1)}</SvgText>
      <SvgText x={L.x + 48} y={y + 27} size={L.title} weight={700} anchor="start" fill={mixHex(c.ink, c.activeHi, hot)} opacity={ramp(f, l.requestAt - 6, 16, EASE.out)} halo={false}>{l.title}</SvgText>
      <rect x={L.x} y={by} width={L.w} height={L.h} rx={16} fill={c.surface} />
      <SvgText x={L.x + L.w / 2} y={by + L.h / 2 + 1} size={40} weight={600} fill={c.ink2} opacity={1 - ramp(s, 0.1, 0.5, EASE.linear)} halo={false}>{frame}</SvgText>
      {s > 0.01 && ( // the request; what sticks out over the edge of the window is hatched when it fails
        <g>
          <rect x={rx + 5} y={by + 9} width={rw - 8} height={L.h - 18} rx={10} fill={mixHex(mixHex(c.structure, c.surface, 0.5), c.surface, 0.55 * fail)} stroke={fail > 0.3 ? c.fail : mixHex(c.structure, c.active, hot)} strokeWidth={5} strokeDasharray={fail > 0.3 ? '18 13' : undefined} />
          <SvgText x={rx + Math.min(rw, L.w) / 2} y={by + L.h / 2 + 1} size={42} weight={700} fill={c.ink} halo={false}>{l.requestName}</SvgText>
          {l.request > 1 && fail > 0.01 && <><clipPath id={`over${i}`}><rect x={edge} y={by + 9} width={rw - L.w - 4} height={L.h - 18} /></clipPath><g clipPath={`url(#over${i})`} opacity={fail}>{Array.from({ length: 22 }, (_, j) => <path key={j} d={`M ${edge - 90 + j * 26} ${by + L.h} l 90 ${-L.h}`} stroke={c.fail} strokeWidth={8} opacity={0.75} />)}</g></>}
        </g>
      )}
      {a > 0 && <rect x={L.x + rw + 3} y={by + 9} width={Math.max(0, aw - 6)} height={L.h - 18} rx={10} fill={c.claudeSoft} stroke={c.claude} strokeWidth={5} />}
      {aw > 190 && <SvgText x={L.x + rw + (L.w - rw) / 2} y={by + L.h / 2 + 1} size={42} weight={700} fill={c.claudeText} opacity={ramp(aw, 190, 60, EASE.out)} halo={false}>answer</SvgText>}
      <rect x={L.x} y={by} width={L.w} height={L.h} rx={16} fill="none" stroke={c.ink} strokeWidth={6} />
      {stopped > 0.01 && <path d={`M ${edge} ${by - 20} v ${(L.h + 40) * stopped}`} stroke={c.fail} strokeWidth={10} strokeDasharray="18 13" />}
      {l.answer && stopped > 0.01 && <g opacity={stopped}><Cross x={edge + 62} y={by + L.h / 2} s={1.7} w={11} /></g>}
      {m > 0.01 && Array.from({ length: 36 }, (_, j) => (j / 35 > m ? null : <path key={j} d={`M ${L.x + 14 + (j / 35) * (rw - 28)} ${by + 14} v ${j % 5 ? 14 : 26}`} stroke={c.active} strokeWidth={5} {...ROUND} />))}
      {l.answer && a > 0 && ( // the answer itself: it stops in the middle of a sentence
        <g><rect x={L.x} y={cy} width={tw} height={L.cardH} rx={22} fill={c.claudeSoft} stroke={stopped > 0.5 ? c.fail : c.claudeSoft} strokeWidth={5} strokeDasharray={stopped > 0.5 ? '17 12' : undefined} /><SvgText x={L.x + 28} y={cy + L.cardH / 2 + 1} size={L.text} weight={600} anchor="start" fill={c.ink} halo={false}>{text}</SvgText></g>
      )}
      {card > 0.01 && (
        <g opacity={card} transform={`translate(0 ${(1 - card) * 16})`}>
          <rect x={cx} y={cy} width={cardW(l)} height={L.cardH} rx={22} fill={c.surface} stroke={l.card.is === 'fail' ? c.fail : c.active} strokeWidth={5 + 3 * hot} strokeDasharray={l.card.is === 'fail' ? '17 12' : undefined} />
          <SvgText x={cx + 34} y={cy + L.cardH / 2 + 1} size={L.mono} weight={600} mono anchor="start" fill={c.ink2} halo={false}>{`${l.card.key}:`}</SvgText>
          <SvgText x={cx + 34 + monoWidth(`${l.card.key}: `, L.mono)} y={cy + L.cardH / 2 + 1} size={L.mono} weight={700} mono anchor="start" fill={c.ink} halo={false}>{l.card.value}</SvgText>
          {l.card.is === 'fail' && <Cross x={cx + cardW(l) - 50} y={cy + L.cardH / 2} s={1.1} w={8} />}
        </g>
      )}
      {l.measure && m > 0.01 && <SvgText x={cx + cardW(l) + 40} y={cy + L.cardH / 2 + 1} size={L.text} weight={700} anchor="start" fill={c.activeHi} opacity={Math.min(1, m * 2)} halo={false}>{l.measure.text}</SvgText>}
    </g>
  );
};

export const WindowLanes: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as WindowLanesProps, f = useCurrentFrame();
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, opacity: ramp(f, 0, 18, EASE.out) }}>{p.lanes.map((l, i) => <LaneView key={i} l={l} i={i} frame={p.frame} f={f} />)}</svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

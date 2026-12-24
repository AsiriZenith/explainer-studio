// ReplyCards (TASK-A01): one reply of the Messages API as three cards: what (content blocks), why it stopped (stop_reason), how much (usage).
// The stop reason can flip from end_turn ✓ to max_tokens ✗ (failure colour, dashed edge): no error was raised, but the answer is not finished.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, FONT, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { REPLY, arrivedLines, reasonAt, stopMarkAt, replyLayout, replyWindows, type ReplyCardsProps, type ReplyPart, type ReplySide } from './replyModel';
import { Abs, Band, Mark, Mono } from './whiteShared';
import { monoWidth } from '../theme/textWidth';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => replyWindows(props as unknown as ReplyCardsProps);

export const ReplyCardsView: React.FC<{ p: ReplyCardsProps; side: ReplySide; /** beside something else: the area of that scene */ area?: { top: number; bottom: number } }> = ({ p, side, area }) => {
  const f = useCurrentFrame();
  const c = usePalette();
  const l = replyLayout(p, side, area), x = REPLY.x[side], w = REPLY.w[side];
  const fi = p.focus.reduce((best, h, i) => (f >= h.at ? i : best), -1);
  const level = (part: ReplyPart, i: number) => (i < 0 || p.focus[i].part === 'all' ? 0 : p.focus[i].part === part ? 1 : -1);
  const focus = (part: ReplyPart) => { if (fi < 0) return 0; const k = ramp(f, p.focus[fi].at, 12, EASE.out), a = level(part, fi - 1), b = level(part, fi); return a + (b - a) * k; };
  const card = (part: ReplyPart, at: number, label: string, failed: boolean, children: React.ReactNode, turn = 0) => {
    const k = ramp(f, at, 16, EASE.out), z = focus(part);
    return (
      <Abs x={x} y={l.y[part] + (1 - k) * 18} w={w} h={l.h[part]} opacity={k * (1 - 0.45 * Math.max(0, -z))} style={{ background: c.surface, borderRadius: 26, border: failed ? `5px dashed ${c.fail}` : `4px solid ${z > 0.5 ? c.active : c.structure}`, transform: turn ? `perspective(1400px) rotateX(${turn.toFixed(2)}deg)` : undefined }}>
        <div style={{ position: 'absolute', left: REPLY.pad - 4, top: 20 }}><Mono size={REPLY.label} color={c.ink2}>{label}</Mono></div>
        {children}
      </Abs>
    );
  };
  // the stop reason turns around its horizontal axis; the text changes at the thin moment
  const flip = p.stop.flip, half = flip ? ramp(f, flip.at - 10, 10, EASE.swift) : 0, rest = flip ? ramp(f, flip.at, 10, EASE.out) : 0;
  const turn = flip ? (f < flip.at ? 90 * half : -90 * (1 - rest)) : 0;
  const reason = reasonAt(p, f), mark = stopMarkAt(p, f), failed = reason === 'max_tokens', cut = p.content.cutAt !== undefined ? ramp(f, p.content.cutAt, 14, EASE.out) : 0;
  let by = 20 + 46 + 22;
  const lastText = p.content.blocks.reduce((best, b, i) => (b.text ? i : best), -1);
  return (
    <>
      {card('content', p.content.at, 'content', false, p.content.blocks.map((b, i) => {
        const g = l.blocks[i], y = by, k = ramp(f, b.at, 14, EASE.out);
        by += g.h + 16;
        return (
          <Abs key={i} x={REPLY.pad - 4} y={y} w={l.inner} h={g.h} opacity={k}>
            <div style={{ position: 'absolute', left: 0, top: 0, height: 56, width: g.chip, borderRadius: 14, background: b.type === 'text' ? c.claudeSoft : c.soft, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Mono size={REPLY.block} color={b.type === 'text' ? c.claudeText : c.ink2}>{b.type}</Mono></div>
            <div style={{ position: 'absolute', left: g.chip + 24, top: g.lines.length > 1 ? 4 : 5, fontFamily: FONT.sans, fontSize: REPLY.text, fontWeight: 500, lineHeight: '46px', color: c.ink, whiteSpace: 'nowrap' }}>
              {arrivedLines(g.lines, b, f).map((t, li) => (
                <div key={li}>{t}{cut > 0 && i === lastText && li === g.lines.length - 1 && <span style={{ display: 'inline-block', verticalAlign: 'middle', marginLeft: 12, height: 46, borderLeft: `5px dashed ${c.fail}`, opacity: cut }} />}</div>
              ))}
            </div>
          </Abs>
        );
      }))}
      {card('stop', p.stop.at, 'stop_reason', failed, (
        <>
          <div style={{ position: 'absolute', left: REPLY.pad - 4, top: 74 }}><Mono size={REPLY.value} weight={700} color={failed ? c.fail : mark ? c.ink : c.ink2}>{`"${reason}"`}</Mono></div>
          {mark ? <Mark is={mark} x={w - 74} y={78} s={1.5} w={9} k={ramp(f, p.stop.at + 6, 12, EASE.out)} />
            : <div style={{ position: 'absolute', left: REPLY.pad - 4 + monoWidth(`"${reason}"`, REPLY.value) + 28, top: 78, height: 54, padding: '0 20px', borderRadius: 14, background: c.soft, fontFamily: FONT.sans, fontSize: REPLY.text, fontWeight: 600, lineHeight: '54px', color: c.ink2, whiteSpace: 'nowrap' }}>{flip!.before}</div>}
        </>
      ), turn)}
      {card('usage', p.usage.at, 'usage', false, (
        <div style={{ position: 'absolute', left: REPLY.pad - 4, top: 72, display: 'flex', alignItems: 'baseline', gap: 16, fontFamily: FONT.sans, fontSize: 36, fontWeight: 500, color: c.ink2, whiteSpace: 'nowrap' }}>
          <Mono size={REPLY.value} weight={700}>{p.usage.input}</Mono>in<span style={{ width: 24 }} /><Mono size={REPLY.value} weight={700}>{p.usage.output}</Mono>out<span style={{ width: 8 }} />tokens
        </div>
      ))}
    </>
  );
};

export const ReplyCards: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as ReplyCardsProps;
  const f = useCurrentFrame();
  return <><ReplyCardsView p={p} side="full" /><Band tags={p.tags} chips={p.chips} f={f} /></>;
};

// ChatWindow (TASK-A02): a plain chat window for the course (course looks only). User messages right, app messages left (soft orange: Claude wrote them); each lands on its word.
// One message can turn into a failure: dashed edge in the failure colour and ✗. Not the look of any real product, no logo.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, FONT, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { CHAT, CHAT_PULSE_F, DOOR, PAIR, chatLayout, chatWindows, pairLayout, type ChatWindowProps } from './chatModel';
import { mixHex } from './color';
import { ROUND, lerp } from './flowShared';
import { Abs, Band, Mark } from './whiteShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => chatWindows(props as unknown as ChatWindowProps);

/** TASK-A04: a closed shop door, drawn: glass, handle, and the sign that hangs on it */
const Door: React.FC<{ lines: string[]; k: number }> = ({ lines, k }) => {
  const c = usePalette(), y = 230, st = { fill: 'none', stroke: c.structure, strokeWidth: 7, ...ROUND };
  return k <= 0.01 ? null : (
    <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, opacity: k, transform: `translateX(${((1 - k) * 40).toFixed(2)}px)` }}>
      <path d={`M ${DOOR.x - 90} ${y + DOOR.h} H ${DOOR.x + DOOR.w + 90}`} {...st} stroke={c.ink3} />
      <rect x={DOOR.x - 22} y={y - 22} width={DOOR.w + 44} height={DOOR.h + 22} rx={14} {...st} fill={c.soft} />
      <rect x={DOOR.x} y={y} width={DOOR.w} height={DOOR.h} rx={8} {...st} fill={c.surface} />
      <rect x={DOOR.x + 34} y={y + 34} width={DOOR.w - 68} height={330} rx={8} {...st} strokeWidth={5} fill={c.bg[2]} />
      <path d={`M ${DOOR.x + DOOR.w - 34} ${y + 410} v 62`} {...st} strokeWidth={13} />
      <path d={`M ${DOOR.x + 70} ${y + 150} L ${DOOR.x + DOOR.w / 2} ${y + 84} L ${DOOR.x + DOOR.w - 70} ${y + 150}`} {...st} strokeWidth={4} stroke={c.ink2} />
      <circle cx={DOOR.x + DOOR.w / 2} cy={y + 82} r={7} fill={c.ink2} />
      <rect x={DOOR.x + 18} y={y + 150} width={DOOR.w - 36} height={44 + lines.length * 50} rx={12} fill={c.ink} />
      {lines.map((t, i) => <text key={i} x={DOOR.x + DOOR.w / 2} y={y + 150 + 22 + 25 + i * 50} fontFamily={FONT.sans} fontSize={DOOR.size} fontWeight={700} fill={c.bg[2]} textAnchor="middle" dominantBaseline="central">{t}</text>)}
    </svg>
  );
};
/** TASK-A04: two bots side by side, a row for everything that is true of them */
const Pair: React.FC<{ p: ChatWindowProps; f: number }> = ({ p, f }) => {
  const c = usePalette(), l = pairLayout(p), text: React.CSSProperties = { fontFamily: FONT.sans, whiteSpace: 'nowrap', color: c.ink };
  return (
    <>
      {p.pair!.map((w, wi) => (
        <Abs key={wi} x={PAIR.x[wi]} y={l.top} w={PAIR.w} h={l.h} opacity={ramp(f, wi * 8, 16, EASE.out)} style={{ borderRadius: 30, background: c.surface, border: `4px solid ${c.structure}` }}>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: PAIR.bar - 4, borderBottom: `4px solid ${c.structure}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20, ...text, fontSize: 44, fontWeight: 700 }}>
            <svg width={62} height={58} viewBox="0 0 62 58" fill="none" stroke={c.ink} strokeWidth={5} {...ROUND}><rect x={6} y={16} width={50} height={36} rx={11} /><path d="M31 16 V6" /><circle cx={31} cy={5} r={2.5} /><path d="M21 30 v6 M41 30 v6" strokeWidth={6} /></svg>{w.title}
          </div>
          {w.rows.map((r, i) => {
            const k = ramp(f, r.at, 14, EASE.out), past = r.pastAt !== undefined ? ramp(f, r.pastAt, 14, EASE.out) : 0, bad = r.is === 'fail', y = PAIR.bar + PAIR.pad + i * PAIR.rowH;
            return (
              <Abs key={i} x={PAIR.pad - 4} y={y + (1 - k) * 12} w={PAIR.w - 2 * PAIR.pad} h={PAIR.rowH - 12} opacity={k} style={{ borderRadius: 18, border: bad ? `4px dashed ${c.fail}` : '4px solid transparent', background: r.is === 'plain' || past > 0.5 ? 'transparent' : bad ? c.surface : c.activeSoft }}>
                <div style={{ ...text, position: 'absolute', left: PAIR.padX - PAIR.pad + 10, top: 0, height: PAIR.rowH - 20, display: 'flex', alignItems: 'center', fontSize: PAIR.size, fontWeight: r.is === 'plain' ? 500 : 600, color: mixHex(r.is === 'plain' ? c.ink2 : c.ink, c.ink3, past) }}>{r.text}</div>
                {r.is !== 'plain' && <Mark is={r.is} x={PAIR.w - 2 * PAIR.pad - 44} y={PAIR.rowH / 2 - 10} s={0.95} k={k * (1 - past)} />}
              </Abs>
            );
          })}
        </Abs>
      ))}
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

export const ChatWindow: React.FC<CustomSceneProps> = ({ props }) => {
  const f = useCurrentFrame(), p = props as unknown as ChatWindowProps;
  return p.pair ? <Pair p={p} f={f} /> : <Chat p={p} />;
};
const Chat: React.FC<{ p: ChatWindowProps }> = ({ p }) => {
  const f = useCurrentFrame();
  const c = usePalette();
  const l = chatLayout(p), X = p.door ? lerp(CHAT.x, DOOR.left, ramp(f, p.door.at, DOOR.moveF, EASE.smooth)) : CHAT.x;
  const text: React.CSSProperties = { fontFamily: FONT.sans, whiteSpace: 'nowrap', color: c.ink };
  return (
    <>
      <Abs x={X} y={l.top} w={CHAT.w} h={l.h} opacity={ramp(f, 0, 16, EASE.out)} style={{ borderRadius: 30, background: c.surface, border: `4px solid ${c.structure}` }}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: CHAT.bar - 4, borderBottom: `4px solid ${c.structure}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', ...text, fontSize: 38, fontWeight: 700 }}>{p.title}</div>
      </Abs>
      {p.messages.map((m, i) => {
        const r = l.rows[i], k = ramp(f, m.at, 16, EASE.out), bad = m.failAt !== undefined ? ramp(f, m.failAt, 12, EASE.out) : 0;
        const ring = Math.max(0, ...m.pulses.map((a) => ramp(f, a, 14, EASE.out) * (1 - ramp(f, a + CHAT_PULSE_F - 14, 14, EASE.out))));
        return (
          <Abs key={i} x={X + r.x} y={l.top + r.y + (1 - k) * 18} w={r.w} h={r.h} opacity={k} style={{ borderRadius: 26, background: bad > 0.5 ? c.surface : m.from === 'user' ? c.user : p.bot === 'other' ? c.soft : c.claudeSoft }}>
            {bad > 0 && <div style={{ position: 'absolute', inset: 0, borderRadius: 26, border: `5px dashed ${c.fail}`, opacity: bad }} />}
            {ring > 0 && <div style={{ position: 'absolute', inset: 0, borderRadius: 26, border: `5px solid ${c.ink}`, opacity: ring }} />}
            <div style={{ ...text, position: 'absolute', left: CHAT.padX, top: CHAT.padY, fontSize: CHAT.size, lineHeight: `${CHAT.line}px`, fontWeight: 500 }}>{r.lines.map((t, li) => <div key={li}>{t}</div>)}</div>
            {bad > 0 && <Mark is="fail" x={r.w - CHAT.padX - 14} y={r.h / 2} s={1.1} w={8} k={bad} />}
          </Abs>
        );
      })}
      {p.door && <Door lines={p.door.lines} k={ramp(f, p.door.at + 12, 18, EASE.out)} />}
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

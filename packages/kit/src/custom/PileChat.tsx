// PileChat: left a pile of documents that grows (and shrinks), in the middle the assistant that reads them, right the chat with its answer.
// For every lesson about what goes into a request. The assistant and its answers are orange; a wrong answer gets the failure colour, a dashed edge and ✗.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { Check, Cross, ROUND, bump, lerp } from './flowShared';
import { BOT, FALL_F, LEAVE_F, PILE, READ_F, TALK, askLayout, docsOn, pileRows, pileWindows, type PileChatProps } from './pileModel';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => pileWindows(props as unknown as PileChatProps);

export const PileChat: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as PileChatProps, f = useCurrentFrame(), c = usePalette(), enter = ramp(f, 0, 18, EASE.out), rows = pileRows(p.docs), G = PILE.ground, B = BOT, T = TALK, mid = B.x + B.w / 2;
  const reads = [...p.asks.map((a) => a.at + 10), ...p.feeds], reading = Math.max(0, ...reads.map((a) => bump(f, a, READ_F + 14))), on = docsOn(p, f), top = on.length ? rows[p.docs.indexOf(on[on.length - 1])].y : G;
  const talking = Math.max(0, ...p.asks.map((a) => bump(f, a.answerAt - 4, 36))), look = -14 * reading + 14 * talking, blink = f % 97 > 92 ? 0.15 : 1;
  // it smiles after a right answer, until the next question
  const happy = Math.max(0, ...p.asks.map((a, i) => (a.is === 'ok' && a.markAt !== undefined ? ramp(f, a.markAt, 16, EASE.out) * (p.asks[i + 1] ? 1 - ramp(f, p.asks[i + 1].at, 16, EASE.out) : 1) : 0)));
  const bot = ramp(f, p.assistantAt, 20, EASE.out), chat = ramp(f, p.chatAt, 20, EASE.out);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, opacity: enter }}>
        <path d={`M 60 ${G} H 1860`} stroke={c.ink3} strokeWidth={5} {...ROUND} />
        {rows.map(({ doc, y, h }, di) => {
          if (f < doc.at) return null;
          const out = doc.outAt !== undefined ? ramp(f, doc.outAt, LEAVE_F, EASE.swift) : 0, hot = Math.max(bump(f, doc.at, 40), ...p.pulses.filter((x) => x.doc === doc.id).map((x) => bump(f, x.at, 44)));
          if (out >= 0.99) return null;
          return (
            <g key={doc.id} opacity={1 - out} transform={`translate(${(-640 * out).toFixed(1)} 0) rotate(${(-7 * out).toFixed(2)} ${PILE.x} ${y + h})`}>
              {Array.from({ length: doc.sheets }, (_, i) => { const k = ramp(f, doc.at + i * Math.min(1, 16 / doc.sheets), FALL_F, EASE.out), sy = y + h - (i + 1) * PILE.sheet; return k <= 0.01 ? null : <rect key={i} x={PILE.x + ((i * 5 + di * 3) % 4) * 4} y={sy - (1 - k) * 150} width={PILE.w - 12} height={PILE.sheet - 3} rx={3} fill={mixHex(mixHex(c.structure, c.surface, i % 2 ? 0.46 : 0.3), c.active, 0.6 * hot)} opacity={k} />; })}
              {(() => { const k = ramp(f, doc.at + 10, 14, EASE.out); return <g opacity={k}><rect x={PILE.x + 18} y={y + h / 2 - 25} width={PILE.w - 42} height={50} rx={9} fill={mixHex(c.ink, c.active, 0.35 * hot)} /><SvgText x={PILE.x + PILE.w / 2 - 3} y={y + h / 2 + 1} size={PILE.size} weight={700} fill={c.bg[2]} halo={false}>{doc.name}</SvgText></g>; })()}
            </g>
          );
        })}
        {/* the assistant reads: sheets travel from the pile into it */}
        {reads.flatMap((a, i) => [0, 1, 2].map((j) => { const t = ramp(f, a + j * 8, READ_F - 12, EASE.smooth); return t <= 0 || t >= 1 ? null : <g key={`${i}${j}`} transform={`translate(${lerp(PILE.x + PILE.w - 30, mid, t)} ${lerp(Math.min(top + 30, 700), 700, t) - 70 * Math.sin(Math.PI * t)})`} opacity={Math.min(1, 6 * t, 6 * (1 - t))} stroke={c.active} strokeWidth={4} {...ROUND}><rect x={-28} y={-35} width={56} height={70} rx={7} fill={c.activeSoft} /><path d="M -14 -16 h 28 M -14 0 h 28 M -14 16 h 16" fill="none" /></g>; }))}
        <g opacity={bot} transform={`translate(0 ${((1 - bot) * 40).toFixed(2)})`}>
        <g stroke={c.claude} strokeWidth={6} {...ROUND}>
          <path d={`M ${mid} ${B.head} v -42`} /><circle cx={mid} cy={B.head - 54} r={13} fill={reading > 0.05 || talking > 0.05 ? c.claude : c.claudeSoft} />
          <rect x={B.x + 26} y={B.head} width={B.w - 52} height={B.headH} rx={46} fill={c.claudeSoft} />
          <path d={`M ${B.x + 26} ${B.head + 74} h -16 v 44 h 16 M ${B.x + B.w - 26} ${B.head + 74} h 16 v 44 h -16`} fill={c.claudeSoft} />
          <rect x={B.x} y={B.body} width={B.w} height={G - B.body} rx={26} fill={c.claudeSoft} />
          {[-48, 48].map((dx) => <g key={dx} transform={`translate(${mid + dx} ${B.head + 80})`}><ellipse rx={25} ry={25 * blink} fill={c.bg[2]} /><circle cx={look * 0.7} r={10 * blink} fill={c.claudeText} stroke="none" /></g>)}
          <path d={`M ${mid - 32} ${B.head + 142 - 4 * happy} q 32 ${28 * happy} 64 0`} fill="none" />
          {talking > 0.05 && <ellipse cx={mid} cy={B.head + 142} rx={24} ry={11 * Math.abs(Math.sin(f * 0.45)) * talking} fill={c.bg[2]} />}
        </g>
        <SvgText x={mid} y={(B.body + G) / 2} size={B.size} weight={700} fill={c.claudeText} halo={false}>{p.assistant}</SvgText>
        </g>
        <g opacity={chat} transform={`translate(${((1 - chat) * 40).toFixed(2)} 0)`}>
        <rect x={T.x} y={T.y} width={T.w} height={T.h - 40} rx={30} fill={c.surface} stroke={c.structure} strokeWidth={5} />
        <path d={`M ${T.x} ${T.y + T.bar} h ${T.w}`} stroke={c.structure} strokeWidth={4} />
        <SvgText x={T.x + T.w / 2} y={T.y + T.bar / 2 + 2} size={42} weight={700} fill={c.ink} halo={false}>{p.title}</SvgText>
        </g>
        {p.asks.map((a, i) => {
          const next = p.asks[i + 1], gone = next ? ramp(f, next.at - 14, 12, EASE.swift) : 0, l = askLayout(a), q = ramp(f, a.at, 16, EASE.out), r = ramp(f, a.answerAt, 16, EASE.out), m = a.markAt !== undefined ? ramp(f, a.markAt, 14, EASE.out) : 0, bad = a.is === 'fail' ? m : 0, dots = f >= a.at + 20 && f < a.answerAt;
          if (f < a.at || gone >= 0.99) return null;
          return (
            <g key={i} opacity={1 - gone}>
              <g opacity={q} transform={`translate(0 ${(1 - q) * 18})`}><rect x={l.q.x} y={l.q.y} width={l.q.w} height={l.q.h} rx={28} fill={c.user} />{l.q.lines.map((t, j) => <SvgText key={j} x={l.q.x + 34} y={l.q.y + 20 + (j + 0.5) * T.line} size={T.size} weight={600} anchor="start" fill={c.ink} halo={false}>{t}</SvgText>)}</g>
              {dots && [0, 1, 2].map((j) => <circle key={j} cx={l.a.x + 40 + j * 34} cy={l.a.y + 50} r={9} fill={c.claudeText} opacity={0.35 + 0.6 * Math.max(0, Math.sin(f * 0.22 - j * 0.9))} />)}
              <g opacity={r} transform={`translate(0 ${(1 - r) * 18})`}>
                <rect x={l.a.x} y={l.a.y} width={l.a.w} height={l.a.h} rx={28} fill={mixHex(c.claudeSoft, c.surface, bad)} stroke={bad > 0.3 ? c.fail : mixHex(c.claudeSoft, c.ok, a.is === 'ok' ? m : 0)} strokeWidth={5} strokeDasharray={bad > 0.3 ? '17 12' : undefined} />
                {l.a.lines.map((t, j) => <SvgText key={j} x={l.a.x + 34} y={l.a.y + 20 + (j + 0.5) * T.line} size={T.size} weight={600} anchor="start" fill={c.ink} halo={false}>{t}</SvgText>)}
                {m > 0.01 && <g opacity={m}>{a.is === 'fail' ? <Cross x={l.a.x + l.a.w - 52} y={l.a.y + l.a.h / 2} s={1.3} w={9} /> : <Check x={l.a.x + l.a.w - 54} y={l.a.y + l.a.h / 2} s={1.2} w={9} />}</g>}
              </g>
              {a.note && f >= a.note.at && <SvgText x={l.a.x + 8} y={l.noteY} size={T.note} weight={700} anchor="start" fill={a.is === 'fail' ? c.fail : c.activeHi} opacity={ramp(f, a.note.at, 16, EASE.out)} halo={false}>{a.note.text}</SvgText>}
            </g>
          );
        })}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

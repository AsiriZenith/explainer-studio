// HotelChat: a hotel on the left, the chat with its assistant on the right. First a test week with seven ticks, then the evening comes, the windows light up, and an answer goes to the
// wrong guest: a line runs from the message to the room it gives away. The same picture ends the lesson: one line of code changes, the right answer, and the morning.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { interWidth } from '../theme/textWidth';
import { mixHex } from './color';
import { Check, ROUND, bump, inOut, lerp } from './flowShared';
import { HOTEL, hotelChat, hotelWindows, winAt, type HotelChatProps } from './hotelModel';
import { Badge, Person, toneOf } from './hotelThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => hotelWindows(props as unknown as HotelChatProps);

export const HotelChat: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as HotelChatProps, f = useCurrentFrame(), c = usePalette(), S = HOTEL.sky, H = HOTEL.house, W = HOTEL.win, D = HOTEL.door, P = HOTEL.panel;
  const on = ramp(f, 0, 18, EASE.out), dusk = ramp(f, p.darkAt, 40, EASE.smooth), morning = p.morningAt !== undefined ? ramp(f, p.morningAt, 60, EASE.smooth) : 0, dark = dusk * (1 - morning);
  const day = mixHex(c.structure, c.ink, 0.12), sky = mixHex(mixHex(day, c.bg[2], 0.34), mixHex(c.bg[2], c.structure, 0.08), dark), wall = mixHex(mixHex(c.structure, c.surface, 0.62), c.surface, 0.5 * dark), warm = mixHex(c.ink, c.structure, 0.12), glass = mixHex(mixHex(c.ink, c.structure, 0.45), c.bg[2], 0.35 + 0.5 * dark), line = mixHex(c.structure, c.ink, 0.25);
  const sunY = p.morningAt !== undefined && f >= p.morningAt ? lerp(420, 246, morning) : lerp(246, 420, dusk), rows = hotelChat(p), week = p.week, wk = week ? inOut(f, week.at, week.until) : 0, live = p.live ? ramp(f, p.live.at, 18, EASE.out) : 0;
  const pk = p.panelAt !== undefined ? ramp(f, p.panelAt, 20, EASE.out) : on;
  const leak = p.leak ? ramp(f, p.leak.at, 34, EASE.smooth) : 0, fx = p.fix ? ramp(f, p.fix.at, 26, EASE.smooth) : 0, signOn = Math.max(dark, 0.25);
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <defs><clipPath id="hotelSky"><rect x={S.x} y={S.y} width={S.w} height={S.h} rx={30} /></clipPath></defs>
        <g opacity={on}>
          <g clipPath="url(#hotelSky)">
            <rect x={S.x} y={S.y} width={S.w} height={S.h} fill={sky} />
            <circle cx={178} cy={sunY} r={34} fill={warm} opacity={Math.max(0, 1 - 1.8 * dark)} /><path d={Array.from({ length: 8 }, (_, i) => { const a = (i * Math.PI) / 4, q = (r: number) => `${(178 + r * Math.cos(a)).toFixed(1)} ${(sunY + r * Math.sin(a)).toFixed(1)}`; return `M ${q(47)} L ${q(62)}`; }).join(' ')} stroke={warm} strokeWidth={8} fill="none" opacity={Math.max(0, 1 - 1.8 * dark)} {...ROUND} />
            <g opacity={dark * dark}><path d="M 184 208 a 42 42 0 1 0 36 62 a 34 34 0 0 1 -36 -62 Z" fill={warm} />{[[300, 210], [730, 206], [800, 290], [130, 330], [812, 420], [148, 470]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i % 2 ? 4 : 5.5} fill={warm} opacity={0.8} />)}</g>
            <rect x={S.x} y={S.y + S.h - 22} width={S.w} height={30} fill={mixHex(c.surface, c.bg[2], 0.4)} />
          </g>
          <path d={`M ${H.x + 110} ${H.y} v -26 M ${H.x + H.w - 110} ${H.y} v -26`} stroke={line} strokeWidth={8} {...ROUND} />
          <rect x={H.x + 90} y={H.y - 114} width={H.w - 180} height={90} rx={18} fill={mixHex(c.bg[2], c.activeSoft, signOn)} stroke={mixHex(line, c.active, signOn)} strokeWidth={6} />
          <SvgText x={H.x + H.w / 2} y={H.y - 68} size={58} weight={700} fill={mixHex(c.ink, c.activeHi, dark)} halo={false}>{p.sign}</SvgText>
          <path d={`M ${H.x} ${H.y + H.h - 2} V ${H.y + 16} Q ${H.x} ${H.y} ${H.x + 16} ${H.y} H ${H.x + H.w - 16} Q ${H.x + H.w} ${H.y} ${H.x + H.w} ${H.y + 16} V ${H.y + H.h - 2} Z`} fill={wall} stroke={line} strokeWidth={6} />
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const q = winAt(i), gi = p.guests.findIndex((g) => g.room === i), g = p.guests[gi], k = g ? ramp(f, g.at, 18, EASE.out) : 0, bad = p.leak && p.leak.guest === gi ? ramp(f, p.leak.at + 24, 14, EASE.out) : 0, plate = g?.plate ? ramp(f, g.plate.at, 16, EASE.out) : 0, lit = mixHex(warm, c.surface, 0.25), other = g ? 0 : [0, 0.5, 0, 0, 0.6, 0.35][i] * dark;
            return (
              <g key={i}>
                <clipPath id={`hotelWin${i}`}><rect x={q.x} y={q.y} width={W.w} height={W.h} rx={10} /></clipPath>
                <rect x={q.x} y={q.y} width={W.w} height={W.h} rx={10} fill={mixHex(glass, lit, Math.max(0.75 * k, 0.45 * other))} />
                {g && k > 0.01 && <g clipPath={`url(#hotelWin${i})`}><Person x={q.x + W.w / 2} y={q.y + 66 + (1 - k) * 60} s={0.52} hair={g.hair} tone={g.tone} happy={g.happyAt !== undefined ? ramp(f, g.happyAt, 20, EASE.out) : 0.35} opacity={k} /></g>}
                {!g && <path d={`M ${q.x + W.w / 2} ${q.y} v ${W.h} M ${q.x} ${q.y + W.h / 2} h ${W.w}`} stroke={line} strokeWidth={4} opacity={0.7} />}
                <rect x={q.x} y={q.y} width={W.w} height={W.h} rx={10} fill="none" stroke={bad > 0.4 ? c.fail : g && k > 0.3 ? toneOf(c, g.tone) : line} strokeWidth={6 + 4 * bad} strokeDasharray={bad > 0.4 ? '18 12' : undefined} />
                {g?.plate && plate > 0.01 && (() => { const pw = interWidth(g.plate.text, 36, 700) + 36; return <g opacity={plate}><rect x={q.x + W.w / 2 - pw / 2} y={q.y - 30} width={pw} height={52} rx={14} fill={c.bg[2]} stroke={bad > 0.4 ? c.fail : toneOf(c, g.tone)} strokeWidth={4} /><SvgText x={q.x + W.w / 2} y={q.y - 3} size={36} weight={700} fill={c.ink} halo={false}>{g.plate.text}</SvgText></g>; })()}
              </g>
            );
          })}
          <rect x={D.x} y={D.y} width={D.w} height={H.y + H.h - D.y} rx={8} fill={mixHex(glass, warm, 0.55 * dark)} stroke={line} strokeWidth={6} /><path d={`M ${D.x + D.w / 2} ${D.y} V ${H.y + H.h} M ${D.x + D.w / 2 - 14} ${D.y + 62} v 18 M ${D.x + D.w / 2 + 14} ${D.y + 62} v 18`} stroke={line} strokeWidth={6} {...ROUND} /><path d={`M ${D.x - 34} ${D.y - 6} H ${D.x + D.w + 34} L ${D.x + D.w + 14} ${D.y - 34} H ${D.x - 14} Z`} fill={mixHex(c.active, c.surface, 0.45)} stroke={line} strokeWidth={5} {...ROUND} />
          <path d={`M ${H.x + 40} ${H.y + H.h - 46} h 130 M ${H.x + H.w - 170} ${H.y + H.h - 46} h 130`} stroke={mixHex(c.active, c.surface, 0.5)} strokeWidth={44} {...ROUND} />
          <rect x={S.x} y={S.y} width={S.w} height={S.h} rx={30} fill="none" stroke={c.structure} strokeWidth={5} />
        </g>
        <g opacity={pk} transform={`translate(${(1 - pk) * 50} 0)`}>
          <rect x={P.x} y={P.y} width={P.w} height={P.h} rx={30} fill={c.surface} stroke={c.structure} strokeWidth={5} /><path d={`M ${P.x} ${P.y + P.bar} h ${P.w}`} stroke={c.structure} strokeWidth={5} />
          <SvgText x={P.x + P.pad} y={P.y + P.bar / 2 + 1} size={42} weight={700} anchor="start" fill={c.ink} halo={false}>{p.title}</SvgText>
          {p.claude && (() => { const k = ramp(f, p.claude.at, 18, EASE.out), tw = interWidth(p.claude.text, 36, 700) + 44; return <g opacity={k} transform={`translate(${P.x + P.w - 26 - tw} ${P.y + P.bar / 2})`}><rect y={-30} width={tw} height={60} rx={20} fill={c.claudeSoft} stroke={c.claude} strokeWidth={4} /><SvgText x={tw / 2} y={1} size={36} weight={700} fill={c.claudeText} halo={false}>{p.claude.text}</SvgText></g>; })()}
        </g>
        {week && wk > 0.01 && <g opacity={wk}>
          <SvgText x={P.x + P.w / 2} y={P.y + P.bar + 62} size={46} weight={700} fill={c.ink2} halo={false}>{week.title}</SvgText>
          {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => { const x = P.x + P.w / 2 + (i - 3) * HOTEL.day.step, k = ramp(f, week.at + (i / 7) * week.over, 12, EASE.out); return <g key={i}><circle cx={x} cy={HOTEL.day.y} r={HOTEL.day.r} fill={mixHex(c.bg[1], c.activeSoft, k)} stroke={mixHex(c.ink3, c.ok, k)} strokeWidth={5} /><g opacity={1 - k}><SvgText x={x} y={HOTEL.day.y + 1} size={42} weight={700} fill={c.ink2} halo={false}>{d}</SvgText></g><g opacity={k}><Check x={x} y={HOTEL.day.y} s={1.05} w={9} /></g></g>; })}
          {week.checks.map((x, i) => { const k = ramp(f, x.at, 16, EASE.out), y = HOTEL.check.y + i * HOTEL.check.step; return k <= 0.01 ? null : <g key={x.text} opacity={k} transform={`translate(${(1 - k) * -30} 0)`}><rect x={P.x + 60} y={y - 10} width={P.w - 120} height={84} rx={24} fill={c.activeSoft} /><Check x={P.x + 118} y={y + 32} s={1.15} w={9} /><SvgText x={P.x + 176} y={y + 33} size={HOTEL.check.size} weight={700} anchor="start" fill={c.ink} halo={false}>{x.text}</SvgText></g>; })}
        </g>}
        {p.live && live > 0.01 && <g opacity={live} transform={`translate(${S.x + S.w - 26} ${S.y + 48})`}>{(() => { const tw = interWidth(p.live.text, 40, 700) + 78; return <><rect x={-tw} y={-32} width={tw} height={64} rx={32} fill={c.bg[2]} stroke={c.active} strokeWidth={5} /><circle cx={-tw + 34} cy={0} r={10} fill={c.active} /><SvgText x={-24} y={1} size={40} weight={700} anchor="end" fill={c.activeHi} halo={false}>{p.live.text}</SvgText></>; })()}</g>}
        {p.fix && (() => { const x = P.x + P.pad, y = P.y + P.bar + P.pad, bw = P.w - 2 * P.pad, hot = bump(f, p.fix.at, 60); return (
          <g opacity={on}>
            <rect x={x} y={y} width={bw} height={HOTEL.codeH} rx={18} fill={c.bg[2]} stroke={mixHex(c.structure, c.active, Math.max(hot, 0.7 * fx))} strokeWidth={5} />
            <g transform={`translate(0 ${lerp(HOTEL.codeH / 2, 46, fx)})`} opacity={1 - 0.15 * fx}><SvgText x={x + 32} y={y} size={HOTEL.code} weight={600} mono anchor="start" fill={mixHex(c.ink, c.ink2, fx)} halo={false}>{p.fix.was}</SvgText><path d={`M ${x + 26} ${y} h ${(p.fix.was.length * HOTEL.code * 0.6 + 12) * ramp(f, p.fix.at, 14, EASE.out)}`} stroke={c.ink2} strokeWidth={4} opacity={f >= p.fix.at ? 1 : 0} {...ROUND} /></g>
            {fx > 0.01 && <g opacity={fx}><SvgText x={x + 32} y={y + 104 + (1 - fx) * 20} size={HOTEL.code} weight={700} mono anchor="start" fill={c.activeHi} halo={false}>{p.fix.now}</SvgText><Check x={x + bw - 44} y={y + 104} s={0.95} w={8} /></g>}
          </g>
        ); })()}
        {p.messages.map((m, i) => {
          const r = rows[i], k = ramp(f, m.at, 16, EASE.out), bad = m.failAt !== undefined ? ramp(f, m.failAt, 14, EASE.out) : 0, ok = m.okAt !== undefined ? ramp(f, m.okAt, 14, EASE.out) : 0, ring = Math.max(0, ...m.pulses.map((a) => bump(f, a, 50))), app = m.from === 'app', g = p.guests.find((x) => x.tone === 'b') ?? p.guests[0], edge = app ? c.claude : toneOf(c, g?.tone ?? 'n');
          return k <= 0.01 ? null : (
            <g key={i} opacity={k} transform={`translate(0 ${(1 - k) * 18})`}>
              <rect x={r.x} y={r.y} width={r.w} height={r.h} rx={28} fill={app ? mixHex(c.claudeSoft, c.surface, 0.6 * bad) : mixHex(c.surface, edge, 0.26)} stroke={bad > 0.4 ? c.fail : ok > 0.4 ? c.ok : ring > 0.05 ? c.ink : 'none'} strokeWidth={6} strokeDasharray={bad > 0.4 ? '18 12' : undefined} />
              {r.lines.map((t, j) => <SvgText key={j} x={r.x + HOTEL.padX} y={r.y + HOTEL.padY + HOTEL.line * (j + 0.5) + 1} size={HOTEL.size} weight={600} anchor="start" fill={c.ink} halo={false}>{t}</SvgText>)}
              <Badge x={r.x + r.w - 46} y={r.y + r.h / 2} is={bad > 0 ? 'fail' : 'ok'} k={Math.max(bad, ok)} r={32} />
            </g>
          );
        })}
        {p.leak && leak > 0.01 && (() => { const r = rows[p.leak.message], g = p.guests[p.leak.guest], q = winAt(g.room), a = { x: r.x + 6, y: r.y + r.h - 6 }, b = { x: q.x + W.w + 10, y: q.y + W.h / 2 }, d = `M ${a.x} ${a.y} C ${a.x - 80} ${a.y + 60} ${b.x + 120} ${b.y + 20} ${b.x} ${b.y}`; return <g><mask id="hotelLeak"><path d={d} pathLength={1} stroke="#fff" strokeWidth={20} fill="none" strokeDasharray={`${leak} 1`} /></mask><path d={d} stroke={c.fail} strokeWidth={8} fill="none" strokeDasharray="20 16" mask="url(#hotelLeak)" {...ROUND} /><circle cx={a.x} cy={a.y} r={11} fill={c.fail} /></g>; })()}
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

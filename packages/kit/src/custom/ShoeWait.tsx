// ShoeWait: somebody waits for running shoes and asks the shop's assistant. The chat stops after one sentence; the log says everything is fine; Claude holds a note that nobody takes. Or: the loop runs, the answer comes, and the truck is there.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { Calendar, Walker } from './doorThings';
import { Cloud } from './exampleThings';
import { Check, ROUND, bump, inOut, lerp } from './flowShared';
import { Badge, Clerk } from './hotelThings';
import { SHOES, bubbleBoxes, shoeWindows, type ShoeWaitProps } from './toolModel';
import { DataTank, Headset, RunningShoe } from './toolThings';
import { Skyline } from './taxiThings';
import { Truck } from './vehicles';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => shoeWindows(props as unknown as ShoeWaitProps);

export const ShoeWait: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as ShoeWaitProps, f = useCurrentFrame(), c = usePalette(), S = SHOES, C = S.chat, k = (a: number, n = 18) => ramp(f, a, n, EASE.out), D = p.days, N = p.asked, T = p.truck, O = p.loop;
  const day = D ? Math.round(lerp(1, D.n, ramp(f, D.at, D.until - D.at, EASE.linear))) : 0, empty = D ? ramp(f, D.emptyAt, 16, EASE.out) : 0, none = N ? k(N.noneAt) : 0, nh = N ? Math.max(bump(f, N.at, 60), ...N.pulses.map((a) => bump(f, a, 60))) : 0, ck = k(p.chat.at, 22), boxes = bubbleBoxes(p), ok = p.messages.find((m) => m.is === 'ok'), glad = ok ? k(ok.at + 14) : 0;
  const drive = T ? ramp(f, T.at, 62, EASE.out) : 0, tx = lerp(-260, 262, drive), cy = S.floor - 254 * S.claude.s, turns = O ? (ramp(f, O.at, O.until - O.at, EASE.linear) * O.turns) : 0, busy = O && f >= O.at && f < O.until, a = turns * 2 * Math.PI, Q = S.ring;
  // the home: in the middle and larger until the chat comes; with a truck we stand outside
  const near = T ? 1 : EASE.smooth(Math.min(1, Math.max(0, (f - p.chat.at + 12) / 34))), hs = lerp(S.start.s, 1, near), home = `translate(${lerp(S.start.x, 0, near).toFixed(2)} 0) translate(96 ${S.floor}) scale(${hs.toFixed(4)}) translate(-96 ${-S.floor})`, R = S.room, W = S.door;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <path d={`M 96 ${S.floor} H 1824`} stroke={c.structure} strokeWidth={9} {...ROUND} />
        {T && <Skyline y={S.floor} opacity={0.5} />}
        {/* at home: a wish, a calendar, an empty place on the mat */}
        <g transform={home}>
        {!T && <g opacity={k(p.person.at)} {...ROUND}><rect x={R.x} y={R.y} width={R.w} height={S.floor - R.y} rx={22} fill={mixHex(c.bg[2], c.code.keyword, 0.12)} stroke={mixHex(c.structure, c.bg[2], 0.35)} strokeWidth={7} /><path d={`M ${W.x} ${S.floor - 4} V ${W.y} H ${W.x + W.w} V ${S.floor - 4}`} fill={mixHex(c.structure, c.bg[2], 0.6)} stroke={c.structure} strokeWidth={8} /><path d={`M ${W.x + W.w - 26} ${S.floor - 172} v 34`} stroke={c.ink} strokeWidth={12} /></g>}
        {D && <g opacity={ramp(f, D.at - 12, 16, EASE.out)}><Calendar {...S.cal} day={day} flip={f > D.at && f < D.until ? 0.5 + 0.5 * Math.sin(f) : 0} /></g>}
        {!T && <g {...ROUND}><rect x={S.mat.x} y={S.floor - 22} width={S.mat.w} height={18} rx={8} fill={mixHex(c.structure, c.bg[2], 0.4)} /><RunningShoe x={S.mat.x + 124} y={S.floor - 66} s={0.92} ghost={1} opacity={empty * (0.75 + 0.25 * Math.sin(f / 10))} /></g>}
        {p.wishAt !== undefined && <Cloud x={S.cloud.x} y={S.cloud.y} w={S.cloud.w} h={S.cloud.h} k={ramp(f, p.wishAt, 18, EASE.overshoot)} tail={{ x: S.person.x - 26, y: S.floor - 500 * S.person.s }} id="shoe-wish"><RunningShoe x={-30} y={4} s={1.24} ghost={empty} opacity={1} /></Cloud>}
        <Walker x={S.person.x} y={S.floor} s={S.person.s} hair="long" tone="b" side={1} arm={f > p.chat.at ? 0.8 : 0.1} happy={0.75 - 1.0 * Math.max(empty * 0.45, none * 0.75) + 0.3 * glad} opacity={k(p.person.at)} /><SvgText x={S.person.x} y={S.floor + 46} size={46} weight={700} fill={c.ink} opacity={k(p.person.at)} halo={false}>{p.person.name}</SvgText>
        </g>
        {/* the chat */}
        <g opacity={ck} transform={`translate(0 ${(20 * (1 - ck)).toFixed(2)})`}><rect x={C.x} y={C.y} width={C.w} height={C.h} rx={30} fill={c.surface} stroke={c.structure} strokeWidth={7} /><path d={`M ${C.x} ${C.y + C.bar} h ${C.w}`} stroke={c.structure} strokeWidth={5} /><SvgText x={C.x + C.w / 2} y={C.y + C.bar / 2 + 2} size={44} weight={700} fill={c.ink} halo={false}>{p.chat.title}</SvgText></g>
        {p.messages.map((m, i) => { const b = boxes[i], o = k(m.at, 14), good = m.is === 'ok' ? ramp(f, m.at + 20, 14, EASE.overshoot) : 0; return o <= 0.01 ? null : <g key={i} opacity={o} transform={`translate(0 ${(16 * (1 - o)).toFixed(2)})`}><rect x={b.x} y={b.y} width={b.w} height={b.h} rx={26} fill={m.from === 'user' ? mixHex(c.surface, c.code.keyword, 0.34) : c.claudeSoft} stroke={good > 0.5 ? c.ok : 'none'} strokeWidth={6} />{m.lines.map((l, j) => <SvgText key={j} x={b.x + C.bubblePad} y={b.y + 15 + C.line * (j + 0.5) + 1} size={C.size} weight={700} anchor="start" fill={c.ink} halo={false}>{l}</SvgText>)}<Badge x={b.x + b.w - 4} y={b.y + 6} is="ok" k={good} r={34} /></g>; })}
        {p.dots.map((d, i) => { const o = inOut(f, d.at, d.until), after = boxes.filter((_, j) => p.messages[j].at <= d.at).pop(); return o <= 0.01 || !after ? null : <g key={i} opacity={o}>{[0, 1, 2].map((q) => <circle key={q} cx={C.x + C.pad + 34 + q * 42} cy={after.y + after.h + 46} r={12} fill={c.claude} opacity={0.3 + 0.7 * Math.max(0, Math.sin((f - q * 7) / 9))} />)}</g>; })}
        {p.wait.map((w, i) => { const o = inOut(f, w.at, p.wait[i + 1]?.at), z = f / 14; return o <= 0.01 ? null : <g key={i} opacity={o} transform={`translate(${C.x + C.w / 2 - 92} ${S.wait.y + 10})`} {...ROUND}><circle r={38} fill={c.bg[2]} stroke={c.activeHi} strokeWidth={7} /><path d={`M 0 0 L 0 -16 M 0 0 L ${(24 * Math.sin(z)).toFixed(1)} ${(-24 * Math.cos(z)).toFixed(1)}`} stroke={c.ink} strokeWidth={7} /><SvgText x={62} y={3} size={54} weight={700} anchor="start" fill={c.ink} halo={false}>{w.text}</SvgText></g>; })}
        {/* the shop's log */}
        {p.log && (() => { const G = S.log, o = k(p.log.at); return <g opacity={o} transform={`translate(0 ${(-18 * (1 - o)).toFixed(2)})`}><rect x={S.right.x} y={G.y} width={S.right.w} height={G.h} rx={24} fill={c.surface} stroke={c.structure} strokeWidth={6} /><path d={`M ${S.right.x} ${G.y + G.head} h ${S.right.w}`} stroke={c.structure} strokeWidth={5} /><SvgText x={S.right.x + 30} y={G.y + G.head / 2 + 2} size={42} weight={700} anchor="start" fill={c.ink} halo={false}>{p.log.title}</SvgText>{p.log.rows.map((r, i) => { const h = k(r.at, 12), y = G.y + G.head + 42 + i * G.row; return <g key={i} opacity={h}><SvgText x={S.right.x + 30} y={y} size={G.size} weight={600} anchor="start" fill={c.ink} halo={false}>{r.key}</SvgText><SvgText x={S.right.x + S.right.w - 92} y={y} size={G.size} weight={700} anchor="end" fill={c.ink} halo={false}>{r.value}</SvgText><Check x={S.right.x + S.right.w - 48} y={y} s={0.95} w={8} /></g>; })}</g>; })()}
        {/* Claude, and what it holds */}
        <Clerk x={S.claude.x} y={cy} s={S.claude.s} m={1} look={-0.9} worry={0.9 * none} opacity={k(p.claude.at)} /><Headset x={S.claude.x} y={cy} s={S.claude.s} claude={1} hot={busy ? 0.7 : 0.8 * nh} opacity={k(p.claude.at) * (N ? k(N.at) : O ? 1 : 0)} /><SvgText x={S.claude.x} y={S.floor + 46} size={46} weight={700} fill={c.claudeText} opacity={k(p.claude.at)} halo={false}>Claude</SvgText>
        {N && (() => { const o = ramp(f, N.at, 20, EASE.overshoot), W = S.note, y = S.floor - 72; return o <= 0.01 ? null : <g opacity={Math.min(1, o)} transform={`translate(${S.claude.x} ${(y + 40 * (1 - o)).toFixed(2)}) scale(${(1 + 0.05 * nh).toFixed(3)})`} {...ROUND}><rect x={-W.w / 2} y={-W.h / 2} width={W.w} height={W.h} rx={18} fill={c.claudeSoft} stroke={none > 0.5 ? c.fail : c.claude} strokeWidth={8} strokeDasharray={none > 0.5 ? '20 14' : undefined} /><SvgText x={0} y={2} size={W.size} weight={700} fill={c.ink} halo={false}>{N.text}</SvgText><Badge x={W.w / 2 - 4} y={-W.h / 2 + 4} is="fail" k={ramp(f, N.noneAt, 14, EASE.overshoot)} r={36} /></g>; })()}
        {N && none > 0.01 && <SvgText x={S.claude.x} y={S.log.y + S.log.h + 34} size={S.note.size} weight={700} fill={c.ink} opacity={none} halo={false}>{N.none}</SvgText>}
        {/* the small loop: Claude and the database */}
        {O && <g opacity={k(O.at - 14)} fill="none" {...ROUND}><ellipse cx={Q.cx} cy={Q.cy} rx={Q.rx} ry={Q.ry} stroke={mixHex(c.structure, c.activeHi, busy ? 0.7 : 0.2)} strokeWidth={13} /><DataTank x={Q.cx - 58} y={Q.cy - Q.ry - 58} w={116} base={Q.cy - Q.ry + 66} hot={busy ? Math.max(0, Math.cos(a - Math.PI)) : 0} />{busy && <circle cx={Q.cx + Q.rx * Math.sin(a)} cy={Q.cy + Q.ry * Math.cos(a)} r={24} fill={c.activeHi} stroke={c.ink} strokeWidth={6} />}<SvgText x={Q.cx} y={Q.cy + 26} size={50} weight={700} fill={c.activeHi} halo={false}>{`${Math.min(O.turns, Math.floor(turns + 0.02))} of ${O.turns}`}</SvgText><Badge x={Q.cx + Q.rx * 0.86} y={Q.cy - Q.ry * 0.7} is="ok" k={ramp(f, O.until, 14, EASE.overshoot)} r={38} /></g>}
        {/* the truck with the shoes */}
        {T && drive > 0.01 && <g transform={`translate(${tx.toFixed(2)} ${S.floor - 4}) scale(0.72)`}><Truck color={c.ink} turn={(tx + 260) * 1.2} load={<RunningShoe x={-76} y={-164} s={1.18} />} /></g>}
        <Badge x={262 + 78} y={S.floor - 220} is="ok" k={T ? ramp(f, T.at + 56, 14, EASE.overshoot) : 0} r={42} />
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

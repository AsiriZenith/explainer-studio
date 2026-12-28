// RuleShelves: four shelves on top of each other, one for each place where settings live: company, your local file, project, home folder. A "no" on the top shelf falls through all of them; somebody tries to switch it off, and the switch jumps back.
import React from 'react';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { Walker } from './doorThings';
import { ROUND, lerp } from './flowShared';
import { Badge, Person } from './hotelThings';
import { House, Toggle } from './keyThings';
import { MemFolder } from './lightThings';
import { SHELVES, fallAt, shelfY, shelvesWindows, type RuleShelvesProps, type ShelfKind } from './sitterModel';
import { DoorLock, NamedPage, edgeTone, useBeat, woodTone } from './sitterThings';
import { Band } from './whiteShared';
import { SvgText } from './zonesShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => shelvesWindows(props as unknown as RuleShelvesProps);

/** what stands on a shelf, about 200 wide and 130 high, its foot at (x, y) */
const ShelfArt: React.FC<{ kind: ShelfKind; x: number; y: number; hot: number }> = ({ kind, x, y, hot }) => {
  const c = usePalette(), e = mixHex(edgeTone(c), c.activeHi, hot), body = mixHex(c.structure, c.bg[2], 0.36), glass = mixHex(c.structure, c.ink, 0.62);
  if (kind === 'company') return <g transform={`translate(${x} ${y})`} stroke={e} strokeWidth={6} {...ROUND}><rect x={-34} y={-140} width={84} height={140} fill={body} /><rect x={-92} y={-92} width={58} height={92} fill={mixHex(body, c.bg[2], 0.25)} /><rect x={50} y={-108} width={52} height={108} fill={mixHex(body, c.bg[2], 0.25)} />{[0, 1, 2].flatMap((r) => [0, 1].map((q) => <rect key={`${r}${q}`} x={-20 + q * 34} y={-124 + r * 34} width={20} height={20} fill={glass} stroke="none" />))}{[0, 1].map((r) => <g key={r} fill={glass} stroke="none"><rect x={-76} y={-76 + r * 34} width={26} height={16} /><rect x={62} y={-90 + r * 34} width={26} height={16} /></g>)}<path d="M -4 0 v -26 h 24 v 26" fill={c.bg[2]} /></g>;
  if (kind === 'home') return <House x={x} y={y} s={0.2} lit={1} open={0} hot={hot} />;
  if (kind === 'project') return <g><MemFolder x={x - 44} y={y - 60} w={140} h={112} hot={hot} pocket={0.4} />{[0, 1, 2].map((i) => <Person key={i} x={x + 22 + i * 42} y={y - 66 - (i === 1 ? 14 : 0)} s={0.3} hair={(['long', 'short', 'dev'] as const)[i]} tone={(['a', 'n', 'b'] as const)[i]} happy={0.8} />)}</g>;
  return <g><MemFolder x={x - 44} y={y - 60} w={140} h={112} hot={hot} pocket={0.4} /><Person x={x + 62} y={y - 76} s={0.42} hair="long" tone="a" happy={0.9} /></g>;
};

export const RuleShelves: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as RuleShelvesProps, { f, on, glow, sm } = useBeat(), c = usePalette(), S = SHELVES, e = edgeTone(c), fall = fallAt(p, f), dropped = f >= p.no.at, right = S.x + S.w, H = S.h * 4, tw = 176, push = sm(p.switchAt, 12), back = sm(p.backAt, 8), off = push * (1 - back), T = S.toggle;
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <g opacity={on(p.at, 16)}><rect x={-20} y={-20} width={1960} height={900} fill={mixHex(c.bg[1], c.structure, 0.1)} /><rect x={-20} y={880} width={1960} height={240} fill={mixHex(c.bg[2], c.structure, 0.14)} /><path d="M -20 880 H 1940" stroke={mixHex(c.bg[2], c.structure, 0.42)} strokeWidth={7} />
          <rect x={S.x} y={S.y} width={S.w} height={H + 16} fill={mixHex(c.bg[2], c.structure, 0.16)} />
          {p.shelves.map((s, i) => { const y0 = shelfY(i), foot = y0 + S.h - 14, k = sm(s.at - 4, 18), hot = Math.max(glow(s.at, 70), glow(s.whoAt, 50), glow(p.severalAt + 7 * i, 30)), hit = dropped ? Math.min(1, Math.max(0, (fall - i + 0.35) * 3)) : 0, top = i === 0; return <g key={s.kind}>
            <rect x={S.x + 10} y={y0 + 8} width={S.w - 20} height={S.h - 22} fill={c.active} opacity={0.16 * hot} />
            <g opacity={k} transform={`translate(${(top ? 0 : -60 * (1 - k)).toFixed(1)} ${(top ? -120 * (1 - k) : 0).toFixed(1)})`}><ShelfArt kind={s.kind} x={S.x + 150} y={foot - 4} hot={hot} /><SvgText x={S.text} y={y0 + 60} size={S.name} weight={750} anchor="start" fill={mixHex(c.ink, c.activeHi, hot)} halo={false}>{s.name}</SvgText></g><SvgText x={S.text} y={y0 + 118} size={S.who} weight={650} anchor="start" fill={c.ink2} opacity={on(s.whoAt)} halo={false}>{s.who}</SvgText>
            {/* the answer of this shelf */}
            {i > 0 && <g opacity={k * lerp(1, 0.32, hit)} transform={`translate(${S.chan} ${y0 + S.h / 2 - 6}) rotate(${(8 * hit).toFixed(1)})`}><rect x={-tw / 2} y={-44} width={tw} height={88} rx={20} fill={mixHex(c.surface, c.ok, 0.2 * (1 - hit))} stroke={hit > 0.5 ? c.ink3 : c.ok} strokeWidth={6} /><SvgText x={-22} y={2} size={50} weight={750} halo={false}>{p.yes}</SvgText><Badge x={56} y={0} is="ok" k={1 - hit} r={23} /></g>}
          </g>; })}
          <g stroke={e} strokeWidth={6} fill={woodTone(c)} {...ROUND}>{[0, 1, 2, 3, 4].map((i) => <rect key={i} x={S.x - 12} y={shelfY(i) - 8} width={S.w + 24} height={20} rx={6} />)}<rect x={S.x - 24} y={S.y - 14} width={22} height={H + 56} rx={6} /><rect x={right + 2} y={S.y - 14} width={22} height={H + 56} rx={6} /></g>
          {/* the no from the top: it leaves itself behind on every shelf */}
          {dropped && [0, 1, 2, 3].map((i) => { const y = shelfY(i) + S.h / 2 - 6, live = Math.min(fall, 3), here = fall >= i - 0.02, at = i === 3 || fall < i + 1; if (!here && Math.ceil(live) !== i) return null; const yy = here ? y : shelfY(0) + S.h / 2 - 6 + live * S.h; return (!here && !at) ? null : <g key={i} transform={`translate(${S.chan} ${yy.toFixed(1)}) scale(${(1 + 0.12 * glow(p.no.at + 10 * i, 26)).toFixed(3)})`}><rect x={-tw / 2} y={-50} width={tw} height={100} rx={20} fill={mixHex(c.bg[2], c.fail, 0.36)} stroke={c.fail} strokeWidth={8} strokeDasharray="20 14" /><SvgText x={-24} y={2} size={56} weight={800} halo={false}>{p.no.text}</SvgText><Badge x={50} y={0} is="fail" k={1} r={25} /></g>; })}
          {/* the note came before: it may lie in several places, too */}
          <NamedPage x={lerp(1640, 1500, on(p.note.at))} y={330} s={0.9} name={p.note.name} opacity={on(p.note.at) * (1 - on(p.shelves[2].at - 12))} hot={glow(p.note.at, 60)} turn={-4} />{[0, 1, 2, 3].map((i) => { const k = sm(p.severalAt + 6 * i, 22) * (1 - on(p.shelves[2].at - 12)); return k <= 0.01 ? null : <path key={i} d={`M 1370 340 L ${lerp(1370, S.x + S.w - 60, k).toFixed(1)} ${lerp(340, shelfY(i) + S.h / 2, k).toFixed(1)}`} stroke={c.activeHi} strokeWidth={8} strokeDasharray="3 19" {...ROUND} opacity={0.9} />; })}
          {/* somebody tries the switch */}
          <Walker x={S.person.x} y={902} s={S.person.s} hair="short" tone="n" side={-1} arm={lerp(0.1, 1, sm(p.no.until, 18))} happy={lerp(0.5, -0.6, back)} />
          <g opacity={on(p.shelves[0].at + 20)}><path d={`M ${right + 24} ${T.y} H ${T.x - 80}`} stroke={e} strokeWidth={10} /><Toggle x={T.x} y={T.y} s={1.25} on={1 - off} /><DoorLock x={T.x} y={T.y - 98} s={0.95} hot={Math.max(glow(p.backAt, 60), 0.4 * back)} />{push > 0.05 && off > 0.02 && <circle cx={T.x} cy={T.y} r={118} fill={c.activeHi} opacity={0.16 * off} />}</g><Badge x={T.x + 124} y={T.y} is="fail" k={back} r={42} />
        </g>
      </svg>
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

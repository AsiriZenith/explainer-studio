// FolderStory (TASK-A01): the course's main picture. Left: your app. Right: Claude (orange). Between them ONE folder of letters that the app keeps and sends as a
// whole; the right side only ever knows what is lying in front of it. Everything drawn is read from the simulation (folder/simulate.ts).
// User and assistant letters differ by side of the bar AND fill, never by colour alone.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, FONT, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { interWidth, monoWidth } from '../theme/textWidth';
import { APPEND_F, FORGET_F, PIN_F, RENAME_F, REPLY_F, SEND_F, rightAt, type Names, type Request } from '../folder';
import { BOX, FOLDER, LEDGER, LETTER, NOTE, NO_FOLDER, buildFolder, noteW, folderWindows, ledgerChipW, type FolderStoryProps } from './folderModel';
import { lerp } from './flowShared';
import { Abs, Band, Mark, Mono } from './whiteShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => folderWindows(props as unknown as FolderStoryProps);

const letterW = FOLDER.w - 2 * FOLDER.pad;

export const FolderStory: React.FC<CustomSceneProps> = ({ props }) => {
  const f = useCurrentFrame();
  const c = usePalette();
  const { p, sim, layout: L } = React.useMemo(() => buildFolder(props as unknown as FolderStoryProps), [props]);
  const text: React.CSSProperties = { fontFamily: FONT.sans, whiteSpace: 'nowrap', color: c.ink };
  const rowY = (i: number, system: boolean) => L.top + FOLDER.tab + FOLDER.pad + (system ? FOLDER.pin + FOLDER.gap : 0) + i * (FOLDER.row + FOLDER.gap);

  const letter = (id: string, x: number, y: number, opacity = 1, key = id) => {
    const l = sim.letters.get(id)!, mine = l.role === 'user', mark = p.marks.find((m) => m.letter === id), mk = mark ? ramp(f, mark.at, 14, EASE.out) : 0, bad = mark?.is === 'fail' && mk > 0.5;
    return (
      <Abs key={key} x={x} y={y} w={letterW} h={FOLDER.row} opacity={opacity} style={{ borderRadius: 12, overflow: 'hidden', background: mine ? c.surface : c.activeSoft, border: bad ? `4px dashed ${c.fail}` : `3px solid ${mine ? c.structure : c.activeSoft}` }}>
        {!bad && <div style={{ position: 'absolute', top: 0, bottom: 0, width: LETTER.bar, ...(mine ? { left: 0, background: c.ink } : { right: 0, background: c.active }) }} />}
        <div style={{ ...text, position: 'absolute', left: (mine ? LETTER.padL : LETTER.padR) - 3, top: 0, height: FOLDER.row - 6, display: 'flex', alignItems: 'center', fontSize: LETTER.size, fontWeight: 500 }}>{l.text}</div>
        {mark && <Mark is={mark.is} x={letterW - (mine ? 30 : 42)} y={FOLDER.row / 2 - 3} s={0.8} w={6} k={mk} />}
      </Abs>
    );
  };
  /** a name with its rename: the old one leaves, the new one arrives */
  const name = (pick: (n: Names) => string) => {
    const i = sim.names.reduce((best, n, k) => (f >= n.at ? k : best), 0), now = pick(sim.names[i].names), old = i ? pick(sim.names[i - 1].names) : now;
    if (now === old) return { value: now, k: 1 };
    const t = ramp(f, sim.names[i].at, RENAME_F, EASE.linear);
    return t < 0.5 ? { value: old, k: 1 - 2 * t } : { value: now, k: 2 * t - 1 };
  };
  const cover = (x: number, active: boolean, opacity: number, key: string) => {
    const n = name((q) => q.folder), edge = active ? c.active : c.structure;
    return (
      <Abs key={key} x={x} y={L.top} w={FOLDER.w} h={L.h} opacity={opacity}>
        <svg width={FOLDER.w} height={L.h} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
          <path d={`M2 ${L.h - 20} V20 a18 18 0 0 1 18 -18 H250 l34 ${FOLDER.tab - 2} H${FOLDER.w - 20} a18 18 0 0 1 18 18 V${L.h - 20} a18 18 0 0 1 -18 18 H20 a18 18 0 0 1 -18 -18 z`} fill={c.soft} stroke={edge} strokeWidth={4} strokeLinejoin="round" />
        </svg>
        <div style={{ ...text, position: 'absolute', left: 24, top: 8, height: 50, display: 'flex', alignItems: 'center', fontSize: 34, fontWeight: 700, opacity: n.k }}>{n.value}</div>
      </Abs>
    );
  };
  const note = (x: number, opacity: number, key: string) => sim.pin && (
    <Abs key={key} x={x + FOLDER.pad} y={L.top + FOLDER.tab + FOLDER.pad} w={letterW} h={FOLDER.pin} opacity={opacity} style={{ borderRadius: 12, background: c.surface, border: `3px solid ${c.active}` }}>
      <div style={{ position: 'absolute', left: 18, top: FOLDER.pin / 2 - 12, width: 18, height: 18, borderRadius: 9, background: c.active }} />
      <div style={{ ...text, position: 'absolute', left: 52, top: 0, height: FOLDER.pin - 6, display: 'flex', alignItems: 'center', fontSize: LETTER.size, fontWeight: 600 }}>{sim.pin.text}</div>
    </Abs>
  );

  const request = (r: Request) => {
    if (f < r.at) return null;
    const out = 1 - ramp(f, r.gone, FORGET_F, EASE.swift);
    if (out <= 0.01) return null;
    const x = lerp(FOLDER.home, FOLDER.dest, ramp(f, r.at, SEND_F, EASE.swift));
    return (
      <React.Fragment key={r.id}>
        {r.whole && cover(x, true, out, `${r.id}-cover`)}
        {r.system && note(x, out, `${r.id}-note`)}
        {r.letters.map((id, i) => {
          // a letter that travels without the folder starts from its own row
          const row = sim.filed.findIndex((q) => q.letter === id), y = rowY(i, !!r.system), y0 = r.whole || row < 0 ? y : rowY(row, false);
          return letter(id, x + FOLDER.pad, lerp(y0, y, ramp(f, r.at, SEND_F, EASE.swift)), out, `${r.id}-${id}`);
        })}
      </React.Fragment>
    );
  };
  // while the folder lies in front of Claude, the copy at home steps back: one folder to look at (TASK-A02)
  const back = Math.max(0, ...sim.back.map((b) => ramp(f, b.from, 14, EASE.out) * (1 - ramp(f, b.to, 12, EASE.out)))), homeK = 1 - 0.55 * back;
  const looseX = FOLDER.home + FOLDER.pad;
  const replies = sim.replies.map((r) => {
    if (f < r.at || f >= r.gone + 12) return null;
    const filed = sim.filed.some((x) => x.letter === r.letter && x.at === r.gone);
    if (filed && f >= r.gone) return null; // from here on it is drawn by the folder
    return letter(r.letter, lerp(BOX.right - letterW + 60, looseX, ramp(f, r.at, REPLY_F, EASE.swift)), L.tray, ramp(f, r.at, 10, EASE.out) * (1 - ramp(f, r.gone, 12, EASE.swift)), r.id);
  });
  const pinned = sim.pin ? ramp(f, sim.pin.at, PIN_F, EASE.out) : 0;
  const home = sim.filed.map((x, i) => {
    if (f < x.at) return null;
    const k = x.at === -Infinity ? 1 : ramp(f, x.at, APPEND_F, EASE.out), loose = sim.replies.some((r) => r.letter === x.letter && r.gone === x.at);
    const y = lerp(rowY(i, false), rowY(i, true), pinned);
    return letter(x.letter, lerp(loose ? looseX : BOX.left + 40, looseX, k), lerp(loose ? L.tray : y, y, k), loose ? 1 : k);
  });

  const right = rightAt(sim, f), blankAt = Math.max(-Infinity, ...sim.forgets.map((x) => x.at).filter((x) => x <= f)), blank = right.state === 'blank' ? ramp(f, blankAt, FORGET_F, EASE.out) : 0;
  const n = right.request?.letters.length ?? 0;
  const says = right.state === 'reading' ? `reads ${n}\u00a0letter${n === 1 ? '' : 's'}` : right.state === 'blank' ? 'remembers nothing' : '';
  const saysK = right.state === 'reading' ? ramp(f, right.request!.land, 12, EASE.out) : blank;
  // the name on the right sits in the middle until the first line appears under it
  const spoke = ramp(f, Math.min(...sim.requests.map((r) => r.land), ...sim.forgets.map((x) => x.at), 1e9), 12, EASE.out);
  const side = (x: number, who: { value: string; k: number }, claude: boolean) => {
    const off = claude ? blank > 0.5 : true;
    return (
      <Abs x={x} y={L.boxTop} w={BOX.w} h={L.boxH} style={{ borderRadius: 30, background: off ? c.surface : c.active, border: claude ? (off ? `5px dashed ${c.structure}` : `4px solid ${c.active}`) : `4px solid ${c.structure}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
        <div style={{ ...text, fontSize: 48, fontWeight: 700, color: off ? c.ink : c.bg[0], opacity: who.k, transform: claude ? `translateY(${(51 * (1 - spoke)).toFixed(2)}px)` : undefined }}>{who.value}</div>
        {claude && <div style={{ ...text, whiteSpace: 'normal', width: BOX.w - 50, marginTop: 14, minHeight: 88, fontSize: 36, lineHeight: '44px', fontWeight: 600, color: off ? c.ink2 : c.bg[0], opacity: saysK }}>{says}</div>}
      </Abs>
    );
  };

  // the token row: one block per request, as many bars as things in it, and at the end the sum
  let lx = sim.weigh?.label ? interWidth(sim.weigh.label, 34, 500) + 40 : 0;
  const parts = sim.requests.map((r) => { const bars = r.letters.length + (r.system ? 1 : 0), w = ledgerChipW(bars, r.tokens), x = lx; lx += w + LEDGER.gap + 34; return { r, bars, w, x }; });
  const sums = sim.weigh ? [{ at: sim.weigh.typedAt ?? sim.weigh.totalAt, word: 'typed', n: sim.typed, strong: false }, { at: sim.weigh.totalAt, word: 'sent', n: sim.sent, strong: true }] : [];
  const sumW = sim.weigh?.totalAt !== undefined ? 40 + 100 + 16 + monoWidth('000', 42) + 16 + interWidth('tokens', 36, 500) : 0, x0 = (1920 - (lx - 34 + sumW)) / 2;
  const ledger = sim.weigh && parts.map(({ r, bars, w, x }, i) => {
    const k = ramp(f, Math.max(sim.weigh!.at + i * 8, r.land), 14, EASE.out);
    return (
      <React.Fragment key={r.id}>
        {i > 0 && <Abs x={x0 + x - LEDGER.gap - 30} y={L.ledger + 8} w={52} opacity={k} style={{ textAlign: 'center' }}><Mono size={44} color={c.ink2}>+</Mono></Abs>}
        <Abs x={x0 + x} y={L.ledger + (1 - k) * 12} w={w} h={LEDGER.h} opacity={k} style={{ borderRadius: 14, background: c.activeSoft }}>
          {Array.from({ length: bars }, (_, b) => <div key={b} style={{ position: 'absolute', left: LEDGER.pad + b * LEDGER.step, top: 20, width: LEDGER.bar, height: LEDGER.h - 40, background: c.active }} />)}
          <div style={{ position: 'absolute', left: LEDGER.pad + bars * LEDGER.step + 14, top: 12 }}><Mono size={LEDGER.size} weight={700}>{r.tokens}</Mono></div>
        </Abs>
      </React.Fragment>
    );
  });
  // the note before it is pinned: open under the box and the folder, then it goes up to the cover
  const d = sim.pin?.draft, up = d ? ramp(f, sim.pin!.at, PIN_F, EASE.swift) : 0;
  const draft = d && f >= d.at && up < 0.99 && (
    <Abs x={lerp(BOX.left, FOLDER.home + FOLDER.pad, up)} y={lerp(L.tray, L.top + FOLDER.tab + FOLDER.pad, up)} w={lerp(noteW, letterW, up)} h={lerp(d.lines.length * NOTE.line + 2 * NOTE.pad, FOLDER.pin, up)} opacity={ramp(f, d.at, 14, EASE.out) * (1 - ramp(f, sim.pin!.at + 12, 10, EASE.out))} style={{ borderRadius: 16, overflow: 'hidden', background: c.surface, border: `4px solid ${c.active}` }}>
      <div style={{ position: 'absolute', left: 26, top: NOTE.pad + 10, width: 20, height: 20, borderRadius: 10, background: c.active }} />
      <div style={{ ...text, position: 'absolute', left: 70, top: NOTE.pad - 4, fontSize: NOTE.size, lineHeight: `${NOTE.line}px`, fontWeight: 600, opacity: 1 - up }}>{d.lines.map((t, i) => <div key={i}>{t}</div>)}</div>
    </Abs>
  );

  return (
    <>
      <div style={{ position: 'absolute', inset: 0, opacity: homeK }}>
        {p.folderAt !== NO_FOLDER && cover(FOLDER.home, false, ramp(f, p.folderAt ?? 0, 16, EASE.out), 'home')}
        {note(FOLDER.home, sim.pin?.draft ? ramp(f, sim.pin.at + 12, 10, EASE.out) : pinned, 'pin')}
        {home}
      </div>
      {draft}
      {sim.requests.map(request)}
      {replies}
      {side(BOX.left, name((q) => q.left), false)}
      {side(BOX.right, name((q) => q.right), true)}
      {ledger}
      {sim.weigh?.label && <Abs x={x0} y={L.ledger + 14} opacity={ramp(f, sim.weigh.at, 14, EASE.out)}><div style={{ ...text, fontSize: 34, lineHeight: '48px', fontWeight: 500, color: c.ink2 }}>{sim.weigh.label}</div></Abs>}
      {sums.map((s, i) => s.at !== undefined && f >= s.at && (
        <Abs key={s.word} x={x0 + lx - 34 + 40} y={L.ledger - 12 + i * 52} opacity={ramp(f, s.at, 14, EASE.out)} style={{ display: 'flex', alignItems: 'baseline', gap: 16 }}>
          <div style={{ ...text, width: 100, fontSize: 36, lineHeight: '50px', fontWeight: s.strong ? 700 : 500, color: s.strong ? c.activeText : c.ink2 }}>{s.word}</div><Mono size={42} weight={700} color={s.strong ? c.activeText : c.ink2}>{String(s.n).padStart(3)}</Mono><div style={{ ...text, fontSize: 36, lineHeight: '50px', fontWeight: 500, color: c.ink2 }}>tokens</div>
        </Abs>
      ))}
      <Band tags={p.tags} chips={p.chips} f={f} />
    </>
  );
};

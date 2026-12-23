// CompareTable — new kit component (gap component, REPORT-001 § Gaps): a two-column comparison whose cells arrive on their narration words.
// Grammar borrowed from the kit: cell entrance = list-reveal's focus pull (rise 18px + blur 8px → 0, 18f); the underline = MarkerKeyText's marker stroke
// (scaleX 0 → 1 from the left, 14f); the head row pops like a badge. NEW here: the FOCUS ROW — the row being narrated is full brightness and every
// other revealed row sits at 0.45, so a 40 s static table still has one thing to look at; at the footer every row returns to full brightness.
// Props are frames (resolved from word anchors by the spec build). Mono spans (paths, ports) render in JetBrains Mono teal.
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, FONT, ramp } from '../fixtures/Polish';
import { alpha } from '../fixtures/Look';
import { VIVID } from '../theme/tokens';
import { useCrisp, useVivid } from '../theme/look';
import { usePalette } from '../theme/palette';
import type { CustomTimeline } from './timeline';

export type CompareTableProps = {
  columns: [{ head: string; at: number }, { head: string; at: number }];
  rows: Array<{ label: string; cells: [{ text: string; at: number }, { text: string; at: number }] }>;
  mono: string[];
  underlines: Array<{ row: number; col: 0 | 1; word: string; at: number }>;
  footer?: { text: string; at: number };
};
/** EP03 S10: the main table plus an optional second one that replaces it at `swapAt` */
export type CompareTableSceneProps = CompareTableProps & { then?: CompareTableProps; swapAt?: number };

export const FOCUS_DIM = 0.45;
/** `look: crisp`: non-focus rows stay readable (TASK-024) */
export const FOCUS_DIM_CRISP = 0.65;

/** Activity windows (TASK-018, lint): column heads, cells, marker underlines, the row-focus change when the next row starts, the footer. */
export const timeline: CustomTimeline = (props) => {
  const sp = props as unknown as CompareTableSceneProps;
  const w = tableWindows(sp);
  if (sp.then) { w.push(...tableWindows(sp.then)); w.push({ from: sp.swapAt!, to: sp.swapAt! + 16 }); }
  return w;
};
const tableWindows = ({ columns, rows, underlines, footer }: CompareTableProps) => {
  const w: Array<{ from: number; to: number }> = [];
  for (const c of columns) w.push({ from: c.at, to: c.at + 12 });
  for (const r of rows) {
    for (const c of r.cells) w.push({ from: c.at, to: c.at + 18 });
    w.push({ from: Math.min(r.cells[0].at, r.cells[1].at), to: Math.min(r.cells[0].at, r.cells[1].at) + 12 });
  }
  for (const u of underlines) w.push({ from: u.at, to: u.at + 14 });
  if (footer) w.push({ from: footer.at, to: footer.at + 16 + 12 });
  return w;
};

/** Row focus level (0..1 → dim..bright) for row i at frame f: bright while narrated, dim after, all bright once the footer is up. Pure (tested). */
export const rowFocusAt = (rows: CompareTableProps['rows'], footerAt: number | undefined, i: number, f: number): number => {
  const start = (r: CompareTableProps['rows'][number]) => Math.min(r.cells[0].at, r.cells[1].at);
  const next = rows[i + 1] ? start(rows[i + 1]) : Infinity;
  const mine = f >= start(rows[i]) && f < next ? 1 : 0;
  const all = footerAt !== undefined && f >= footerAt ? 1 : 0;
  return Math.max(mine, all);
};

const norm = (w: string) => w.toLowerCase().replace(/[^\w/]+/g, '');

const CellText: React.FC<{ text: string; mono: string[]; underline?: { word: string; at: number }; f: number }> = ({ text, mono, underline, f }) => {
  const pal = usePalette();
  // split into mono spans and plain words
  const parts: Array<{ t: string; mono: boolean }> = [];
  let rest = text;
  while (rest.length) {
    const hit = mono.map((m) => ({ m, i: rest.indexOf(m) })).filter((x) => x.i >= 0).sort((a, b) => a.i - b.i)[0];
    if (!hit) { parts.push({ t: rest, mono: false }); break; }
    if (hit.i > 0) parts.push({ t: rest.slice(0, hit.i), mono: false });
    parts.push({ t: hit.m, mono: true });
    rest = rest.slice(hit.i + hit.m.length);
  }
  const k = underline ? ramp(f, underline.at, 14, EASE.out) : 0;
  return (
    <>
      {parts.map((p, pi) => p.mono
        ? <span key={pi} style={{ fontFamily: FONT.mono, fontWeight: 600, color: pal.activeText, fontSize: '0.92em' }}>{p.t}</span>
        : p.t.split(/(\s+)/).map((w, wi) => {
          const hit = underline && norm(w) === norm(underline.word) && w.trim() !== '';
          return (
            <span key={`${pi}-${wi}`} style={{ position: 'relative', whiteSpace: 'pre-wrap' }}>
              {w}
              {hit && <span style={{ position: 'absolute', left: 0, right: 0, bottom: -4, height: 6, borderRadius: 3, background: pal.active, transform: `scaleX(${k.toFixed(3)})`, transformOrigin: '0 50%' }} />}
            </span>
          );
        }))}
    </>
  );
};

export const CompareTable: React.FC<{ sceneFrames: number; props: Record<string, unknown> }> = ({ props }) => {
  const f = useCurrentFrame();
  const sp = props as unknown as CompareTableSceneProps;
  if (!sp.then || sp.swapAt === undefined) return <Table {...sp} />;
  const out = 1 - ramp(f, sp.swapAt, 14, EASE.swift);
  return (
    <>
      {out > 0.001 && <div style={{ position: 'absolute', inset: 0, opacity: out }}><Table {...sp} /></div>}
      {f >= sp.swapAt && <div style={{ position: 'absolute', inset: 0 }}><Table {...sp.then} /></div>}
    </>
  );
};

const Table: React.FC<CompareTableProps> = ({ columns, rows, mono, underlines, footer }) => {
  const f = useCurrentFrame();
  const crisp = useCrisp();
  const vivid = useVivid();
  const pal = usePalette();
  const DIM = crisp ? FOCUS_DIM_CRISP : FOCUS_DIM;
  const LABEL_W = crisp ? 270 : 230;
  const COL_W = crisp ? 690 : 680;
  const GAP = crisp ? 20 : 24;
  const left = (1920 - (LABEL_W + 2 * COL_W + 2 * GAP)) / 2;
  const HEAD_H = 92;
  const ROW_H = 150;
  const top = 176;
  const colX = (c: number) => left + LABEL_W + GAP + c * (COL_W + GAP);
  const reveal = (at: number, d = 18) => ramp(f, at, d, EASE.out);
  return (
    <>
      {columns.map((c, ci) => {
        const k = ramp(f, c.at, 12, EASE.overshoot);
        const col = vivid ? (ci === 0 ? VIVID.app : VIVID.cache) : ci === 0 ? pal.structure : pal.active;
        return f >= c.at ? (
          <div key={ci} style={{
            position: 'absolute', left: colX(ci), top, width: COL_W, height: HEAD_H, borderRadius: 22, boxSizing: 'border-box', display: 'flex', alignItems: 'center', padding: '0 30px', gap: 16,
            background: pal.white ? (ci === 0 ? pal.soft : pal.activeSoft) : alpha(col, vivid ? 0.26 : 0.14), border: `${pal.white ? 4 : 3}px solid ${col}`, boxShadow: vivid ? `0 0 28px ${alpha(col, 0.4)}` : undefined, opacity: Math.min(1, k * 1.5), transform: `translateY(${((1 - k) * 12).toFixed(2)}px) scale(${(0.94 + 0.06 * k).toFixed(3)})`,
          }}>
            <div style={{ fontFamily: FONT.sans, fontSize: 46, fontWeight: 700, letterSpacing: '-0.015em', color: pal.ink, whiteSpace: 'nowrap' }}>{c.head}</div>
          </div>
        ) : null;
      })}
      {rows.map((r, ri) => {
        const start = Math.min(r.cells[0].at, r.cells[1].at);
        if (f < start) return null;
        const focus = rowFocusAt(rows, footer?.at, ri, f);
        const lvl = DIM + (1 - DIM) * ramp(f, 0, 1, EASE.linear) * focus;
        // eased brightness: follow the focus flag with a 12f ramp from the moment it changed
        const nextStart = rows[ri + 1] ? Math.min(rows[ri + 1].cells[0].at, rows[ri + 1].cells[1].at) : Infinity;
        const changedAt = f >= (footer?.at ?? Infinity) ? footer!.at : f >= nextStart ? nextStart : start;
        const up = focus > 0.5;
        const eased = up ? DIM + (1 - DIM) * ramp(f, changedAt, 12, EASE.out) : 1 - (1 - DIM) * ramp(f, changedAt, 12, EASE.out);
        void lvl;
        const y = top + HEAD_H + 18 + ri * ROW_H;
        return (
          <div key={ri} style={{ position: 'absolute', left, top: y, width: LABEL_W + 2 * COL_W + 2 * GAP, height: ROW_H - 14, opacity: eased }}>
            <div style={{ position: 'absolute', left: 0, right: 0, top: -9, height: 2, background: pal.white ? pal.structure : alpha(pal.ink3, 0.35) }} />
            <div style={{ position: 'absolute', left: 8, top: 0, bottom: 0, width: LABEL_W - 16, display: 'flex', alignItems: 'center', fontFamily: crisp ? FONT.sans : FONT.mono, fontSize: crisp ? 36 : 36, fontWeight: crisp ? 650 : 600, lineHeight: 1.15, color: crisp ? pal.ink : pal.ink2, opacity: reveal(start, 14) }}>{r.label}</div>
            {r.cells.map((c, ci) => {
              const k = reveal(c.at);
              if (f < c.at) return null;
              const u = underlines.find((x) => x.row === ri && x.col === ci);
              return (
                <div key={ci} style={{
                  position: 'absolute', left: colX(ci) - left, top: 0, width: COL_W, bottom: 0, display: 'flex', alignItems: 'center', padding: crisp ? '0 20px' : '0 24px', boxSizing: 'border-box',
                  fontFamily: FONT.sans, fontSize: 42, fontWeight: crisp ? 540 : 500, lineHeight: 1.22, color: pal.ink, opacity: Math.min(1, k * 1.6),
                  transform: `translateY(${((1 - k) * 18).toFixed(2)}px)`, filter: k < 1 ? `blur(${((1 - k) * 8).toFixed(2)}px)` : undefined,
                }}>
                  <div><CellText text={c.text} mono={mono} underline={u ? { word: u.word, at: u.at } : undefined} f={f} /></div>
                </div>
              );
            })}
          </div>
        );
      })}
      {footer && f >= footer.at && (
        <div style={{
          position: 'absolute', left: 0, right: 0, top: top + HEAD_H + 18 + rows.length * ROW_H + 8, display: 'flex', justifyContent: 'center', opacity: reveal(footer.at, 16), transform: `translateY(${((1 - reveal(footer.at, 16)) * 14).toFixed(2)}px)`,
        }}>
          <div style={{ padding: '10px 34px', borderRadius: 40, border: pal.white ? undefined : `2.5px solid ${alpha(pal.active, 0.7)}`, background: pal.white ? pal.activeSoft : alpha(pal.surface, 0.9), fontFamily: FONT.mono, fontSize: 34, fontWeight: 600, color: pal.ink, whiteSpace: 'nowrap' }}>{footer.text}</div>
        </div>
      )}
    </>
  );
};

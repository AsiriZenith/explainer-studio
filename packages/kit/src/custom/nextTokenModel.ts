// NextToken (TASK-A04): a language model writes one token at a time. Three views of the same idea, chosen by the props:
//   text     the text so far as token blocks, bars with scores, the picked token joins the text (`rounds`); also `pieces` (what a token is), `add` and `echo`
//   paths    one start, two ways on (`paths`), and what a test should check (`checks`)
//   request  what the model was given (`request`), the bars beside it, bars that change (`rescore`), the answer with ✓ or ✗
// Resolved props, places, checks, activity windows. No React. Every set of scores adds up to 100, or the build stops.
import { interWidth, monoWidth, wrapInter } from '../theme/textWidth';
import { bandProblems, type MemoryTag, type NameChip } from './flowShared';
import { freeArea } from './whiteArea';
import type { ActivityWindow } from './timeline';

export type Option = { token: string; score: number; at: number; /** "others": everything else, never picked */ rest: boolean };
export type Round = { at: number; options: Option[]; pick?: string; pickAt?: number };
export type RequestPart = { who?: string; lines: Array<{ text: string; at: number }>; /** an empty place with this text, until the first line lands */ empty?: { text: string; at: number } };
export type NextTokenProps = {
  text: string[]; textAt: number; label?: string; question: string; rounds: Round[]; reads: number[];
  add: Array<{ token: string; at: number }>; echo?: { text: string; at: number; count: number };
  pieces?: { blank?: { count: number; at: number; fillAt: number; fill: string }; items: Array<{ word: string; parts: string[]; at: number }>; until: number };
  paths?: { forkAt: number; items: Array<{ token: string; at: number; then: string[]; thenAt: number }> }; checks: Array<{ text: string; mono: boolean; at: number; is: 'ok' | 'fail'; markAt: number }>;
  request?: { title: string; parts: RequestPart[]; /** a light around part `part` (from 1): the model reads it */ pulses: Array<{ part: number; at: number }> }; rescore?: { at: number; scores: number[] }; answer?: { text: string; at: number; is: 'ok' | 'fail'; markAt: number };
  tags: MemoryTag[]; chips: NameChip[];
};
export const TOK = { pad: 22, gap: 12, sizes: [112, 96, 84, 72, 64, 58], pathSize: 45, w: 1728, x: 96 } as const;
export const FLY_F = 24;
export const blockW = (t: string, size: number, mono = false) => Math.ceil(mono ? monoWidth(t, size) : interWidth(t, size, 600)) + 2 * Math.round((TOK.pad * size) / 60);
export const blockH = (size: number) => Math.round(size * 1.62);
export const stripW = (ts: string[], size: number) => ts.reduce((s, t) => s + blockW(t, size) + TOK.gap, -TOK.gap);
export const strip = (ts: string[], size: number, x0: number) => { let x = x0; return ts.map((t) => { const w = blockW(t, size), r = { t, x, w }; x += w + TOK.gap; return r; }); };
/** the whole text at the end of the scene: every block has its place from the start, so nothing moves */
export const allTokens = (p: NextTokenProps) => [...p.text.map((t, i) => ({ t, at: p.textAt + i * 5, from: undefined as undefined | { round: number; row: number } })), ...p.add.map((a) => ({ t: a.token, at: a.at, from: undefined })),
  ...p.rounds.flatMap((r, i) => (r.pick && r.pickAt !== undefined ? [{ t: r.pick, at: r.pickAt, from: { round: i, row: r.options.findIndex((o) => o.token === r.pick) } }] : []))];

export const BAR = { h: 62, gap: 22, size: 46, head: 40 } as const;
export type BarBox = { x: number; labelW: number; barW: number; y0: number; headY: number };
export const barsH = (n: number) => n * BAR.h + (n - 1) * BAR.gap;
export const textLayout = (p: NextTokenProps) => {
  const area = freeArea(p), ts = allTokens(p).map((x) => x.t), size = TOK.sizes.find((s) => (p.rounds.length === 0 || s <= 64) && stripW(ts, s) <= TOK.w) ?? 0, h = blockH(size || 58);
  const n = Math.max(0, ...p.rounds.map((r) => r.options.length)), echoH = p.echo ? 200 : 0, total = h + (n ? 96 + barsH(n) : 0) + echoH, top = Math.round((area.top + area.bottom - total) / 2);
  const box: BarBox = { x: 330, labelW: 250, barW: 800, headY: top + h + 52, y0: top + h + 96 };
  return { size, h, top, blocks: size ? strip(ts, size, 960 - stripW(ts, size) / 2) : [], box, echoY: top + h + 80, room: area.bottom - area.top, total };
};
export const pathLayout = (p: NextTokenProps) => {
  const area = freeArea(p), s = TOK.pathSize, h = blockH(s), items = p.paths?.items ?? [], checkH = p.checks.length ? 110 + 88 : 0, gap = 78, total = 2 * h + gap + checkH, top = Math.round((area.top + area.bottom - total) / 2) + 14;
  const start = strip(p.text, s, TOK.x), sx = TOK.x + stripW(p.text, s), bx = sx + 150, mid = top + h + gap / 2;
  return { s, h, start, startY: mid - h / 2, forkX: sx + 14, bx, mid, rows: items.map((it, i) => ({ y: top + i * (h + gap), blocks: strip([it.token, ...it.then], s, bx), end: bx + stripW([it.token, ...it.then], s) })), checkY: top + 2 * h + gap + 110 };
};
export const CHECK = { size: 40, h: 88, gap: 36, mark: 62, pad: 30 } as const;
export const checkBoxes = (p: NextTokenProps) => { const ws = p.checks.map((x) => Math.ceil(x.mono ? monoWidth(x.text, CHECK.size - 2) : interWidth(x.text, CHECK.size, 600)) + 2 * CHECK.pad + CHECK.mark), total = ws.reduce((a, b) => a + b + CHECK.gap, -CHECK.gap); let x = 960 - total / 2; return { total, boxes: ws.map((w) => { const r = { x, w }; x += w + CHECK.gap; return r; }) }; };

export const REQ = { x: 96, w: 800, bar: 84, pad: 28, size: 42, line: 52, who: 34, gap: 22, minEmpty: 150, right: 968, rightW: 856, ansSize: 46, ansH: 108 } as const;
export const requestLayout = (p: NextTokenProps) => {
  const area = freeArea(p), inner = REQ.w - 4 * REQ.pad;
  let y = REQ.bar + REQ.pad;
  const parts = (p.request?.parts ?? []).map((x) => {
    const lines = x.lines.map((l) => ({ at: l.at, rows: wrapInter(l.text, REQ.size, inner, 500) })), n = lines.reduce((s, l) => s + l.rows.length, 0), h = x.lines.length ? (x.who ? 46 : 0) + n * REQ.line + 2 * 20 : REQ.minEmpty, r = { y, h, lines };
    y += h + REQ.gap; return r;
  });
  const h = y - REQ.gap + REQ.pad, n = p.rounds[0]?.options.length ?? 0, rightH = 60 + barsH(n) + (p.answer ? 44 + REQ.ansH : 0), top = (z: number) => Math.round((area.top + area.bottom - z) / 2), rt = top(rightH);
  const box: BarBox = { x: REQ.right, labelW: 366, barW: 340, headY: rt + 18, y0: rt + 60 };
  return { parts, h, top: top(h), box, ansY: rt + 60 + barsH(n) + 44, rightH, room: area.bottom - area.top };
};
/** what stands in the request at frame f */
export const requestText = (p: NextTokenProps, f: number) => (p.request?.parts ?? []).flatMap((x) => x.lines.filter((l) => l.at <= f).map((l) => l.text)).join('\n');
/** when a round leaves: after the picked token has joined the text, and only if another round comes */
export const roundEnd = (p: NextTokenProps, i: number) => (i < p.rounds.length - 1 ? Math.max((p.rounds[i].pickAt ?? p.rounds[i].at) + FLY_F + 4, p.rounds[i + 1].at - 14) : Infinity);

export type NextTokenExpect = { request?: Array<{ text: string; at: number; is: boolean }> };
export const nextTokenProblems = (p: NextTokenProps, expect?: NextTokenExpect): string[] => {
  const out: string[] = [], sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0), shown = (p.request ? requestLayout(p) : textLayout(p)).box;
  if (p.paths && p.request) out.push('use `paths` or `request`, not both');
  if ((p.answer || p.rescore) && !p.request) out.push('`answer` and `rescore` belong to a `request`');
  if ((p.paths || p.request) && (p.pieces || p.add.length || p.echo)) out.push('`pieces`, `add` and `echo` belong to the text view');
  p.rounds.forEach((r, i) => {
    const s = sum(r.options.map((o) => o.score)), who = p.rounds.length > 1 ? `round ${i + 1}: ` : '';
    if (s !== 100) out.push(`${who}the scores add up to ${s}, not to 100`);
    if (r.pick !== undefined && !r.options.some((o) => o.token === r.pick && !o.rest)) out.push(`${who}pick "${r.pick}" is not one of the options`);
    if (r.pickAt !== undefined && r.options.some((o) => o.at > r.pickAt!)) out.push(`${who}"${r.pick}" is picked before every option is there`);
    if (i && r.at <= (p.rounds[i - 1].pickAt ?? Infinity) + FLY_F) out.push(`${who}starts (f${r.at}) before the token of the round before has joined the text (f${(p.rounds[i - 1].pickAt ?? 0) + FLY_F})`);
    for (const o of r.options) if (!p.paths && interWidth(o.token, p.request ? 40 : BAR.size, 600) > shown.labelW) out.push(`option "${o.token}" is wider than ${shown.labelW} px: shorten it`);
  });
  if (p.rounds.length && !p.label) out.push('scores are invented here: give them a `label` like "toy numbers"');
  if (p.rescore) {
    if (p.rescore.scores.length !== p.rounds[0]?.options.length) out.push(`rescore: ${p.rescore.scores.length} scores for ${p.rounds[0]?.options.length ?? 0} options`);
    else if (sum(p.rescore.scores) !== 100) out.push(`rescore: the scores add up to ${sum(p.rescore.scores)}, not to 100`);
  }
  if (p.paths) {
    const l = pathLayout(p), c = checkBoxes(p);
    if (p.rounds.length !== 1) out.push('`paths` needs one round: the scores the two ways come from');
    for (const [i, it] of p.paths.items.entries()) { if (!p.rounds[0]?.options.some((o) => o.token === it.token)) out.push(`path "${it.token}" is not one of the options`); if (l.rows[i].end > TOK.x + TOK.w) out.push(`path "${it.token} ${it.then.join(' ')}" is ${Math.ceil(l.rows[i].end - TOK.x - TOK.w)} px too long: shorten it`); if (it.thenAt < it.at) out.push(`path "${it.token}": its rest comes before it`); }
    if (c.total > TOK.w) out.push(`the checks need ${c.total} px, ${TOK.w} fit: shorten them`);
  } else if (p.request) {
    const l = requestLayout(p);
    if (l.h > l.room) out.push(`the request needs ${l.h} px, ${l.room} fit: shorten it`);
    if (l.rightH > l.room) out.push(`the bars and the answer need ${l.rightH} px, ${l.room} fit: fewer options`);
    if (p.answer && interWidth(p.answer.text, REQ.ansSize, 600) + 2 * CHECK.pad + CHECK.mark > REQ.rightW) out.push(`the answer "${p.answer.text}" does not fit on one line: shorten it`);
    p.request.parts.forEach((x, i) => { if (!x.lines.length && !x.empty) out.push(`request part ${i + 1} is empty: give it lines, or an \`empty\` text`); });
    for (const x of p.request.pulses) if (!p.request.parts[x.part - 1]) out.push(`request pulse: there is no part ${x.part}`);
  } else {
    const l = textLayout(p);
    if (!l.size) out.push('the text is too long for one line: fewer or shorter tokens');
    if (l.total > l.room) out.push(`the picture needs ${l.total} px, ${l.room} fit: fewer options`);
  }
  if (p.answer && p.answer.markAt < p.answer.at) out.push('the answer gets its mark before it is there');
  for (const c of p.checks) if (c.markAt < c.at) out.push(`check "${c.text}" gets its mark before it is there`);
  for (const e of expect?.request ?? []) { const has = requestText(p, e.at).toLowerCase().includes(e.text.toLowerCase()); if (has !== e.is) out.push(`expect request: at f${e.at} "${e.text}" is ${has ? '' : 'not '}in the request, expected ${e.is ? 'in' : 'not in'}`); }
  return [...out, ...bandProblems('NextToken', p.tags, p.chips)];
};
export const READ_F = 34;
export const PART_PULSE_F = 48;
export const nextTokenWindows = (p: NextTokenProps): ActivityWindow[] => [
  { from: p.textAt, to: p.textAt + 16 + 5 * p.text.length }, ...p.add.map((a) => ({ from: a.at, to: a.at + 18 })), ...p.reads.map((a) => ({ from: a, to: a + READ_F })), ...(p.echo ? [{ from: p.echo.at, to: p.echo.at + 16 + 6 * p.echo.count }] : []),
  ...p.rounds.flatMap((r) => [{ from: r.at, to: r.at + 16 }, ...r.options.map((o) => ({ from: o.at, to: o.at + 24 })), ...(r.pickAt !== undefined ? [{ from: r.pickAt, to: r.pickAt + FLY_F + 14 }] : [])]),
  ...(p.pieces ? [...(p.pieces.blank ? [{ from: p.pieces.blank.at, to: p.pieces.blank.at + 40 }, { from: p.pieces.blank.fillAt, to: p.pieces.blank.fillAt + 16 }] : []), ...p.pieces.items.map((x) => ({ from: x.at, to: x.at + 40 })), { from: p.pieces.until, to: p.pieces.until + 14 }] : []),
  ...(p.paths ? [{ from: p.paths.forkAt, to: p.paths.forkAt + 20 }, ...p.paths.items.flatMap((x) => [{ from: x.at, to: x.at + 16 }, { from: x.thenAt, to: x.thenAt + 16 + 6 * x.then.length }])] : []),
  ...p.checks.flatMap((c) => [{ from: c.at, to: c.at + 16 }, { from: c.markAt, to: c.markAt + 14 }]),
  ...(p.request?.parts ?? []).flatMap((x) => [...x.lines.map((l) => ({ from: l.at, to: l.at + 20 })), ...(x.empty ? [{ from: x.empty.at, to: x.empty.at + 16 }] : [])]),
  ...(p.request?.pulses ?? []).map((x) => ({ from: x.at, to: x.at + PART_PULSE_F })),
  ...(p.rescore ? [{ from: p.rescore.at, to: p.rescore.at + 40 }] : []), ...(p.answer ? [{ from: p.answer.at, to: p.answer.at + 16 }, { from: p.answer.markAt, to: p.answer.markAt + 14 }] : []),
  ...p.tags.map((t) => ({ from: t.at, to: t.at + 34 })), ...p.chips.map((c) => ({ from: c.at, to: c.at + 14 })),
];

// NextToken (TASK-A04): a language model writes one token at a time. The text so far as blocks, bars with (invented, labelled) scores, the picked token flies into the text.
// The other two views use the same blocks and bars: `paths` (one start, two ways on) and `request` (what the model was given, and how the bars change when a fact is added).
// It is any language model, so nothing here is orange (orange = Claude).
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { EASE, FONT, ramp } from '../fixtures/Polish';
import { usePalette } from '../theme/palette';
import { mixHex } from './color';
import { ROUND, bump, lerp } from './flowShared';
import { BAR, CHECK, FLY_F, PART_PULSE_F, READ_F, REQ, TOK, allTokens, blockH, blockW, checkBoxes, nextTokenWindows, pathLayout, requestLayout, roundEnd, textLayout, type BarBox, type NextTokenProps, type Round } from './nextTokenModel';
import { Abs, Band, Mark } from './whiteShared';
import type { CustomSceneProps } from './registry';
import type { CustomTimeline } from './timeline';

export const timeline: CustomTimeline = (props) => nextTokenWindows(props as unknown as NextTokenProps);

const sans: React.CSSProperties = { fontFamily: FONT.sans, whiteSpace: 'nowrap' };
/** one token */
const Block: React.FC<{ x: number; y: number; t: string; size: number; k?: number; hot?: number; empty?: boolean; w?: number }> = ({ x, y, t, size, k = 1, hot = 0, empty, w }) => {
  const c = usePalette(), h = blockH(size);
  return (
    <Abs x={x} y={y} w={w ?? blockW(t, size)} h={h} opacity={k} style={{ ...sans, borderRadius: Math.round(size * 0.28), background: empty ? 'transparent' : mixHex(c.soft, c.activeSoft, hot), border: `${empty ? 4 : 3}px ${empty ? 'dashed' : 'solid'} ${empty ? c.ink3 : mixHex(c.structure, c.active, hot)}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size, lineHeight: 1, fontWeight: 600, color: empty ? c.ink2 : c.ink }}>{t}</Abs>
  );
};
const ScoreBars: React.FC<{ r: Round; box: BarBox; size: number; f: number; until: number; question: string; label?: string; scores: number[]; /** 0..1: the picked one turned out wrong, so it is no longer teal */ wrong?: number }> = ({ r, box, size, f, until, question, label, scores, wrong = 0 }) => {
  const c = usePalette(), out = Number.isFinite(until) ? 1 - ramp(f, until, 10, EASE.swift) : 1, k = ramp(f, r.at, 14, EASE.out) * out;
  if (k <= 0.01) return null;
  const right = Math.min(box.x + box.labelW + 24 + box.barW + 140, 1824);
  return (
    <>
      <Abs x={box.x} y={box.headY - 24} w={right - box.x} h={48} opacity={k} style={{ ...sans, display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: c.ink2, fontSize: BAR.head, fontWeight: 600 }}>
        <span>{question}</span>{label && <span style={{ fontSize: 34, fontWeight: 600, color: c.ink2, border: `3px solid ${c.ink3}`, borderRadius: 24, padding: '1px 18px' }}>{label}</span>}
      </Abs>
      {r.options.map((o, i) => {
        const y = box.y0 + i * (BAR.h + BAR.gap), s = ramp(f, o.at, 12, EASE.out) * k, g = ramp(f, o.at, 24, EASE.out), won = r.pick === o.token && r.pickAt !== undefined ? ramp(f, r.pickAt, 10, EASE.out) : 0;
        const w = Math.max(6, (box.barW * scores[i]) / 100) * g, col = o.rest ? c.ink3 : mixHex(c.structure, c.active, won * (1 - wrong));
        return (
          <React.Fragment key={i}>
            <Abs x={box.x} y={y} w={box.labelW} h={BAR.h} opacity={s} style={{ ...sans, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', fontSize: size, fontWeight: won > 0.5 ? 700 : 600, color: o.rest ? c.ink2 : c.ink }}>{o.token}</Abs>
            <Abs x={box.x + box.labelW + 24} y={y + 7} w={w} h={BAR.h - 14} opacity={s} style={{ background: col, borderRadius: 9 }} />
            <Abs x={box.x + box.labelW + 24 + w + 16} y={y} h={BAR.h} opacity={s} style={{ fontFamily: FONT.mono, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', fontSize: 42, fontWeight: 700, color: won * (1 - wrong) > 0.5 ? c.activeHi : o.rest ? c.ink2 : c.ink }}>{Math.round(scores[i])}%</Abs>
          </React.Fragment>
        );
      })}
    </>
  );
};

const TextView: React.FC<{ p: NextTokenProps; f: number }> = ({ p, f }) => {
  const c = usePalette(), l = textLayout(p), all = allTokens(p), pc = p.pieces, gone = pc ? ramp(f, pc.until, 12, EASE.swift) : 0;
  const n = p.text.length + p.add.length, open = p.rounds.findIndex((r, i) => f >= r.at && f < (r.pickAt ?? Infinity) && f < roundEnd(p, i));
  const nextAdd = p.add.findIndex((a) => f < a.at), slot = open >= 0 ? n + open : p.rounds.length === 0 && nextAdd >= 0 && f > p.textAt + 5 * p.text.length + 8 ? p.text.length + nextAdd : -1;
  const readAt = p.reads.find((a) => f >= a && f < a + READ_F), sweep = readAt === undefined ? -1 : ((f - readAt) / READ_F) * (all.filter((t) => t.at + FLY_F <= f).length + 1);
  return (
    <>
      {!pc && p.text.map((_, i) => <Block key={`e${i}`} x={l.blocks[i].x} y={l.top} w={l.blocks[i].w} t="" size={l.size} empty k={ramp(f, 0, 14, EASE.out) * (1 - ramp(f, p.textAt + i * 5, 8, EASE.out))} />)}
      {all.map((t, i) => {
        const b = l.blocks[i], fly = t.from ? ramp(f, t.at, FLY_F, EASE.smooth) : 0, k = t.from ? (f >= t.at ? 1 : 0) : ramp(f, t.at, 14, EASE.out);
        const x0 = l.box.x + l.box.labelW - b.w, y0 = t.from ? l.box.y0 + t.from.row * (BAR.h + BAR.gap) - 16 : l.top;
        const fresh = (t.from || i >= p.text.length) ? 1 - ramp(f, t.at + 70, 20, EASE.out) : 0, read = Math.max(0, 1 - Math.abs(sweep - i - 0.5) * 1.1);
        return <Block key={i} x={t.from ? lerp(x0, b.x, fly) : b.x} y={t.from ? lerp(y0, l.top, fly) : l.top + (1 - k) * 16} t={t.t} size={l.size} k={k} hot={Math.max(fresh, read)} />;
      })}
      {slot >= 0 && l.blocks[slot] && <Block x={l.blocks[slot].x} y={l.top} t="?" w={l.blocks[slot].w} size={l.size} empty k={open >= 0 ? ramp(f, p.rounds[open].at, 12, EASE.out) : ramp(f, p.textAt + 5 * p.text.length + 8, 12, EASE.out)} />}
      {p.rounds.map((r, i) => <ScoreBars key={i} r={r} box={l.box} size={BAR.size} f={f} until={roundEnd(p, i)} question={p.question} label={p.label} scores={r.options.map((o) => o.score)} />)}
      {p.echo && Array.from({ length: p.echo.count }, (_, i) => {
        const col = i % 4, row = Math.floor(i / 4), k = ramp(f, p.echo!.at + i * 6, 14, EASE.out);
        return <Abs key={i} x={214 + col * 373} y={l.echoY + row * 84} w={349} h={66} opacity={k * 0.9} style={{ ...sans, borderRadius: 18, border: `3px solid ${c.ink3}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 38, fontWeight: 500, color: c.ink2 }}>{p.echo!.text}</Abs>;
      })}
      {pc && gone < 1 && (
        <>
          {pc.blank && Array.from({ length: pc.blank.count }, (_, i) => {
            const w = 176, total = pc.blank!.count * (w + 16) - 16, k = ramp(f, pc.blank!.at + i * 3, 12, EASE.out) * (1 - gone), first = i === 0 ? ramp(f, pc.blank!.fillAt, 14, EASE.out) : 0;
            return <React.Fragment key={i}><Block x={960 - total / 2 + i * (w + 16)} y={236} w={w} t="" size={64} empty k={k * (1 - first)} />{first > 0 && <Block x={960 - total / 2} y={236} w={w} t={pc.blank!.fill} size={64} hot={1} k={first * (1 - gone)} />}</React.Fragment>;
          })}
          {pc.items.map((it, i) => {
            const k = ramp(f, it.at, 14, EASE.out) * (1 - gone), cut = it.parts.length > 1 ? ramp(f, it.at + 14, 18, EASE.smooth) : 0, size = 84, y = 440 + i * 190, ws = it.parts.map((t) => blockW(t, size)), total = ws.reduce((a, b) => a + b, 0) + 26 * cut * (ws.length - 1);
            let x = 860 - total / 2;
            return (
              <React.Fragment key={i}>
                {it.parts.map((t, j) => { const bx = x; x += ws[j] + 26 * cut; return <Block key={j} x={bx} y={y} t={t} size={size} k={k} hot={it.parts.length > 1 ? cut : 1} />; })}
                <Abs x={1190} y={y} h={blockH(size)} opacity={ramp(f, it.at + (it.parts.length > 1 ? 28 : 12), 14, EASE.out) * (1 - gone)} style={{ ...sans, display: 'flex', alignItems: 'center', fontSize: 48, fontWeight: 600, color: c.activeHi }}>{it.parts.length} token{it.parts.length > 1 ? 's' : ''}</Abs>
              </React.Fragment>
            );
          })}
        </>
      )}
    </>
  );
};

const PathView: React.FC<{ p: NextTokenProps; f: number }> = ({ p, f }) => {
  const c = usePalette(), l = pathLayout(p), P = p.paths!, fork = ramp(f, P.forkAt, 20, EASE.smooth), cb = checkBoxes(p);
  return (
    <>
      {l.start.map((b, i) => <Block key={i} x={b.x} y={l.startY} t={b.t} size={l.s} k={ramp(f, p.textAt + i * 5, 14, EASE.out)} />)}
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {P.items.map((it, i) => { const y = l.rows[i].y + l.h / 2, on = ramp(f, it.at, 14, EASE.out), len = 260; return fork > 0.02 && <path key={i} d={`M ${l.forkX} ${l.mid} C ${l.forkX + 70} ${l.mid} ${l.bx - 90} ${y} ${l.bx - 14} ${y}`} fill="none" stroke={mixHex(c.structure, c.active, on)} strokeWidth={7} strokeDasharray={`${len * fork} ${len * 2}`} {...ROUND} />; })}
      </svg>
      {P.items.map((it, i) => {
        const row = l.rows[i], score = p.rounds[0].options.find((o) => o.token === it.token)!.score, on = ramp(f, it.at, 14, EASE.out);
        return (
          <React.Fragment key={i}>
            <Block x={row.blocks[0].x} y={row.y} w={row.blocks[0].w} t="?" size={l.s} empty k={fork * (1 - on)} />
            {row.blocks.map((b, j) => <Block key={j} x={b.x} y={row.y} t={b.t} size={l.s} k={j === 0 ? on : ramp(f, it.thenAt + j * 6, 14, EASE.out)} hot={j === 0 ? 1 : 0} />)}
            <Abs x={row.blocks[0].x} y={i === 0 ? row.y - 58 : row.y + l.h + 8} w={260} h={50} opacity={on} style={{ fontFamily: FONT.mono, whiteSpace: 'nowrap', fontSize: 40, lineHeight: '50px', fontWeight: 700, color: c.activeHi }}>{score}%</Abs>
          </React.Fragment>
        );
      })}
      {p.label && <Abs x={TOK.x} y={l.startY + l.h + 24} opacity={ramp(f, P.items[0].at, 14, EASE.out)} style={{ ...sans, fontSize: 34, fontWeight: 600, color: c.ink2, border: `3px solid ${c.ink3}`, borderRadius: 24, padding: '1px 18px' }}>{p.label}</Abs>}
      {p.checks.map((x, i) => {
        const b = cb.boxes[i], k = ramp(f, x.at, 14, EASE.out), m = ramp(f, x.markAt, 14, EASE.out), bad = x.is === 'fail';
        return (
          <Abs key={i} x={b.x} y={l.checkY + (1 - k) * 14} w={b.w} h={CHECK.h} opacity={k} style={{ borderRadius: 20, background: c.surface, border: `4px ${bad && m > 0.5 ? 'dashed' : 'solid'} ${mixHex(c.structure, bad ? c.fail : c.ok, m)}` }}>
            <div style={{ position: 'absolute', left: CHECK.pad - 4, top: 0, height: CHECK.h - 8, display: 'flex', alignItems: 'center', whiteSpace: 'pre', fontVariantLigatures: 'none', fontFamily: x.mono ? FONT.mono : FONT.sans, fontSize: x.mono ? CHECK.size - 2 : CHECK.size, fontWeight: 600, color: c.ink }}>{x.text}</div>
            <Mark is={x.is} x={b.w - 48} y={CHECK.h / 2 - 4} s={0.9} k={m} />
          </Abs>
        );
      })}
    </>
  );
};

const RequestView: React.FC<{ p: NextTokenProps; f: number }> = ({ p, f }) => {
  const c = usePalette(), l = requestLayout(p), R = p.request!, r = p.rounds[0], t = p.rescore ? ramp(f, p.rescore.at, 36, EASE.smooth) : 0, a = p.answer;
  const now = r?.options.map((o, i) => (p.rescore ? lerp(o.score, p.rescore.scores[i], t) : o.score)) ?? [], ak = a ? ramp(f, a.at, 16, EASE.out) : 0, am = a ? ramp(f, a.markAt, 14, EASE.out) : 0, bad = a?.is === 'fail';
  return (
    <>
      <Abs x={REQ.x} y={l.top} w={REQ.w} h={l.h} opacity={ramp(f, 0, 16, EASE.out)} style={{ borderRadius: 30, background: c.surface, border: `4px solid ${c.structure}` }}>
        <div style={{ ...sans, position: 'absolute', left: 0, right: 0, top: 0, height: REQ.bar - 4, boxSizing: 'border-box', borderBottom: `4px solid ${c.structure}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40, fontWeight: 700, color: c.ink }}>{R.title}</div>
      </Abs>
      {R.parts.map((x, i) => {
        const b = l.parts[i], at = x.lines[0]?.at ?? Infinity, k = ramp(f, at, 20, EASE.out), e = x.empty ? ramp(f, x.empty.at, 14, EASE.out) * (1 - k) : 0;
        const ring = Math.max(0, ...R.pulses.filter((y) => y.part === i + 1).map((y) => bump(f, y.at, PART_PULSE_F)));
        let row = 0;
        return (
          <React.Fragment key={i}>
            {x.empty && <Abs x={REQ.x + REQ.pad} y={l.top + b.y} w={REQ.w - 2 * REQ.pad} h={b.h} opacity={e} style={{ ...sans, borderRadius: 22, border: `4px dashed ${c.ink3}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: REQ.size, fontWeight: 600, color: c.ink2 }}>{x.empty.text}</Abs>}
            <Abs x={REQ.x + REQ.pad - (x.empty ? (1 - k) * 110 : 0)} y={l.top + b.y} w={REQ.w - 2 * REQ.pad} h={b.h} opacity={k} style={{ borderRadius: 22, background: x.empty ? c.activeSoft : c.soft, border: `4px solid ${x.empty ? c.active : c.soft}` }}>
              {x.who && <div style={{ ...sans, position: 'absolute', left: REQ.pad - 4, top: 14, fontSize: REQ.who, lineHeight: '42px', fontWeight: 600, color: x.empty ? c.activeHi : c.ink2 }}>{x.who}</div>}
              {b.lines.map((ln, li) => { const y = (x.who ? 62 : 16) + row * REQ.line; row += ln.rows.length; return <div key={li} style={{ ...sans, position: 'absolute', left: REQ.pad - 4, top: y, fontSize: REQ.size, lineHeight: `${REQ.line}px`, fontWeight: 500, color: c.ink, opacity: ramp(f, ln.at, 14, EASE.out) }}>{ln.rows.map((z, zi) => <div key={zi}>{z}</div>)}</div>; })}
            </Abs>
            <Abs x={REQ.x + REQ.pad - 7} y={l.top + b.y - 7} w={REQ.w - 2 * REQ.pad + 14} h={b.h + 14} opacity={ring} style={{ borderRadius: 28, border: `6px solid ${c.activeHi}` }} />
          </React.Fragment>
        );
      })}
      {r && <ScoreBars r={r} box={l.box} size={40} f={f} until={Infinity} question={p.question} label={p.label} scores={now} wrong={bad ? am : 0} />}
      {a && (
        <Abs x={REQ.right} y={l.ansY + (1 - ak) * 16} w={REQ.rightW} h={REQ.ansH} opacity={ak} style={{ borderRadius: 24, background: c.surface, border: `5px ${bad && am > 0.5 ? 'dashed' : 'solid'} ${mixHex(c.structure, bad ? c.fail : c.ok, am)}` }}>
          <div style={{ ...sans, position: 'absolute', left: CHECK.pad, top: 0, height: REQ.ansH - 10, display: 'flex', alignItems: 'center', fontSize: REQ.ansSize, fontWeight: 600, color: c.ink }}>{a.text}</div>
          <Mark is={a.is} x={REQ.rightW - 58} y={REQ.ansH / 2 - 5} s={1.1} k={am} w={8} />
        </Abs>
      )}
    </>
  );
};

export const NextToken: React.FC<CustomSceneProps> = ({ props }) => {
  const p = props as unknown as NextTokenProps, f = useCurrentFrame();
  return <>{p.request ? <RequestView p={p} f={f} /> : p.paths ? <PathView p={p} f={f} /> : <TextView p={p} f={f} />}<Band tags={p.tags} chips={p.chips} f={f} /></>;
};

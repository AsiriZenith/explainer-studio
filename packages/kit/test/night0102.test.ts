// Night run, lesson 1.2: DeskStory, PileChat, WindowBar, WindowLanes. Counts are computed, stories in the wrong order stop, everything fits.
import { describe, expect, it } from 'vitest';
import { CLUTTER, DESK, clutterOf, paperRect, papersOn, reachPt, type DeskStoryProps } from '../src/custom/deskModel';
import { PILE, TALK, askLayout, docsOn, pileRows, type PileChatProps } from '../src/custom/pileModel';
import { CUSTOM_TIMELINES } from '../src/custom/registry';
import { BAR, LANES, answerK, barSlices, cardW, type WindowBarProps, type WindowLanesProps } from '../src/custom/windowModel';
import { buildEpisode, type BuildInput } from '../src/spec/build';

const input = (spec: Record<string, any>, look = 'night'): BuildInput => ({
  episode: { id: 'claude-course-01-02-x', title: 'X', look: look as never, chapters: [{ no: '01', title: 'Models and cost' }] },
  script: [{ id: 'S01', title: 'S01', chapter: null, audioNone: true, words: 0 }], specs: { S01: { id: 'S01', type: 'custom', duration: 900, captions: 'off', ...spec } }, alignment: null as never, options: { draft: true },
});
const errorsOf = (spec: Record<string, any>, look?: string) => { const r = buildEpisode(input(spec, look)); return r.ok ? '' : r.errors.join('\n'); };
const propsOf = <T,>(spec: Record<string, any>): T => { const r = buildEpisode(input(spec)); if (!r.ok || !r.scenes) throw new Error(r.errors.join('\n')); return r.scenes.scenes[0].custom!.props as T; };
const at = (n: number) => `scene_start @+${n}`;

const PAGES = [{ id: 'new', title: "This year's rules", big: '2026', u: 0.29, v: 0.55, at: at(200), lift_at: at(200) }, { id: 'old', title: "Last year's rules", big: '2025', u: 0.71, v: 0.55, at: at(240), lift_at: at(240), fail_at: at(300) }];
const desk = (x: Record<string, any> = {}, e?: any) => ({ custom: 'DeskStory', ...(e ? { expect: e } : {}), props: { desk: { name: 'The desk', then: { name: 'Context window', at: at(150) } }, helper: { name: 'Helper', at: at(0) }, papers: PAGES, clutter: { count: 300, at: at(60), out_at: at(400) }, counter: { at: at(10) }, reach: [{ to: 'old', at: at(280) }], ...x } });
describe('DeskStory', () => {
  it('counts the papers on the desk: loose ones and named ones, coming and going', () => {
    const p = propsOf<DeskStoryProps>(desk({}, { papers: [{ at: at(50), count: 0 }, { at: at(140), count: 300 }, { at: at(260), count: 302 }, { at: at(500), count: 2 }] }));
    const row = Array.from({ length: 64 }, (_, i) => papersOn(p, 60 + i));
    row.forEach((n, i) => { if (i) expect(n).toBeGreaterThanOrEqual(row[i - 1]); });
    expect(errorsOf(desk({}, { papers: [{ at: at(140), count: 200 }] }))).toContain('expect papers: 200 on f140, there are 300');
    expect(CUSTOM_TIMELINES.DeskStory(p as never, 30).some((w) => w.from === 400)).toBe(true);
  });
  it('loose papers stay on the desk, always the same way', () => {
    for (let i = 0; i < CLUTTER.drawn; i++) {
      const q = clutterOf(i);
      expect(q).toEqual(clutterOf(i));
      expect(q.x - CLUTTER.w / 2).toBeGreaterThan(DESK.x); expect(q.x + CLUTTER.w / 2).toBeLessThan(DESK.x + DESK.w);
      expect(q.y - CLUTTER.h / 2).toBeGreaterThan(DESK.y); expect(q.y + CLUTTER.h / 2).toBeLessThan(DESK.y + DESK.h);
    }
  });
  it('the hand touches the upper edge of a paper, so its title stays free', () => {
    const p = propsOf<DeskStoryProps>(desk()), r = paperRect(p.papers[1]), h = reachPt(p, 'old');
    expect(h.y).toBeLessThan(r.y + 10);
    expect(h.x).toBeCloseTo(r.x + r.w / 2, 6);
  });
  it('several slips become one note', () => {
    const slips = [0.24, 0.5, 0.76].map((v, i) => ({ id: `m${i}`, kind: 'message', u: 0.2, v, at: at(20) })), spec = { clutter: undefined, reach: [], counter: undefined, papers: [...slips, { id: 'sum', kind: 'note', title: 'Summary', u: 0.2, v: 0.5, at: at(110) }], gathers: [{ papers: ['m0', 'm1', 'm2'], into: 'sum', at: at(100) }] };
    expect(errorsOf(desk(spec))).toBe('');
    expect(errorsOf(desk({ ...spec, gathers: [] }))).toContain('lie on each other');
    expect(errorsOf(desk({ ...spec, gathers: [{ papers: ['m0', 'm9'], into: 'sum', at: at(100) }] }))).toContain('there is no paper "m9"');
  });
  it('stops papers over the edge, on each other or in the free space, and full places', () => {
    expect(errorsOf(desk({ papers: [{ id: 'a', title: 'A', u: 0.02, v: 0.5, at: at(5) }], reach: [] }))).toContain('hangs over the edge');
    expect(errorsOf(desk({ papers: [{ id: 'a', title: 'A', u: 0.3, v: 0.5, at: at(5) }, { id: 'b', title: 'B', u: 0.35, v: 0.5, at: at(9) }], reach: [] }))).toContain('lie on each other');
    expect(errorsOf(desk({ space: { at: at(5), text: 'space for the answer' } }))).toContain('lies in the free space');
    expect(errorsOf(desk({ steps: [{ text: 'Choose', at: at(5) }] }))).toContain('the steps stand where');
    expect(errorsOf(desk({ reach: [{ to: 'old', at: at(280) }, { to: 'rest', at: at(290) }] }))).toContain('before move 1 has ended');
    expect(errorsOf(desk(), 'crisp')).toContain('course looks only');
  });
});

const DOCS = [{ id: 'rules', name: 'Ticket rules', sheets: 4, at: at(20) }, { id: 'emails', name: 'Old emails', sheets: 7, at: at(120), out_at: at(420) }, { id: 'hotels', name: 'Hotels: 300 pages', sheets: 21, at: at(150), out_at: at(410) }];
const ask = (n: number, x: Record<string, any> = {}) => ({ q: 'Can I change my ticket?', at: at(n), a: 'Yes. Changes cost $50.', answer_at: at(n + 40), is: 'fail', ...x });
const pile = (x: Record<string, any> = {}, e?: any) => ({ custom: 'PileChat', ...(e ? { expect: e } : {}), props: { title: 'Travel agency', docs: DOCS, asks: [ask(40), ask(250, { note: { text: "from last year's rules", at: at(310) } })], ...x } });
describe('PileChat', () => {
  it('the pile stands on the ground, stays in the frame and shrinks to one document', () => {
    const p = propsOf<PileChatProps>(pile({}, { docs: [{ at: at(30), count: 1 }, { at: at(200), count: 3 }, { at: at(500), count: 1 }] })), r = pileRows(p.docs);
    expect(r[0].y + r[0].h).toBe(PILE.ground);
    expect(r.at(-1)!.y).toBeGreaterThanOrEqual(PILE.top);
    expect(docsOn(p, 500).map((d) => d.id)).toEqual(['rules']);
  });
  it('question, answer and note fit in the chat', () => {
    const p = propsOf<PileChatProps>(pile());
    for (const a of p.asks) { const l = askLayout(a); expect(l.q.x).toBeGreaterThan(TALK.x); expect(l.a.x + l.a.w).toBeLessThan(TALK.x + TALK.w); expect(l.noteY).toBeLessThan(TALK.y + TALK.h - 60); }
  });
  it('stops wrong counts and wrong orders', () => {
    expect(errorsOf(pile({}, { docs: [{ at: at(200), count: 2 }] }))).toContain('expect docs: 2 on f200, there are 3');
    expect(errorsOf(pile({ docs: [{ ...DOCS[0], out_at: at(300) }, DOCS[1]] }))).toContain('leaves while something still lies on it');
    expect(errorsOf(pile({ docs: [...DOCS, { id: 'x', name: 'X', sheets: 20, at: at(160) }] }))).toContain('too high');
    expect(errorsOf(pile({ asks: [ask(40), ask(90)] }))).toContain('comes before the answer above it can be read');
  });
});

const PARTS = [{ name: 'system\nprompt', icon: 'gear', by: 'you', share: 0.13, at: at(20) }, { name: 'messages', icon: 'chat', by: 'you', share: 0.17, at: at(40) }, { name: 'answer', icon: 'pen', by: 'model', share: 0.3, at: at(60) }];
const bar = (x: Record<string, any> = {}, e: any = { words_per_token: 0.555 }) => ({ custom: 'WindowBar', expect: e, props: { title: { text: 'One context window', at: at(4) }, parts: PARTS, groups: { you: { text: 'you send', at: at(30) }, model: { text: 'the model writes', at: at(70) } }, size: { at: at(120), tokens: 1000000, words: { count: 555000, at: at(160) }, books: { count: 5, text: 'several thick novels', at: at(200) }, used: { text: 'most apps', share: 0.09, at: at(240) } }, ...x } });
describe('WindowBar', () => {
  it('the parts lie side by side and leave free space', () => {
    const s = barSlices(propsOf<WindowBarProps>(bar()));
    s.forEach((q, i) => { if (i) expect(q.x).toBeCloseTo(s[i - 1].x + s[i - 1].w, 6); });
    expect(s.at(-1)!.x + s.at(-1)!.w).toBeLessThan(BAR.w * 0.95);
  });
  it('stops a wrong size, a full bar and wrong orders', () => {
    expect(errorsOf(bar({}, { words_per_token: 0.75 }))).toContain('expect words_per_token: 0.75, it is 0.555');
    expect(errorsOf(bar({ parts: PARTS.map((q) => ({ ...q, share: 0.33 })) }))).toContain('leave some free space');
    expect(errorsOf(bar({ parts: [PARTS[2], { ...PARTS[0], at: at(80) }] }))).toContain('first everything you send');
    expect(errorsOf(bar({ parts: [{ ...PARTS[0], share: 0.04 }, ...PARTS.slice(1)] }))).toContain('does not fit in its part');
  });
});

const LONG = { title: 'Too long', at: at(5), request: 1.22, request_at: at(40), fail_at: at(80), card: { key: 'error 400', value: 'prompt is too long', at: at(100) } };
const FULL = { title: 'Full while writing', at: at(8), request: 0.76, request_at: at(150), answer: { at: at(200), edge_at: at(260), text: 'On day two, take the' }, card: { key: 'stop_reason', value: '"model_context_window_exceeded"', at: at(300) } };
const lanes = (a: Record<string, any> = {}, b: Record<string, any> = {}) => ({ custom: 'WindowLanes', props: { lanes: [{ ...LONG, ...a }, { ...FULL, ...b }] } });
describe('WindowLanes', () => {
  it('the long request sticks out but stays in the frame; the answer ends exactly at the edge', () => {
    const p = propsOf<WindowLanesProps>(lanes());
    expect(LANES.x + p.lanes[0].request * LANES.w).toBeLessThanOrEqual(LANES.right);
    expect([200, 230, 260, 400].map((f) => answerK(p.lanes[1], f))).toEqual([0, 0.5, 1, 1]);
    expect(LANES.x + cardW(p.lanes[1])).toBeLessThan(LANES.right);
    expect(LANES.y[0] + LANES.row + LANES.cardH).toBeLessThan(LANES.y[1]);
    expect(LANES.y[1] + LANES.row + LANES.cardH).toBeLessThan(870);
  });
  it('stops stories that cannot be', () => {
    expect(errorsOf(lanes({ fail_at: undefined }))).toContain('fail_at belongs to');
    expect(errorsOf(lanes({}, { answer: undefined }))).toContain('needs an answer');
    expect(errorsOf(lanes({}, { card: { ...FULL.card, at: at(210) } }))).toContain('before the reason for it');
    expect(errorsOf(lanes({}, { answer: { ...FULL.answer, text: 'On day two, take the early train' } }))).not.toBe('');
  });
});

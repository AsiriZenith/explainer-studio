// TASK-A01: the white look (guard, palette) and the five course components.
import { describe, expect, it } from 'vitest';
import { CUSTOM_COMPONENTS, CUSTOM_TIMELINES } from '../src/custom/registry';
import { codeProblems, fitCode, lineFocusAt, parseLines, tokenizeLine, type CodePanelProps } from '../src/custom/codeModel';
import { CHAT, chatLayout, chatProblems, type ChatWindowProps } from '../src/custom/chatModel';
import { freeArea } from '../src/custom/whiteArea';
import { examLayout, examProblems, lessonProblems, lessonTitle, type ExamCardProps } from '../src/custom/examModel';
import { NO_FOLDER, buildFolder, folderProblems, type FolderStoryProps } from '../src/custom/folderModel';
import { reasonAt, stopMarkAt, replyLayout, replyProblems, type ReplyCardsProps } from '../src/custom/replyModel';
import { SEND_F, checkFolder, namesAt, rightAt, simulateFolder, type FolderEvent, type Letter } from '../src/folder';
import { buildEpisode, type BuildInput } from '../src/spec/build';
import { CUSTOM_NAMES, ExamCardPropsSchema } from '../src/spec/schema';
import { COURSE_ONLY, WHITE_READY, paletteOf } from '../src/theme/palette';
import { COLORS, WHITE, WHITE_CODE, chapterHue } from '../src/theme/tokens';
import { interWidth, wrapInter } from '../src/theme/textWidth';

const lum = (h: string) => { const n = parseInt(h.slice(1), 16), c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => { const x = v / 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const contrast = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

describe('white look: colours', () => {
  it('old looks get exactly the colours they had', () => {
    for (const l of ['classic', 'crisp', 'vivid'] as const) expect(paletteOf(l)).toMatchObject({ white: false, ink: COLORS.ink, ink2: COLORS.ink2, active: COLORS.teal, activeText: COLORS.teal, structure: COLORS.blueSoft, fail: COLORS.coral, surface: COLORS.surface });
    expect(chapterHue('02', 'white')).toBe(WHITE.orange);
  });
  it('text on white is readable (4.5 : 1), white on orange only as large text (3 : 1)', () => {
    for (const c of [WHITE.ink, WHITE.ink2, WHITE.orangeText, WHITE.ok, WHITE.fail, ...Object.values(WHITE_CODE)]) expect(contrast(c, WHITE.bg)).toBeGreaterThan(4.5);
    expect(contrast(WHITE.orangeText, WHITE.orangeSoft)).toBeGreaterThan(4);
    expect(contrast(WHITE.bg, WHITE.orange)).toBeGreaterThan(3);
  });
});

// ── builds ──
const say = (text: string) => { const ws = text.split(/\s+/); return { duration: ws.length / 2, words: ws.map((w, i) => ({ w, start: i / 2, end: i / 2 + 0.4 })) }; };
const input = (specs: Record<string, any>, text: Record<string, string> = {}, ep: Partial<BuildInput['episode']> = {}): BuildInput => ({
  episode: { id: 'claude-course-02-01-x', title: 'X', look: 'white', chapters: [{ no: '02', title: 'Messages API' }], ...ep },
  script: Object.keys(specs).map((id) => ({ id, title: id, chapter: specs[id].chapter ?? null, audioNone: !text[id], words: 5 })),
  specs, alignment: { scenes: Object.entries(text).map(([id, t]) => ({ id, ...say(t) })) }, options: { draft: true },
});
const errorsOf = (i: BuildInput) => { const r = buildEpisode(i); return r.ok ? '' : r.errors.join('\n'); };
const scenesOf = (i: BuildInput) => { const r = buildEpisode(i); if (!r.ok || !r.scenes) throw new Error(r.errors.join('\n')); return r.scenes; };
const card = { id: 'S01', type: 'custom', custom: 'LessonCard', duration: 120, chapter: 2, props: { title: 'The life of one request', module: { no: 2, name: 'Messages API' } } };
const list = { id: 'S02', type: 'custom', custom: 'StepList', duration: 200, chapter: 2, captions: 'off', props: { items: [{ title: 'One', at: 'scene_start @+10' }, { title: 'Two', at: 'scene_start @+60' }] } };

describe('white look: build guard', () => {
  it('every registered component either has a white look or is refused with a clear message', () => {
    for (const n of CUSTOM_NAMES) { expect(CUSTOM_COMPONENTS[n], n).toBeTruthy(); expect(CUSTOM_TIMELINES[n], n).toBeTruthy(); }
    for (const n of WHITE_READY) expect(CUSTOM_NAMES).toContain(n);
    for (const n of COURSE_ONLY) expect(WHITE_READY.has(n)).toBe(true);
    const outro = { id: 'S01', type: 'custom', custom: 'Outro', duration: 200, props: { title: 'Bye', actions: [1, 2, 3].map((i) => ({ icon: 'like', label: `L${i}`, at: `scene_start @+${i * 20}` })) } };
    expect(errorsOf(input({ S01: outro }))).toContain('Outro has no white look yet');
    expect(errorsOf(input({ S01: { id: 'S01', type: 'intro', props: {} } }))).toContain('has no white look yet');
  });
  it('NetworkGraph is refused by name', () => {
    const graph = { id: 'S01', type: 'graph', duration: 100, captions: 'off', algorithm: 'roundRobin' };
    expect(errorsOf(input({ S01: graph }))).toContain('NetworkGraph has no white look yet');
  });
  it('burned-in captions, glow on a normal scene, course components in an old look', () => {
    const spoken = { ...list, captions: 'on', duration: undefined, props: { items: [{ title: 'One', at: 'one' }, { title: 'Two', at: 'two' }] } };
    expect(errorsOf(input({ S02: spoken }, { S02: 'one and then two and done' }))).toContain('set `captions: off`');
    expect(errorsOf(input({ S02: { ...list, stage: 'glow' } }))).toContain('stage: glow is only for title cards');
    expect(errorsOf(input({ S01: card }, {}, { look: 'crisp' }))).toContain('LessonCard is drawn for the course looks only');
    expect(errorsOf(input({ S02: { ...list, stage: 'clean' } }, {}, { look: 'crisp' }))).toContain('only for the course looks');
    expect(errorsOf(input({ S02: list }, {}, { look: 'pink' as never }))).toContain('classic | crisp | vivid | night | white');
  });
  it('LessonCard: glow, no chapter title on it, the next scene has the settled label; one orange for every module', () => {
    const s = scenesOf(input({ S01: card, S02: list }));
    expect(s.look).toBe('white');
    expect(s.scenes[0]).toMatchObject({ stage: 'glow', chapter: null, hue: WHITE.orange });
    expect(s.scenes[1]).toMatchObject({ chapter: { no: '02', intro: false }, hue: WHITE.orange });
    expect(s.scenes[1]).not.toHaveProperty('stage');
  });
  it('a crisp build has no new keys; a StepList row that is too wide stops only a white build', () => {
    const wide = { ...list, props: { items: [{ title: 'A request needs three things', gist: 'a model, a token limit, and the messages', at: 'scene_start @+10' }, { title: 'Two', at: 'scene_start @+60' }] } };
    const s = scenesOf(input({ S02: wide }, {}, { look: 'crisp' }));
    expect(s.look).toBe('crisp');
    expect(s.scenes[0]).not.toHaveProperty('stage');
    expect(errorsOf(input({ S02: wide }))).toMatch(/px wide, the row has 1214 px/);
  });
});

describe('text widths', () => {
  it('measure and wrap', () => {
    expect(interWidth('The life', 100, 700)).toBeCloseTo(100 * (0.667 + 0.623 + 0.596 + 0.237 + 0.271 + 0.271 + 0.398 + 0.596), 3);
    expect(wrapInter('one two three', 40, 170, 600)).toEqual(['one two', 'three']);
  });
});

// ── CodePanel ──
const code = (x: Partial<CodePanelProps>): CodePanelProps => ({ lines: ['a = 1'], lang: 'python', side: 'full', show: [], highlight: [], note: [], tags: [], chips: [], ...x });
describe('CodePanel', () => {
  it('four kinds of token, nothing lost', () => {
    const line = '    if reply.stop_reason == "max_tokens":  # it\'s "cut"';
    const t = tokenizeLine(line, 'python');
    expect(t.map((x) => x.t).join('')).toBe(line);
    expect(t.filter((x) => x.k !== 'rest').map((x) => [x.k, x.t])).toEqual([['keyword', 'if'], ['string', '"max_tokens"'], ['comment', '# it\'s "cut"']]);
    expect(tokenizeLine('reply.notify(x)', 'python')).toEqual([{ t: 'reply.notify(x)', k: 'rest' }]);
    expect(tokenizeLine('"a\\"b" + c', 'python')[0]).toEqual({ t: '"a\\"b"', k: 'string' });
    expect(tokenizeLine('  "role": "user", "x": null', 'json').map((x) => x.k)).toEqual(['rest', 'keyword', 'rest', 'string', 'rest', 'keyword', 'rest', 'keyword']);
  });
  it('line ranges', () => {
    expect(parseLines('2-4,6', 8)).toEqual([2, 3, 4, 6]);
    expect(parseLines('none', 8)).toEqual([]);
    expect(() => parseLines('7-9', 8)).toThrow(/lines 1–8/);
  });
  it('the largest size that fits, never under 34 px, at most 14 lines', () => {
    expect(fitCode(code({})).fit!.size).toBe(44);
    expect(fitCode(code({ lines: ['x'.repeat(79)] })).fit!.size).toBe(34);
    expect(fitCode(code({ lines: ['ok', 'x'.repeat(81)] })).problems[0]).toMatch(/line 2 is 81 characters.*80 fit/);
    expect(fitCode(code({ lines: ['x'.repeat(45)], side: 'left' })).problems[0]).toMatch(/44 fit/);
    expect(fitCode(code({ lines: Array(14).fill('x') })).fit!.size).toBe(38);
    expect(fitCode(code({ lines: Array(14).fill('x'), tags: [{ text: 't', at: 0 }] })).fit!.size).toBe(34); // a tag takes room
    expect(fitCode(code({ lines: Array(15).fill('x') })).problems[0]).toMatch(/at most 14/);
    expect(fitCode(code({ lines: ['x'.repeat(78)], note: [{ at: 0, line: 1, text: 'too much' }] })).problems[0]).toMatch(/note "too much" does not fit/);
  });
  it('focus moves from line to line', () => {
    const p = { highlight: [{ at: 10, lines: [1] }, { at: 50, lines: [2] }, { at: 90, lines: [] }] }, step = (f: number) => (at: number) => (f >= at + 12 ? 1 : 0);
    expect(lineFocusAt(p, 1, 5, step(5))).toEqual({ on: 0, back: 0 });
    expect(lineFocusAt(p, 1, 30, step(30))).toEqual({ on: 1, back: 0 });
    expect(lineFocusAt(p, 1, 70, step(70))).toEqual({ on: 0, back: 1 });
    expect(lineFocusAt(p, 2, 120, step(120))).toEqual({ on: 0, back: 0 });
    expect(codeProblems(code({ highlight: [{ at: 20, lines: [1] }, { at: 20, lines: [] }] }))[0]).toMatch(/not after/);
  });
  it('builds from a spec; a too long line stops the build', () => {
    const spec = (c: string) => ({ id: 'S02', type: 'custom', custom: 'CodePanel', captions: 'off', props: { code: c, highlight: [{ at: 'token limit', lines: '2' }] } });
    const s = scenesOf(input({ S02: spec('a = 1\nb = 2\n') }, { S02: 'here is the token limit' }));
    expect(s.scenes[0].custom!.props).toMatchObject({ lines: ['a = 1', 'b = 2'], highlight: [{ lines: [2] }] });
    expect(errorsOf(input({ S02: spec(`${'y'.repeat(90)}\nb`) }, { S02: 'here is the token limit' }))).toMatch(/CodePanel: line 1 is 90 characters/);
  });
});

// ── FolderStory ──
const LET: Letter[] = [
  { id: 'u1', role: 'user', text: "I'm allergic to nuts.", tokens: 20 }, { id: 'a1', role: 'assistant', text: 'Got it. No nuts.', tokens: 20 },
  { id: 'u2', role: 'user', text: 'What should I bake?', tokens: 20 }, { id: 'a2', role: 'assistant', text: 'A lemon sorbet?', tokens: 20 }, { id: 'u3', role: 'user', text: 'And for ten people?', tokens: 20 },
];
const names = { left: 'You', right: 'Chef', folder: 'Folder' };
const talk: FolderEvent[] = [
  { id: 'w1', at: 0, kind: 'append', letters: ['u1'] }, { id: 'r1', at: 30, kind: 'send' }, { id: 'b1', at: 80, kind: 'reply', letter: 'a1' }, { id: 'f1', at: 130, kind: 'forget' },
  { id: 'w2', at: 160, kind: 'append', letters: ['a1', 'u2'] }, { id: 'r2', at: 200, kind: 'send' }, { id: 'b2', at: 250, kind: 'reply', letter: 'a2' },
  { id: 'w3', at: 300, kind: 'append', letters: ['a2', 'u3'] }, { id: 'n', at: 335, kind: 'rename', right: 'Claude' }, { id: 'r3', at: 340, kind: 'send' }, { id: 'w', at: 400, kind: 'weigh', totalAt: 420 },
];
const folder = (events: FolderEvent[], start: string[] = []) => simulateFolder({ letters: LET, start, names, events });
describe('FolderStory simulation', () => {
  it('the pilot numbers are computed: 20, 60, 100 = 180 sent, 60 typed', () => {
    const s = folder(talk);
    expect(s.problems).toEqual([]);
    expect(s.requests.map((r) => r.tokens)).toEqual([20, 60, 100]);
    expect([s.sent, s.typed]).toEqual([180, 60]);
    expect(checkFolder(s, { sent: [{ request: 'r2', letters: ['u1', 'a1', 'u2'] }], tokens: [{ request: 'r3', sum: 100 }], knows: [{ request: 'r3', text: 'ALLERGIC', is: true }] })).toEqual([]);
    expect(checkFolder(s, { tokens: [{ request: 'r3', sum: 99 }] })[0]).toMatch(/STORY CHECK failed.*100 tokens/);
    expect(checkFolder(s, { sent: [{ request: 'zz', letters: [] }] })[0]).toMatch(/no request "zz"/);
  });
  it('the right side knows a request only from its landing until it forgets', () => {
    const s = folder(talk);
    expect(rightAt(s, 30 + SEND_F - 1).state).toBe('idle');
    expect(rightAt(s, 30 + SEND_F)).toMatchObject({ state: 'reading', request: { id: 'r1' } });
    expect(rightAt(s, 131).state).toBe('blank');
    expect(rightAt(s, 200 + SEND_F).request!.letters).toEqual(['u1', 'a1', 'u2']);
    expect([namesAt(s, 0).right, namesAt(s, 335).right, namesAt(s, 335).left]).toEqual(['Chef', 'Claude', 'You']);
  });
  it('the bug: only the newest letter is sent, so the allergy is not known', () => {
    const s = folder([{ id: 'bug', at: 0, kind: 'send', letters: ['u2'] }], ['u1', 'a1', 'u2']);
    expect(s.requests[0]).toMatchObject({ whole: false, tokens: 20 });
    expect(checkFolder(s, { knows: [{ request: 'bug', text: 'nuts', is: false }] })).toEqual([]);
    expect(checkFolder(s, { knows: [{ request: 'bug', text: 'nuts', is: true }] })[0]).toMatch(/STORY CHECK/);
  });
  it('a pinned note goes along with whole-folder requests and counts', () => {
    const s = folder([{ id: 'p', at: 0, kind: 'pin', text: 'cooking helper', tokens: 12 }, { id: 'r', at: 30, kind: 'send' }, { id: 'x', at: 100, kind: 'send', letters: ['u1'] }], ['u1']);
    expect(s.requests.map((r) => r.tokens)).toEqual([32, 20]);
    expect(checkFolder(s, { knows: [{ request: 'r', text: 'cooking', is: true }, { request: 'x', text: 'cooking', is: false }] })).toEqual([]);
  });
  it('impossible stories are refused', () => {
    expect(folder([{ id: 'a', at: 0, kind: 'append', letters: ['a1'] }]).problems[0]).toMatch(/has not come back yet/);
    expect(folder([{ id: 'r', at: 0, kind: 'send' }]).problems[0]).toMatch(/folder is empty/);
    expect(folder([{ id: 'b', at: 0, kind: 'reply', letter: 'a1' }]).problems[0]).toMatch(/no request to answer/);
    expect(folder([{ id: 'r', at: 0, kind: 'send' }, { id: 'b', at: 10, kind: 'reply', letter: 'a1' }], ['u1']).problems[0]).toMatch(/before r has finished/);
    expect(folder([{ id: 'a', at: 0, kind: 'append', letters: ['u1'] }], ['u1']).problems[0]).toMatch(/already in the folder/);
  });
  it('layout: long letters are refused, five letters and the token row fit', () => {
    const p: FolderStoryProps = { letters: LET, start: [], names, events: talk, marks: [], tags: [], chips: [] };
    expect(folderProblems(buildFolder(p))).toEqual([]);
    expect(folderProblems(buildFolder({ ...p, letters: LET.map((l) => (l.id === 'u1' ? { ...l, text: 'This letter is much too long for one row' } : l)) }))[0]).toMatch(/shorten it/);
  });
  it('spec with expect: a wrong number fails the build', () => {
    const spec = (sum: number) => ({ id: 'S02', type: 'custom', custom: 'FolderStory', captions: 'off', props: { letters: [{ id: 'u1', role: 'user', text: 'Hi' }], events: [{ id: 'w', at: 'scene_start', kind: 'append', letters: 'u1' }, { id: 'r', at: 'we send it', kind: 'send' }] }, expect: { tokens: [{ request: 'r', sum }] } });
    const t = { S02: 'here is a letter and we send it over there now' };
    expect(scenesOf(input({ S02: spec(20) }, t)).scenes[0].custom!.component).toBe('FolderStory');
    expect(errorsOf(input({ S02: spec(21) }, t))).toMatch(/STORY CHECK failed: request r is 20 tokens, expected 21/);
  });
});

describe('ReplyCards, ExamCard, LessonCard', () => {
  const reply: ReplyCardsProps = { content: { at: 0, blocks: [{ type: 'text', text: 'For dessert, slice the', at: 6 }], cutAt: 40 }, stop: { at: 10, reason: 'end_turn', flip: { at: 60, reason: 'max_tokens', before: 'last time' } }, usage: { at: 20, input: 60, output: 2000 }, focus: [], tags: [], chips: [] };
  it('the stop reason flips; it must be readable first', () => {
    expect([reasonAt(reply, 59), reasonAt(reply, 60)]).toEqual(['end_turn', 'max_tokens']);
    expect(replyProblems(reply, 'left')).toEqual([]);
    expect(replyProblems({ ...reply, stop: { at: 50, reason: 'end_turn', flip: { at: 60, reason: 'max_tokens', before: 'last time' } } }, 'full')[0]).toMatch(/before it can be read/);
    expect(replyProblems({ ...reply, content: { at: 0, blocks: [{ type: 'text', text: 'word '.repeat(60), at: 0 }] } }, 'left').join()).toMatch(/3 fit/);
  });
  const exam: ExamCardProps = { eyebrow: 'Exam', question: 'What fixes it?', correct: 'C', answerAt: 100, cueText: 'Pause', options: [{ key: 'A', text: 'one', at: 10, reason: { text: 'no', at: 120 } }, { key: 'B', text: 'two', at: 20, reason: { text: 'no', at: 130 } }, { key: 'C', text: 'three', at: 30 }] };
  it('exam rules', () => {
    expect(examProblems(exam)).toEqual([]);
    const four = { ...exam, question: 'word '.repeat(34), options: [...exam.options, { key: 'D', text: 'four', at: 40, reason: { text: 'no', at: 140 } }] };
    expect(examLayout(four).q).toHaveLength(3);
    expect(examProblems(four)).toEqual([]);                     // the fullest card: three lines, four options
    expect(examProblems({ ...exam, correct: 'D' }).join()).toMatch(/there is no option D/);
    expect(examProblems({ ...exam, answerAt: 125 })[0]).toMatch(/gives the answer away/);
    expect(examProblems({ ...exam, options: exam.options.map((o) => (o.key === 'A' ? { ...o, reason: { text: 'long words '.repeat(12), at: 120 } } : o)) })[0]).toMatch(/2 fit/);
    expect(examProblems({ ...exam, options: exam.options.map((o) => (o.key === 'A' ? { key: 'A', text: 'one', at: 10 } : o)) })[0]).toMatch(/give it a short reason/);
  });
  it('lesson titles: one line if possible, two at most', () => {
    expect(lessonTitle('The life of one request')!.lines).toHaveLength(1);
    expect(lessonTitle('How to choose between tools and structured outputs')!.lines).toHaveLength(2);
    expect(lessonProblems({ title: 'word '.repeat(30), module: { no: 1, name: 'x' } })[0]).toMatch(/shorten it/);
  });
});

// ── TASK-A02 ──
describe('TASK-A02: pilot fixes', () => {
  it('a reply that turns out cut off never wears a ✓', () => {
    const p = { stop: { at: 100, reason: 'end_turn', flip: { at: 200, reason: 'max_tokens', before: 'last time' } } } as unknown as ReplyCardsProps;
    expect([stopMarkAt(p, 150), stopMarkAt(p, 200)]).toEqual([null, 'fail']);
    expect(stopMarkAt({ stop: { at: 100, reason: 'end_turn' } } as unknown as ReplyCardsProps, 150)).toBe('ok');
  });
  const chat: ChatWindowProps = { title: 'Cooking app', tags: [], chips: [], messages: [
    { from: 'user', text: "I'm allergic to nuts.", at: 10, pulses: [] }, { from: 'app', text: 'Got it. No nuts.', at: 40, pulses: [] },
    { from: 'user', text: 'What should I bake tonight?', at: 70, pulses: [] }, { from: 'app', text: 'How about an almond cake?', at: 100, failAt: 120, pulses: [] }] };
  it('ChatWindow: user right, app left, the window is centred; too much text or a wrong order is refused', () => {
    const l = chatLayout(chat);
    expect(chatProblems(chat)).toEqual([]);
    expect(l.rows.map((r) => r.x === CHAT.pad)).toEqual([false, true, false, true]);
    expect(l.rows[0].x + l.rows[0].w).toBe(CHAT.w - CHAT.pad);
    expect(Math.abs(l.top + l.h / 2 - 560)).toBeLessThanOrEqual(1);
    const msg = (x: object) => ({ ...chat, messages: [chat.messages[0], { ...chat.messages[1], ...x }] });
    expect(chatProblems(msg({ text: 'many words '.repeat(12) }))[0]).toMatch(/2 fit/);
    expect(chatProblems(msg({ at: 10 }))[0]).toMatch(/does not come after/);
    expect(chatProblems(msg({ failAt: 20 }))[0]).toMatch(/before it is there/);
    expect(chatProblems({ ...chat, messages: Array.from({ length: 5 }, (_, i) => ({ ...chat.messages[0], text: 'some more words '.repeat(4), at: i * 10 })) }).join()).toMatch(/fewer or shorter/);
  });
  it('ChatWindow builds from a spec', () => {
    const spec = { id: 'S01', type: 'custom', custom: 'ChatWindow', captions: 'off', props: { title: 'Cooking app', messages: [{ from: 'user', text: 'Hi', at: 'she types' }, { from: 'app', text: 'No', at: 'it says', fail_at: 'no' }] } };
    expect(scenesOf(input({ S01: spec }, { S01: 'here she types and it says a big no' })).scenes[0].custom!.props).toMatchObject({ messages: [{ from: 'user' }, { from: 'app', failAt: expect.any(Number) }] });
  });
  it('free area: a scene without a tag is centred lower', () => {
    const tag = [{ text: 'x', at: 0 }], mid = (p: CodePanelProps) => { const f = fitCode(p).fit!; return f.y + f.h / 2; };
    expect(Math.round(mid(code({})))).toBe(560);
    expect(Math.round(mid(code({ tags: tag })))).toBe(510);
    const y = (area?: { top: number; bottom: number }) => { const l = replyLayout(reply2, 'right', area); return Math.round(l.y.content + l.total / 2); };
    expect([y(), y(freeArea({ tags: tag, chips: [] }))]).toEqual([560, 510]);
  });
  const reply2: ReplyCardsProps = { content: { at: 0, blocks: [{ type: 'text', text: 'Hi', at: 6 }] }, stop: { at: 10, reason: 'end_turn' }, usage: { at: 20, input: 20, output: 45 }, focus: [], tags: [], chips: [] };
  it('exam: the right option may have a reason; default label', () => {
    const o = (key: string, at: number, reason?: number) => ({ key, text: key, at, ...(reason ? { reason: { text: 'because', at: reason } } : {}) });
    const p: ExamCardProps = { eyebrow: 'x', question: 'Why?', correct: 'C', answerAt: 100, cueText: 'Pause', options: [o('A', 10, 120), o('B', 20, 130), o('C', 30, 140)] };
    expect(examProblems(p)).toEqual([]);
    expect(examProblems({ ...p, options: [o('A', 10, 120), o('B', 20, 130), o('C', 30, 50)] })[0]).toMatch(/gives the answer away/);
    expect(ExamCardPropsSchema.shape.eyebrow.parse(undefined)).toBe('Exam-style question');
  });
  it('folder: the home copy steps back while Claude reads the whole folder, not for a loose letter', () => {
    expect(folder(talk).back[0]).toEqual({ from: 30 + SEND_F, to: 130 });
    expect(folder([{ id: 'x', at: 0, kind: 'send', letters: ['u2'] }], ['u1', 'a1', 'u2']).back).toEqual([]);
    expect(folder([{ id: 'r', at: 0, kind: 'send' }, { id: 'p', at: 60, kind: 'reply', letter: 'a1' }, { id: 'w', at: 100, kind: 'append', letters: ['a1'] }], ['u1']).back).toEqual([{ from: SEND_F, to: 100 }]);
  });
  it('folder: totals, blank after forget, a note must be readable before it is pinned', () => {
    const s = folder(talk);
    expect(checkFolder(s, { totals: { sent: 180, typed: 60 }, blank: [{ after: 'f1' }] })).toEqual([]);
    expect(checkFolder(s, { totals: { sent: 180, typed: 61 } })[0]).toMatch(/180 tokens sent and 60 typed/);
    expect(checkFolder(s, { blank: [{ after: 'nope' }] })[0]).toMatch(/no forget event/);
    expect(folder([{ id: 'n', at: 50, kind: 'pin', text: 'rules', tokens: 5, draft: { at: 45, lines: ['rules'] } }], ['u1']).problems[0]).toMatch(/before it can be read/);
  });
  it('folder: none = there is nothing whole to send', () => {
    const p = (events: FolderEvent[]): FolderStoryProps => ({ letters: LET, start: ['u1'], names, events, marks: [], tags: [], chips: [], folderAt: NO_FOLDER });
    expect(folderProblems(buildFolder(p([{ id: 'r', at: 0, kind: 'send', letters: ['u1'] }])))).toEqual([]);
    expect(folderProblems(buildFolder(p([{ id: 'r', at: 0, kind: 'send' }])))[0]).toMatch(/no folder to send/);
  });
});

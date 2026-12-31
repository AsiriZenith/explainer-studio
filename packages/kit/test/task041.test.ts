// TASK-041: the short about paying twice: the notebook decides, the story checks, one take, the places and the text widths.
import { describe, expect, it } from 'vitest';
import { ballAt } from '../src/custom/PayRetry';
import { RULE_BOXES, WHATIF, WHATIF_BOX, WORD_BOX, checkPay, payTake, payWindows, simOf, type PayRetryProps } from '../src/custom/payModel';
import { BANK, BOOK_X, JOIN_Y, LANE, PAY, PHONE, RESULT_X, SERVICE, SLOT, lineY, tagAtJoin, tagWidth } from '../src/custom/payThings';
import { CUSTOM_COMPONENTS, CUSTOM_TIMELINES } from '../src/custom/registry';
import { keysAt, linesAt, ordersAt, phoneAt, simulate, type PayCmd } from '../src/pay/model';
import { ShortsBackdrop } from '../src/shorts/Backdrop';
import { CAMERA } from '../src/shorts/camera';
import { kineticSizes } from '../src/shorts/words';
import { sizeProblems } from '../src/spec/build';
import { SceneSpecSchema } from '../src/spec/schema';
import { SAFE, TALL, TALL_TEXT } from '../src/theme/tall';

const K1 = 'payment-order-42', K2 = 'payment-order-43';
const cmds: PayCmd[] = [
  { kind: 'pay', at: 100, reply: 'lost' }, { kind: 'timeout', at: 250 }, { kind: 'pay', at: 290, reply: 'none' }, { kind: 'reset', at: 400 },
  { kind: 'request', at: 440, key_at: 500 }, { kind: 'key', at: 460, name: K1 }, { kind: 'pay', at: 540, reply: 'lost' }, { kind: 'timeout', at: 660 }, { kind: 'pay', at: 700, reply: 'ok' },
  { kind: 'timeout', at: 850 }, { kind: 'key', at: 860, name: K2, label: ['new key,', 'same order'] }, { kind: 'pay', at: 900, reply: 'none' }, { kind: 'undo', at: 1020 },
  { kind: 'pay', at: 1100, reply: 'ok' }, { kind: 'pay', at: 1220, reply: 'ok' }, { kind: 'pay', at: 1340, reply: 'ok' },
];
const story: PayRetryProps = {
  take: { start: 0, total: 1700 }, beats: [0, 400, 850],
  events: [...cmds, { kind: 'whatif', at: 850, until: 1060, text: 'What if…' }, { kind: 'word', at: 1070, until: 1450, text: 'IDEMPOTENCY' }, { kind: 'pill', at: 1600, lines: ['Full video:', 'UncodeDev'] }],
  words: [{ lines: [{ text: '1 pizza, $20', at: 0 }], until: 98 }, { lines: [{ text: K1, at: 480, mono: true }], until: 530 }, { lines: [{ text: 'Paid twice', at: 960 }], until: 1010 }],
};
const part = (p: PayRetryProps) => [{ id: 'S01', start: 0, frames: 1700, props: p as unknown as Record<string, unknown> }];

describe('the notebook decides', () => {
  const s = simulate(cmds);
  it('no key: every tap is charged, the second one is extra', () => {
    expect(s.problems).toEqual([]);
    expect(linesAt(s, 399).map((x) => x.extra)).toEqual([false, true]);
    expect(keysAt(s, 399)).toEqual([]);
    expect(linesAt(s, 400)).toEqual([]);
  });
  it('same key: known, nothing goes to the bank, the saved answer arrives', () => {
    const retry = s.attempts[3];
    expect([retry.key, retry.known, retry.land]).toEqual([K1, true, null]);
    expect(linesAt(s, 840)).toHaveLength(1);
    expect(phoneAt(s, 840).is).toBe('paid');
  });
  it('new key: charged again, still one order; undo takes back only that', () => {
    expect([s.attempts[4].key, s.attempts[4].known]).toEqual([K2, false]);
    expect(linesAt(s, 1019).map((x) => [x.key, x.extra])).toEqual([[K1, false], [K2, true]]);
    expect(ordersAt(s, 1019)).toEqual([42]);
    expect(keysAt(s, 1030)).toEqual([K1]);
    expect(linesAt(s, 1030).map((x) => x.key)).toEqual([K1]);
  });
  it('three more tries with the first key: one charge', () => {
    expect(s.attempts.slice(5).every((a) => a.known && a.key === K1)).toBe(true);
    expect(linesAt(s, 1600)).toHaveLength(1);
  });
  it('refuses a tap while the last one is on its way, a way too short to follow, and a waiting request without a key', () => {
    expect(simulate([{ kind: 'pay', at: 10, reply: 'ok' }, { kind: 'pay', at: 40, reply: 'ok' }]).problems[0]).toMatch(/still on its way/);
    expect(simulate([{ kind: 'pay', at: 10, reply: 'none', join: 30, land: 33 }]).problems[0]).toMatch(/too short to follow/);
    expect(simulate([{ kind: 'request', at: 5, key_at: 20 }, { kind: 'pay', at: 60, reply: 'ok' }]).problems[0]).toMatch(/needs the app's key/);
  });
});

describe('the story checks and the take', () => {
  it('pass for the story, fail for wrong claims', () => {
    expect(checkPay(story, { charges: [{ at: 399, count: 2 }, { at: 1019, count: 2 }], keys: [{ at: 399, count: 0 }, { at: 1019, count: 2 }], orders: [{ at: 1019, count: 1 }], book: [{ at: 840, count: 1 }], phone: [{ at: 270, is: 'timeout' }], attempts: [{ at: 1500, from: 1060, count: 3 }] })).toEqual([]);
    expect(checkPay(story, { charges: [{ at: 840, count: 2 }] })[0]).toMatch(/1 charges, expected 2/);
    expect(checkPay(story, { phone: [{ at: 840, is: 'wait' }] })[0]).toMatch(/says "paid"/);
  });
  it('the lines of the rule come one by one, each at its own time', () => {
    const p: PayRetryProps = { ...story, events: [...story.events, { kind: 'rule', at: 1460, until: 1560, lines: [{ text: 'Same attempt', at: 1470 }, { text: 'Same key', at: 1500 }, { text: 'One charge', at: 1530 }] }] };
    expect(checkPay(p, { rule: [{ at: 1465, lines: [] }, { at: 1475, lines: ['Same attempt'] }, { at: 1529, lines: ['Same attempt', 'Same key'] }, { at: 1540, lines: ['Same attempt', 'Same key', 'One charge'] }, { at: 1560, lines: [] }] })).toEqual([]);
    expect(checkPay(p, { rule: [{ at: 1475, lines: ['Same key'] }] })[0]).toMatch(/the rule says "Same attempt", expected "Same key"/);
  });
  it('one take: no problems, sounds in order, words that collide are refused', () => {
    const t = payTake(part(story), 1700);
    expect(t.problems).toEqual([]);
    const f = t.sfx!(part(story)[0]).map((x) => x.frame);
    expect(f.length).toBeGreaterThan(8);
    expect([...f].sort((a, b) => a - b)).toEqual(f);
    expect(payTake(part({ ...story, words: [...story.words, { lines: [{ text: 'Same key', at: 1200 }], until: 1300 }] }), 1700).problems.join()).toMatch(/before the words before it have gone/);
    expect(payWindows(story, 300)).toEqual([{ from: 0, to: 300 }]);
  });
});

describe('the dot can be followed', () => {
  it('goes straight down and never jumps', () => {
    for (const a of simOf(story).attempts) for (let f = a.at - 60; f < a.back; f++) {
      const p = ballAt(a, f), q = ballAt(a, f + 1);
      if (!p || !q) continue;
      expect(q.y - p.y).toBeGreaterThan(-3);
      expect(Math.hypot(q.x - p.x, q.y - p.y)).toBeLessThan(42);
      expect(p.x).toBeLessThanOrEqual(LANE);
    }
  });
  it('a known payment never reaches the bank', () => {
    const a = simOf(story).attempts[3];
    for (let f = a.at; f < a.end; f++) expect(ballAt(a, f)?.y ?? 0).toBeLessThan(SERVICE.y + SERVICE.h);
  });
});

describe('places and sizes', () => {
  it('everything stays in the safe area, also when the camera is closest', () => {
    const z = 1 + CAMERA.push / 2 + CAMERA.punch, x = (v: number) => TALL.w / 2 + (v - TALL.w / 2) * z, y = (v: number) => 950 + (v - 950) * z;
    for (const r of [PHONE, SERVICE, BANK]) { expect(x(r.x)).toBeGreaterThanOrEqual(SAFE.x0); expect(x(r.x + r.w)).toBeLessThanOrEqual(SAFE.x1); expect(y(r.y + r.h)).toBeLessThanOrEqual(SAFE.y1); }
    expect(x(SLOT.cx + 226)).toBeLessThanOrEqual(SAFE.x1 + 1);
    expect(tagAtJoin(K1) + tagWidth(K1) / 2).toBeLessThan(SAFE.x1);
    expect(lineY(1) + 34).toBeLessThan(BANK.y + BANK.h);
    expect(JOIN_Y - 48).toBeGreaterThan(PHONE.y + PHONE.h);
    expect(WORD_BOX.top).toBeGreaterThanOrEqual(SAFE.y0);
    expect(WHATIF.y - WHATIF.half - WHATIF.line / 2).toBeGreaterThanOrEqual(SAFE.y0);
    expect(WHATIF_BOX.top).toBeGreaterThan(WHATIF.y + WHATIF.half + WHATIF.line / 2);
  });
  it('the key fits on one line: large above the phone, at name size in the notebook, with its result', () => {
    expect(kineticSizes([{ text: K1, at: 0, mono: true }], WORD_BOX)[0]).toBeGreaterThanOrEqual(TALL_TEXT.key);
    expect(BOOK_X + tagWidth(K1) + 10).toBeLessThan(RESULT_X - 30);
    for (const t of ['New key?', 'Paid twice']) expect(kineticSizes([{ text: t, at: 0 }], WHATIF_BOX)[0]).toBeGreaterThanOrEqual(TALL_TEXT.key);
    expect(kineticSizes([{ text: 'Same attempt', at: 0 }], RULE_BOXES[0])[0]).toBeGreaterThanOrEqual(TALL_TEXT.key);
  });
  it('the two keys have clearly different colours', () => {
    const rgb = (h: string) => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }, [a, b] = PAY.keys.map(rgb);
    expect(Math.hypot(...a.map((v, i) => v - b[i]))).toBeGreaterThan(200);
  });
});

describe('the component', () => {
  it('is registered, tall only, and its spec is accepted', () => {
    expect(CUSTOM_COMPONENTS.PayRetry && CUSTOM_TIMELINES.PayRetry && ShortsBackdrop).toBeTruthy();
    const spec = SceneSpecSchema.parse({ id: 'S01', type: 'custom', custom: 'PayRetry', captions: 'off', props: { events: [{ kind: 'pay', at: 'tap', reply: 'ok' }] } });
    expect(sizeProblems(spec, true, true)).toEqual([]);
    expect(sizeProblems(spec, false, true)[0]).toMatch(/is drawn for 1080 x 1920/);
    expect(SceneSpecSchema.safeParse({ id: 'S01', type: 'custom', custom: 'PayRetry', captions: 'off', props: { events: [{ kind: 'pay', at: 'tap', reply: 'ok', charge: true }] } }).success).toBe(false);
  });
});

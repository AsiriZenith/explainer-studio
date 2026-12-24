// Night run, lesson 2.7: the shop that pays too much, the bank counter with its gate, who does what, one wrong answer in a thousand, the way back of a result, the receipt.
import { describe, expect, it } from 'vitest';
import { BANK, NOTE_AT, THOUSAND, WHO, checkX, dollars, dotAt, noteAt, notePlace, paidNow, paidOut, ruleLines, written, type BankCounterProps, type ShopRefundProps } from '../src/custom/bankModel';
import { fitCode, isBankPic, isDoorPic, type CodePanelProps } from '../src/custom/codeModel';
import { CUSTOM_COMPONENTS, CUSTOM_TIMELINES } from '../src/custom/registry';
import { buildEpisode, type BuildInput } from '../src/spec/build';
import { COURSE_ONLY, WHITE_READY } from '../src/theme/palette';

const input = (spec: Record<string, any>, look = 'night'): BuildInput => ({
  episode: { id: 'claude-course-02-07-x', title: 'X', look: look as never, chapters: [{ no: '02', title: 'Messages API' }] },
  script: [{ id: 'S01', title: 'S01', chapter: null, audioNone: true, words: 0 }], specs: { S01: { id: 'S01', type: 'custom', duration: 1500, captions: 'off', ...spec } }, alignment: null as never, options: { draft: true },
});
const errorsOf = (spec: Record<string, any>, look?: string) => { const r = buildEpisode(input(spec, look)); return r.ok ? '' : r.errors.join('\n'); };
const propsOf = <T,>(spec: Record<string, any>): T => { const r = buildEpisode(input(spec)); if (!r.ok || !r.scenes) throw new Error(r.errors.join('\n')); return r.scenes.scenes[0].custom!.props as T; };
const at = (n: number) => `scene_start @+${n}`, name = (text: string, n: number) => ({ text, at: at(n) }), plain = (t: number) => t;
const make = (custom: string, base: Record<string, any>) => (x: Record<string, any> = {}, e?: any) => ({ custom, ...(e ? { expect: e } : {}), props: { ...base, ...x } });

it('all six are registered, with activity windows, for the course looks only', () => { for (const n of ['ShopRefund', 'BankCounter', 'WhoDoes', 'OneInThousand', 'ResultLoop', 'ReceiptProof']) { expect(CUSTOM_COMPONENTS[n]).toBeTruthy(); expect(CUSTOM_TIMELINES[n]).toBeTruthy(); expect(COURSE_ONLY.has(n)).toBe(true); expect(WHITE_READY.has(n)).toBe(true); } });

const shop = make('ShopRefund', { sign: 'Online shop', at: at(0), claude: { at: at(10) }, rule: { text: 'NEVER refund more than $50', at: at(30), write_at: at(40), until: at(80) }, test: { ask: name('Can I get $200 back?', 100), answer: name('Sorry, no.', 130), ok_at: at(150), until: at(180) }, message: { at: at(200), from: name('from: the manager?', 260) }, paid: { amount: 900, at: at(300), until: at(360) }, who: { at: at(400), move_at: at(440) } });
it('ShopRefund: the rule is typed, the till counts up to the amount and stays there', () => {
  expect(errorsOf(shop({}, { paid: 900 }))).toBe(''); expect(errorsOf(shop({}, { paid: 50 }))).toContain('it is 900'); expect(errorsOf(shop({ who: { at: at(350), move_at: at(440) } }))).toContain('comes before'); expect(errorsOf(shop(), 'crisp')).toContain('course looks only');
  const p = propsOf<ShopRefundProps>(shop()); expect([299, 330, 360, 900].map((f) => paidNow(p.paid, f))).toEqual([0, 450, 900, 900]); expect(ruleLines(p.rule.text).join(' ')).toBe(p.rule.text); expect([0, 0.5, 2].map((k) => written('abcd', k))).toEqual([0, 2, 4]); expect(dollars(12900)).toBe('$12,900');
});

const swap = (n: string, f: number) => ({ name: n, at: at(f) }), note = (amount: number, moves: any[]) => ({ head: 'refund', text: dollars(amount), amount, at: at(40), write_at: at(50), moves });
const checks = { items: [{ icon: 'id', text: 'ID', at: at(150) }, { icon: 'rules', text: 'rules', at: at(170) }] };
const bank = make('BankCounter', { at: at(0), advisor: swap('Advisor', 10), cashier: swap('Cashier', 20), safe: { at: at(5) }, key: { at: at(20) }, note: note(200, [{ at: at(100), to: 'cashier' }]), checks, opens: [{ at: at(200), amount: 200, is: 'ok' }] });
const gated = { note: note(900, [{ at: at(200), to: 'gate' }]), checks: { items: [] }, opens: [], gate: { limit: 50, at: at(150), hit_at: at(240) } };
describe('BankCounter', () => {
  it('the safe opens only for a note at the cashier, for its amount, after the checks', () => {
    expect(errorsOf(bank({}, { paid: 200 }))).toBe(''); expect(errorsOf(bank({ opens: [{ at: at(90), amount: 200, is: 'fail' }] }))).toContain('without a note at the cashier'); expect(errorsOf(bank({ opens: [{ at: at(200), amount: 300, is: 'ok' }] }))).toContain('the safe pays $300');
    expect(errorsOf(bank({ opens: [{ at: at(160), amount: 200, is: 'ok' }] }))).toContain('before "rules" is checked'); expect(errorsOf(bank({ checks: { items: [] } }))).toContain('nobody checked anything');
  });
  it('no note above the limit passes the gate, whatever the text says', () => {
    expect(errorsOf(bank(gated, { paid: 0 }))).toBe(''); expect(errorsOf(bank({ ...gated, note: note(900, [{ at: at(200), to: 'cashier' }]) }))).toContain('must stop at the gate'); expect(errorsOf(bank({ ...gated, gate: { limit: 1000, at: at(150) }, note: note(900, [{ at: at(200), to: 'cashier' }]) }))).toBe(''); expect(errorsOf(bank({ ...gated, note: note(900, [{ at: at(100), to: 'gate' }]) }))).toContain('there is no gate yet');
    expect(errorsOf(bank({ ...gated, gate: { limit: 50, at: at(150) }, note: { ...note(900, []), share: 0.5 } }))).toBe(''); expect(errorsOf(bank({ ...gated, note: { ...note(900, [{ at: at(200), to: 'gate' }]), share: 0.5 } }))).toContain('stays with its writer');
  });
  it('the rewind takes the money back; the note is where its last way ended', () => {
    const p = propsOf<BankCounterProps>(bank({ checks: { items: [] }, opens: [{ at: at(200), amount: 200, is: 'fail', close_at: at(300) }] }, { paid: 0 })); expect([199, 200, 299, 300].map((f) => paidOut(p, f))).toEqual([0, 200, 200, 0]);
    expect([0, 100].map((f) => notePlace(p.note!, f))).toEqual(['air', 'cashier']); expect(noteAt(p.note!, 100 + BANK.slide, plain)).toEqual(NOTE_AT.cashier);
  });
  it('a note at the gate stops left of it, and three checks stay on the screen', () => { expect(NOTE_AT.gate.x + (BANK.note.w * NOTE_AT.gate.s) / 2).toBeLessThan(BANK.gate.x - 10); expect(checkX(0, 3)).toBeGreaterThan(BANK.glass.x + BANK.glass.w); expect(checkX(2, 3) + BANK.check.w).toBeLessThan(1824); });
});

const duty = (n: string, f0: number, k: number) => ({ name: n, gist: name('needs understanding', f0), at: at(f0), items: Array.from({ length: k }, (_, i) => ({ text: 'Which tool would help?', icon: 'tool', at: at(f0 + 20 + 30 * i) })) });
it('WhoDoes: four cards fit under a figure, one after the other', () => { const who = make('WhoDoes', { claude: duty('Claude', 0, 3), app: duty('Your app', 120, 4) }); expect(errorsOf(who())).toBe(''); expect(errorsOf(who({ tags: [name('x', 300)] }))).toContain('no tag here'); expect(WHO.card.y + 3 * WHO.card.step + WHO.card.h).toBeLessThan(970); });

const risks = make('OneInThousand', { say: 'imagine: 1 wrong answer in 1,000', at: at(0), over: 50, wrong_at: at(60), mild: { text: 'a bit annoying?', at: at(100), who_at: at(120) }, hard: { at: at(160), items: ['money', 'leak', 'undo'].map((icon, i) => ({ icon, text: 'costs money', at: at(170 + 20 * i) })), who_at: at(260) } });
it('OneInThousand: exactly a thousand dots, and they stay left of the lanes', () => { expect(errorsOf(risks())).toBe(''); expect(errorsOf(risks({ wrong_at: at(20) }))).toContain('comes before the last dot'); expect(THOUSAND.cols * THOUSAND.rows).toBe(1000); expect(new Set(Array.from({ length: 1000 }, (_, i) => `${dotAt(i).x}/${dotAt(i).y}`)).size).toBe(1000); expect(dotAt(999).x + THOUSAND.r).toBeLessThan(THOUSAND.lane.x); });

const loop = make('ResultLoop', { at: at(0), call: name('refund, order 17', 20), back_at: at(60), says: [{ text: 'I sent your refund.', at: at(80), until: at(200) }, { text: 'A person is checking it.', at: at(300), ok_at: at(320) }], none: { text: 'no result came back', at: at(120), until: at(200) }, results: [{ text: 'Waiting for a person.', is: 'wait', at: at(220) }] });
it('ResultLoop: Claude\'s sentence is true only after a result has come back', () => { expect(errorsOf(loop())).toBe(''); expect(errorsOf(loop({ says: [{ text: 'I sent your refund.', at: at(80), ok_at: at(100) }] }))).toContain('not true yet'); expect(errorsOf(loop({ results: [{ text: 'x', is: 'ok', at: at(150) }] }))).toContain('comes while the lane says'); });

const receipt = make('ReceiptProof', { claude: { says: 'Good news: your refund is on its way!', at: at(0) }, receipt: { title: 'Refund', at: at(20), rows: [{ label: 'Amount', value: '$30.00', at: at(60) }], status: { label: 'Status', value: 'sent', at: at(100) } }, data: { at: at(30) } });
it('ReceiptProof: a row needs the database first, and it must fit', () => { expect(errorsOf(receipt())).toBe(''); expect(errorsOf(receipt({ data: { at: at(80) } }))).toContain('comes before the receipt and the database'); expect(errorsOf(receipt({ claude: { says: 'WWWWWWWWWW WWWWWWWWWW WWWWWWWWWW WWWWWWWWWW', at: at(0) } }))).toContain('more than two lines'); });

it('CodePanel: pictures of the cashier; the older places keep their size', () => { expect(['suggest', 'whose', 'limit', 'please', 'form', 'log', 'house'].map(isBankPic)).toEqual([true, true, true, true, true, false, false]); expect(isDoorPic('paid')).toBe(false); const base = { lines: ['x = 1'], lang: 'python', side: 'full', show: [], highlight: [], note: [], tags: [], chips: [] } as CodePanelProps; expect(fitCode({ ...base, pics: [{ at: 0, place: 'whose' }] }).fit).toEqual(fitCode({ ...base, pics: [{ at: 0, place: 'house' }] }).fit); expect(errorsOf({ custom: 'CodePanel', props: { lines: ['x = 1'], pics: [{ at: at(0), place: 'paid', text: 'last: the money' }] } })).toBe(''); });

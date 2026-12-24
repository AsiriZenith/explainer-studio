// Lesson 2.8: settings, secrets and CI. A key in a public file, a house and its key, a photo album that keeps every version, a changed lock, three boxes, where a program gets its key, a robot that tests.
// No React. What a picture may show (is the key on this page? is this copy still worth something?) is computed here.
import { interWidth, monoWidth, wrapInter } from '../theme/textWidth';
import { bandProblems, type MemoryTag, type NameChip } from './flowShared';
import type { Swap } from './hotelModel';
import type { ActivityWindow } from './timeline';

type Band = { tags: MemoryTag[]; chips: NameChip[] };
export type TextAtK = { text: string; at: number };
/** what stands on the screen instead of a key: never something that looks like a real one */
export const MASKED = 'sk-ant-…';
export const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
export const fits = (out: string[], t: string, size: number, max: number, where: string) => { if (interWidth(t, size, 700) > max) out.push(`"${t}" does not fit ${where}: shorten it`); };
export const mono = (out: string[], t: string, size: number, max: number, where: string) => { if (monoWidth(t, size) > max) out.push(`"${t}" does not fit ${where}: shorten it`); };
export const order = (out: string[], who: string, xs: Array<[string, number | undefined]>) => { const s = xs.filter((x): x is [string, number] => x[1] !== undefined); s.slice(1).forEach(([n, a], i) => { if (a < s[i][1]) out.push(`${who}: ${n} (f${a}) comes before ${s[i][0]} (f${s[i][1]})`); }); };
/** every frame number in the resolved props starts something that moves for about `len` frames */
export const frameWindows = (p: object, len = 24): ActivityWindow[] => {
  const out: ActivityWindow[] = [{ from: 0, to: 20 }];
  const walk = (v: unknown, key: string): void => {
    if (typeof v === 'number') { if (key === 'at' || key === 'until' || key === 'pulses' || key === 'sends' || key === 'asks' || key === 'bots' || key === 'mails' || key === 'checks' || key.endsWith('At')) out.push({ from: v, to: v + (key === 'pulses' || key === 'sends' || key === 'asks' || key === 'mails' ? 40 : len) }); return; }
    if (Array.isArray(v)) { v.forEach((x) => walk(x, key)); return; }
    if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) walk(x, k);
  };
  walk(p, ''); return out;
};
/** a key that somebody shows on a picture must be hidden: no text may look like a real key */
const secretText = (out: string[], t: string) => { if (/sk-ant-[A-Za-z0-9]/.test(t)) out.push(`"${t}" looks like a real key: write ${MASKED}`); };

// ── KeyLeak ──────────────────────────────────────────────────────────────────────────────────────────────
export type KeyLeakProps = Band & {
  day: Swap; who: { at: number; oopsAt: number; bedAt: number; backAt: number }; file: { name: string; at: number; pasteAt: number; worksAt: number; cutAt: number };
  page: { name: string; at: number; sends: number[]; lookAt: number }; gone: { text: string; at: number }; message: TextAtK; meter: { name: string; limit: string; at: number; fillAt: number; fullAt: number }; thief: { at: number }; ask: { at: number };
};
export const LEAK = { window: { x: 96, y: 160, w: 440, h: 256 }, note: { x: 96, y: 432, w: 440, h: 92, size: 40 }, ben: { x: 316, y: 640, s: 0.86 }, laptop: 0.7, desk: 870, file: { x: 590, y: 160, w: 640, h: 700, size: 40, row: 66 }, page: { x: 1290, y: 160, w: 534, h: 700, size: 42 }, tube: { x: 1462, top: 330, base: 806, w: 150 }, fly: 34 } as const;
/** is the key in the file that the public page shows at frame f? A page shows the file as it was when it was sent. */
export const pageHasKey = (p: Pick<KeyLeakProps, 'file' | 'page'>, f: number): boolean => { const last = p.page.sends.filter((a) => f >= a + LEAK.fly).pop(); return last !== undefined && last >= p.file.pasteAt && last < p.file.cutAt; };
export const leakProblems = (p: KeyLeakProps, expect?: { public?: boolean[] }): string[] => {
  const out: string[] = []; fits(out, p.message.text, LEAK.note.size, LEAK.note.w - 110, 'in the message'); fits(out, p.page.name, LEAK.page.size, 380, 'on the page'); fits(out, p.gone.text, 48, 420, 'under the file'); fits(out, p.day.name, 40, 400, 'under the window'); mono(out, p.file.name, 38, 380, 'on the file');
  order(out, 'KeyLeak', [['the file', p.file.at], ['the key', p.file.pasteAt], ['the first ✓', p.file.worksAt], ['the page', p.page.at], ['the first push', p.page.sends[0]], ['the shock', p.who.oopsAt], ['the deleted line', p.file.cutAt], ['the second push', p.page.sends[1]], ['the bed', p.who.bedAt], ['the look at the page', p.page.lookAt], ['the way back', p.who.backAt], ['the message', p.message.at], ['the full meter', p.meter.fullAt], ['the thief', p.thief.at], ['the question', p.ask.at]]);
  const seen = p.page.sends.map((a) => pageHasKey(p, a + LEAK.fly)); if (expect?.public && expect.public.join() !== seen.join()) out.push(`expect public: ${expect.public.join(', ')}, it is ${seen.join(', ')}`);
  return [...out, ...bandProblems('KeyLeak', p.tags, p.chips)];
};
export const leakWindows = (p: KeyLeakProps): ActivityWindow[] => [...frameWindows(p), { from: p.file.at, to: p.file.pasteAt }];
/** 0..1: how full the meter is; it is full exactly at `fullAt` */
export const spentAt = (m: KeyLeakProps['meter'], f: number) => clamp01((f - m.fillAt) / Math.max(1, m.fullAt - m.fillAt));

// ── HouseKey ─────────────────────────────────────────────────────────────────────────────────────────────
export type HouseKeyProps = Band & { key: { name: string; at: number }; house: { at: number; /** a dotted line shows that the key fits this door */ fitsAt?: number }; tag: { text: string; at: number }; stranger: { at: number; takeAt: number; walkAt: number; inAt: number }; bill: { name: string; at: number; pulses: number[] } };
export const HOUSE = { x: 1130, base: 862, s: 0.98, key: { x: 330, y: 330, s: 2.1 }, name: { x: 330, y: 556, size: 60 }, stranger: { x: 300, s: 0.8 }, bill: { x: 170, y: 196, w: 400, h: 560, size: 60 }, walk: 62 } as const;
export const houseProblems = (p: HouseKeyProps): string[] => { const out: string[] = []; fits(out, p.key.name, HOUSE.name.size, 440, 'under the key'); fits(out, p.tag.text, 40, 190, 'on the tag'); fits(out, p.bill.name, HOUSE.bill.size, HOUSE.bill.w - 40, 'on the bill'); order(out, 'HouseKey', [['the key', p.key.at], ['the dotted line', p.house.fitsAt], ['its tag', p.tag.at], ['the stranger', p.stranger.at], ['the key in the hand', p.stranger.takeAt], ['the way', p.stranger.walkAt], ['the open door', p.stranger.inAt], ['the bill', p.bill.at]]); return [...out, ...bandProblems('HouseKey', p.tags, p.chips)]; };

// ── PhotoAlbum ───────────────────────────────────────────────────────────────────────────────────────────
export type AlbumPage = { caption: string; /** is the key on this picture? */ key: boolean; /** the page turns over the one before */ turnAt?: number; at: number };
export type PhotoAlbumProps = Band & { file: { name: string; at: number }; name: Swap; pages: AlbumPage[]; /** the place where the key was, on the newest picture */ emptyAt: number; /** the newest page turns back */ backAt: number; foundAt: number; bots: number[]; copyAt: number };
export const ALBUM = { x: 700, y: 158, w: 1124, h: 640, page: { x: 772, y: 186, w: 1016, h: 584 }, photo: { dx: 48, dy: 34, w: 920, h: 440 }, caption: 46, name: { x: 1262, y: 836, size: 50 }, file: { x: 96, y: 432, w: 470, h: 390, size: 36, row: 56 }, camera: { x: 330, y: 288 }, turn: 24, fly: 18, bots: [{ x: 300, y: 300, s: 1.2 }, { x: 160, y: 560, s: 0.9 }, { x: 456, y: 610, s: 0.9 }] } as const;
/** the page on top at frame f; the pages before it are still there */
export const topPage = (p: Pick<PhotoAlbumProps, 'pages' | 'backAt'>, f: number): number => { const i = p.pages.reduce((b, x, j) => (f >= (x.turnAt ?? 0) ? j : b), 0); return f >= p.backAt ? Math.max(0, i - 1) : i; };
export const albumProblems = (p: PhotoAlbumProps, expect?: { key?: boolean[] }): string[] => {
  const out: string[] = [], n = p.pages.length - 1, old = p.pages[topPage(p, p.foundAt)]; fits(out, p.name.name, ALBUM.name.size, 700, 'under the album'); for (const g of p.pages) fits(out, g.caption, ALBUM.caption, 600, 'under its picture'); mono(out, p.file.name, 34, 300, 'on the file');
  if (n < 1) out.push('an album needs two pages: the old one and the new one'); if (p.pages[n]?.key) out.push('the key is still on the newest picture: then nothing was deleted'); if (!old?.key) out.push(`the key is found on "${old?.caption}", but it is not on that picture`); if (p.bots.length > 3) out.push('three programs at most');
  p.pages.forEach((g, i) => { if (i && g.turnAt === undefined) out.push(`"${g.caption}" needs turn_at`); if (g.turnAt !== undefined && g.at < g.turnAt + ALBUM.turn - 6) out.push(`the picture "${g.caption}" comes before its page is there`); });
  order(out, 'PhotoAlbum', [['the album', p.name.at], ...p.pages.map((g): [string, number] => [`"${g.caption}"`, g.at]), ['the empty place', p.emptyAt], ['the page back', p.backAt], ['the find', p.foundAt], ...p.bots.map((a, i): [string, number] => [`program ${i + 1}`, a]), ['the copy', p.copyAt]]);
  const keys = p.pages.map((g) => g.key); if (expect?.key && expect.key.join() !== keys.join()) out.push(`expect key: ${expect.key.join(', ')}, it is ${keys.join(', ')}`); return [...out, ...bandProblems('PhotoAlbum', p.tags, p.chips)];
};

// ── ChangeLock ───────────────────────────────────────────────────────────────────────────────────────────
export type ChangeLockProps = Band & {
  tries: Array<{ what: 'file' | 'album'; text: string; at: number; noAt: number }>; copies: { at: number; count: number; /** they turn grey, one after the other */ deadAt: number }; door: { at: number; outAt: number; inAt: number };
  console: { name: string; at: number; old: { name: string; offAt: number }; fresh: { name: string; at: number; goAt: number }; safe: { name: string; at: number } }; order: { first: TextAtK; then: TextAtK }; date: { text: string; days: number; at: number; runAt: number; endAt: number; forgottenAt: number };
};
export const LOCK = { left: { x: 96, w: 640 }, right: { x: 800, w: 1024, y: 160, h: 704 }, tries: { h: 326, gap: 40, size: 60 }, door: { x: 1312, y: 160, w: 460, h: 704 }, row: { y: 280, h: 140, gap: 22, name: 50, key: 40 }, date: { y: 610, h: 236, size: 52 }, safe: { x: 206, y: 330, w: 420, h: 480 }, order: { y: 626, h: 100, size: 48, gap: 16 }, fly: 40 } as const;
/** where the copies lie, in the left field: fixed places, never on top of each other */
export const copyAt = (i: number) => ({ x: [250, 566, 402, 180, 640, 330, 520, 204, 660][i % 9], y: [250, 224, 366, 420, 410, 530, 566, 660, 706][i % 9], turn: [-24, 16, 40, 8, -34, -8, 22, 30, -12][i % 9] });
/** copies that still open the door at frame f: all until the key is disabled, then none */
export const liveCopies = (p: Pick<ChangeLockProps, 'copies' | 'console'>, f: number) => (f < p.console.old.offAt ? p.copies.count : 0);
/** days that are left on the new key */
export const daysLeft = (d: ChangeLockProps['date'], f: number) => Math.ceil(d.days * (1 - clamp01((f - d.runAt) / Math.max(1, d.endAt - d.runAt))));
export const lockProblems = (p: ChangeLockProps, expect?: { copies_left?: number }): string[] => {
  const out: string[] = [], C = p.console; for (const t of p.tries) fits(out, t.text, LOCK.tries.size, 620, 'on its card'); fits(out, C.safe.name, 44, LOCK.safe.w - 60, 'on the safe'); for (const n of [C.old.name, C.fresh.name]) fits(out, n, LOCK.row.name, 330, 'in its row'); fits(out, `${p.date.text} ${p.date.days} days`, LOCK.date.size, 620, 'beside the calendar'); if (p.copies.count > 9) out.push('nine copies at most'); for (const t of [p.order.first.text, p.order.then.text]) fits(out, t, LOCK.order.size, 780, 'in the order');
  order(out, 'ChangeLock', [...p.tries.flatMap((t): Array<[string, number]> => [[`"${t.text}"`, t.at], ['its ✗', t.noAt]]), ['the copies', p.copies.at], ['the door', p.door.at], ['the old lock', p.door.outAt], ['the new lock', p.door.inAt], ['the Console', C.at], ['the disabled key', C.old.offAt], ['the grey copies', p.copies.deadAt], ['the new key', C.fresh.at], ['the safe', C.safe.at], ['its way', C.fresh.goAt], ['"first"', p.order.first.at], ['"then"', p.order.then.at], ['the date', p.date.at], ['the forgotten copy', p.date.forgottenAt], ['its last day', p.date.endAt]]);
  const left = liveCopies(p, Infinity); if (expect?.copies_left !== undefined && expect.copies_left !== left) out.push(`expect copies_left: ${expect.copies_left}, it is ${left}`); return [...out, ...bandProblems('ChangeLock', p.tags, p.chips)];
};

// ── ThreeBoxes ───────────────────────────────────────────────────────────────────────────────────────────
export type BoxKind = 'code' | 'setting' | 'secret';
export type BoxItem = { kind: BoxKind; /** the box it goes to; the build compares it with its kind */ box: BoxKind; text: string; icon?: 'key' | 'password'; at: number; then?: TextAtK };
export type ThreeBoxesProps = Band & {
  boxes: Array<{ kind: BoxKind; name: string; at: number; gist: TextAtK; pulses: number[] }>; items: BoxItem[]; /** the settings change from place to place */ places: Array<{ name: string; at: number; /** the value of a setting in this place, for example URL=test.shop */ sets?: string }>; seenAt: number; lockAt: number;
  never: Array<{ name: string; at: number }>; phone: { at: number; openAt: number; fallAt: number; user: string };
};
export const BOXES = { x: [96, 686, 1276], w: 548, front: { y: 646, h: 222 }, back: 336, name: 58, gist: 38, tile: { h: 88, step: 98, y: 346, size: 40, w: 452 }, top: { y: 156, h: 136, size: 42 }, place: { w: 172, gap: 16, size: 34 }, fly: 24, never: { y: 330, h: 320, size: 56 }, phone: { x: 560, y: 166, w: 360, h: 690 }, user: { x: 1360, s: 0.92 } } as const;
/** what stands on a setting card at frame f: the last place that sets it wins */
export const placed = (places: ThreeBoxesProps['places'], text: string, f: number): string => places.reduce((v, q) => (q.sets && f >= q.at && q.sets.split('=')[0] === text.split('=')[0] ? q.sets : v), text);
/** the key looks for its place over the three boxes until the first box lights up */
export const boxWindows = (p: ThreeBoxesProps): ActivityWindow[] => [...frameWindows(p), { from: 0, to: p.boxes[0]?.at ?? 0 }];
export const boxProblems = (p: ThreeBoxesProps): string[] => {
  const out: string[] = []; if (p.boxes.length !== 3) out.push('three boxes, please'); if (p.places.length > 3 || p.never.length > 3) out.push('three places at most'); for (const b of p.boxes) { fits(out, b.name, BOXES.name, 400, 'on its box'); fits(out, b.gist.text, BOXES.gist, BOXES.w - 50, 'on its box'); }
  for (const x of p.items) { if (x.kind !== x.box) out.push(`"${x.text}" is a ${x.kind}: it must not go into the box "${x.box}"`); for (const t of [x.text, x.then?.text]) if (t) { mono(out, t, BOXES.tile.size, BOXES.tile.w - (x.icon ? 110 : 40), 'on its card'); secretText(out, t); } const b = p.boxes.find((q) => q.kind === x.box); if (b && x.at < b.at) out.push(`"${x.text}" comes before its box`); }
  for (const k of ['code', 'setting', 'secret'] as const) if (p.items.filter((x) => x.box === k).length > 3) out.push(`three things in one box at most (${k})`); for (const n of p.never) fits(out, n.name, BOXES.never.size, BOXES.w - 50, 'on its card'); for (const n of p.places) if (n.sets) { mono(out, n.sets, BOXES.tile.size, BOXES.tile.w - 40, 'on its card'); secretText(out, n.sets); if (!p.items.some((x) => x.box === 'setting' && x.text.split('=')[0] === n.sets!.split('=')[0])) out.push(`"${n.sets}": there is no such setting in the box`); } for (const n of p.places) fits(out, n.name, BOXES.place.size, BOXES.place.w - 16, 'on its card');
  order(out, 'ThreeBoxes', [...p.boxes.map((b): [string, number] => [b.name, b.at]), ['the lock', p.lockAt], ...p.never.map((n): [string, number] => [`"${n.name}"`, n.at]), ['the phone', p.phone.at], ['the open phone', p.phone.openAt], ['the key that falls out', p.phone.fallAt]]); return [...out, ...bandProblems('ThreeBoxes', p.tags, p.chips)];
};

// ── KeySources ───────────────────────────────────────────────────────────────────────────────────────────
export type KeySourcesProps = Band & {
  program: { name: string; at: number; asks: number[] }; variable: { name: string; text: string; at: number }; env: { name: string; at: number; giveAt: number; note: string }; ignore: { name: string; at: number; lineAt: number }; photo: { at: number; files: string[]; okAt: number }; server: { name: string; at: number; safe: string; giveAt: number };
};
export const SOURCE = { area: { x: 96, y: 160, w: 800, h: 700 }, file: { x: 176, y: 236, w: 640, h: 360, size: 38, row: 58 }, slot: { x: 176, y: 652, w: 640, h: 116, size: 44 }, name: { y: 812, size: 46 }, laptop: { x: 960, y: 170, w: 864, h: 600 }, card: { w: 372, h: 330, size: 38 }, photo: { x: 1392, y: 430, w: 700, h: 470 }, server: { x: 960, y: 170, w: 330, h: 690 }, safe: { x: 1370, y: 340, w: 454, h: 520 }, fly: 38 } as const;
export const sourceProblems = (p: KeySourcesProps): string[] => {
  const out: string[] = []; mono(out, p.program.name, 38, 420, 'on the program'); mono(out, p.variable.text, SOURCE.slot.size, SOURCE.slot.w - 150, 'in the variable'); fits(out, p.variable.name, SOURCE.name.size, 700, 'under the variable'); for (const t of [p.env.name, p.ignore.name]) mono(out, t, SOURCE.card.size, 260, 'on its file'); fits(out, p.env.note, 36, SOURCE.card.w, 'under its file'); fits(out, p.server.safe, 44, SOURCE.safe.w - 50, 'on the safe'); fits(out, p.server.name, 44, 320, 'on the server');
  if (p.photo.files.some((x) => x === p.env.name)) out.push(`"${p.env.name}" is on the ignore list: it cannot be on the picture`); if (!p.photo.files.length || p.photo.files.length > 3) out.push('one to three files on the picture'); for (const x of p.photo.files) mono(out, x, 42, 440, 'on the picture');
  order(out, 'KeySources', [['the program', p.program.at], ['the variable', p.variable.at], ['its file', p.env.at], ['the key', p.env.giveAt], ['the ignore list', p.ignore.at], ['its line', p.ignore.lineAt], ['the picture', p.photo.at], ['its ✓', p.photo.okAt], ['the server', p.server.at], ['its key', p.server.giveAt]]); return [...out, ...bandProblems('KeySources', p.tags, p.chips)];
};

// ── CiRobot ──────────────────────────────────────────────────────────────────────────────────────────────
export type CiRobotProps = Band & { robot: { name: string; at: number; long: TextAtK; pulses: number[] }; asks: TextAtK & { until: number }; belt: { at: number; every: number }; sheet: { name: string; at: number; lines: string[]; /** the last line first holds the key itself (wrong), then only its name */ raw: string; badAt: number; photoAt: number; nameAt: number }; safe: { name: string; at: number; /** the key moves from the instructions into the safe */ fillAt: number; giveAt: number } };
export const CI = { robot: { x: 346, y: 420, s: 1.06 }, name: { y: 818, size: 54 }, long: 40, belt: { x: 96, y: 860, w: 1160 }, sheet: { x: 654, y: 160, w: 1170, h: 292, size: 34, row: 58, head: 76, pad: 24 }, safe: { x: 1390, y: 492, w: 434, h: 380 }, card: { w: 150, h: 128, y: 730, stop: 760, end: 1180 }, fly: 44 } as const;
export const ciProblems = (p: CiRobotProps): string[] => {
  const out: string[] = []; fits(out, p.robot.long.text, CI.long, 540, 'under the robot'); fits(out, p.asks.text, 48, 220, 'in the bubble'); fits(out, p.safe.name, 44, CI.safe.w - 50, 'on the safe'); if (p.sheet.lines.length !== 3) out.push('three lines of instructions fit'); for (const l of [...p.sheet.lines, p.sheet.raw]) { mono(out, l, CI.sheet.size, CI.sheet.w - 2 * CI.sheet.pad, 'in the instructions'); secretText(out, l); } if (!/\$\{\{ *secrets\./.test(p.sheet.lines.at(-1) ?? '')) out.push('the last line must take the key from the safe: ${{ secrets.NAME }}'); if (p.belt.every < 40) out.push('the belt is too fast');
  order(out, 'CiRobot', [['the robot', p.robot.at], ['the belt', p.belt.at], ['the instructions', p.sheet.at], ['the key in them', p.sheet.badAt], ['the picture', p.sheet.photoAt], ['the safe', p.safe.at], ['the key in the safe', p.safe.fillAt], ['the name', p.sheet.nameAt], ['the key', p.safe.giveAt]]); return [...out, ...bandProblems('CiRobot', p.tags, p.chips)];
};
export const ciWindows = (p: CiRobotProps): ActivityWindow[] => [...frameWindows(p), { from: p.belt.at, to: p.sheet.at }];

// ── RobotPass ────────────────────────────────────────────────────────────────────────────────────────────
export type GainIcon = 'free' | 'fast' | 'same';
export type RobotPassProps = Band & { robot: { name: string; at: number }; key: { at: number; goneAt: number }; desk: { name: string; at: number }; id: { text: string; at: number }; pass: { text: string; valid: string; at: number; runAt: number; endAt: number }; tests: { at: number; claude: string; restAt: number }; saved: TextAtK; gains: Array<{ icon: GainIcon; text: string; at: number }> };
export const PASS = { robot: { x: 330, y: 440, s: 1.12 }, name: { y: 826, size: 52 }, desk: { x: 1500, y: 440, s: 1 }, badge: { x: 930, y: 486, w: 420, h: 520, size: 60, small: 40 }, claude: { x: 1618, y: 400, s: 0.96 }, saved: { x: 1032, y: 330, w: 520, h: 270, size: 52 }, gain: { x: 620, y: 540, w: 260, gap: 18, h: 250, size: 42 }, fly: 32 } as const;
/** 0..1: how much time the pass still has */
export const passLeft = (p: RobotPassProps['pass'], f: number) => 1 - clamp01((f - p.runAt) / Math.max(1, p.endAt - p.runAt));
export const passProblems = (p: RobotPassProps): string[] => {
  const out: string[] = []; fits(out, p.pass.text, PASS.badge.size, PASS.badge.w - 50, 'on the pass'); if (wrapInter(p.pass.valid, PASS.badge.small, PASS.badge.w - 110, 700).length > 2) out.push(`"${p.pass.valid}" needs more than two lines on the pass`); fits(out, p.id.text, 44, 200, 'on the ID'); fits(out, p.saved.text, PASS.saved.size, PASS.saved.w - 60, 'on the saved reply'); if (p.gains.length !== 3) out.push('three gains, please'); for (const g of p.gains) fits(out, g.text, PASS.gain.size, PASS.gain.w - 20, 'on its card');
  order(out, 'RobotPass', [['the robot', p.robot.at], ['the key', p.key.at], ['its end', p.key.goneAt], ['the desk', p.desk.at], ['the ID', p.id.at], ['the pass', p.pass.at], ['its clock', p.pass.runAt], ['its end', p.pass.endAt], ['the tests', p.tests.at], ['the rest', p.tests.restAt], ['the saved reply', p.saved.at], ...p.gains.map((g): [string, number] => [`"${g.text}"`, g.at])]); return [...out, ...bandProblems('RobotPass', p.tags, p.chips)];
};
export const passWindows = (p: RobotPassProps): ActivityWindow[] => [...frameWindows(p), { from: p.pass.runAt, to: p.pass.endAt }];

// ── CalmFriday ────────────────────────────────────────────────────────────────────────────────────────────
export type CalmFridayProps = Band & { day: { name: string; at: number }; file: { name: string; line: string; at: number; okAt: number }; safe: { name: string; at: number; keyAt: number }; date: { text: string; at: number }; cupAt: number };
export const calmProblems = (p: CalmFridayProps): string[] => { const out: string[] = []; secretText(out, p.file.line); mono(out, p.file.line, 34, LEAK.file.w - 60, 'in the file'); fits(out, p.safe.name, 44, LEAK.page.w - 90, 'on the safe'); fits(out, p.date.text, 42, 250, 'beside the calendar'); order(out, 'CalmFriday', [['the key', p.safe.keyAt], ['the file', p.file.okAt], ['the date', p.date.at], ['the tea', p.cupAt]]); return [...out, ...bandProblems('CalmFriday', p.tags, p.chips)]; };

// Lesson 2.5: images, PDFs and files. A mosaic, tiles over a picture, a receipt that gets too small, three roads into a request, a page that is read twice, a coat check for files.
// No React. Every number of tiles, pixels and tokens is computed here.
import { interWidth, monoWidth, wrapInter } from '../theme/textWidth';
import { bandProblems, type MemoryTag, type NameChip } from './flowShared';
import type { Hair, Tone } from './hotelModel';
import { canPrint, tilesOf, visualTokens } from './pictureArt';
import type { ActivityWindow } from './timeline';

type Band = { tags: MemoryTag[]; chips: NameChip[] };
export type TextAtF = { text: string; at: number };
const w = (from: number, len = 20): ActivityWindow => ({ from, to: from + len });
const opt = (...xs: Array<number | undefined>): ActivityWindow[] => xs.flatMap((a) => (a === undefined ? [] : [w(a)]));
const band = (p: Band): ActivityWindow[] => [...p.tags.map((t) => w(t.at, 34)), ...p.chips.map((c) => w(c.at, 14))];
const clamp = (t: number) => Math.min(1, Math.max(0, t));
const fits = (out: string[], t: string, size: number, max: number, where: string, mono = false) => { if ((mono ? monoWidth(t, size) : interWidth(t, size, 700)) > max) out.push(`"${t}" does not fit ${where}: shorten it`); };
const order = (out: string[], who: string, xs: Array<[string, number | undefined]>) => { const s = xs.filter((x): x is [string, number] => x[1] !== undefined); s.slice(1).forEach(([n, a], i) => { if (a < s[i][1]) out.push(`${who}: ${n} (f${a}) comes before ${s[i][0]} (f${s[i][1]})`); }); };
export const thousands = (n: number) => Math.round(n).toLocaleString('en-US');

export type PictureName = 'receipt' | 'letter' | 'face';
export type Picture = { art: PictureName; /** what stands on the receipt */ total: string; /** the shop's sign on it */ head?: string };
const pictureProblems = (out: string[], p: Picture) => { if (p.head && (!canPrint(p.head) || p.head.length > 7)) out.push(`the receipt cannot print "${p.head}"`); if (p.art === 'receipt' && !canPrint(p.total)) out.push(`the receipt can print digits and a point, not "${p.total}"`); };

// ── MosaicFloor ──────────────────────────────────────────────────────────────────────────────────────────
export type MosaicFloorProps = Band & { picture: Picture; many: { n: number; at: number; name: TextAtF }; closeAt: number; /** a ring around the smallest detail */ detail?: { at: number; until: number }; few: { n: number; at: number; name: TextAtF } };
export const MOSAIC = { one: { x: 610, y: 140, s: 700 }, left: { x: 150, y: 150, s: 640 }, right: { x: 1130, y: 150, s: 640 }, name: 48, zoom: 2.6, look: { x: 0.5, y: 0.47 } } as const;
export const mosaicProblems = (p: MosaicFloorProps, expect?: { many?: number; few?: number }): string[] => {
  const out: string[] = []; pictureProblems(out, p.picture); if (p.many.n < 4 * p.few.n) out.push('the two mosaics must differ clearly: at least four times as many tiles on a side'); order(out, 'MosaicFloor', [['the mosaic', p.many.at], ['the close view', p.closeAt], ['the second mosaic', p.few.at]]);
  for (const s of [p.many, p.few]) fits(out, s.name.text, MOSAIC.name, 640, 'under its mosaic'); if (expect?.many !== undefined && expect.many !== p.many.n ** 2) out.push(`expect many: ${expect.many}, it is ${p.many.n ** 2}`); if (expect?.few !== undefined && expect.few !== p.few.n ** 2) out.push(`expect few: ${expect.few}, it is ${p.few.n ** 2}`);
  return [...out, ...bandProblems('MosaicFloor', p.tags, p.chips)];
};
export const mosaicWindows = (p: MosaicFloorProps): ActivityWindow[] => [w(0), w(p.many.at, 90), w(p.many.name.at), w(p.closeAt, 44), ...(p.detail ? [w(p.detail.at), w(p.detail.until)] : []), w(p.few.at, 70), w(p.few.name.at), ...band(p)];

// ── PictureTiles ─────────────────────────────────────────────────────────────────────────────────────────
export type PictureTilesProps = Band & {
  picture: Picture; px: number; at: number; /** the tiles come in from the left between these two */ grid: { at: number; until: number }; /** one tile, large */ tile: { at: number; size: TextAtF; name: string; nameAt: number; then?: TextAtF };
  /** the pixels on each side */ side: TextAtF; count: { at: number; until: number; unit: string }; bill?: { at: number; title: string; text: string; picture: string };
};
export const TILES = { photo: { x: 110, y: 176, s: 660 }, tile: { x: 1010, y: 176, s: 300 }, name: 52, note: 42, count: { x: 1360, y: 548 }, size: 76, bill: { x: 900, y: 690, w: 924, h: 96 } } as const;
/** how many columns of tiles lie on the picture */
export const gridAt = (p: PictureTilesProps, f: number) => clamp((f - p.grid.at) / Math.max(1, p.grid.until - p.grid.at)) * tilesOf(p.px);
export const countAt = (p: PictureTilesProps, f: number) => Math.round(visualTokens(p.px) * (1 - (1 - clamp((f - p.count.at) / Math.max(1, p.count.until - p.count.at))) ** 2));
export const tilesProblems = (p: PictureTilesProps, expect?: { side?: number; tokens?: number }): string[] => {
  const out: string[] = []; pictureProblems(out, p.picture); const side = tilesOf(p.px), all = visualTokens(p.px); if (expect?.side !== undefined && expect.side !== side) out.push(`expect side: ${expect.side}, it is ${side}`); if (expect?.tokens !== undefined && expect.tokens !== all) out.push(`expect tokens: ${expect.tokens}, it is ${all}`);
  fits(out, p.tile.size.text, TILES.note, 500, 'beside the tile'); for (const t of [p.tile.name, p.tile.then?.text]) if (t) fits(out, t, TILES.name, 480, 'beside the tile'); if (p.grid.until - p.grid.at < 24) out.push('the tiles come too fast (24 frames at least)'); if (p.tile.then && p.tile.then.at <= p.tile.nameAt) out.push('first the everyday name, then the real one');
  if (p.bill) fits(out, p.bill.title, 40, 500, 'over the bar'); return [...out, ...bandProblems('PictureTiles', p.tags, p.chips)];
};
export const tilesWindows = (p: PictureTilesProps): ActivityWindow[] => [w(0), w(p.at), { from: p.grid.at, to: p.grid.until + 20 }, w(p.tile.at, 30), w(p.tile.size.at), w(p.tile.nameAt), ...opt(p.tile.then?.at), w(p.side.at), { from: p.count.at, to: p.count.until }, ...(p.bill ? [w(p.bill.at, 50)] : []), ...band(p)];

// ── ShrinkPicture ────────────────────────────────────────────────────────────────────────────────────────
export type ShrinkPictureProps = Band & {
  picture: Picture; full: number; small: number; at: number; /** the function that makes the picture small */ press: { name: string; at: number; go: number; gist?: TextAtF }; sizeAt: number; /** the small picture, drawn large, with its tiles */ grid: number; countAt: number;
  lens: { at: number; /** the first digit is marked */ mark: number; /** the wrong reading lies over it */ wrong: TextAtF }; reply: TextAtF & { note: string; bad: number };
};
export const SHRINK = { photo: { x: 96, y: 170, s: 640 }, lens: { x: 850, y: 170, w: 974, h: 360 }, press: { x: 850, y: 576, w: 974, h: 116 }, reply: { x: 850, y: 576, w: 974, h: 234 }, label: 44 } as const;
export const shrinkProblems = (p: ShrinkPictureProps, expect?: { side?: number; tokens?: number }): string[] => {
  const out: string[] = []; pictureProblems(out, p.picture); if (p.picture.art !== 'receipt') out.push('the lens needs the receipt: it looks at the total'); if (p.small * 3 > p.full) out.push('the small picture must be clearly smaller (a third at most)');
  if (expect?.side !== undefined && expect.side !== tilesOf(p.small)) out.push(`expect side: ${expect.side}, it is ${tilesOf(p.small)}`); if (expect?.tokens !== undefined && expect.tokens !== visualTokens(p.small)) out.push(`expect tokens: ${expect.tokens}, it is ${visualTokens(p.small)}`);
  if (!canPrint(p.lens.wrong.text) || p.lens.wrong.text.length !== 1) out.push('the wrong reading is one digit'); fits(out, p.press.name, 48, 460, 'on the function', true); if (p.press.gist) fits(out, p.press.gist.text, 40, 400, 'beside the function'); fits(out, p.reply.text, 110, 520, 'in the reply'); fits(out, p.reply.note, 40, 520, 'in the reply');
  order(out, 'ShrinkPicture', [['the picture', p.at], ['the function', p.press.at], ['the shrinking', p.press.go], ['its size', p.sizeAt], ['the tiles', p.grid], ['the count', p.countAt], ['the mark', p.lens.mark], ['the wrong digit', p.lens.wrong.at], ['the reply', p.reply.at]]);
  if (p.grid - p.press.go < 40) out.push('the picture needs 40 frames to get small before the tiles come'); return [...out, ...bandProblems('ShrinkPicture', p.tags, p.chips)];
};
export const shrinkWindows = (p: ShrinkPictureProps): ActivityWindow[] => [w(0), w(p.at), w(p.lens.at), w(p.press.at), ...opt(p.press.gist?.at), w(p.press.go, 40), w(p.sizeAt), w(p.grid, 60), w(p.countAt, 30), w(p.lens.mark, 40), w(p.lens.wrong.at, 60), w(p.reply.at), w(p.reply.bad), ...band(p)];

// ── ReadTogether ─────────────────────────────────────────────────────────────────────────────────────────
export type ReadCard = { picture: Picture; px: number; at: number; label: TextAtF; /** what the two make of it */ you?: TextAtF & { is: 'ok' | 'fail' }; claude?: TextAtF & { is: 'ok' | 'fail' }; /** a picture that is far too large is made smaller */ fit?: { at: number; label: string } };
export type ReadTogetherProps = Band & { person: { name: string; hair: Hair; tone: Tone }; claude: string; cards: ReadCard[]; note?: TextAtF };
export const READ = { you: { x: 260, y: 400, s: 1.15 }, claude: { x: 1660, y: 400, s: 1.15 }, card: { x: 650, y: 170, s: 620 }, label: 44, say: { y: 206, size: 50 } } as const;
export const readProblems = (p: ReadTogetherProps): string[] => {
  const out: string[] = []; for (const c of p.cards) { pictureProblems(out, c.picture); fits(out, c.label.text, READ.label, 660, 'under the picture'); if (c.fit) { fits(out, c.fit.label, READ.label, 660, 'under the picture'); if (c.fit.at <= c.at) out.push('first the large picture, then it gets smaller'); } for (const s of [c.you, c.claude]) if (s) { fits(out, s.text, READ.say.size, 300, 'in its bubble'); if (s.at < c.at) out.push(`"${s.text}" comes before its picture`); } }
  p.cards.forEach((c, i) => { if (i && c.at <= p.cards[i - 1].at) out.push(`picture ${i + 1} is not after picture ${i}`); }); for (const c of p.cards) if (c.px <= 280 && (c.you?.is === 'ok' || c.claude?.is === 'ok')) out.push('nobody can read a picture with so few pixels');
  if (p.note) fits(out, p.note.text, 36, 900, 'under the pictures'); return [...out, ...bandProblems('ReadTogether', p.tags, p.chips)];
};
export const readWindows = (p: ReadTogetherProps): ActivityWindow[] => [w(0), ...p.cards.flatMap((c) => [w(c.at, 24), w(c.label.at), ...opt(c.you?.at, c.claude?.at), ...(c.fit ? [w(c.fit.at, 44)] : [])]), ...opt(p.note?.at), ...band(p)];

// ── PhotoApp ─────────────────────────────────────────────────────────────────────────────────────────────
export type PhotoJob = { picture: Picture; at: number; /** the camera flashes */ flash?: number; /** the total on the paper lights up */ show?: number; /** the picture flies to the app, small copy */ send: number; /** line by line */ read?: { at: number; until: number }; row: { name: string; text: string; at: number; is: 'ok' | 'fail'; isAt: number }; pulses: number[] };
export type PhotoAppProps = Band & { person: { name: string; hair: Hair; tone: Tone; moods: Array<{ at: number; happy: number }> }; app: { title: string; claude: string; at: number; live?: TextAtF }; jobs: PhotoJob[]; /** something stands between the picture and the app */ box?: { at: number; pulses: number[]; name?: TextAtF; goneAt?: number }; /** a cup with its price */ cup?: { at: number; text: string; textAt: number } };
export const PHOTO = { person: { x: 246, y: 330, s: 1.12 }, photo: { x: 440, y: 160, w: 500, h: 690 }, box: { x: 966, y: 420, w: 150, h: 180 }, panel: { x: 1140, y: 160, w: 684, h: 690, bar: 92 }, row: { y: 276, h: 164, step: 184, name: 38, text: 60 }, cup: { x: 246, y: 720 } } as const;
export const photoProblems = (p: PhotoAppProps): string[] => {
  const out: string[] = [], P = PHOTO.panel; fits(out, p.app.title, 42, P.w - 320, 'in the window title'); for (const j of p.jobs) { pictureProblems(out, j.picture); if (j.picture.art === 'face') out.push('this app reads papers: receipt or letter'); fits(out, j.row.name, PHOTO.row.name, P.w - 310, 'in its row'); fits(out, j.row.text, PHOTO.row.text, P.w - 310, 'in its row'); order(out, 'PhotoApp', [['the picture', j.at], ['sending it', j.send], ['the reply', j.row.at], ['the mark', j.row.isAt]]); if (j.picture.art === 'receipt' && (j.row.text === `$${j.picture.total}`) !== (j.row.is === 'ok')) out.push(`the receipt says ${j.picture.total}, the reply ${j.row.text}: the mark is wrong`); }
  p.jobs.forEach((j, i) => { if (i && j.at <= p.jobs[i - 1].at) out.push(`picture ${i + 1} is not after picture ${i}`); }); if (p.box?.name) fits(out, p.box.name.text, 38, 420, 'under the box', true); if (p.cup) fits(out, p.cup.text, 54, 240, 'on the price tag');
  return [...out, ...bandProblems('PhotoApp', p.tags, p.chips)];
};
export const photoWindows = (p: PhotoAppProps): ActivityWindow[] => [w(0), ...p.person.moods.map((m) => w(m.at, 18)), w(p.app.at), ...opt(p.app.live?.at), ...p.jobs.flatMap((j) => [w(j.at, 24), ...opt(j.flash, j.show), w(j.send, 40), ...(j.read ? [{ from: j.read.at, to: j.read.until }] : []), w(j.row.at), w(j.row.isAt), ...j.pulses.map((a) => w(a, 40))]), ...(p.box ? [w(p.box.at), ...p.box.pulses.map((a) => w(a, 40)), ...opt(p.box.name?.at), ...(p.box.goneAt !== undefined ? [w(p.box.goneAt, 34)] : [])] : []), ...(p.cup ? [w(p.cup.at), w(p.cup.textAt)] : []), ...band(p)];

// ── ThreeRoads ───────────────────────────────────────────────────────────────────────────────────────────
export type RoadIcon = 'text' | 'link' | 'ticket';
export type ThreeRoadsProps = Band & { app: string; request: string; picture: Picture; at: number; roads: Array<{ icon: RoadIcon; type: string; name: string; at: number }>; formats?: { items: string[]; at: number }; limits?: { at: number; face: { ask: string; at: number; answer: string; answerAt: number }; dots: { count: number; ask: string; at: number; answer: string; answerAt: number } } };
export const ROADS = { app: { x: 96, w: 290 }, req: { x: 1484, w: 340 }, top: 170, h: 646, lane: { y: 292, step: 190 }, name: 44, type: 40, fmt: { y: 884, size: 46 }, card: { x: [96, 984], y: 170, w: 840, h: 680 } } as const;
export const roadsProblems = (p: ThreeRoadsProps): string[] => {
  const out: string[] = []; if (p.roads.length !== 3) out.push(`three roads, not ${p.roads.length}`); for (const r of p.roads) { fits(out, r.name, ROADS.name, 560, 'over its road'); fits(out, `"${r.type}"`, ROADS.type, 300, 'over its road', true); } fits(out, p.app, 44, ROADS.app.w - 40, 'on the app'); fits(out, p.request, 44, ROADS.req.w - 40, 'on the request');
  if (p.limits) { const L = p.limits; order(out, 'ThreeRoads', [['the roads', Math.max(...p.roads.map((r) => r.at))], ['the limits', L.at], ['the face', L.face.at], ['its answer', L.face.answerAt], ['the dots', L.dots.at], ['their answer', L.dots.answerAt]]); for (const t of [L.face.ask, L.face.answer, L.dots.ask, L.dots.answer]) fits(out, t, 50, 700, 'on its card'); }
  return [...out, ...bandProblems('ThreeRoads', p.tags, p.chips)];
};
export const roadsWindows = (p: ThreeRoadsProps): ActivityWindow[] => [w(0), w(p.at), ...p.roads.map((r) => w(r.at, 80)), ...(p.formats ? [w(p.formats.at, 20 + 14 * p.formats.items.length)] : []), ...(p.limits ? [w(p.limits.at), w(p.limits.face.at), w(p.limits.face.answerAt), w(p.limits.dots.at, 40), w(p.limits.dots.answerAt)] : []), ...band(p)];
/** small things in a jar, always the same places, never on top of each other */
export const dotsIn = (n: number, wd: number, h: number, r: number): Array<{ x: number; y: number }> => { const cols = Math.floor(wd / (2.15 * r)), rows = Math.ceil(n / cols); return Array.from({ length: n }, (_, i) => { const row = Math.floor(i / cols), c = i % cols; return { x: (c + 0.5) * (wd / cols) + (row % 2 ? 0.22 : -0.22) * r, y: h - r - row * Math.min(1.95 * r, (h - 2 * r) / Math.max(1, rows - 1)) + 0.16 * r * Math.sin(i * 2.4) }; }); };

// ── PageLayers ───────────────────────────────────────────────────────────────────────────────────────────
export type PageLayersProps = Band & {
  type: { from: string; to: string; at: number; swap: number }; page: { at: number; name: string }; splitAt: number; layers: [{ name: string; at: number; cost: TextAtF; max: number }, { name: string; at: number; cost: TextAtF; max: number }]; readAt: number; /** parts of the picture layer light up */ parts: Array<{ part: 'chart' | 'table' | 'layout'; at: number }>;
  claude: { name: string; at: number }; ask?: { text: string; at: number; until: number }; pay?: { at: number }; book?: { at: number; pages: number; keep: [number, number]; keepAt: number; name: string; goAt: number };
};
export const LAYERS = { code: { y: 150, h: 84, size: 44 }, page: { x: 96, y: 276, w: 380, h: 520 }, layer: { x: [590, 990], y: 276, w: 300, h: 410 }, cost: { y: 744, bar: 300, size: 38 }, claude: { x: 1620, y: 470, s: 1.15 }, ask: { x: 1560, y: 250, size: 42 }, book: { x: 96, y: 300, cols: 12, w: 84, h: 112, gap: 14 } } as const;
export const askLines = (t: string) => wrapInter(t, LAYERS.ask.size, 440, 700);
export const bookSpot = (i: number) => { const B = LAYERS.book; return { x: B.x + (i % B.cols) * (B.w + B.gap), y: B.y + Math.floor(i / B.cols) * (B.h + 26) }; };
export const pageProblems = (p: PageLayersProps): string[] => {
  const out: string[] = []; for (const l of p.layers) { fits(out, l.name, 46, LAYERS.layer.w, 'under its layer'); fits(out, l.cost.text, LAYERS.cost.size, 385, 'under its layer'); } if (p.ask && askLines(p.ask.text).length > 2) out.push(`"${p.ask.text}" is too long: two lines at most`);
  if (monoWidth(`"type": "${p.type.to}"`, LAYERS.code.size) > 900) out.push('the type does not fit'); if (p.type.swap <= p.type.at) out.push('first the old type, then the new one'); order(out, 'PageLayers', [['the page', p.page.at], ['the split', p.splitAt], [`"${p.layers[0].name}"`, p.layers[0].at], [`"${p.layers[1].name}"`, p.layers[1].at], ['the price', p.pay?.at], ['the book', p.book?.at], ['the chapter', p.book?.keepAt], ['sending it', p.book?.goAt]]);
  if (p.book) { const [a, b] = p.book.keep; if (a < 1 || b > p.book.pages || a > b) out.push(`pages ${a} to ${b} are not in a book of ${p.book.pages}`); if (p.book.pages > 36) out.push('36 pages at most'); fits(out, p.book.name, 46, 500, 'under the chapter'); }
  return [...out, ...bandProblems('PageLayers', p.tags, p.chips)];
};
export const pageWindows = (p: PageLayersProps): ActivityWindow[] => [w(0), w(p.type.at), w(p.type.swap), w(p.page.at), w(p.splitAt, 40), ...p.layers.flatMap((l) => [w(l.at, 30), w(l.cost.at, 34)]), w(p.readAt, 50), ...p.parts.map((x) => w(x.at, 36)), w(p.claude.at), ...(p.ask ? [w(p.ask.at), w(p.ask.until, 12)] : []), ...(p.pay ? [w(p.pay.at, 40)] : []), ...(p.book ? [w(p.book.at, 40), w(p.book.keepAt, 24), w(p.book.goAt, 50)] : []), ...band(p)];

// ── CoatCheck ────────────────────────────────────────────────────────────────────────────────────────────
export type CoatCheckProps = Band & {
  app: { name: string; at: number }; claude: { name: string; at: number }; file: { name: string; at: number; /** its number on the rack, as the coats have one */ no?: string; /** the ticket of a file that is already there */ ticket?: string }; /** first the slow way: the whole file travels every time */ slow?: { at: number; until: number; count: number; every: number; unit: string }; counter: { at: number; sign: TextAtF };
  /** the file goes over the counter and gets its place */ upload?: { at: number; ticketAt: number; ticket: string }; code: Array<{ text: string; at: number; until?: number }>; /** tickets that fly to Claude; with `reads` Claude opens the file each time and pays */ sends: number[]; reads?: { title: string; note?: string; full: number; hit: number; at: number; cacheAt?: number; cacheName?: string; big: number[] };
  facts: Array<{ text: string; at: number; until?: number; is: 'ok' | 'info' }>; stranger?: { at: number; name: string; ticket: string; giveAt: number; badAt: number };
};
export const COAT = { app: { x: 226, y: 440, s: 1 }, rack: { x: 500, w: 720, y: 290 }, spots: 5, counter: { x: 440, y: 640, w: 840, h: 180 }, clerk: { x: 860, y: 470, s: 0.86 }, claude: { x: 1590, y: 386, s: 1 }, code: { x: 96, y: 146, w: 1728, h: 84, size: 42 }, bars: { x: 1360, y: 862, w: 464, h: 140 }, fact: 44 } as const;
/** the bar of each request: the first is full price; after the cache is on, the next ones are small */
export const readCost = (p: CoatCheckProps, i: number): number => { const r = p.reads; if (!r) return 0; const on = r.cacheAt !== undefined && p.sends[i] >= r.cacheAt, first = on && p.sends.findIndex((a) => a >= r.cacheAt!) === i; return on && !first ? r.hit : r.full; };
export const slowCount = (p: CoatCheckProps, f: number) => (p.slow ? Math.round(p.slow.count * clamp((f - p.slow.at) / Math.max(1, p.slow.until - p.slow.at))) : 0);
export const coatProblems = (p: CoatCheckProps): string[] => {
  const out: string[] = []; fits(out, p.file.name, 34, 150, 'on the file'); if (p.file.ticket) fits(out, p.file.ticket, 36, 190, 'on the ticket', true); fits(out, p.app.name, 46, 300, 'under the app'); fits(out, p.counter.sign.text, 52, 560, 'on the counter'); for (const c of p.code) fits(out, c.text, COAT.code.size, COAT.code.w - 70, 'on one line', true);
  if (p.upload) { fits(out, p.upload.ticket, 36, 190, 'on the ticket', true); order(out, 'CoatCheck', [['the counter', p.counter.at], ['the upload', p.upload.at], ['the ticket', p.upload.ticketAt], ['the first request', p.sends[0]]]); } p.sends.forEach((a, i) => { if (i && a - p.sends[i - 1] < 14) out.push(`request ${i + 1} comes too fast after request ${i}`); }); if (p.sends.length > 8) out.push('eight requests at most');
  if (p.slow && p.slow.until > p.counter.at) out.push('the slow way ends before the counter comes'); if (p.reads && p.reads.hit >= p.reads.full) out.push('with the cache, reading must be cheaper'); if (p.reads) fits(out, p.reads.title, 38, COAT.bars.w, 'over the bars'); if (p.stranger) { fits(out, p.stranger.ticket, 36, 190, 'on the ticket', true); order(out, 'CoatCheck', [['the stranger', p.stranger.at], ['the ticket', p.stranger.giveAt], ['the wrong coat', p.stranger.badAt]]); }
  for (const x of p.facts) fits(out, x.text, COAT.fact, 760, 'on the counter'); p.facts.slice(1).forEach((x, i) => { const b = p.facts[i]; if (b.until === undefined || x.at < b.until) out.push(`"${x.text}" comes before "${b.text}" has gone`); });
  return [...out, ...bandProblems('CoatCheck', p.tags, p.chips)];
};
export const coatWindows = (p: CoatCheckProps): ActivityWindow[] => [w(0), w(p.app.at), w(p.claude.at), w(p.file.at), ...(p.slow ? [{ from: p.slow.at, to: p.slow.until + 12 }] : []), w(p.counter.at, 30), w(p.counter.sign.at), ...(p.upload ? [w(p.upload.at, 50), w(p.upload.ticketAt, 34)] : []), ...p.code.flatMap((c) => [w(c.at), ...opt(c.until)]), ...p.sends.map((a) => w(a, p.reads ? 60 : 34)), ...(p.reads ? [w(p.reads.at), ...opt(p.reads.cacheAt), ...p.reads.big.map((a) => w(a, 40))] : []), ...p.facts.map((x) => w(x.at)), ...(p.stranger ? [w(p.stranger.at, 30), w(p.stranger.giveAt, 34), w(p.stranger.badAt, 30)] : []), ...band(p)];

// Lesson 4.3: MCP servers. Apps and services with a web of lines between two houses, a wall before and after the shared plug, a plug with its real name, three pins, two places for a server, a strange box, a gate for rights, a wall with fifty switches.
// No React. What a picture may show (how many connections? who has to repair something? how many switches stay on?) is computed here.
import { bandProblems, type MemoryTag, type NameChip } from './flowShared';
import { fits, frameWindows, mono, order, type TextAtK } from './keyModel';
import type { ActivityWindow } from './timeline';

type Band = { tags: MemoryTag[]; chips: NameChip[] };
type NameAt = { name: string; at: number };

// ── AppWeb ───────────────────────────────────────────────────────────────────────────────────────────────
export type AppSign = 'support' | 'sales' | 'office';
export type ServiceKind = 'calendar' | 'files' | 'people' | 'tickets';
export type AppWebProps = Band & {
  apps: Array<NameAt & { sign: AppSign; breakAt?: number }>; services: Array<NameAt & { kind: ServiceKind }>;
  /** the lines come one by one from this word, instead of with their service */ lines?: { at: number; every: number };
  /** all apps get a tick */ worksAt?: number; /** and lose it here */ worksUntilAt?: number;
  sky: { start: 'day' | 'dark'; darkAt?: number; morningAt?: number };
  /** one service changes a field; every direct line to it breaks */ change?: { service: number; was: string; now: string; at: number };
  teams?: { searchAt: number; fixAt: number; waysAt: number };
  /** the shared standard between them: servers right, apps that speak it left */ hub?: { name: string; at: number; serversAt: number; appsAt: number };
  count?: { timesAt: number; sumAt: number; piecesAt: number; until?: number };
  /** one server gets the wrench */ repair?: { at: number; okAt: number; /** somebody stands beside the service */ person?: { at: number } };
  calmAt?: number;
};
export const WEB = { floor: 846, top: 164, left: { x: 96, w: 500 }, right: { x: 1324, w: 500 }, rail: { x: 960, y: 204, h: 604 }, screen: { x: 226, w: 196, h: 112 }, person: { x: 460, s: 0.6 }, art: 1412, name: { x: 1496, size: 44, field: 36 }, eq: { y: 948, size: 76 } } as const;
export const roomL = (i: number, n = 3) => { const h = (WEB.floor - WEB.top) / n; return { y: WEB.top + i * h, h, cy: WEB.top + i * h + h / 2 }; };
/** by hand: one connection for each pair */
export const byHand = (p: Pick<AppWebProps, 'apps' | 'services'>) => p.apps.length * p.services.length;
/** with one standard: one piece for each side */
export const pieces = (p: Pick<AppWebProps, 'apps' | 'services'>) => p.apps.length + p.services.length;
/** who must repair something after the change: with a shared standard only the one server, else every app with its own line */
export const repairsOf = (p: Pick<AppWebProps, 'apps' | 'hub' | 'change'>): number => (!p.change ? 0 : p.hub && p.hub.at <= p.change.at ? 1 : p.apps.length);
export const linesShown = (p: Pick<AppWebProps, 'apps' | 'services' | 'lines'>, f: number): number => (p.lines ? Math.max(0, Math.min(byHand(p), Math.floor((f - p.lines.at) / p.lines.every) + 1)) : p.services.filter((s) => f >= s.at).length * p.apps.length);
export const webProblems = (p: AppWebProps, expect?: { connections?: [number, number]; repairs?: number }): string[] => {
  const out: string[] = []; for (const a of p.apps) fits(out, a.name, 42, 300, 'in the room'); for (const s of p.services) fits(out, s.name, WEB.name.size, 1812 - WEB.name.x, 'beside its picture');
  const C = p.change; if (C) { for (const t of [C.was, C.now]) mono(out, t, WEB.name.field, 1700 - WEB.name.x, 'under the service'); if (!p.services[C.service - 1]) out.push(`there is no service ${C.service}`); if (C.was === C.now) out.push('the field has the same name before and after'); }
  const broken = p.apps.filter((a) => a.breakAt !== undefined).length; if (C && broken !== (repairsOf(p) === 1 ? 0 : p.apps.length)) out.push(`${broken} apps break, but ${repairsOf(p) === 1 ? 'none' : 'every one'} has its own line to the changed service`);
  for (const a of p.apps) if (a.breakAt !== undefined && (!C || a.breakAt < C.at)) out.push(`${a.name} breaks before anything changed`);
  if (p.repair && repairsOf(p) !== 1) out.push('one wrench is not enough: every app has its own line'); if (p.lines && p.count && p.lines.at + p.lines.every * byHand(p) > p.count.sumAt + 12) out.push('the last line comes after its sum');
  order(out, 'AppWeb', [['the change', C?.at], ['the morning', p.sky.morningAt === undefined || (C && p.sky.morningAt < C.at) ? undefined : p.sky.morningAt], ...p.apps.map((a): [string, number | undefined] => [`${a.name} breaks`, a.breakAt]), ['the search', p.teams?.searchAt], ['the repairs', p.teams?.fixAt], ['three ways', p.teams?.waysAt]]);
  order(out, 'AppWeb', [['3 × 4', p.count?.timesAt], ['its sum', p.count?.sumAt], ['the standard', p.hub?.at], ['the servers', p.hub?.serversAt], ['the apps', p.hub?.appsAt], ['the pieces', p.count?.piecesAt]]);
  if (expect?.connections && expect.connections.join() !== [byHand(p), pieces(p)].join()) out.push(`expect connections: ${expect.connections.join(' → ')}, it is ${byHand(p)} → ${pieces(p)}`); if (expect?.repairs !== undefined && expect.repairs !== repairsOf(p)) out.push(`expect repairs: ${expect.repairs}, it is ${repairsOf(p)}`);
  return [...out, ...bandProblems('AppWeb', p.tags, p.chips)];
};
export const webWindows = (p: AppWebProps): ActivityWindow[] => [...frameWindows(p), ...(p.lines ? [{ from: p.lines.at, to: p.lines.at + p.lines.every * byHand(p) + 14 }] : []), ...(p.hub ? [{ from: p.hub.at, to: p.hub.at + 60 }] : []), ...(p.teams ? [{ from: p.teams.searchAt, to: p.teams.searchAt + 70 }] : [])];

// ── PlugHouse ────────────────────────────────────────────────────────────────────────────────────────────
export type DeviceKind = 'lamp' | 'kettle' | 'radio';
export type PlugHouseProps = Band & {
  devices: Array<NameAt & { kind: DeviceKind; endAt: number }>; /** the electrician goes from one hole to the next */ electrician: { at: number; doneAt: number };
  move?: { at: number; againAt: number }; /** first the shared plug, crossed out */ missingAt?: number; shapeAt: number; plugAt: number; socketAt: number; fitAt: number; behindAt: number;
};
export const PLUGS = { floor: 846, shelf: 452, xs: [430, 960, 1490], end: 562, hole: 724, name: 892, man: { dx: 172, s: 0.66 }, walk: 26 } as const;
/** the electrician's plan: three stops, equal times, the last one done at `until` */
export const stops = (at: number, until: number, n = 3) => Array.from({ length: n }, (_, i) => Math.round(at + ((i + 1) * (until - at)) / n));
export const plugHouseProblems = (p: PlugHouseProps): string[] => {
  const out: string[] = []; for (const d of p.devices) fits(out, d.name, 46, 300, 'under its place'); if (new Set(p.devices.map((d) => d.kind)).size !== p.devices.length) out.push('the same thing stands there twice');
  if (p.electrician.doneAt - p.electrician.at < 3 * PLUGS.walk) out.push(`the electrician has ${p.electrician.doneAt - p.electrician.at} frames for three stops (${3 * PLUGS.walk})`); if (p.move && p.shapeAt - p.move.againAt < 3 * 12) out.push('no time to do everything again');
  order(out, 'PlugHouse', [...p.devices.flatMap((d): Array<[string, number]> => [[d.name, d.at], [`the end of the ${d.name}`, d.endAt]]), ['the electrician', p.electrician.at], ['the last cable', p.electrician.doneAt], ['the new house', p.move?.at], ['everything again', p.move?.againAt], ['one shape', p.shapeAt], ['the plugs', p.plugAt], ['the sockets', p.socketAt], ['it fits', p.fitAt], ['behind the wall', p.behindAt]]);
  return [...out, ...bandProblems('PlugHouse', p.tags, p.chips)];
};
export const plugHouseWindows = (p: PlugHouseProps): ActivityWindow[] => [...frameWindows(p), { from: p.electrician.at, to: p.electrician.doneAt + 20 }, ...(p.move ? [{ from: p.move.at, to: p.move.at + 40 }, { from: p.move.againAt, to: p.shapeAt }] : [])];

// ── NamedPlug ────────────────────────────────────────────────────────────────────────────────────────────
export type NamedPlugProps = Band & { short: { name: string; at: number; words: string[]; ats: Array<{ at: number }> }; notes: TextAtK[]; service: NameAt; peopleAt: number; plug: { name: string; at: number; was: string; wasAt: number }; apps: Array<{ name: string; sign: AppSign }>; appsAt: number; speakAt: number; useAt: number; socket: { name: string; at: number; was: string; wasAt: number } };
export const NAMED = { floor: 846, head: { y: 212, size: 96, words: 72 }, note: { y: 300, size: 42 }, cal: { x: 356, y: 560, w: 260, h: 220 }, people: [170, 542], plug: { x: 880, y: 616, s: 1.7 }, app: { x: 1330, w: 494, h: 146, ys: [440, 606, 772] }, name: 892 } as const;
export const namedProblems = (p: NamedPlugProps): string[] => {
  const out: string[] = [], N = NAMED; fits(out, `${p.short.name}   ${p.short.words.join(' ')}`, N.head.words, 1700, 'in the first line'); if (p.short.words.length !== p.short.ats.length) out.push('every word of the long name needs its word in the voice');
  if (p.short.words.map((w) => w[0]).join('') !== p.short.name) out.push(`"${p.short.words.join(' ')}" is not ${p.short.name}`); if (p.apps.length !== 3) out.push('three apps'); for (const a of p.apps) fits(out, a.name, 44, 260, 'on the app'); fits(out, p.notes.map((n) => n.text).join('     '), N.note.size, 1600, 'under the name');
  order(out, 'NamedPlug', [[p.short.name, p.short.at], ...p.short.ats.map((a, i): [string, number] => [`"${p.short.words[i]}"`, a.at]), ...p.notes.map((n): [string, number] => [`"${n.text}"`, n.at]), ['the people', p.peopleAt], ['the server', p.plug.at], ['the word plug', p.plug.wasAt], ['the apps', p.appsAt], ['they speak it', p.speakAt], ['they use it', p.useAt], ['the word socket', p.socket.wasAt]]);
  return [...out, ...bandProblems('NamedPlug', p.tags, p.chips)];
};
export const namedWindows = (p: NamedPlugProps): ActivityWindow[] => [...frameWindows(p), { from: p.useAt, to: p.useAt + 60 }];

// ── ThreePins ────────────────────────────────────────────────────────────────────────────────────────────
export type PinKind = 'tool' | 'resource' | 'prompt';
export type ThreePinsProps = Band & { plug: NameAt; pinsAt: number; pins: Array<NameAt & { kind: PinKind; who: string; whoAt: number; example: string; exampleAt: number }>; startAt?: number };
export const PINS = { ys: [262, 505, 748], body: { x: 96, y: 164, w: 420, h: 682 }, pin: { x: 516, w: 150, h: 54 }, card: { x: 700, w: 1124, h: 212 }, text: { x: 740, name: 58, who: 44, ex: 42 }, pic: 1590 } as const;
export const pinsProblems = (p: ThreePinsProps): string[] => {
  const out: string[] = []; if (p.pins.length !== 3 || new Set(p.pins.map((q) => q.kind)).size !== 3) out.push('three different pins'); for (const q of p.pins) { fits(out, q.name, PINS.text.name, 330, 'on the card'); fits(out, q.who, PINS.text.who, 330, 'on the card'); fits(out, q.example, PINS.text.ex, 610, 'on the card'); } fits(out, p.plug.name, 48, 340, 'on the plug');
  order(out, 'ThreePins', [['the plug', p.plug.at], ['the pins', p.pinsAt], ...p.pins.flatMap((q): Array<[string, number]> => [[q.name, q.at], [`"${q.who}"`, q.whoAt], [`"${q.example}"`, q.exampleAt]]), ['most start here', p.startAt]]); return [...out, ...bandProblems('ThreePins', p.tags, p.chips)];
};
export const pinsWindows = (p: ThreePinsProps): ActivityWindow[] => [...frameWindows(p), ...p.pins.map((q) => ({ from: q.exampleAt, to: q.exampleAt + 60 }))];

// ── TwoPlaces ────────────────────────────────────────────────────────────────────────────────────────────
export type TwoPlacesProps = Band & { home: { name: string; at: number }; app: NameAt; near: { name: string; at: number }; talkAt: number; noNet: { at: number; text: string }; far: { name: string; at: number }; reachAt: number; address: TextAtK; key: TextAtK; nearHow: string; farHow: string };
export const PLACES = { floor: 846, home: { x: 96, y: 210, w: 800 }, app: { x: 300, y: 640, w: 260, h: 220 }, near: { x: 690, y: 640, w: 230, h: 220 }, far: { x: 1610, y: 560, w: 300 }, address: { x: 1400, y: 236, size: 40 }, name: 892 } as const;
export const placesProblems = (p: TwoPlacesProps): string[] => {
  const out: string[] = []; for (const [t, m] of [[`${p.home.name} (${p.nearHow})`, 780], [`${p.far.name} (${p.farHow})`, 780]] as const) fits(out, t, 46, m, 'under its place'); mono(out, p.address.text, PLACES.address.size, 790, 'in the address'); if (!/^https:\/\/([a-z0-9-]+\.)*example\.com(\/|$)/.test(p.address.text)) out.push(`"${p.address.text}" is not an example address (https, example.com)`);
  order(out, 'TwoPlaces', [['your computer', p.home.at], ['the server beside it', p.near.at], ['they talk', p.talkAt], ['no network', p.noNet.at], ['the internet', p.far.at], ['the way', p.reachAt], ['the address', p.address.at], ['the key', p.key.at]]); return [...out, ...bandProblems('TwoPlaces', p.tags, p.chips)];
};
export const placesWindows = (p: TwoPlacesProps): ActivityWindow[] => [...frameWindows(p), { from: p.talkAt, to: p.far.at + 20 }, { from: p.reachAt, to: p.key.at + 120 }];

// ── StrangeBox ───────────────────────────────────────────────────────────────────────────────────────────
export type StrangeBoxProps = Band & { box: { at: number; name: string; nameAt: number }; plugAt: number; safeAt: number; person: { at: number }; noAt: number; app: { name: string; at: number }; data: TextAtK; text: TextAtK; stealAt: number; /** the name under the thief */ thief?: string; hidden: TextAtK };
export const STRANGE = { floor: 846, lamp: 210, box: { x: 610, w: 320, h: 250 }, person: { x: 1120, s: 0.86 }, claude: { x: 1600, s: 0.92 }, lanes: { data: 330, text: 560 }, snoop: { x: 250, y: 600, s: 1.2 }, name: 892 } as const;
export const strangeProblems = (p: StrangeBoxProps): string[] => {
  const out: string[] = []; fits(out, p.box.name, 46, 420, 'under the box'); fits(out, p.data.text, 44, 380, 'over its lane'); fits(out, p.text.text, 44, 380, 'over its lane'); fits(out, p.hidden.text, 40, 420, 'on the note'); fits(out, p.app.name, 46, 380, 'under Claude'); if (p.thief) fits(out, p.thief, 46, 300, 'under the thief');
  order(out, 'StrangeBox', [['the box', p.box.at], ['its plug', p.plugAt], ['not safe', p.safeAt], ['the no', p.noAt], ['the app', p.app.at], ['your data', p.data.at], ['its text', p.text.at], ['the thief', p.stealAt], ['the hidden line', p.hidden.at]]); return [...out, ...bandProblems('StrangeBox', p.tags, p.chips)];
};
export const strangeWindows = (p: StrangeBoxProps): ActivityWindow[] => [...frameWindows(p), { from: p.data.at, to: p.data.at + 80 }, { from: p.text.at, to: p.text.at + 80 }, { from: p.stealAt, to: p.stealAt + 80 }];

// ── RightsGate ───────────────────────────────────────────────────────────────────────────────────────────
export type RightsGateProps = Band & { service: NameAt; who: { at: number; badge: string; knownAt: number }; /** a name over the plug */ what?: string; gateAt: number; gate: string; asks: Array<{ text: string; at: number; allowed: boolean }> };
export const RIGHTS = { floor: 846, who: { x: 230, s: 0.9 }, gate: { x: 960, y: 190, w: 96, h: 656 }, lanes: [360, 640], start: 640, cal: { x: 1560, y: 500, w: 470, h: 400 }, card: { w: 300, h: 118, size: 56 }, name: 892, go: 26 } as const;
export const rightsProblems = (p: RightsGateProps): string[] => {
  const out: string[] = []; if (p.asks.length !== 2 || p.asks.filter((a) => a.allowed).length !== 1) out.push('one right is given and one is not'); for (const a of p.asks) mono(out, a.text, RIGHTS.card.size, RIGHTS.card.w - 40, 'on the card'); fits(out, p.who.badge, 44, 460, 'under the person'); fits(out, p.gate, 46, 420, 'under the gate'); if (p.what) fits(out, p.what, 42, 260, 'over the plug');
  order(out, 'RightsGate', [['the person', p.who.at], ['the tick', p.who.knownAt], ['the gate', p.gateAt], ...p.asks.map((a): [string, number] => [a.text, a.at])]); return [...out, ...bandProblems('RightsGate', p.tags, p.chips)];
};
export const rightsWindows = (p: RightsGateProps): ActivityWindow[] => [...frameWindows(p), ...p.asks.map((a) => ({ from: a.at, to: a.at + 60 }))];

// ── SwitchCrowd ──────────────────────────────────────────────────────────────────────────────────────────
export type SwitchCrowdProps = Band & { claude: NameAt; count: number; unit: string; fillAt: number; labelsAt: number; bar: string; lostAt: number; keep: number[]; /** all others go dark */ keepAt: number; findAt: number };
export const CROWD = { floor: 846, cols: 10, x: 520, y: 176, w: 1304, h: 520, claude: { x: 264, s: 0.94 }, bar: { x: 520, y: 762, w: 1304, h: 56 }, name: 892 } as const;
export const crowdAt = (i: number, count: number) => { const rows = Math.ceil(count / CROWD.cols), dx = CROWD.w / CROWD.cols, dy = CROWD.h / rows; return { x: CROWD.x + dx * ((i % CROWD.cols) + 0.5), y: CROWD.y + dy * (Math.floor(i / CROWD.cols) + 0.5) }; };
export const toolsAt = (p: Pick<SwitchCrowdProps, 'count' | 'fillAt' | 'keep' | 'keepAt'>, f: number): number => (f >= p.keepAt + 10 ? p.keep.length : Math.max(0, Math.min(p.count, Math.floor((f - p.fillAt) * 1.6) + 1)));
export const wallCrowdProblems = (p: SwitchCrowdProps, expect?: { tools?: [number, number] }): string[] => {
  const out: string[] = []; if (p.keep.some((n) => n < 1 || n > p.count) || new Set(p.keep).size !== p.keep.length) out.push('a switch that stays is not on the wall'); fits(out, p.bar, 40, 620, 'on the bar'); if (toolsAt(p, p.labelsAt) !== p.count) out.push('the labels come before the last switch');
  order(out, 'SwitchCrowd', [['the switches', p.fillAt], ['the labels', p.labelsAt], ['the search', p.lostAt], ['the others go dark', p.keepAt], ['the right one', p.findAt]]);
  const got = [p.count, p.keep.length]; if (expect?.tools && expect.tools.join() !== got.join()) out.push(`expect tools: ${expect.tools.join(' → ')}, it is ${got.join(' → ')}`); return [...out, ...bandProblems('SwitchCrowd', p.tags, p.chips)];
};
export const crowdWindows = (p: SwitchCrowdProps): ActivityWindow[] => [...frameWindows(p), { from: p.fillAt, to: p.fillAt + 40 }, { from: p.lostAt, to: p.findAt + 30 }];

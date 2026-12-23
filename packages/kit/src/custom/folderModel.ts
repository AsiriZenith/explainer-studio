// FolderStory (TASK-A01): resolved props, layout, fit checks, activity windows. No React.
import { APPEND_F, FORGET_F, MAX_LETTERS, PIN_F, RENAME_F, REPLY_F, SEND_F, simulateFolder, type FolderEvent, type FolderSim, type Letter, type Names } from '../folder';
import { interWidth, monoWidth } from '../theme/textWidth';
import { bandProblems, type MemoryTag, type NameChip } from './flowShared';
import type { ActivityWindow } from './timeline';

export type FolderStoryProps = { letters: Letter[]; start: string[]; names: Names; events: FolderEvent[]; marks: Array<{ letter: string; at: number; is: 'ok' | 'fail' }>; /** the folder appears around the letters here; NO_FOLDER = there is no folder, only loose letters */ folderAt?: number; tags: MemoryTag[]; chips: NameChip[] };

/** left box · folder at home · folder at the right side · right box; symmetric inside the 96 px margins. The folders are as wide as "How about an almond cake?" with its
 *  mark needs at 36 px (TASK-A03); the boxes gave the room. */
export const BOX = { w: 236, left: 96, right: 1588, name: 44 } as const;
export const FOLDER = { w: 602, home: 348, dest: 970, tab: 58, pad: 14, row: 66, gap: 10, pin: 70 } as const;
/** `mark` = the width of a ✓ / ✗, `markGap` = the free space before it, `end` = the free space after it (or after the text) */
export const LETTER = { size: 36, bar: 10, padL: 26, padR: 14, mark: 36, markGap: 10, end: 18 } as const;
/** the line under Claude's name: this narrow, so that "reads / 1 letter" always takes two lines and "remembers" keeps clear of the edge */
export const SAYS = { size: 34, w: BOX.w - 40 } as const;
export const letterW = FOLDER.w - 2 * FOLDER.pad;
/** where text and mark of a letter lie, from its left edge. The user's bar is on the left, Claude's on the right. */
export const letterPlace = (role: Letter['role'], marked: boolean) => {
  const text = role === 'user' ? LETTER.padL : LETTER.padR, end = letterW - LETTER.end - (role === 'user' ? 0 : LETTER.bar);
  return { text, room: end - text - (marked ? LETTER.markGap + LETTER.mark : 0), mark: end - LETTER.mark / 2 };
};
export const LEDGER = { h: 76, size: 38, bar: 11, step: 18, pad: 28, gap: 26 } as const;

/** a frame no scene reaches (Infinity would not survive scenes.json) */
export const NO_FOLDER = 1e9;
export const NOTE = { size: 36, line: 48, pad: 20 } as const;
export const noteW = FOLDER.home - BOX.left + FOLDER.w;
export type FolderLayout = { rows: number; h: number; top: number; boxTop: number; boxH: number; tray: number; ledger: number };
/** the folder is as tall as its fullest moment, so it never jumps when a letter is added */
export const layoutOf = (s: FolderSim, band = true): FolderLayout => {
  const rows = Math.max(2, s.filed.length, ...s.requests.map((r) => r.letters.length));
  const h = FOLDER.tab + FOLDER.pad * 2 + rows * FOLDER.row + (rows - 1) * FOLDER.gap + (s.pin ? FOLDER.pin + FOLDER.gap : 0);
  const mid = s.weigh ? 420 : band ? 470 : 530, boxH = Math.max(400, h);
  return { rows, h, top: mid - h / 2, boxTop: mid - boxH / 2, boxH, tray: mid + Math.max(h, 300) / 2 + 26, ledger: 794 };
};
export const ledgerChipW = (letters: number, tokens: number) => LEDGER.pad * 2 + letters * LEDGER.step + 14 + monoWidth(String(tokens), LEDGER.size);

export const buildFolder = (p: FolderStoryProps) => { const sim = simulateFolder(p); return { p, sim, layout: layoutOf(sim, p.tags.length + p.chips.length > 0) }; };
export type FolderModel = ReturnType<typeof buildFolder>;

export const folderProblems = ({ p, sim, layout }: FolderModel): string[] => {
  const out = [...sim.problems];
  for (const l of p.letters) {
    const marked = p.marks.some((m) => m.letter === l.id), w = interWidth(l.text, LETTER.size, 500), max = letterPlace(l.role, marked).room;
    if (w > max) out.push(`letter "${l.id}": "${l.text}" is ${Math.round(w)} px wide at ${LETTER.size} px, there is room for ${max} px${marked ? ' beside its mark' : ''}: shorten it`);
  }
  if (sim.pin && interWidth(sim.pin.text, LETTER.size, 600) > letterW - 52 - 12) out.push(`the note "${sim.pin.text}" does not fit on the cover: shorten it`);
  for (const t of sim.pin?.draft?.lines ?? []) if (interWidth(t, NOTE.size, 600) > noteW - 110) out.push(`the note line "${t}" does not fit: shorten it`);
  if (p.folderAt === NO_FOLDER && sim.requests.some((r) => r.whole)) out.push('there is no folder to send in this scene: list the `letters` of each send');
  for (const n of sim.names) for (const [k, v, max] of [['left', n.names.left, BOX.w - 36], ['right', n.names.right, BOX.w - 36], ['folder', n.names.folder, 240]] as const) if (interWidth(v, k === 'folder' ? 34 : BOX.name, 700) > max) out.push(`the ${k} name "${v}" does not fit: shorten it`);
  for (const m of p.marks) if (!sim.letters.has(m.letter)) out.push(`mark: there is no letter "${m.letter}"`);
  if (layout.rows > MAX_LETTERS) out.push(`${layout.rows} letters do not fit`);
  if (sim.weigh && layout.tray + FOLDER.row > layout.ledger - 6) out.push('the folder is too tall for the token row below it: use fewer letters or no note in this scene');
  return [...out, ...bandProblems('FolderStory', p.tags, p.chips)];
};

export const folderWindows = (p: FolderStoryProps): ActivityWindow[] => {
  const LEN = { append: APPEND_F, send: SEND_F + 10, reply: REPLY_F + 10, forget: FORGET_F, rename: RENAME_F, pin: PIN_F, weigh: 40 } as const;
  return [
    { from: 0, to: 18 }, ...p.events.map((e) => ({ from: e.at, to: e.at + LEN[e.kind] + (e.kind === 'append' ? 8 * (e.letters.length - 1) : 0) })),
    ...p.events.flatMap((e) => (e.kind === 'weigh' && e.totalAt !== undefined ? [{ from: e.totalAt, to: e.totalAt + 20 }] : [])),
    ...(p.folderAt !== undefined && p.folderAt < NO_FOLDER ? [{ from: p.folderAt, to: p.folderAt + 20 }] : []),
    ...p.events.flatMap((e) => (e.kind === 'pin' && e.draft ? [{ from: e.draft.at, to: e.draft.at + 16 }] : e.kind === 'weigh' && e.typedAt !== undefined ? [{ from: e.typedAt, to: e.typedAt + 16 }] : [])),
    ...p.marks.map((m) => ({ from: m.at, to: m.at + 14 })), ...p.tags.map((t) => ({ from: t.at, to: t.at + 34 })), ...p.chips.map((c) => ({ from: c.at, to: c.at + 14 })),
  ];
};

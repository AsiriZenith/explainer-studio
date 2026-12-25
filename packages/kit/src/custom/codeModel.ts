// CodePanel (TASK-A01): tokenizer, line ranges, fit, activity windows. No React, no highlighter package.
import { interWidth, monoWidth } from '../theme/textWidth';
import { bandProblems, type MemoryTag, type NameChip } from './flowShared';
import { freeArea } from './whiteArea';
import { replyWindows, type ReplyCardsProps } from './replyModel';
import type { Place } from './taxiModel';
import type { ActivityWindow } from './timeline';

/** `text` = a part of a prompt: tags in one colour, the words in another, no keywords */
export type CodeLang = 'python' | 'json' | 'text';
export type TokenKind = 'keyword' | 'string' | 'comment' | 'rest';
export type CodeToken = { t: string; k: TokenKind };
export type CodeSide = 'full' | 'left' | 'right';
/** pictures beside the code that are not places: a photo, a question, or the photo with the question under it */
export type PicArt = 'photo' | 'question' | 'both';
/** what happens after an error (lesson 2.6), drawn in doorThings.tsx */
export type DoorPicName = 'retries' | 'busy' | 'offline' | 'log';
export const isDoorPic = (x: string): x is DoorPicName => x === 'retries' || x === 'busy' || x === 'offline' || x === 'log';
/** what your code does with a note from Claude (lesson 2.7), drawn in bankThings.tsx */
const BANK_PICS = ['suggest', 'whose', 'login', 'limit', 'person', 'paid', 'please', 'form'] as const;
export type BankPicName = (typeof BANK_PICS)[number];
export const isBankPic = (x: string): x is BankPicName => (BANK_PICS as readonly string[]).includes(x);
/** where the key comes from (lesson 2.8), drawn in keyThings.tsx */
const KEY_PICS = ['nothing', 'findskey', 'dials', 'nokey'] as const;
export type KeyPicName = (typeof KEY_PICS)[number];
export const isKeyPic = (x: string): x is KeyPicName => (KEY_PICS as readonly string[]).includes(x);
/** how a prompt gets its parts (lesson 3.1), drawn in cakeThings.tsx */
const CAKE_PICS = ['boxes', 'opentag', 'closetag', 'role'] as const;
export type CakePicName = (typeof CAKE_PICS)[number];
export const isCakePic = (x: string): x is CakePicName => (CAKE_PICS as readonly string[]).includes(x);
/** what examples show (lesson 3.2), drawn in exampleThings.tsx */
const EXAMPLE_PICS = ['pair', 'quieturgent', 'loudnormal', 'health', 'ownbox'] as const;
export type ExamplePicName = (typeof EXAMPLE_PICS)[number];
export const isExamplePic = (x: string): x is ExamplePicName => (EXAMPLE_PICS as readonly string[]).includes(x);
/** a form and what comes back (lesson 3.3), drawn in formThings.tsx */
const FORM_PICS = ['classform', 'sendform', 'filled', 'realnumber', 'cutform', 'halfjson'] as const;
export type FormPicName = (typeof FORM_PICS)[number];
export const isFormPic = (x: string): x is FormPicName => (FORM_PICS as readonly string[]).includes(x);
/** a long chat becomes a summary (lesson 3.4), drawn in sessionThings.tsx */
const SESSION_PICS = ['asksummary', 'gotsummary', 'swaphistory'] as const;
export type SessionPicName = (typeof SESSION_PICS)[number];
export const isSessionPic = (x: string): x is SessionPicName => (SESSION_PICS as readonly string[]).includes(x);
/** a document with citations and its answer (lesson 3.5), drawn in groundThings.tsx */
const GROUND_PICS = ['docblock', 'citeon', 'asksecond', 'citeblocks', 'quoteunder', 'oneclick'] as const;
export type GroundPicName = (typeof GROUND_PICS)[number];
/** the stations of the tool loop, and what Claude can do with an error (lesson 4.1), drawn in toolThings.tsx */
const TOOL_PICS = ['ringask', 'ringstop', 'ringrun', 'ringback', 'ringagain', 'keepreply', 'manytools', 'idtoid', 'toolfail', 'toolhint', 'errorflag', 'otherway'] as const;
export type ToolPicName = (typeof TOOL_PICS)[number];
export const isToolPic = (x: string): x is ToolPicName => (TOOL_PICS as readonly string[]).includes(x);
/** one tool in code: what it does, when not, another switch, the shape of a value (lesson 4.2), drawn in switchThings.tsx */
const SWITCH_PICS = ['freetable', 'staysaway', 'roomstays', 'otherswitch', 'notheating', 'dateslot', 'numberslot', 'wrongshape'] as const;
export type SwitchPicName = (typeof SWITCH_PICS)[number];
export const isSwitchPic = (x: string): x is SwitchPicName => (SWITCH_PICS as readonly string[]).includes(x);
/** an MCP server in code, and a request that uses one (lesson 4.3), drawn in plugThings.tsx */
const PLUG_PICS = ['servername', 'onelineabove', 'becomeslabel', 'writewithcare', 'addressin', 'theyconnect', 'nolooping'] as const;
export type PlugPicName = (typeof PLUG_PICS)[number];
export const isPlugPic = (x: string): x is PlugPicName => (PLUG_PICS as readonly string[]).includes(x);
/** a SKILL.md: its folder, name and when, its steps, the page that comes out (lesson 4.4), drawn in cookThings.tsx */
const SKILL_PICS = ['skillfolder', 'skillwhen', 'skillsteps', 'skillresult'] as const;
export type SkillPicName = (typeof SKILL_PICS)[number];
export const isSkillPic = (x: string): x is SkillPicName => (SKILL_PICS as readonly string[]).includes(x);
/** a big block that stays in the cache, and a question that changes (lesson 3.6), drawn in searchThings.tsx */
const SEARCH_PICS = ['cachedblock', 'newquestion', 'cacheline'] as const;
export type SearchPicName = (typeof SEARCH_PICS)[number];
export const isSearchPic = (x: string): x is SearchPicName => (SEARCH_PICS as readonly string[]).includes(x);
export const isGroundPic = (x: string): x is GroundPicName => (GROUND_PICS as readonly string[]).includes(x);
export const isPicArt = (x: string): x is PicArt => x === 'photo' || x === 'question' || x === 'both';
export type CodePanelProps = {
  lines: string[]; lang: CodeLang; side: CodeSide;
  /** lines that wait for their word; a line in no `show` is there from the start */
  show: Array<{ at: number; lines: number[] }>;
  /** the lines in focus from `at` until the next entry; [] = none (everything back to full strength) */
  highlight: Array<{ at: number; lines: number[] }>;
  note: Array<{ at: number; line: number; text: string; until?: number }>;
  beside?: { custom: 'ReplyCards'; props: ReplyCardsProps };
  /** a picture right of the code, one at a time; the panel makes room for it */
  pics?: Array<{ at: number; place: Exclude<Place, 'sign'> | PicArt | DoorPicName | BankPicName | KeyPicName | CakePicName | ExamplePicName | FormPicName | SessionPicName | GroundPicName | SearchPicName | ToolPicName | SwitchPicName | PlugPicName | SkillPicName; text?: string }>;
  tags: MemoryTag[]; chips: NameChip[];
};

const PY = new Set('False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield'.split(' '));
/** `match` and `case` are keywords only when they open a block: match x: · case "y": */
const SOFT = /^\s*(match|case)\s.*:\s*(#.*)?$/;
const push = (out: CodeToken[], t: string, k: TokenKind) => { const l = out[out.length - 1]; if (!t) return; if (l && l.k === k) l.t += t; else out.push({ t, k }); };
/** four kinds only. JSON: a key counts as `keyword`, true / false / null too. */
export const tokenizeLine = (line: string, lang: CodeLang): CodeToken[] => {
  const out: CodeToken[] = [];
  if (lang === 'text') { line.split(/(<\/?[a-z_]+>)/).forEach((t) => push(out, t, /^<\/?[a-z_]+>$/.test(t) ? 'keyword' : 'string')); return out; }
  let i = 0;
  while (i < line.length) {
    const ch = line[i];
    if (lang === 'python' && ch === '#') { push(out, line.slice(i), 'comment'); break; }
    if (ch === '"' || (lang === 'python' && ch === "'")) {
      let j = i + 1;
      while (j < line.length && line[j] !== ch) j += line[j] === '\\' ? 2 : 1;
      const s = line.slice(i, Math.min(line.length, j + 1));
      push(out, s, lang === 'json' && /^\s*:/.test(line.slice(j + 1)) ? 'keyword' : 'string');
      i += s.length; continue;
    }
    const word = /^[A-Za-z_][A-Za-z0-9_]*/.exec(line.slice(i))?.[0];
    if (word) { push(out, word, (lang === 'python' ? PY.has(word) || (SOFT.test(line) && line.trimStart().startsWith(word) && !line.slice(0, i).trim()) : /^(true|false|null)$/.test(word)) ? 'keyword' : 'rest'); i += word.length; continue; }
    push(out, ch, 'rest'); i++;
  }
  return out;
};

const TRIPLE = '"""';
/** all lines of a panel. A text in triple quotes (python) may run over several lines: it is a string from the first quotes to the last; `{NAME}` in an f-text is code again. Without triple quotes = tokenizeLine for each line */
export const tokenizeCode = (lines: string[], lang: CodeLang): CodeToken[][] => {
  let open = false, f = false;
  const text = (out: CodeToken[], t: string) => t.split(f ? /(\{[^{}]*\})/ : /(?!)/).filter(Boolean).forEach((x) => push(out, x, f && x.startsWith('{') ? 'rest' : 'string'));
  return lines.map((line) => {
    if (lang !== 'python' || (!open && !line.includes(TRIPLE))) return tokenizeLine(line, lang);
    const out: CodeToken[] = [];
    line.split(TRIPLE).forEach((part, i) => {
      if (i) { if (!open) f = /(^|[^A-Za-z0-9_])[fF]$/.test(line.split(TRIPLE)[i - 1]); push(out, TRIPLE, 'string'); open = !open; }
      if (part) { if (open) text(out, part); else tokenizeLine(part, lang).forEach((t) => push(out, t.t, t.k)); }
    });
    return out;
  });
};
/** a text in triple quotes must end in the panel */
export const tripleOpen = (lines: string[]): boolean => (lines.join('\n').split(TRIPLE).length - 1) % 2 === 1;

/** "2-4,6" → [2, 3, 4, 6]; "none" → [] */
export const parseLines = (raw: string | number, count: number): number[] => {
  if (raw === 'none') return [];
  const out = String(raw).split(',').flatMap((p) => { const [a, b = a] = p.trim().split('-').map(Number); return Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i); });
  if (!out.length || out.some((n) => !(n >= 1 && n <= count))) throw new Error(`lines "${raw}": the code has lines 1–${count}`);
  return out;
};

export const CODE = { minSize: 34, sizes: [44, 42, 40, 38, 36, 34], lineH: 1.4, padX: 48, padY: 26, maxLines: 14, noteSize: 36, noteGap: 34, dim: 0.55 } as const;
export const SIDE: Record<CodeSide, { x: number; w: number }> = { full: { x: 96, w: 1728 }, left: { x: 96, w: 1010 }, right: { x: 814, w: 1010 } };
const noteW = (text: string) => interWidth(`← ${text}`, CODE.noteSize, 600);
/** with pictures the code gets the left 1330 px, the picture the rest */
export const PICS = { code: { x: 96, w: 1330 }, x: 1452, w: 372, h: 520, size: 40 } as const;
export type CodeFit = { size: number; lineH: number; x: number; y: number; w: number; h: number };
/** the largest size (44 … 34 px) at which every line and note fits. It never goes below 34 px and never wraps: then it is a problem the build reports. */
export const fitCode = (p: Pick<CodePanelProps, 'lines' | 'side' | 'note' | 'tags' | 'chips' | 'pics'>): { fit?: CodeFit; problems: string[] } => {
  const area = freeArea(p), side = p.pics ? PICS.code : SIDE[p.side], inner = side.w - 2 * CODE.padX;
  const need = (size: number) => Math.max(...p.lines.map((l, i) => monoWidth(l, size) + Math.max(0, ...p.note.filter((n) => n.line === i + 1).map((n) => CODE.noteGap + noteW(n.text)))));
  const height = (size: number) => Math.round(p.lines.length * size * CODE.lineH + 2 * CODE.padY), room = area.bottom - area.top;
  if (p.lines.length > CODE.maxLines) return { problems: [`${p.lines.length} lines of code, at most ${CODE.maxLines} fit: split the example`] };
  const size = CODE.sizes.find((s) => need(s) <= inner && height(s) <= room);
  if (size === undefined) {
    const s = CODE.minSize, problems = p.lines.flatMap((l, i) => {
      const code = monoWidth(l, s), n = p.note.find((x) => x.line === i + 1 && code + CODE.noteGap + noteW(x.text) > inner);
      return code > inner ? [`line ${i + 1} is ${l.length} characters, at ${s} px (the smallest size) ${Math.floor(inner / (s * 0.6))} fit: "${l.trim()}"`] : n ? [`the note "${n.text}" does not fit beside line ${i + 1}`] : [];
    });
    return { problems };
  }
  const h = height(size), w = p.side === 'full' && !p.pics ? Math.min(side.w, Math.max(1200, Math.ceil(need(size) + 2 * CODE.padX))) : side.w;
  return { fit: { size, lineH: size * CODE.lineH, x: p.side === 'full' && !p.pics ? (1920 - w) / 2 : side.x, y: Math.round((area.top + area.bottom - h) / 2), w, h }, problems: [] };
};
export const codeProblems = (p: CodePanelProps): string[] => {
  const out = [...fitCode(p).problems];
  p.lines.forEach((l, i) => { if (l.includes('\t')) out.push(`line ${i + 1} has a tab: use spaces`); if (/'''/.test(l) || (p.lang !== 'python' && l.includes(TRIPLE))) out.push(`line ${i + 1}: triple quotes only as """ and only in python`); });
  if (tripleOpen(p.lines)) out.push('the text in triple quotes does not end');
  p.highlight.forEach((h, i) => { if (i && h.at <= p.highlight[i - 1].at) out.push(`highlight ${i + 1} (f${h.at}) is not after highlight ${i} (f${p.highlight[i - 1].at})`); });
  for (const n of p.note) if (n.line > p.lines.length) out.push(`note "${n.text}": there is no line ${n.line}`);
  if (p.beside && p.side === 'full') out.push('something beside the code needs side: left or side: right');
  if (p.pics && p.side !== 'full') out.push('pictures beside the code need side: full');
  p.pics?.forEach((x, i) => { if (i && x.at <= p.pics![i - 1].at) out.push(`picture ${i + 1} (${x.place}) is not after picture ${i}`); if (x.text && interWidth(x.text, PICS.size, 700) > PICS.w - 40) out.push(`"${x.text}" does not fit under its picture`); });
  return [...out, ...bandProblems('CodePanel', p.tags, p.chips)];
};
/** 0..1: is line `no` highlighted · 0..1: is it stepping back because other lines are */
export const lineFocusAt = (p: Pick<CodePanelProps, 'highlight'>, no: number, f: number, ramp: (at: number) => number): { on: number; back: number } => {
  const i = p.highlight.reduce((best, h, k) => (f >= h.at ? k : best), -1);
  if (i < 0) return { on: 0, back: 0 };
  const k = ramp(p.highlight[i].at), cur = p.highlight[i].lines, prev = i ? p.highlight[i - 1].lines : [];
  const lvl = (x: boolean, y: boolean) => (x ? (y ? 1 : k) : y ? 1 - k : 0);
  return { on: lvl(cur.includes(no), prev.includes(no)), back: lvl(cur.length > 0 && !cur.includes(no), prev.length > 0 && !prev.includes(no)) };
};
export const codeWindows = (p: CodePanelProps): ActivityWindow[] => [
  { from: 0, to: 16 }, ...p.show.map((s) => ({ from: s.at, to: s.at + 14 + 3 * (s.lines.length - 1) })), ...p.highlight.map((h) => ({ from: h.at, to: h.at + 12 })),
  ...p.note.map((n) => ({ from: n.at, to: n.at + 14 })), ...p.tags.map((t) => ({ from: t.at, to: t.at + 34 })), ...p.chips.map((c) => ({ from: c.at, to: c.at + 14 })), ...(p.beside ? replyWindows(p.beside.props) : []), ...(p.pics ?? []).map((x) => ({ from: x.at, to: x.at + 16 })),
];

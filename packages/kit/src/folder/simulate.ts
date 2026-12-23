// The course's conversation picture (TASK-A01): one folder of letters, kept by the app, sent as a whole. Pure and deterministic.
// What each request contains, what Claude can know and how many tokens travel is COMPUTED here from the events; nothing is typed by hand.
//   append  letters go into the folder (an assistant letter only after the reply that brought it)
//   send    a copy of the whole folder travels to the right side; `letters` = only these travel, without the folder (the bug in the pilot lesson)
//   reply   the right side answers: an assistant letter travels back and lies loose on the left until it is appended (the next send clears it)
//   forget  the right side goes blank   ·   rename  new names   ·   pin  a note on the cover (= system), goes along with every later whole-folder send
//   pin with `draft`: the note first lies open under the folder (its full text), and moves to the cover at the pin
//   weigh   from now on the token count of every request so far is shown; `typedAt`: what the user typed, `totalAt`: what the app sent
export type Role = 'user' | 'assistant';
export type Letter = { id: string; role: Role; text: string; tokens: number };
export type Names = { left: string; right: string; folder: string };
export type FolderEvent = { id: string; at: number } & (
  | { kind: 'append'; letters: string[] }
  | { kind: 'send'; letters?: string[] }
  | { kind: 'reply'; letter: string }
  | { kind: 'forget' }
  | { kind: 'rename'; left?: string; right?: string; folder?: string }
  | { kind: 'pin'; text: string; tokens: number; draft?: { at: number; lines: string[] } }
  | { kind: 'weigh'; typedAt?: number; totalAt?: number; label?: string }
);
export type FolderInput = { letters: Letter[]; start: string[]; names: Names; events: FolderEvent[] };
export type Request = { id: string; no: number; at: number; land: number; letters: string[]; system?: { text: string; tokens: number }; whole: boolean; tokens: number; /** frame the right side forgets it (or the next request replaces it) */ gone: number };
export type Reply = { id: string; at: number; land: number; letter: string; /** frame it leaves the loose place (appended or cleared) */ gone: number };
export type FolderSim = {
  letters: Map<string, Letter>;
  /** letter id → frame it starts to move into the folder (letters that were there from the start: -Infinity) */
  filed: Array<{ letter: string; at: number }>;
  requests: Request[]; replies: Reply[]; forgets: Array<{ id: string; at: number }>;
  names: Array<{ at: number; names: Names }>;
  pin?: { at: number; text: string; tokens: number; draft?: { at: number; lines: string[] } };
  weigh?: { at: number; typedAt?: number; totalAt?: number; label?: string };
  /** the home folder steps back: from a whole-folder request landing on the right until that request goes or the folder changes */
  back: Array<{ from: number; to: number }>;
  /** tokens of the user's own letters, each counted once · tokens of all requests together */
  typed: number; sent: number;
  problems: string[];
};

export const SEND_F = 40, REPLY_F = 34, APPEND_F = 20, APPEND_STEP = 8, FORGET_F = 22, PIN_F = 22, RENAME_F = 16;
export const MAX_LETTERS = 5, MAX_REQUESTS = 4;
const busyFor = (e: FolderEvent): number => (e.kind === 'send' ? SEND_F : e.kind === 'reply' ? REPLY_F : e.kind === 'append' ? APPEND_F + APPEND_STEP * (e.letters.length - 1) : e.kind === 'forget' ? FORGET_F : e.kind === 'pin' ? PIN_F : 0);

export const simulateFolder = ({ letters: list, start, names, events }: FolderInput): FolderSim => {
  const problems: string[] = [];
  const letters = new Map(list.map((l) => [l.id, l]));
  if (letters.size !== list.length) problems.push('two letters have the same id');
  const known = (id: string, who: string) => { if (letters.has(id)) return true; problems.push(`${who}: there is no letter "${id}"`); return false; };
  const s: FolderSim = { letters, filed: [], requests: [], replies: [], forgets: [], names: [{ at: -Infinity, names }], back: [], typed: 0, sent: 0, problems };
  for (const id of start) if (known(id, 'start')) s.filed.push({ letter: id, at: -Infinity });
  const received = new Set(start);
  const inFolder = () => s.filed.map((x) => x.letter);
  let free = -Infinity, freeBy = '';
  for (const e of events) {
    const busy = busyFor(e);
    if (busy) {
      if (e.at < free) problems.push(`${e.id} (f${e.at}) starts before ${freeBy} has finished (f${free})`);
      free = e.at + busy; freeBy = e.id;
    }
    const lastRequest = s.requests[s.requests.length - 1], loose = s.replies[s.replies.length - 1];
    if (e.kind === 'append') {
      e.letters.forEach((id, i) => {
        if (!known(id, e.id)) return;
        if (inFolder().includes(id)) { problems.push(`${e.id}: letter "${id}" is already in the folder`); return; }
        if (letters.get(id)!.role === 'assistant' && !received.has(id)) problems.push(`${e.id}: "${id}" is an answer that has not come back yet`);
        const at = e.at + i * APPEND_STEP;
        s.filed.push({ letter: id, at });
        if (loose?.letter === id) loose.gone = Math.min(loose.gone, at);
      });
      if (s.filed.length > MAX_LETTERS) problems.push(`${e.id}: ${s.filed.length} letters in the folder, the picture holds ${MAX_LETTERS}`);
    } else if (e.kind === 'send') {
      const whole = !e.letters, ids = (e.letters ?? inFolder()).filter((id) => known(id, e.id));
      if (!ids.length) problems.push(`${e.id}: nothing to send, the folder is empty`);
      if (lastRequest) lastRequest.gone = Math.min(lastRequest.gone, e.at);
      if (loose) loose.gone = Math.min(loose.gone, e.at);
      const system = whole && s.pin ? { text: s.pin.text, tokens: s.pin.tokens } : undefined;
      s.requests.push({ id: e.id, no: s.requests.length + 1, at: e.at, land: e.at + SEND_F, letters: ids, whole, ...(system ? { system } : {}), tokens: ids.reduce((n, id) => n + letters.get(id)!.tokens, 0) + (system?.tokens ?? 0), gone: Infinity });
      if (s.requests.length > MAX_REQUESTS) problems.push(`${e.id}: more than ${MAX_REQUESTS} requests in one scene`);
    } else if (e.kind === 'reply') {
      if (!known(e.letter, e.id)) continue;
      if (letters.get(e.letter)!.role !== 'assistant') problems.push(`${e.id}: "${e.letter}" is a user letter, a reply is an assistant letter`);
      if (!lastRequest || lastRequest.gone < Infinity) problems.push(`${e.id}: there is no request to answer`);
      received.add(e.letter);
      s.replies.push({ id: e.id, at: e.at, land: e.at + REPLY_F, letter: e.letter, gone: Infinity });
    } else if (e.kind === 'forget') {
      if (lastRequest) lastRequest.gone = Math.min(lastRequest.gone, e.at);
      s.forgets.push({ id: e.id, at: e.at });
    } else if (e.kind === 'rename') {
      const cur = s.names[s.names.length - 1].names;
      s.names.push({ at: e.at, names: { left: e.left ?? cur.left, right: e.right ?? cur.right, folder: e.folder ?? cur.folder } });
    } else if (e.kind === 'pin') {
      if (s.pin) problems.push(`${e.id}: the cover already has a note`);
      if (e.draft && e.draft.at + 20 > e.at) problems.push(`${e.id}: the note is pinned (f${e.at}) before it can be read (f${e.draft.at})`);
      s.pin = { at: e.at, text: e.text, tokens: e.tokens, ...(e.draft ? { draft: e.draft } : {}) };
    } else {
      s.weigh = { at: e.at, ...(e.typedAt !== undefined ? { typedAt: e.typedAt } : {}), ...(e.totalAt !== undefined ? { totalAt: e.totalAt } : {}), ...(e.label ? { label: e.label } : {}) };
    }
  }
  s.back = s.requests.filter((r) => r.whole).map((r) => ({ from: r.land, to: Math.min(r.gone, ...s.filed.map((x) => x.at).filter((a) => a >= r.at), ...(s.pin && s.pin.at >= r.at ? [s.pin.at] : [])) })).filter((b) => b.to > b.from);
  const mine = new Set(s.requests.flatMap((r) => r.letters).filter((id) => letters.get(id)?.role === 'user'));
  s.typed = [...mine].reduce((n, id) => n + letters.get(id)!.tokens, 0);
  s.sent = s.requests.reduce((n, r) => n + r.tokens, 0);
  return s;
};

export const namesAt = (s: FolderSim, f: number): Names => [...s.names].reverse().find((n) => f >= n.at)!.names;
/** what the right side is looking at: a request (reading), nothing after a forget (blank), or nothing yet (idle) */
export const rightAt = (s: FolderSim, f: number): { state: 'idle' | 'reading' | 'blank'; request?: Request } => {
  const r = s.requests.find((x) => f >= x.land && f < x.gone);
  if (r) return { state: 'reading', request: r };
  const forgot = Math.max(-Infinity, ...s.forgets.map((x) => x.at).filter((x) => x <= f)), last = Math.max(-Infinity, ...s.requests.filter((x) => x.land <= f).map((x) => x.land));
  return { state: forgot > -Infinity && forgot >= last ? 'blank' : 'idle' };
};

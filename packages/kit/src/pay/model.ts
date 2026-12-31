// Paying twice (TASK-041): the pure part. An app, a Payment Service with a notebook ("key → result"), a bank statement. Nobody says here "charge" or "do not charge":
// a tap sends the key the app holds at that moment (or none), the notebook decides whether the payment is known, and only an unknown payment reaches the bank.
export const ORDER = 42;
/** frames of each part of a trip, unless the storyboard pins it to a word */
export const LEG = { join: 22, wait: 16, write: 18, charge: 36, rest: 14, answer: 34, lost: 22, min: 8 } as const;

export type PayCmd =
  /** one tap on Pay. Every time may be pinned: join (request and key are together), enter (into the service), land (the charge), back (the answer leaves), end (it arrives or breaks) */
  | { kind: 'pay'; at: number; reply: 'ok' | 'lost' | 'none'; join?: number; enter?: number; land?: number; back?: number; end?: number; /** a known payment: from here the way to the bank is quiet */ quiet?: number }
  /** the app makes a key; `tag_at` = it gets a tag, `name_at` = the name is written on it */
  | { kind: 'key'; at: number; name: string; tag_at?: number; name_at?: number; label?: string[]; label_at?: number }
  /** a request waits under the phone; `key_at` = the app's key joins it. The next tap sends this one */
  | { kind: 'request'; at: number; key_at: number }
  | { kind: 'timeout'; at: number }
  | { kind: 'reset'; at: number }
  | { kind: 'undo'; at: number };

export type PhoneState = 'pay' | 'wait' | 'timeout' | 'paid';
export type Line = { at: number; gone: number; row: number; key: string | null; order: number; /** the same order was already charged */ extra: boolean };
export type Entry = { at: number; paidAt: number; gone: number; row: number; key: string };
export type Attempt = {
  at: number; key: string | null; /** the notebook has this key already */ known: boolean; row: number; line: number; /** it was waiting under the phone since this frame, its key came at keyAt */ waited?: { at: number; keyAt: number };
  join: number; enter: number; /** the key lies in the notebook (new or matched) */ write: number; land: number | null; back: number; end: number; quiet: number; reply: 'ok' | 'lost' | 'none';
};
export type Held = { key: string; at: number; until: number; tagAt: number; nameAt: number; label?: string[]; labelAt: number };
export type PaySim = { attempts: Attempt[]; lines: Line[]; entries: Entry[]; phone: Array<{ at: number; is: PhoneState }>; held: Held[]; /** different keys, in the order they were made */ keys: string[]; resets: number[]; problems: string[] };

export const simulate = (cmds: PayCmd[]): PaySim => {
  const s: PaySim = { attempts: [], lines: [], entries: [], phone: [{ at: -Infinity, is: 'pay' }], held: [], keys: [], resets: [], problems: [] };
  const alive = <T extends { gone: number }>(xs: T[]) => xs.filter((x) => x.gone === Infinity), app = () => s.held.find((h) => h.until === Infinity);
  const phoneNow = () => s.phone[s.phone.length - 1].is;
  let waiting: { at: number; keyAt: number } | undefined;
  for (const e of [...cmds].sort((a, b) => a.at - b.at)) {
    if (e.kind === 'key') {
      const old = app(); if (old) old.until = e.at;
      if (!s.keys.includes(e.name)) s.keys.push(e.name);
      s.held.push({ key: e.name, at: e.at, until: Infinity, tagAt: e.tag_at ?? e.name_at ?? e.at, nameAt: e.name_at ?? e.at, ...(e.label ? { label: e.label } : {}), labelAt: e.label_at ?? e.at });
    } else if (e.kind === 'request') waiting = { at: e.at, keyAt: e.key_at };
    else if (e.kind === 'timeout') s.phone.push({ at: e.at, is: 'timeout' });
    else if (e.kind === 'reset') {
      for (const x of [...alive(s.lines), ...alive(s.entries)]) x.gone = e.at;
      const h = app(); if (h) h.until = e.at;
      s.phone.push({ at: e.at, is: 'pay' }); s.resets.push(e.at); waiting = undefined;
    } else if (e.kind === 'undo') {
      // what the last tap added goes, and the app is back to the key it had first
      const last = s.attempts[s.attempts.length - 1];
      for (const x of [...alive(s.lines), ...alive(s.entries)]) if (last && x.key === last.key && !last.known) x.gone = e.at;
      const h = app(), first = alive(s.entries)[0];
      if (h && first && h.key !== first.key) { h.until = e.at; s.held.push({ key: first.key, at: e.at, until: Infinity, tagAt: e.at, nameAt: e.at - 30, labelAt: e.at }); }
      s.phone.push({ at: e.at, is: 'paid' });
    } else if (e.kind === 'pay') {
      const before = s.attempts[s.attempts.length - 1];
      if (before && before.reply !== 'none' && before.end > e.at && !s.resets.some((r) => r > before.at)) s.problems.push(`tap at f${e.at}: the tap before it is still on its way until f${before.end}`);
      const held = app();
      if (waiting && (!held || held.at > waiting.keyAt || waiting.keyAt >= e.at)) s.problems.push(`the request that waits since f${waiting.at} needs the app's key at f${waiting.keyAt}, before the tap at f${e.at}`);
      const key = held?.key ?? null, known = key !== null && alive(s.entries).some((x) => x.key === key);
      const join = e.join ?? (waiting ? e.at : e.at + LEG.join), enter = e.enter ?? join + (key ? LEG.wait : 0), write = key ? enter + LEG.write : enter;
      const row = known ? alive(s.entries).find((x) => x.key === key)!.row : alive(s.entries).length, line = alive(s.lines).length;
      const land = known ? null : e.land ?? write + LEG.charge, back = e.back ?? (land ?? write) + LEG.rest, end = e.end ?? back + (e.reply === 'lost' ? LEG.lost : LEG.answer);
      const legs: Array<[string, number, number]> = [['the way to its key', waiting ? e.at - LEG.min : e.at, join], ...(land === null ? [] : [['the way to the bank', write, land] as [string, number, number]]), ...(e.reply === 'none' ? [] : [['the answer', back, end] as [string, number, number]])];
      for (const [name, a, b] of legs) if (b - a < LEG.min) s.problems.push(`tap at f${e.at}: ${name} (f${a} to f${b}) is too short to follow`);
      if (enter < join || back < (land ?? write)) s.problems.push(`tap at f${e.at}: its times are not in order (join, enter, land, back, end)`);
      if (land !== null) {
        s.lines.push({ at: land, gone: Infinity, row: line, key, order: ORDER, extra: alive(s.lines).some((x) => x.order === ORDER) });
        if (key) s.entries.push({ key, at: write, paidAt: land + 8, gone: Infinity, row });
      }
      if (phoneNow() !== 'pay') s.phone.push({ at: e.at - 14, is: 'pay' });
      s.phone.push({ at: e.at, is: 'wait' });
      if (e.reply === 'ok') s.phone.push({ at: end, is: 'paid' });
      s.attempts.push({ at: e.at, key, known, row, line, ...(waiting ? { waited: waiting } : {}), join, enter, write, land, back, end, quiet: e.quiet ?? write, reply: e.reply });
      waiting = undefined;
    }
  }
  return s;
};

export const linesAt = (s: PaySim, f: number) => s.lines.filter((x) => x.at <= f && f < x.gone);
export const entriesAt = (s: PaySim, f: number) => s.entries.filter((x) => x.at <= f && f < x.gone);
export const heldAt = (s: PaySim, f: number) => s.held.find((h) => h.at <= f && f < h.until);
/** the mark that counts at frame f */
export const phoneAt = (s: PaySim, f: number) => s.phone.reduce((a, b) => (b.at <= f ? b : a), s.phone[0]);
/** the different keys that can be seen: in the app or in the notebook */
export const keysAt = (s: PaySim, f: number) => [...new Set([...s.held.filter((h) => h.at <= f && f < h.until).map((h) => h.key), ...entriesAt(s, f).map((x) => x.key)])];
/** the different orders: the one on the phone and those on the statement */
export const ordersAt = (s: PaySim, f: number) => [...new Set([ORDER, ...linesAt(s, f).map((x) => x.order)])];

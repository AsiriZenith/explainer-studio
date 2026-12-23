// FolderStory story checks: the build fails when the picture does not say what the narration says.
import { rightAt, type FolderSim } from './simulate';

export type FolderExpect = {
  /** exactly these letters are in the request, in this order */
  sent?: Array<{ request: string; letters: string[] }>;
  tokens?: Array<{ request: string; sum: number }>;
  /** can the right side know this text? (it can only know what is in the request) */
  knows?: Array<{ request: string; text: string; is: boolean }>;
  /** all requests together, and what the user typed */
  totals?: { sent: number; typed: number };
  /** after this `forget` event nothing is lying in front of the right side */
  blank?: Array<{ after: string }>;
};
export const checkFolder = (s: FolderSim, ex: FolderExpect): string[] => {
  const out: string[] = [];
  const req = (id: string) => { const r = s.requests.find((x) => x.id === id); if (!r) out.push(`STORY CHECK: there is no request "${id}"`); return r; };
  for (const c of ex.sent ?? []) { const r = req(c.request); if (r && r.letters.join() !== c.letters.join()) out.push(`STORY CHECK failed: request ${c.request} carries [${r.letters.join(', ')}], expected [${c.letters.join(', ')}]`); }
  for (const c of ex.tokens ?? []) { const r = req(c.request); if (r && r.tokens !== c.sum) out.push(`STORY CHECK failed: request ${c.request} is ${r.tokens} tokens, expected ${c.sum}`); }
  for (const c of ex.knows ?? []) {
    const r = req(c.request); if (!r) continue;
    const has = [...r.letters.map((id) => s.letters.get(id)!.text), r.system?.text ?? ''].some((t) => t.toLowerCase().includes(c.text.toLowerCase()));
    if (has !== c.is) out.push(`STORY CHECK failed: "${c.text}" is ${has ? '' : 'not '}in request ${c.request}, expected ${c.is ? 'that it is' : 'that it is not'}`);
  }
  if (ex.totals && (s.sent !== ex.totals.sent || s.typed !== ex.totals.typed)) out.push(`STORY CHECK failed: ${s.sent} tokens sent and ${s.typed} typed, expected ${ex.totals.sent} and ${ex.totals.typed}`);
  for (const c of ex.blank ?? []) { const f = s.forgets.find((x) => x.id === c.after); if (!f) out.push(`STORY CHECK: there is no forget event "${c.after}"`); else if (rightAt(s, f.at).state !== 'blank') out.push(`STORY CHECK failed: after ${c.after} the right side still has something`); }
  return out;
};

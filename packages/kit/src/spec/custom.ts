// Custom-scene props: anchors (words) → frames, plus the checks that catch a typo before a render does (TASK-010).
import { normTokens } from './anchors';
import { checkRing, type ResolvedWindow } from '../ring';
import { MIN_EVENT_GAP, buildRingModel, type HashRingProps } from '../custom/hashRingModel';
import type { Anchor, CustomSpec } from './schema';

type R = (a: Anchor, label: string) => number;
type Fail = (m: string) => void;

export const resolveCustomProps = (spec: CustomSpec, R: R, fail: Fail): Record<string, unknown> => {
  switch (spec.custom) {
    case 'StepList': {
      const p = spec.props;
      const items = p.items.map((it, i) => ({ ...(it.no ? { no: it.no } : {}), title: it.title, ...(it.gist ? { gist: it.gist } : {}), at: R(it.at, `StepList item ${i + 1} "${it.title}"`) }));
      items.forEach((it, i) => { if (i && it.at <= items[i - 1].at) fail(`StepList: item ${i + 1} ("${it.title}") lands at f${it.at}, not after item ${i} (f${items[i - 1].at})`); });
      return { mode: p.mode, items };
    }
    case 'CompareTable': {
      const p = spec.props;
      const columns = p.columns.map((c, i) => ({ head: c.head, at: R(c.at, `CompareTable column ${i + 1} head`) }));
      const rows = p.rows.map((r) => ({ label: r.label, cells: r.cells.map((c) => ({ text: c.text, at: R(c.at, `CompareTable "${r.label}" · ${c.text}`) })) }));
      const underlines = p.underlines.map((u) => {
        const cell = p.rows[u.row]?.cells[u.col];
        if (!cell) fail(`CompareTable underline "${u.word}": no cell at row ${u.row}, col ${u.col}`);
        else if (!normTokens(cell.text).includes(normTokens(u.word)[0])) fail(`CompareTable underline: "${u.word}" is not a word of "${cell.text}"`);
        return { row: u.row, col: u.col, word: u.word, at: R(u.at, `CompareTable underline "${u.word}"`) };
      });
      for (const m of p.mono) if (!p.rows.some((r) => r.cells.some((c) => c.text.includes(m)))) fail(`CompareTable mono span "${m}" is not in any cell`);
      return { columns, rows, mono: p.mono, underlines, ...(p.footer ? { footer: { text: p.footer.text, at: R(p.footer.at, 'CompareTable footer') } } : {}) };
    }
    case 'FlipCards': {
      const p = spec.props;
      const cards = p.cards.map((c, i) => {
        const focus = R(c.focus, `FlipCards card ${i + 1} focus`);
        const flip = R(c.flip, `FlipCards card ${i + 1} flip`);
        if (flip <= focus) fail(`FlipCards card ${i + 1}: flips (f${flip}) before it is asked (f${focus})`);
        return { eyebrow: c.eyebrow, question: c.question, answer: c.answer, focus, flip };
      });
      cards.forEach((c, i) => { if (i && c.focus <= cards[i - 1].flip) fail(`FlipCards card ${i + 1} is asked (f${c.focus}) before card ${i} flips (f${cards[i - 1].flip})`); });
      return { cards, cueText: p.cue_text };
    }
    case 'Outro': {
      const p = spec.props;
      const actions = p.actions.map((a) => ({ icon: a.icon, label: a.label, pulse: a.pulse, at: R(a.at, `Outro pill "${a.label}"`) }));
      actions.forEach((a, i) => { if (i && a.at <= actions[i - 1].at) fail(`Outro: pill "${a.label}" lands at f${a.at}, not after "${actions[i - 1].label}" (f${actions[i - 1].at})`); });
      return { ...(p.series ? { series: p.series } : {}), title: p.title, actions };
    }
    case 'HashRing': {
      const p = spec.props;
      const servers = p.servers.map((s) => ({ id: s.id, label: s.label ?? s.id, ...(s.hash_name ? { hashName: s.hash_name } : {}), vnodes: s.vnodes, weight: s.weight, active: s.active, at: s.at ? R(s.at, `HashRing server ${s.id} lands`) : 0 }));
      const ids = new Set(servers.map((s) => s.id));
      if (ids.size !== servers.length) fail('HashRing: duplicate server id');
      const keys = Array.isArray(p.keys) ? p.keys : Array.from({ length: p.keys.count }, (_, i) => `${(p.keys as { prefix: string }).prefix}${i + 1}`);
      const keysAt = p.keys_at ? R(p.keys_at, 'HashRing keys land') : 0;
      const events = p.events.map((e) => ({ id: e.id, at: R(e.at, `HashRing event ${e.id}`), kind: e.kind, server: e.server, ...(e.vnodes !== undefined ? { vnodes: e.vnodes } : {}), ...(e.weight !== undefined ? { weight: e.weight } : {}) }));
      events.forEach((e, i) => {
        for (const sid of Array.isArray(e.server) ? e.server : [e.server]) if (!ids.has(sid)) fail(`HashRing event ${e.id}: unknown server "${sid}"`);
        if (i && e.at < events[i - 1].at + MIN_EVENT_GAP) fail(`HashRing: event ${e.id} (f${e.at}) must come at least ${MIN_EVENT_GAP} frames after ${events[i - 1].id} (f${events[i - 1].at}): the crash / join animation needs that long`);
      });
      if (new Set(events.map((e) => e.id)).size !== events.length) fail('HashRing: duplicate event id');
      const lookups = p.lookups.map((l) => { if (!keys.includes(l.key)) fail(`HashRing lookup: no key "${l.key}"`); return { key: l.key, at: R(l.at, `HashRing lookup ${l.key}`) }; });
      const out: HashRingProps = {
        servers, keys, keysAt, keyLabels: p.key_labels, events, lookups,
        ...(p.curl ? { curl: { at: R(p.curl.at, 'HashRing curl') } } : {}),
        ...(p.arcs === true ? { arcsAt: 0 } : typeof p.arcs === 'object' ? { arcsAt: R(p.arcs.at, 'HashRing arcs') } : {}),
        ...(p.resolve_all ? { resolveAllAt: R(p.resolve_all, 'HashRing resolve_all') } : {}),
        ...(p.bars ? { bars: { at: R(p.bars.at, 'HashRing bars'), metric: p.bars.metric } } : {}),
        ...(p.moved ? { moved: { at: R(p.moved.at, 'HashRing moved counter') } } : {}),
      };
      if (p.mod_n) {
        const ev = events.find((e) => e.id === p.mod_n!.event);
        if (!ev) fail(`HashRing mod_n: no event "${p.mod_n.event}"`);
        out.modN = { at: R(p.mod_n.at, 'HashRing mod N strip'), event: p.mod_n.event };
        if (ev && out.modN.at < ev.at) fail(`HashRing mod_n: the strip (f${out.modN.at}) comes before its event ${ev.id} (f${ev.at})`);
      }
      return out as unknown as Record<string, unknown>;
    }
  }
};

/** TASK-020: HashRing `expect:` - simulate the ring and fail the build when the story is wrong (ring/checks.ts). */
export const ringStoryChecks = (spec: CustomSpec, cprops: Record<string, unknown>, sceneFrames: number, R: R, fail: Fail): void => {
  if (spec.custom !== 'HashRing' || !spec.expect) return;
  const props = cprops as unknown as HashRingProps;
  const m = buildRingModel(props);
  const win = (w?: [Anchor, Anchor]): ResolvedWindow | undefined => (w ? [R(w[0], 'HashRing expect window from'), R(w[1], 'HashRing expect window to')] : undefined);
  const ex = spec.expect;
  const msgs = checkRing(m.sim, m.eventFrames, sceneFrames, ex as never, { owner_of: (ex.owner_of ?? []).map((c) => win(c.window)), arc_share: (ex.arc_share ?? []).map((c) => win(c.window)) });
  for (const x of msgs) fail(x);
};

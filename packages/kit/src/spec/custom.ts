// Custom-scene props: anchors (words) → frames, plus the checks that catch a typo before a render does (TASK-010).
import { normTokens } from './anchors';
import { checkRing, type ResolvedWindow } from '../ring';
import { MIN_EVENT_GAP, buildRingModel, type HashRingProps } from '../custom/hashRingModel';
import { buildZones, type ZonesProps } from '../custom/zonesModel';
import { buildCache, eventSpacingProblems, MIN_NOTE_LEN, type CacheFlowProps } from '../custom/cacheModel';
import { checkCache } from '../cache';
import type { Anchor, CustomSpec } from './schema';

type R = (a: Anchor, label: string) => number;
type Fail = (m: string) => void;

export const resolveCustomProps = (spec: CustomSpec, R: R, fail: Fail): Record<string, unknown> => {
  switch (spec.custom) {
    case 'StepList': {
      const p = spec.props;
      const items = p.items.map((it, i) => ({ ...(it.no ? { no: it.no } : {}), title: it.title, ...(it.gist ? { gist: it.gist } : {}), at: R(it.at, `StepList item ${i + 1} "${it.title}"`) }));
      items.forEach((it, i) => { if (i && it.at <= items[i - 1].at) fail(`StepList: item ${i + 1} ("${it.title}") lands at f${it.at}, not after item ${i} (f${items[i - 1].at})`); });
      return { mode: p.mode, items, ...(p.pulses.length ? { pulses: p.pulses.map((a, i) => R(a, `StepList pulse ${i + 1}`)) } : {}) };
    }
    case 'CompareTable': {
      const table = (p: typeof spec.props, tag: string) => {
        const columns = p.columns.map((c, i) => ({ head: c.head, at: R(c.at, `CompareTable${tag} column ${i + 1} head`) }));
        const rows = p.rows.map((r) => ({ label: r.label, cells: r.cells.map((c) => ({ text: c.text, at: R(c.at, `CompareTable${tag} "${r.label}" · ${c.text}`) })) }));
        const underlines = p.underlines.map((u) => {
          const cell = p.rows[u.row]?.cells[u.col];
          if (!cell) fail(`CompareTable underline "${u.word}": no cell at row ${u.row}, col ${u.col}`);
          else if (!normTokens(cell.text).includes(normTokens(u.word)[0])) fail(`CompareTable underline: "${u.word}" is not a word of "${cell.text}"`);
          return { row: u.row, col: u.col, word: u.word, at: R(u.at, `CompareTable underline "${u.word}"`) };
        });
        for (const m of p.mono) if (!p.rows.some((r) => r.cells.some((c) => c.text.includes(m)))) fail(`CompareTable mono span "${m}" is not in any cell`);
        return { columns, rows, mono: p.mono, underlines, ...(p.footer ? { footer: { text: p.footer.text, at: R(p.footer.at, 'CompareTable footer') } } : {}) };
      };
      const p = spec.props;
      return { ...table(p, ''), ...(p.then && p.swap_at ? { then: table(p.then as typeof spec.props, ' (second table)'), swapAt: R(p.swap_at, 'CompareTable swap_at') } : {}) };
    }
    case 'FlipCards': {
      const p = spec.props;
      const cards = p.cards.map((c, i) => {
        const focus = R(c.focus, `FlipCards card ${i + 1} focus`);
        const flip = R(c.flip, `FlipCards card ${i + 1} flip`);
        if (flip <= focus) fail(`FlipCards card ${i + 1}: flips (f${flip}) before it is asked (f${focus})`);
        const lines = c.lines?.map((l, li) => ({ text: l.text, at: R(l.at, `FlipCards card ${i + 1} answer line ${li + 1}`) }));
        lines?.forEach((l, li) => { if (li && l.at <= lines[li - 1].at) fail(`FlipCards card ${i + 1}: answer line ${li + 1} (f${l.at}) is not after line ${li} (f${lines[li - 1].at})`); });
        return { eyebrow: c.eyebrow, question: c.question, answer: c.answer, focus, flip, ...(lines ? { lines } : {}) };
      });
      cards.forEach((c, i) => { if (i && c.focus <= cards[i - 1].flip) fail(`FlipCards card ${i + 1} is asked (f${c.focus}) before card ${i} flips (f${cards[i - 1].flip})`); });
      return { cards, cueText: p.cue_text };
    }
    case 'Outro': {
      const p = spec.props;
      const actions = p.actions.map((a) => ({ icon: a.icon, label: a.label, pulse: a.pulse, at: R(a.at, `Outro pill "${a.label}"`), ...(a.until ? { until: R(a.until, `Outro pill "${a.label}" until`) } : {}) }));
      actions.forEach((a, i) => { if (i && a.at <= actions[i - 1].at) fail(`Outro: pill "${a.label}" lands at f${a.at}, not after "${actions[i - 1].label}" (f${actions[i - 1].at})`); if (a.until !== undefined && a.until <= a.at) fail(`Outro: pill "${a.label}" ends before it lands`); });
      return { ...(p.series ? { series: p.series } : {}), title: p.title, actions };
    }
    case 'HashZones': {
      const p = spec.props;
      const servers = p.servers.map((s) => ({ id: s.id, label: s.label ?? s.id, ...(s.hash_name ? { hashName: s.hash_name } : {}), ...(s.hash_sep ? { hashSep: s.hash_sep } : {}), vnodes: s.vnodes, weight: s.weight, active: s.active, at: s.at ? R(s.at, `HashZones server ${s.id} lands`) : 0 }));
      const ids = new Set(servers.map((s) => s.id));
      if (ids.size !== servers.length) fail('HashZones: duplicate server id');
      const keys = Array.isArray(p.keys) ? p.keys : Array.from({ length: p.keys.count }, (_, i) => `${(p.keys as { prefix: string }).prefix}${i + 1}`);
      const opt = (a: Anchor | undefined, l: string) => (a ? R(a, l) : undefined);
      const events = p.events.map((e) => {
        const sweepAt = opt(e.sweep_at, `HashZones event ${e.id} sweep`), pointAt = opt(e.point_at, `HashZones event ${e.id} points`), arcAt = opt(e.arc_at, `HashZones event ${e.id} arc`);
        return { id: e.id, at: R(e.at, `HashZones event ${e.id}`), kind: e.kind, server: e.server, ...(e.vnodes !== undefined ? { vnodes: e.vnodes } : {}), ...(e.weight !== undefined ? { weight: e.weight } : {}), ...(sweepAt !== undefined ? { sweepAt } : {}), ...(pointAt !== undefined ? { pointAt } : {}), ...(arcAt !== undefined ? { arcAt } : {}) };
      });
      events.forEach((e, i) => {
        for (const sid of Array.isArray(e.server) ? e.server : [e.server]) if (!ids.has(sid)) fail(`HashZones event ${e.id}: unknown server "${sid}"`);
        if (i && e.at < events[i - 1].at + MIN_EVENT_GAP) fail(`HashZones: event ${e.id} (f${e.at}) must come at least ${MIN_EVENT_GAP} frames after ${events[i - 1].id} (f${events[i - 1].at})`);
      });
      if (new Set(events.map((e) => e.id)).size !== events.length) fail('HashZones: duplicate event id');
      const evIds = new Set(events.map((e) => e.id));
      for (const c of [p.counter, p.mod_n]) if (c && !evIds.has(c.event)) fail(`HashZones: no event "${c.event}" for the counter`);
      const lookups = p.lookups.map((l) => { if (!keys.includes(l.key)) fail(`HashZones lookup: no key "${l.key}"`); const showAt = opt(l.show_at, `HashZones lookup ${l.key} shows`); return { key: l.key, at: R(l.at, `HashZones lookup ${l.key}`), ...(showAt !== undefined ? { showAt } : {}) }; });
      const out: ZonesProps = {
        servers, keys, events, lookups, names: p.names,
        ...(p.curl ? { curl: { lineAt: R(p.curl.line_at, 'HashZones number line'), at: R(p.curl.at, 'HashZones curl'), ...(p.curl.dur ? { dur: p.curl.dur } : {}) } } : {}),
        ...(p.areas ? { areasAt: R(p.areas.at, 'HashZones areas') } : {}),
        ...(p.rest_at ? { restAt: R(p.rest_at, 'HashZones rest of the keys') } : {}),
        ...(p.pct_at ? { pctAt: R(p.pct_at, 'HashZones percent') } : {}),
        ...(p.bars ? { barsAt: R(p.bars.at, 'HashZones bars'), ...(p.bars.off ? { barsOff: R(p.bars.off, 'HashZones bars off') } : {}), ...(p.bars.back ? { barsBack: R(p.bars.back, 'HashZones bars back') } : {}) } : {}),
        ...(p.counter ? { counter: { at: R(p.counter.at, 'HashZones counter'), event: p.counter.event, pulses: p.counter.pulses.map((a) => R(a, 'HashZones counter pulse')) } } : {}),
        ...(p.mod_n ? { modN: { at: R(p.mod_n.at, 'HashZones mod N'), event: p.mod_n.event } } : {}),
        ...(p.chip ? { chip: { at: R(p.chip.at, 'HashZones chip'), text: p.chip.text, ...(p.chip.len ? { len: p.chip.len } : {}) } } : {}),
        ...(p.focus.length ? { focus: p.focus.map((x) => ({ server: x.server, at: R(x.at, 'HashZones focus') })) } : {}),
        ...(p.key_label ? { keyLabel: true } : {}),
        ...(p.seam_label ? { seamLabel: R(p.seam_label, 'HashZones seam label') } : {}),
        ...(p.point_names ? (ids.has(p.point_names.server) ? { pointNames: { server: p.point_names.server, at: R(p.point_names.at, 'HashZones point names'), ...(p.point_names.len ? { len: p.point_names.len } : {}) } } : fail(`HashZones point_names: unknown server "${p.point_names.server}"`)) : {}),
        ...(p.bar_tag ? (ids.has(p.bar_tag.server) ? { barTag: { server: p.bar_tag.server, at: R(p.bar_tag.at, 'HashZones bar tag'), text: p.bar_tag.text } } : fail(`HashZones bar_tag: unknown server "${p.bar_tag.server}"`)) : {}),
        ...(p.zero_off ? { zeroOffAt: R(p.zero_off, 'HashZones zero off') } : {}),
        ...(p.pulses.length ? { pulses: p.pulses.map((q, i) => (typeof q === 'object' && 'at' in q && !('phrase' in q) ? { at: R(q.at, `HashZones pulse ${i + 1}`), ...(q.server ? { server: q.server } : {}), ...(q.bars ? { bars: true } : {}), ...(q.seam ? { seam: true } : {}), ...(q.label ? { label: true } : {}), ...(q.dur ? { dur: q.dur } : {}) } : R(q as Anchor, `HashZones pulse ${i + 1}`))) } : {}),
      };
      for (const l of lookups) if (l.showAt !== undefined && l.showAt > l.at) fail(`HashZones lookup ${l.key}: the key shows (f${l.showAt}) after its arrow (f${l.at})`);
      return out as unknown as Record<string, unknown>;
    }
    case 'CacheFlow': {
      const p = spec.props;
      const keysOf = Object.keys(p.db);
      const opt = (a: Anchor | undefined, l: string) => (a ? R(a, l) : undefined);
      const events = p.events.map((e) => {
        if (e.kind !== 'reset' && !e.key) fail(`CacheFlow event ${e.id}: ${e.kind} needs a key`);
        if (e.key && e.kind === 'write' && !keysOf.includes(e.key)) fail(`CacheFlow event ${e.id}: write to "${e.key}", which is not a database row`);
        if (e.kind === 'write' && (!e.value || !e.mode)) fail(`CacheFlow event ${e.id}: a write needs a value and a mode`);
        return { id: e.id, at: R(e.at, `CacheFlow event ${e.id}`), kind: e.kind, ...(e.key ? { key: e.key } : {}), ...(e.value ? { value: e.value } : {}), ...(e.mode ? { mode: e.mode } : {}) };
      });
      if (new Set(events.map((e) => e.id)).size !== events.length) fail('CacheFlow: duplicate event id');
      for (const c of p.cache_init) if (c.value === undefined && !keysOf.includes(c.key)) fail(`CacheFlow cache_init "${c.key}" is not a database row (give it a value)`);
      if (p.cache_init.length > p.slots) fail(`CacheFlow: cache_init has ${p.cache_init.length} entries for ${p.slots} slots`);
      const timingAt = p.timing === true ? 0 : p.timing === false ? undefined : R(p.timing.at, 'CacheFlow timing chips');
      const fullAt = opt(p.full_at, 'CacheFlow full tag');
      const cacheAt = opt(p.cache_at, 'CacheFlow cache_at');
      const out: CacheFlowProps = {
        slots: p.slots, evict: p.evict, db: p.db, events: events as CacheFlowProps['events'],
        cacheInit: p.cache_init.map((c) => ({ key: c.key, ...(c.value ? { value: c.value } : {}), ...(c.at ? { at: R(c.at, `CacheFlow cache_init ${c.key}`) } : {}) })),
        ...(p.counter ? { counter: { at: R(p.counter.at, 'CacheFlow counter'), pulses: p.counter.pulses.map((a) => R(a, 'CacheFlow counter pulse')) } } : {}),
        ...(timingAt !== undefined ? { timingAt } : {}),
        steps: p.steps.map((s) => ({ no: s.no, edge: s.edge, at: R(s.at, `CacheFlow step ${s.no}`) })),
        ...(p.ttl ? (keysOf.includes(p.ttl.key) ? { ttl: { key: p.ttl.key, at: R(p.ttl.at, 'CacheFlow ttl ring'), until: R(p.ttl.until, 'CacheFlow ttl expiry') } } : fail(`CacheFlow ttl: "${p.ttl.key}" is not a database row`)) : {}),
        focus: p.focus.map((x) => ({ part: x.part, at: R(x.at, 'CacheFlow focus') })),
        notes: p.notes.map((n, i) => ({ at: R(n.at, `CacheFlow note ${i + 1} "${n.text}"`), text: n.text, len: n.len })),
        ...(p.lru_pointer ? { lruPointer: { at: R(p.lru_pointer.at, 'CacheFlow LRU pointer'), ...(p.lru_pointer.off ? { off: R(p.lru_pointer.off, 'CacheFlow LRU pointer off') } : {}) } } : {}),
        ...(fullAt !== undefined ? { fullAt } : {}),
        ...(cacheAt !== undefined ? { cacheAt } : {}),
        ...(p.pills.length ? { pills: p.pills.map((x) => ({ text: x.text, icon: x.icon, at: R(x.at, `CacheFlow pill "${x.text}"`), until: R(x.until, `CacheFlow pill "${x.text}" until`) })) } : {}),
        ...(p.load.length ? { load: p.load.map((l) => ({ at: R(l.at, 'CacheFlow load'), to: l.to })) } : {}),
        hue: '',
      };
      out.notes.forEach((n, i) => { if (i && n.at < out.notes[i - 1].at + Math.min(out.notes[i - 1].len, MIN_NOTE_LEN * 4)) fail(`CacheFlow: note "${n.text}" (f${n.at}) starts before the note "${out.notes[i - 1].text}" is gone (f${out.notes[i - 1].at + out.notes[i - 1].len}); shorten its len`); });
      if (out.ttl && out.ttl.until <= out.ttl.at) fail('CacheFlow ttl: it expires before the ring starts');
      for (const x of eventSpacingProblems(buildCache(out))) fail(x);
      return out as unknown as Record<string, unknown>;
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

/** HashZones has the same simulation; the checks only need `sim` and the event frames (state i starts at event i's frame). */
const buildZonesForChecks = (p: ZonesProps) => { const z = buildZones(p); return { sim: z.sim, eventFrames: p.events.map((e) => e.at) }; };

/** TASK-020: HashRing `expect:` - simulate the ring and fail the build when the story is wrong (ring/checks.ts). */
export const ringStoryChecks = (spec: CustomSpec, cprops: Record<string, unknown>, sceneFrames: number, R: R, fail: Fail): void => {
  if ((spec.custom !== 'HashRing' && spec.custom !== 'HashZones') || !spec.expect) return;
  const m = spec.custom === 'HashZones' ? buildZonesForChecks(cprops as unknown as ZonesProps) : buildRingModel(cprops as unknown as HashRingProps);
  const win = (w?: [Anchor, Anchor]): ResolvedWindow | undefined => (w ? [R(w[0], 'HashRing expect window from'), R(w[1], 'HashRing expect window to')] : undefined);
  const ex = spec.expect;
  const msgs = checkRing(m.sim, m.eventFrames, sceneFrames, ex as never, { owner_of: (ex.owner_of ?? []).map((c) => win(c.window)), arc_share: (ex.arc_share ?? []).map((c) => win(c.window)) });
  for (const x of msgs) fail(x);
};

/** TASK-030: CacheFlow `expect:` - simulate the cache and fail the build when the story is wrong (cache/checks.ts). */
export const cacheStoryChecks = (spec: CustomSpec, cprops: Record<string, unknown>, sceneFrames: number, R: R, fail: Fail): void => {
  if (spec.custom !== 'CacheFlow' || !spec.expect) return;
  const m = buildCache(cprops as unknown as CacheFlowProps);
  const win = (w?: [Anchor, Anchor]): [number, number] | undefined => (w ? [R(w[0], 'CacheFlow expect window from'), R(w[1], 'CacheFlow expect window to')] : undefined);
  const ex = spec.expect;
  for (const x of checkCache(m.sim, m.eventFrames, m.cacheFrames, sceneFrames, ex as never, { hits: (ex.hits ?? []).map((c) => win(c.window)), cache_has: (ex.cache_has ?? []).map((c) => win(c.window)), stale: (ex.stale ?? []).map((c) => win(c.window)) })) fail(x);
};

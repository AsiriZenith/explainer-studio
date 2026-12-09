// Custom-scene props: anchors (words) → frames, plus the checks that catch a typo before a render does (TASK-010).
import { normTokens } from './anchors';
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
  }
};

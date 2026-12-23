// Text measurement without a browser (TASK-A01): the advance widths of the bundled Inter (1/1000 em, read from the woff2 files), so the build can say
// "this does not fit" before anything is rendered. JetBrains Mono is 0.6 em per character.
export const MONO_EM = 0.6;
const FIRST = 32;
const EXTRA = '’“”…·→✓✗–';
const W: Record<500 | 600 | 700, number[]> = {
  500: [267, 304, 495, 639, 646, 993, 653, 313, 369, 369, 521, 667, 303, 462, 303, 370, 646, 415, 616, 627, 656, 603, 630, 571, 629, 630, 303, 315, 667, 667, 667, 527, 982, 709, 657, 733, 722, 603, 589, 748, 745, 272, 575, 688, 565, 913, 756, 767, 642, 769, 648, 646, 653, 740, 709, 1003, 701, 696, 641, 369, 370, 369, 477, 463, 337, 568, 618, 577, 618, 587, 379, 620, 602, 252, 252, 559, 252, 888, 602, 604, 618, 618, 387, 539, 340, 602, 575, 829, 557, 575, 559, 440, 346, 440, 667, 277, 474, 471, 910, 303, 954, 884, 885, 500],
  600: [252, 321, 523, 644, 650, 1004, 663, 326, 373, 373, 540, 673, 319, 465, 319, 379, 660, 423, 623, 636, 666, 612, 640, 576, 640, 640, 319, 329, 673, 673, 673, 543, 999, 728, 659, 737, 722, 605, 588, 749, 746, 277, 580, 703, 565, 922, 759, 769, 645, 773, 652, 650, 660, 736, 728, 1020, 720, 713, 652, 373, 379, 373, 481, 469, 351, 574, 624, 583, 624, 591, 389, 625, 612, 262, 262, 569, 262, 900, 612, 609, 624, 624, 397, 549, 353, 612, 587, 839, 569, 588, 566, 455, 359, 455, 673, 294, 507, 501, 956, 319, 954, 883, 884, 500],
  700: [237, 338, 552, 649, 655, 1016, 672, 339, 377, 377, 559, 679, 334, 468, 334, 388, 674, 431, 630, 646, 676, 622, 649, 582, 651, 649, 334, 343, 679, 679, 679, 560, 1016, 747, 662, 740, 722, 607, 587, 750, 747, 281, 584, 719, 565, 932, 762, 771, 648, 777, 657, 655, 667, 732, 747, 1038, 738, 731, 664, 377, 388, 377, 487, 476, 365, 581, 630, 588, 630, 596, 398, 632, 623, 271, 271, 580, 271, 913, 623, 613, 630, 630, 407, 560, 366, 623, 600, 850, 580, 602, 573, 469, 372, 469, 679, 311, 540, 532, 1002, 334, 954, 882, 883, 500],
};
/** width in px of one line of Inter (no letter spacing, no kerning: a hair wider than drawn) */
export const interWidth = (text: string, size: number, weight: 500 | 600 | 700 = 600): number => {
  const t = W[weight];
  let w = 0;
  for (const ch of text) {
    const c = ch.codePointAt(0)! - FIRST, x = EXTRA.indexOf(ch);
    w += (c >= 0 && c < 95 ? t[c] : x >= 0 ? t[95 + x] : 700) / 1000;
  }
  return w * size;
};
export const monoWidth = (text: string, size: number): number => [...text].length * MONO_EM * size;
/** greedy word wrap, the way the browser does it */
export const wrapInter = (text: string, size: number, maxWidth: number, weight: 500 | 600 | 700 = 600): string[] => {
  const lines: string[] = [];
  let cur = '';
  for (const w of text.trim().split(/\s+/)) {
    const next = cur ? `${cur} ${w}` : w;
    if (cur && interWidth(next, size, weight) > maxWidth) { lines.push(cur); cur = w; } else cur = next;
  }
  return cur ? [...lines, cur] : lines;
};

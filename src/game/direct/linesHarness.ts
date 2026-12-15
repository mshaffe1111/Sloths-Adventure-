/**
 * 4-4 "BOTH HANDS"'s toy rows (ENG-44A; World 4's mix, 4-4: "no ground at all, just the soldiers' ropes in a storm, and you don't let go"),
 * DEV only, in no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its ids. On World 4's own config (4-1's).
 *
 *   4-70 LINES  (P1): a short taut line over the ledge (the teach), then off the edge over the white: a taut line, a hanging line on its
 *               pulley (the swing: the catch automatic, one tap lets go), a taut line, the far ledge. Hanging is his rest; a line is caught
 *               falling from a line (engine.ts lineHeld). Read by linesRow.test.ts (the real engine, both settings) and the bots.
 *   4-71 HORN   (P2): line A (his rest), then line B on a winch (the horn, Dot looks up, then B jerks and sags), the far ledge. Holding still
 *               on A through a horn is safe; on B at the jerk he is shaken off. Read by winchRow.test.ts and the bots.
 */
import type { DirectLayout, Setting } from './lay.ts';
import type { TempoSpec } from '../tempo.ts';

export const LINES_TOY = '4-70';
export const HORN_LINE_TOY = '4-71';

/** the lines toy: the near ledge's floor and end, the teach line, the three lines over the white, the far ledge (x, and their y) */
export const LINES_ROW = {
  width: 3400, height: 1100, floor: 700, spawn: 140, flag: 200, ledge: 900,
  /** the teach line over the ledge: hung ROPE_RISE (146) over it, so a plain jump puts his hands on it */
  teach: { x0: 300, x1: 620, y: 554 },
  /** off the edge: the first line starts over the ledge's end (he jumps up to it from the ledge) and runs out over the white */
  a: { x0: 780, x1: 1300, y: 554 },
  /** the hanging line, on its pulley: its anchor and its foot (a liana's swing, on the bar) */
  swing: { x: 1500, top: 150, bottom: 590 },
  /** the last line, caught off the swing; it runs in over the far ledge, where Down lets go onto it */
  b: { x0: 1700, x1: 2460, y: 554 },
  far: 2380, exit: 3200,
  /** the white: the mist's top, under the lines */
  mistTop: 820,
} as const;

/** the toys' bar (a hanging line swings the bar, as every liana of a direct level does): the liana toy's (lianaHarness.ts), its own copy */
const LINE_TEMPO: TempoSpec = { beats: 4, bar: 2.85, easyStretch: 3.3 / 2.85, lock: 0 };

export function linesToyLayout(_setting: Setting): DirectLayout {
  const T = LINES_ROW;
  return {
    width: T.width, height: T.height, spawn: { x: T.spawn, floor: T.floor }, exit: { x: T.exit, floor: T.floor }, tempo: LINE_TEMPO,
    beats: [
      {
        name: 'A the ledge and the teach line', x0: 0, x1: T.ledge,
        floors: [{ x0: 0, x1: T.ledge, y: T.floor, style: 'moss_stone' }],
        flags: [{ x: T.flag, floor: T.floor }],
        lines: [{ ...T.teach, foot: T.floor }],
        mist: { x0: 0, x1: T.width, top: T.mistTop },
      },
      {
        name: 'B over the white', x0: T.ledge, x1: T.far,
        lines: [{ ...T.a, foot: T.floor }, { ...T.b, foot: T.floor }],
        lianas: [{ ...T.swing, line: true }],
      },
      {
        name: 'C the far ledge', x0: T.far, x1: T.width,
        floors: [{ x0: T.far, x1: T.width, y: T.floor, style: 'moss_stone' }],
      },
    ],
  };
}

/** the horn toy: the near ledge, line A (the rest) and line B on its winch, a tapped hop apart, the far ledge (x, and their y) */
export const HORN_LINE_ROW = {
  width: 2900, height: 1100, floor: 700, spawn: 140, flag: 300, ledge: 800,
  a: { x0: 700, x1: 1260, y: 554 },
  b: { x0: 1350, x1: 1960, y: 554 },
  far: 1880, exit: 2700, mistTop: 820,
  /** the winch on B: every 3 bars (8.55 s Normal, 9.9 s Easy), the horn 1.5 s (3 s on Easy), the jerk 1.2 s, a bar into the cycle */
  winch: { every: 3, warn: 1.5, jerk: 1.2, shift: 1 },
} as const;

export function hornLineToyLayout(_setting: Setting): DirectLayout {
  const T = HORN_LINE_ROW;
  return {
    width: T.width, height: T.height, spawn: { x: T.spawn, floor: T.floor }, exit: { x: T.exit, floor: T.floor }, tempo: LINE_TEMPO,
    beats: [
      {
        name: 'A the ledge and line A, the rest', x0: 0, x1: T.a.x1,
        floors: [{ x0: 0, x1: T.ledge, y: T.floor, style: 'moss_stone' }],
        flags: [{ x: T.flag, floor: T.floor }],
        lines: [{ ...T.a, foot: T.floor }],
        mist: { x0: 0, x1: T.width, top: T.mistTop },
      },
      {
        name: 'B line B on its winch', x0: T.a.x1, x1: T.far,
        lines: [{ ...T.b, foot: T.floor }],
        winches: [{ x: (T.b.x0 + T.b.x1) / 2, y: T.b.y, ...T.winch }],
      },
      {
        name: 'C the far ledge', x0: T.far, x1: T.width,
        floors: [{ x0: T.far, x1: T.width, y: T.floor, style: 'moss_stone' }],
      },
    ],
  };
}

/**
 * 4-4 "BOTH HANDS"'s toy rows (ENG-44A; World 4's mix, 4-4: "no ground at all, just the soldiers' ropes in a storm, and you don't let go"),
 * DEV only, in no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its ids. On World 4's own config (4-1's).
 *
 *   4-70 LINES  (P1): a short taut line over the ledge (the teach), then off the edge over the white: a taut line, a hanging line on its
 *               pulley (the swing: the catch automatic, one tap lets go), a taut line, the far ledge. Hanging is his rest; a line is caught
 *               falling from a line (engine.ts lineHeld). Read by linesRow.test.ts (the real engine, both settings) and the bots.
 *   4-71 HORN   (P2): line A (his rest), then line B on a winch (the horn, Dot looks up, then B jerks and sags), the far ledge. Holding still
 *               on A through a horn is safe; on B at the jerk he is shaken off. Read by winchRow.test.ts and the bots.
 *   4-72 STORM  (P3): the lines toy's way with a gust lane over the white, its chime on line A's end post. Holding on (a line, a swing)
 *               through a gust is safe (wind pushes him only in the air); a let-go with the wind behind goes further, into it falls short.
 *               Read by stormRow.test.ts and the bots.
 *   4-73 BROKEN (P5): line A ends short (broken); the only way on is a long let-go with the gust behind (no hop makes it in the calm),
 *               onto line B, the far ledge. Easy: the gap is shorter and a catch line under it leads back to the near ledge. Read by
 *               brokenRow.test.ts and the bots.
 *   4-74 HUNG   (P4): line A over the white with the soldiers' hung platform under it (a flag, a heart): Down drops him onto it, a jump
 *               from it catches A again; then line B and the far ledge. Read by hungRow.test.ts and the bots.
 */
import type { DirectLayout, Setting } from './lay.ts';
import type { TempoSpec } from '../tempo.ts';

export const LINES_TOY = '4-70';
export const HORN_LINE_TOY = '4-71';
export const STORM_TOY = '4-72';
export const BROKEN_TOY = '4-73';
export const HUNG_TOY = '4-74';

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
    width: T.width, height: T.height, spawn: { x: T.spawn, floor: T.floor }, exit: { x: T.exit, floor: T.floor }, sky: 'storm', tempo: LINE_TEMPO,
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
  /** (B is short enough to cross in Easy's calm: 450 px at 120 px/s is 3.75 s, the calm 5.7 s on Easy, 5.85 on Normal) */
  b: { x0: 1350, x1: 1800, y: 554 },
  far: 1720, exit: 2500, mistTop: 820,
  /** the winch on B: every 3 bars (8.55 s Normal, 9.9 s Easy), the horn 1.5 s (3 s on Easy), the jerk 1.2 s; its first horn (2.6 bars
   *  in) comes as he reaches A's end, so the one who goes straight on is on B when it jerks, and the one who waits on A goes in the calm
   *  (a bar in, the bots crossed in the calm by luck and the skill's plant did not bite, ENG-44A) */
  winch: { every: 3, warn: 1.5, jerk: 1.2, shift: 2.6 },
} as const;

export function hornLineToyLayout(_setting: Setting): DirectLayout {
  const T = HORN_LINE_ROW;
  return {
    width: T.width, height: T.height, spawn: { x: T.spawn, floor: T.floor }, exit: { x: T.exit, floor: T.floor }, sky: 'storm', tempo: LINE_TEMPO,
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

/**
 * the storm toy: the lines toy's way, and a gust lane over the white (its floor the white's top), its chime on line A's end post. The gust
 * keeps its own cycle (GUST.period 6.4 s, the lead's ruling), which on Easy all but locks to two swings of the bar (6.6 s): with no offset
 * a forward swing on Easy never met a full gust in three cycles. `offset` 2 s puts a forward swing in a full gust in the first one on
 * both settings (searched, ENG-44A: 0.0 left Easy none)
 */
export const STORM_ROW = { lane: { x0: 1250, x1: 2300 }, chime: LINES_ROW.a.x1, offset: 2 } as const;

/** the storm toy (`dir` the wind's way: the toy blows the way on; the tests turn it to blow into him) */
export function stormToyLayout(setting: Setting, dir: 1 | -1 = 1): DirectLayout {
  const L = linesToyLayout(setting), T = LINES_ROW, S = STORM_ROW;
  const chime = dir > 0 ? S.chime : T.b.x0;
  return { ...L, beats: L.beats.map((b, i) => (i === 1 ? { ...b, gusts: [{ x0: S.lane.x0, x1: S.lane.x1, floor: T.mistTop, dir, chimes: [chime], offset: S.offset }] } : b)) };
}

/**
 * the broken-line toy: the near ledge, line A broken at its right end, the gap (Normal 360 px: a held hop with the leaf makes 280 in the
 * calm and 400 with the gust behind, flown, lineReach.ts; Easy 320), line B, the far ledge; a gust lane over the gap, its chime on A's
 * post. Easy's catch line hangs LOW under the gap (146 px under A: from it no hop reaches line B, so the gust is still the way on, Easy
 * softens and never removes), on under B to catch a held let-go's glide too, its left end 20 px off a low step beside the near ledge: a hop back lands on the step, and a jump from
 * the step takes him back up to the ledge and line A. (A first cut hung it 66 px under A and on under B's start: a hop off its end
 * caught B, and Easy needed no gust; levelLines.test.ts caught it)
 */
export const BROKEN_ROW = {
  width: 3200, height: 1100, floor: 700, spawn: 140, flag: 300, ledge: 860,
  /** the low step beside the near ledge, under the catch line's left end */
  step: { x1: 1000, y: 760 },
  a: { x0: 800, x1: 1300, y: 554 },
  gap: { normal: 360, easy: 320 },
  bEnd: 2300, far: 2220, exit: 3000, mistTop: 820,
  lane: { x0: 1200, x1: 2300 },
  catch: { x0: 1020, x1: 1900, y: 700 },
} as const;

export function brokenToyLayout(setting: Setting): DirectLayout {
  const T = BROKEN_ROW, bx = T.a.x1 + T.gap[setting];
  return {
    width: T.width, height: T.height, spawn: { x: T.spawn, floor: T.floor }, exit: { x: T.exit, floor: T.floor }, sky: 'storm',
    beats: [
      {
        name: 'A the ledge and the broken line', x0: 0, x1: T.a.x1,
        floors: [{ x0: 0, x1: T.ledge, y: T.floor, style: 'moss_stone' }, { x0: T.ledge, x1: T.step.x1, y: T.step.y, style: 'moss_stone' }],
        flags: [{ x: T.flag, floor: T.floor }],
        lines: [{ ...T.a, foot: T.floor, broken: 'right' }],
        mist: { x0: 0, x1: T.width, top: T.mistTop },
      },
      {
        name: 'B the gap, line B', x0: T.a.x1, x1: T.far,
        lines: [{ x0: bx, x1: T.bEnd, y: T.a.y, foot: T.floor }, ...(setting === 'easy' ? [{ ...T.catch, foot: T.step.y + 60 }] : [])],
        gusts: [{ x0: T.lane.x0, x1: T.lane.x1, floor: T.mistTop, dir: 1, chimes: [T.a.x0] }],
      },
      {
        name: 'C the far ledge', x0: T.far, x1: T.width,
        floors: [{ x0: T.far, x1: T.width, y: T.floor, style: 'moss_stone' }],
      },
    ],
  };
}

/** the hung-platform toy: line A over the white with the deck hung under it (166 px under the line: he stands under it, and a plain jump
 *  from the deck puts his hands on it), a flag and a heart on the deck, line B a tapped hop on, the far ledge */
export const HUNG_ROW = {
  width: 2900, height: 1100, floor: 700, spawn: 140, ledge: 900,
  a: { x0: 780, x1: 1400, y: 554 },
  deck: { x0: 1100, x1: 1340, y: 720 },
  flag: 1180, heart: 1290,
  b: { x0: 1500, x1: 2200, y: 554 },
  far: 2120, exit: 2700, mistTop: 820,
} as const;

export function hungToyLayout(_setting: Setting): DirectLayout {
  const T = HUNG_ROW;
  return {
    width: T.width, height: T.height, spawn: { x: T.spawn, floor: T.floor }, exit: { x: T.exit, floor: T.floor }, sky: 'storm',
    // (the toy plays on 4-1's config, a climb, where a further flag is a HIGHER one: the deck's flag is under the spawn's floor, so the
    //  flags count in the order he meets them, as on a run)
    flagsMet: true,
    beats: [
      {
        name: 'A the ledge, line A and the hung platform', x0: 0, x1: T.a.x1,
        floors: [{ x0: 0, x1: T.ledge, y: T.floor, style: 'moss_stone' }],
        lines: [{ ...T.a, foot: T.floor }],
        hung: [{ ...T.deck, line: T.a.y }],
        flags: [{ x: T.flag, floor: T.deck.y }],
        hearts: [{ x: T.heart, floor: T.deck.y }],
        mist: { x0: 0, x1: T.width, top: T.mistTop },
      },
      {
        name: 'B line B and the far ledge', x0: T.a.x1, x1: T.width,
        lines: [{ ...T.b, foot: T.floor }],
        floors: [{ x0: T.far, x1: T.width, y: T.floor, style: 'moss_stone' }],
      },
    ],
  };
}

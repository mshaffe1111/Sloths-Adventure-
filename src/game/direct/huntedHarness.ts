/**
 * THE JOINED TOY ROW for 3-5's pieces (ENG-35Z, the merge box): `?fixture=hunted` or `window.__play('3-90')`, DEV only; in no world's
 * list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. ENG-35H's roof-rail hunter (direct/railHarness.ts, 3-91)
 * on ENG-35G's hunted ground (hushFixtureStage.ts, 3-98), laid only with the lay rows a level uses (direct/lay.ts):
 *
 *   A 'the warm hollow'   the first lantern (a checkpoint, the tangle's return), then the border's band
 *   B 'the hunted ground' the Old Thorn's rail along the roof, its head asleep over a strip of dry leaves; a moss curtain to hide in;
 *                         the second lantern, whose reach the chase never enters
 *
 * Read by hunted.test.ts (the join, both settings), tools/engine/thornshoot.mjs (the stills) and drawcheck (DRAWCHECK_SCENARIOS).
 */
import type { DirectLayout, Setting } from './lay.ts';

export const HUNTED_TOY = '3-90';
/** the toy's floor (y) and where each piece stands (x): the tests and the stills read them here */
export const HUNTED = {
  y: 770, width: 4400, spawn: 160, exit: 4100,
  lanterns: [560, 3500] as const, border: 1300,
  /** the leaf strip, under the head's sleeping loop */
  leaves: [1750, 2250] as const,
  /** the head: asleep at `at`, drifting its loop */
  at: 2000, loop: [1800, 2500] as [number, number],
  curtain: 2700,
} as const;
/** the rail: about 250 px over the floor (as 3-91's), from just past the border to past the second lantern */
export const HUNTED_RAIL = [
  { x: 1500, y: 522 }, { x: 2100, y: 528 }, { x: 2700, y: 516 }, { x: 3300, y: 526 }, { x: 4000, y: 520 },
] as const;

export function huntedToyLayout(_setting: Setting): DirectLayout {
  const T = HUNTED;
  const y = T.y;
  return {
    width: T.width, height: 1000, spawn: { x: T.spawn, floor: y }, exit: { x: T.exit, floor: y }, border: { x: T.border },
    beats: [
      {
        name: 'A the warm hollow', x0: 0, x1: T.border,
        floors: [{ x0: 0, x1: T.width, y, style: 'moss_stone' }],
        dark: [{ x0: 0, x1: T.width, floor: y, glows: [{ x: 300, y: y - 140, awake: true }, { x: 1000, y: y - 140, awake: true }, { x: 2400, y: y - 160, awake: true }, { x: 3900, y: y - 160, awake: true }] }],
        lanterns: [{ x: T.lanterns[0], floor: y }],
      },
      {
        name: 'B the hunted ground', x0: T.border, x1: T.width,
        rails: [{ kind: 'oldThorn', pts: HUNTED_RAIL.map((p) => ({ ...p })), at: T.at, loop: [...T.loop] }],
        leaves: [{ x0: T.leaves[0], x1: T.leaves[1], floor: y }],
        curtains: [{ x: T.curtain, floor: y }],
        lanterns: [{ x: T.lanterns[1], floor: y }],
      },
    ],
  };
}

/** the toy with a PEBBLE pile on the moss short of the leaves (the pebble row, direct/lay.ts Beat.pebbles): the throw's own test toy
 *  (pebbleRow.test.ts) and the bots' pebble skill's; 3-90 itself stays as its stills and draw check show it */
export const HUNTED_PILE = 1550;
export function huntedPebbleLayout(setting: Setting): DirectLayout {
  const L = huntedToyLayout(setting);
  L.beats[1].pebbles = [{ x: HUNTED_PILE, floor: HUNTED.y, n: 1, say: 'Throw a pebble past it. It goes to the sound.' }];
  return L;
}

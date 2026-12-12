/**
 * THE TOY ROW for Dot's carried light (ENG-36L; dotLamp.ts, pieces/lampPiece.ts, lampCheck.ts): `?fixture=lamp` or `window.__play('3-89')`,
 * DEV only; in no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. Laid only with the rows a level
 * uses (direct/lay.ts), the lamp row included:
 *
 *   A 'the cave mouth'      lit by its awake glowworm; the dark starts, and from LAMP.x0 Dot carries the light
 *   B 'the dark ledges'     a few hundred px of steps in the dark, only her light
 *   C 'the vine'            a cliff and its vine: she goes one step up it, lighting the next grip
 *   D 'the pit'             a pit whose rims glow on their own
 *   E 'the crumbling shelves' three crumbling shelves over a dip in the dark, their cracks glowing; then the door
 *
 * Read by lampRow.test.ts (the piece, both settings and ways up), tools/engine/lampshoot.mjs (the stills) and drawcheck
 * (DRAWCHECK_SCENARIOS=lamp).
 */
import type { DirectLayout, Setting } from './lay.ts';

export const LAMP_TOY = '3-89';
/** the toy's two floor heights and where each piece stands (x): the tests and the stills read them here */
export const LAMP_ROW = {
  low: 770, step: 716, up: 470, width: 3800, spawn: 160, exit: 3500,
  /** Dot carries the light from here (the cave mouth's glowworm lights what is before it) */
  lampFrom: 520,
  dark: [300, 3800] as const,
  /** the steps: the floor, then one step up */
  ledges: [700, 1000] as const,
  /** the cliff and its vine */
  cliff: 1300, vine: 1276,
  /** the pit: from the lip to the far floor (110 px: inside a single jump pressed even 70 px early, flight.ts [dist] 137) */
  pit: [1900, 2010] as const,
  flag: 2200,
  /** the crumbling shelves (x0, x1), over the dark between the far floor's end and the last floor */
  lip: 2300,
  /** (gaps of 60 px between shelves of 140: each a short hop, as a taught crumbling run should be) */
  crumbles: [[2360, 2500], [2560, 2700], [2760, 2900]] as const,
  last: 2960,
  /** the dip under the shelves (a shelf that breaks drops him 90 px onto it, a hop back up at the far end: time, never a life) */
  dip: 560,
} as const;

export function lampToyLayout(_setting: Setting): DirectLayout {
  const T = LAMP_ROW;
  return {
    width: T.width, height: 1000, spawn: { x: T.spawn, floor: T.low }, exit: { x: T.exit, floor: T.up },
    beats: [
      {
        name: 'A the cave mouth', x0: 0, x1: T.ledges[0],
        floors: [{ x0: 0, x1: T.ledges[1], y: T.low, style: 'moss_stone' }],
        dark: [{ x0: T.dark[0], x1: T.dark[1], floor: T.low, glows: [{ x: 360, y: T.low - 150, awake: true }, { x: 1500, y: T.up - 160 }, { x: 3300, y: T.up - 170 }] }],
        lamp: { x0: T.lampFrom },
      },
      {
        name: 'B the dark ledges', x0: T.ledges[0], x1: T.cliff,
        floors: [{ x0: T.ledges[1], x1: T.cliff, y: T.step, style: 'moss_stone' }],
      },
      {
        name: 'C the vine', x0: T.cliff, x1: T.pit[0],
        floors: [{ x0: T.cliff, x1: T.pit[0], y: T.up, style: 'moss_stone' }],
        climbs: [{ x: T.vine, top: T.up, bottom: T.step }],
      },
      {
        name: 'D the pit', x0: T.pit[0], x1: T.lip,
        floors: [{ x0: T.pit[1], x1: T.lip, y: T.up, style: 'moss_stone' }],
        flags: [{ x: T.flag, floor: T.up }],
      },
      {
        name: 'E the crumbling shelves', x0: T.lip, x1: T.width,
        floors: [
          ...T.crumbles.map(([x0, x1]) => ({ x0, x1, y: T.up, thin: 30, style: 'moss_stone' as const, crumble: true as const })),
          { x0: T.lip, x1: T.last, y: T.dip, style: 'moss_stone' },
          { x0: T.last, x1: T.width, y: T.up, style: 'moss_stone' },
        ],
      },
    ],
  };
}

/** the toy with a DARK hazard planted: an animal on a low floor under a drop, out of Dot's reach from 200 px before it (lampRow.test.ts:
 *  the check must name it; the shipped toy never lays it) */
export function lampPlantedLayout(setting: Setting): DirectLayout {
  const L = lampToyLayout(setting);
  const T = LAMP_ROW;
  // (the last floor is cut short, and a low floor 380 px under it carries a prowler past the drop)
  const e = L.beats[4];
  e.floors = [...(e.floors ?? []).slice(0, -1), { x0: T.last, x1: 3200, y: T.up, style: 'moss_stone' }, { x0: 3200, x1: T.width, y: T.up + 380, style: 'moss_stone' }];
  e.animals = [{ kind: 'ocelot', x: 3420, floor: T.up + 380, min: 3380, max: 3600, facing: -1 }];
  L.exit = { x: 3700, floor: T.up + 380 };
  return L;
}

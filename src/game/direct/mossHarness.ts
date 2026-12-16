/**
 * THE MOSS SLIDE on one toy row (ENG-47A piece 1; 4-7 "Off the Edge" in World 4's mix: "the speed comes from the ground, not from
 * pressing"; mossSlide.ts, pieces/mossPiece.ts, direct/lay.ts Beat.moss): `window.__play('4-95')`, DEV only; in no world's list. A toy
 * HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. On World 4's own config (4-1's look; the leaf is his).
 *
 *   A 'the top'        a floor; its right end tips over into the moss
 *   B 'the slide'      one run: a long slope into a DIP, a RISE that slows him, a level REST POOL where he comes to a stop (walk on from
 *                      there: the next slope takes him again), a second slope, and an up-ramp that ends in a LIP over a gap
 *   C 'the gap'        a pit under the lip's throw: only the leaf (Jump held) carries him across; a miss drops onto a catch floor and a
 *                      vine back up to the landing
 *   D 'the landing'    the far floor, lower than the lip; the shrine on it
 *
 * Easy: the same shape, the landing nearer (a wider landing: the lead's ruling, Easy softens).
 * Read by mossSlide.test.ts (the real engine) and the bots.
 */
import type { DirectLayout, Setting } from './lay.ts';
import type { MossRun } from '../mossSlide.ts';

export const MOSS_TOY = '4-95';

/** where everything stands: the tests, the bots and the stills read them here */
export const MOSS_ROW = {
  width: 4600, height: 1700, spawn: 160,
  /** the top floor's height and its end, where the moss starts */
  top: 500, start: 400,
  /** the dip (its point), the rise's crest and the rest pool's level stretch */
  dip: { x: 1250, y: 920 }, rest0: 1600, rest1: 2000, restY: 860,
  /** the second slope's foot and the lip (the run's end, an up-ramp) */
  foot: { x: 2650, y: 1120 }, lip: { x: 2850, y: 1060 },
  /** the landing floor (lower than the lip: the leaf's drift) and its near end on each setting */
  land: 1310, land0: { normal: 3300, easy: 3200 },
  /** the catch floor in the pit and the vine back up to the landing (in from the landing's near end) */
  catchY: 1500, vineIn: 20,
  exit: 4300,
} as const;

/** the run as laid (the tests read it) */
export const mossToyRun = (): MossRun => {
  const T = MOSS_ROW;
  return {
    pts: [{ x: T.start, y: T.top }, T.dip, { x: T.rest0, y: T.restY }, { x: T.rest1, y: T.restY }, T.foot, T.lip],
    ends: ['ground', 'lip'],
  };
};

export function mossToyLayout(setting: Setting): DirectLayout {
  const T = MOSS_ROW;
  const land0 = T.land0[setting];
  return {
    width: T.width, height: T.height, spawn: { x: T.spawn, floor: T.top }, exit: { x: T.exit, floor: T.land },
    beats: [
      { name: 'A the top', x0: 0, x1: T.start, floors: [{ x0: 0, x1: T.start, y: T.top, style: 'moss_stone' }] },
      { name: 'B the slide', x0: T.start, x1: T.lip.x, moss: [mossToyRun()] },
      {
        name: 'C the gap', x0: T.lip.x, x1: land0,
        floors: [{ x0: T.lip.x, x1: land0, y: T.catchY, style: 'moss_stone' }],
        climbs: [{ x: land0 - T.vineIn, top: T.land, bottom: T.catchY }],
      },
      {
        name: 'D the landing', x0: land0, x1: T.width,
        floors: [{ x0: land0, x1: T.width, y: T.land, style: 'moss_stone' }],
        flags: [{ x: land0 + 160, floor: T.land }],
      },
    ],
  };
}

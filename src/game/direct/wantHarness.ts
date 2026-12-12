/**
 * THE WANT KIT'S TOY ROWS (ENG-39A; wants/types.ts, wantPlay.ts, wantArt.ts): DEV only, in no world's list. A toy HARNESS
 * (generalitycheck.ts exempts *Harness.ts): it names its ids. Laid only with the rows a level uses (direct/lay.ts), the `wants` row
 * included. No words: Dot's point here is her ring over the answer (a level's `say` rows carry its words).
 *
 *   3-81 THE BAT THAT WANTS COMPANY (`?fixture=bat`): a walk in; the fruit bat hangs in the only gap and flaps him back; the empty root
 *        hook beside it; hang there, still, 2 s: it flips the right way up and the gap opens; a flag; the door.
 *   3-80 THE CUB'S ENDURE ARENA (`?fixture=cub`): a walk in and a flag; the jaguar cub in its iron collar on its bough over the barred bridge; its
 *        first drop lands on a fallen fruit (taught); it drops where he was; he climbs back up the vine to sit beside it; the roof ring
 *        lights a quarter a round; round 4 (Easy 3) it lies down, shows its collar, lifts the bar and walks him across; the door.
 *
 * Read by wantRow.test.ts (the pieces, both settings), tools/inspect/castBots.ts (the bots) and the stills (tools/engine/wantshoot.mjs).
 */
import { WANT_WALL, type DirectLayout, type Setting } from './lay.ts';

export const WANT_BAT_TOY = '3-81';
export const WANT_CUB_TOY = '3-80';

/** the bat toy's numbers (the tests and the stills read them here) */
export const BAT_ROW = {
  floor: 770, width: 2600, spawn: 160, exit: 2300, flag: 1600,
  /** the bat's post, its hook (an empty root beside it, before it: close enough that both are on an upright screen as he hangs) and the
   *  gap's wall just past it */
  bat: 1200, hook: [1035, 1110] as const, hookUp: 160, wall: 1265, wallH: 110,
} as const;

export function batToyLayout(_setting: Setting): DirectLayout {
  const T = BAT_ROW;
  return {
    width: T.width, height: 1000, spawn: { x: T.spawn, floor: T.floor }, exit: { x: T.exit, floor: T.floor },
    beats: [
      { name: 'A the walk in', x0: 0, x1: 800, floors: [{ x0: 0, x1: T.width, y: T.floor, style: 'moss_stone' }] },
      {
        name: 'B the bat in the gap', x0: 800, x1: 1400,
        // (the rock over the gap: its face flush with the wall's near side (no ceiling in the engine: a rock that overhangs him before
        //  the wall is jumped up into from under it), its foot meeting the wall's top)
        floors: [{ x0: T.wall - WANT_WALL.w / 2, x1: T.wall + 420, y: 0, thin: T.floor - T.wallH, style: 'moss_stone' }],
        wants: [{ id: 'bat', kind: 'fruitBat', x: T.bat, floor: T.floor, facing: -1, hook: { x0: T.hook[0], x1: T.hook[1], up: T.hookUp }, opens: { x: T.wall, floor: T.floor, h: T.wallH } }],
      },
      { name: 'C the way on', x0: 1400, x1: T.width, flags: [{ x: T.flag, floor: T.floor }] },
    ],
  };
}

/** the cub toy's numbers */
export const CUB_ROW = {
  floor: 770, width: 3200, spawn: 160, exit: 2900, flag: 1000,
  /** the cub's bough (a thin branch over the bridge), its post near the bough's end, the seat beside it, the vine up */
  bough: [1480, 1790] as const, boughY: 560, cub: 1760, seat: [1620, 1680] as const, vine: 1456,
  /** where its taught drop starts (he crosses it), the fruit under its post, and the bar across the bridge past it: the painted post's
   *  height, under the rock that meets its top */
  teachAt: 1560, bar: 2100, barH: 110,
} as const;

export function cubToyLayout(_setting: Setting): DirectLayout {
  const T = CUB_ROW;
  return {
    width: T.width, height: 1000, spawn: { x: T.spawn, floor: T.floor }, exit: { x: T.exit, floor: T.floor },
    beats: [
      { name: 'A the walk in', x0: 0, x1: 1100, floors: [{ x0: 0, x1: T.width, y: T.floor, style: 'moss_stone' }], flags: [{ x: T.flag, floor: T.floor }] },
      {
        name: 'B the cub on the bridge', x0: 1100, x1: 2000,
        floors: [{ x0: T.bough[0], x1: T.bough[1], y: T.boughY, style: 'branch', thin: 30 }],
        climbs: [{ x: T.vine, top: T.boughY, bottom: T.floor }],
        wants: [{
          id: 'cub', kind: 'jaguarCub', x: T.cub, floor: T.boughY, facing: -1,
          seat: { x0: T.seat[0], x1: T.seat[1], y: T.boughY }, teach: { at: T.teachAt, fruit: T.cub }, opens: { x: T.bar, floor: T.floor, h: T.barH },
        }],
      },
      // (the rock over the bridge at the bar: the bar closes the way under it)
      { name: 'C across', x0: 2000, x1: T.width, floors: [{ x0: T.bar - WANT_WALL.w / 2, x1: T.bar + 420, y: 0, thin: T.floor - T.barH, style: 'moss_stone' }] },
    ],
  };
}

/**
 * THE ROOF-RAIL HUNTER'S TOY ROW (3-5's Old Thorn, ENG-35H; predators/rail.ts): `?fixture=thorn` or `window.__play('3-91')`, DEV only
 * (threadFixtureStage.ts registers it with World 3's other toys). A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id.
 *
 * One flat floor under a low roof; the Old Thorn's rail runs along the roof (a gentle bend), its head asleep on its loop over the first
 * stretch; two moss curtains to hide in (stillness.ts Cover, lay.ts ferns); one lantern (a lure post of the kind it fears, standing in for
 * ENG-35G's lantern) near the end, where the chase is lost. A punch, a landing or a pebble wakes it; moving in its eye-light turns it to
 * the hunt. Read by rail.test.ts (the lay and the probe), and the stills (tools/engine/thornshoot.mjs).
 */
import type { DirectLayout, Setting } from './lay.ts';
import type { LurePost } from '../predators/lure.ts';

export const THORN_TOY = '3-91';
/** the toy's floor, its rail and where each piece stands (x) */
export const THORN_Y = { floor: 770 } as const;
export const THORN_X = { spawn: 160, at: 820, loop: [560, 1400] as [number, number], fern: [1150, 2050], lantern: 2750, exit: 3300 } as const;
/** the rail: about 250 px over the floor (the head, 1.5 Pokey tall, hangs clear of a standing sloth; the tip, 220 px under the rail,
 *  reaches his body), a gentle bend */
export const THORN_RAIL = [
  { x: 260, y: 522 }, { x: 900, y: 528 }, { x: 1500, y: 516 }, { x: 2200, y: 526 }, { x: 3200, y: 520 },
] as const;
/** the toy's lantern: a lure post of the kind the Old Thorn fears ('lantern', ENG-35G's word), its light this far either side */
export const THORN_LANTERN: LurePost = { x: THORN_X.lantern, y: THORN_Y.floor, fear: 'lantern', reach: 130 };

export function thornToyLayout(_setting: Setting): DirectLayout {
  const { floor } = THORN_Y;
  return {
    width: 3500, height: 1000, spawn: { x: THORN_X.spawn, floor }, exit: { x: THORN_X.exit, floor },
    beats: [{
      name: 'A the old thorn', x0: 0, x1: 3500,
      floors: [{ x0: 0, x1: 3500, y: floor, style: 'moss_stone' }],
      dark: [{ x0: 0, x1: 3500, floor, glows: [{ x: THORN_X.lantern, y: floor - 110, awake: true }] }],
      rails: [{ kind: 'oldThorn', pts: THORN_RAIL.map((p) => ({ ...p })), at: THORN_X.at, loop: [...THORN_X.loop] }],
      ferns: THORN_X.fern.map((x) => ({ x, floor })),
    }],
  };
}

/** the toy's lure posts (laid into its cast by threadFixtureStage.ts, until ENG-35G's lantern row lays them) */
export const thornToyLures = (): LurePost[] => [{ ...THORN_LANTERN }];

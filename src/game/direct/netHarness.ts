/**
 * THE CLIMBABLE NET on one toy row (ENG-45A piece 1; 4-5 "Together" in World 4's mix: "the soldiers' rope nets strung across a cascade ...
 * The mesh is a ladder, climbed any way, slow; taught over solid ground"; net.ts, engine.ts updateNet): `window.__play('4-50')`, DEV only;
 * in no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. On World 4's own config (4-1's look).
 *   A  a net hung over solid ground (taught: a fall off it is a step), up to a shelf at its top;
 *   B  from the shelf, a net strung across a cascade far too wide to jump: across it hand over hand, and up onto the far ledge.
 *      Under it a basin (no fall into nothing): the net comes down to it, so a slip is climbed back.
 * Read by netRow.test.ts (the real engine, both settings).
 */
import type { DirectLayout, Setting } from './lay.ts';

export const NET_TOY = '4-50';
export const NET_ROW = {
  floor: 700, width: 3000, spawn: 200,
  /** A: the first net over the ground, and the shelf at its top */
  net1: { x0: 700, x1: 1000, top: 330, bottom: 700 }, shelf: { x0: 1000, x1: 1280, y: 400 },
  /** B: the net across the cascade, the basin under it, the far ledge */
  net2: { x0: 1240, x1: 2080, top: 330, bottom: 1000 },
  /** a torn hole in the cascade net under the way across (a painted patch, 160 square, on its cell lines): climbed round, never through */
  hole: { x0: 1560, x1: 1720, y0: 522, y1: 682 },
  /** the holds Dot scouts across the cascade net (his hands' points) */
  scout: [{ x: 1420, y: 345 }, { x: 1640, y: 345 }, { x: 1860, y: 345 }, { x: 2050, y: 345 }], basin: { x0: 1280, x1: 2080, y: 1000 }, far: { x0: 2080, x1: 3000, y: 400 },
  flag: 2300, exit: 2700,
} as const;

export function netToyLayout(_setting: Setting): DirectLayout {
  const T = NET_ROW;
  return {
    width: T.width, height: 1300, spawn: { x: T.spawn, floor: T.floor }, exit: { x: T.exit, floor: T.far.y },
    beats: [{
      name: 'A the first net, over the ground', x0: 0, x1: T.shelf.x1,
      floors: [{ x0: 0, x1: T.shelf.x0 + 280, y: T.floor, style: 'moss_stone' }, { x0: T.shelf.x0, x1: T.shelf.x1, y: T.shelf.y, thin: 40, style: 'moss_stone' }],
      nets: [{ ...T.net1 }],
    }, {
      name: 'B the net across the cascade', x0: T.shelf.x1, x1: T.width,
      floors: [{ x0: T.basin.x0, x1: T.basin.x1, y: T.basin.y, style: 'moss_stone' }, { x0: T.far.x0, x1: T.far.x1, y: T.far.y, style: 'moss_stone' }],
      nets: [{ ...T.net2, holes: [{ ...T.hole }], scout: T.scout.map((q) => ({ ...q })) }],
      flags: [{ x: T.flag, floor: T.far.y }],
    }],
  };
}

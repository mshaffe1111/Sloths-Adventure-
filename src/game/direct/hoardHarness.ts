/**
 * 9-9 ON ITS TOY PAGE (World 9; ENG-W5D): `window.__play('9-89')`, DEV only; in no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. The level itself is level99.ts; `hoardLayout`: its
 * second room by itself, WHICH TWO?, as it was first played.
 */
import type { DirectLayout, Setting } from './lay.ts';
import { H99, HOARD_MAP, level99, two, type Way99 } from './level99.ts';
export const HOARD_TOY = '9-89';
export { H99, HOARD_MAP };
/** 9-9 in its paint (ART-W6): the same rooms, a house: nothing grows in it, nothing hangs or drifts in its air */
export const HOARD_PAINT_TOY = '9-87';
export { hoardPaintLayout } from './level99Paint.ts';
export function hoardLayout(s: Setting, way: Way99 | 'alone' = 'alone'): DirectLayout {
  if (way !== 'alone') return level99(s, way);
  const r = two(false);
  return { width: r.long, height: H99.floor + 220, spawn: { x: H99.start, floor: H99.loft }, exit: { x: 3150, floor: H99.ledge }, gray: true, beats: [{ name: 'which two', x0: 0, x1: r.long, climbs: r.climbs, floors: r.floors, hot: [], hoard: r.hoard! }] };
}

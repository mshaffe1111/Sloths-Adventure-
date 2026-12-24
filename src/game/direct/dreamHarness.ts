/**
 * TWO WORLDS ON ONE TREE, GRAY (8-2; dream.ts, pieces/dreamPiece.ts): `window.__play('8-60')`, `?fixture=dream`, or its own page (tools/testlink/build.py --toy w82); in no world's list. A toy
 * HARNESS (generalitycheck.ts exempts *Harness.ts).
 *
 *   door    the one thing alone: he hangs over a drop he cannot cross, lets go, and stands on a bough that was a line; the next bloom wakes him on the far side
 */
import type { DreamRow } from '../dream.ts';
import type { DirectLayout, Setting } from './lay.ts';

export const DREAM_TOY = '8-60';
export type DreamWay = 'door';
const DOOR: DreamRow = {
  both: [[0, 0, 60, 2000]],
  awake: [[60, 700, 440], [1370, 690, 780]],
  dream: [[560, 740, 320], [940, 660, 330]],
  blooms: [{ x: 690, y: 560 }, { x: 1410, y: 530 }],
  opens: 0,
  mist: 1250,
};
export function dreamLayout(_s: Setting, _way: DreamWay = 'door'): DirectLayout {
  const r = DOOR;
  return { width: 2300, height: 2000, spawn: { x: 400, floor: 700 }, exit: { x: 2080, floor: 690 }, gray: 'night', beats: [{ name: 'the dream', x0: 0, x1: 2300, floors: [], dreams: r }] };
}

/**
 * THE BENT TREES in gray (ENG-STEPFOOT; bentTree.ts): `?fixture=bent`, and the toy's page (toy/BentToyApp.tsx). In no world's list.
 *   'first'  ten seconds of it: one tree, two ledges, a drop between
 *   'level'  9-7's sketch: up the mountain from tree to tree, each ledge out of any jump's reach. How far; nearly all the way; then the mountain breathes; a ledge no thumb
 *            alone can throw him to; and the mouth it breathes through, close by: there he lets go WITH it, as it draws in
 */
import type { DirectLayout, Setting } from './lay.ts';
import type { BentTreeRow } from '../bentTree.ts';

export const BENT_TOY = '9-81', BENT_WORDS = { name: 'The Bent Tree', description: 'Pull, and let go.' } as const;
const F = 900;
export const BENT_ROW = { floor: F, tree: 520, far: 580, near: { at: 215, w: 100 }, door: { at: 470, w: 130 } } as const;
/** each step: where the next tree stands (to the left: minus) and how much higher, and whether the breath is felt from there on */
export const STEPS = [
  { dx: 165, up: 260 }, // not all the way
  { dx: 260, up: 260, breath: true }, // nearly all the way; and up there the mountain breathes
  { dx: 250, up: 260, breath: true }, // any moment will do, each with its own pull
  { dx: 310, up: 450, breath: true, back: 118, old: true, front: 410 }, // no thumb alone; and up there stands an old tree: his own ledge reaches under the way on, so a short throw costs nothing
  { dx: 330, up: 455, breath: true, back: 96 }, // held bent as the breath begins, and only then
] as const;
/** a tree's ledge: this far out to the side it is pulled to (the leaf that marks his last pull lies on it), this far to the other */
export const LEDGE = { back: 158, front: 72 } as const;
export const LEVEL = { far: 380, start: 1500, foot: 2900, /** and the mouth, from the last tree: this near, any throw gets there. It has to be let go of WITH the breath, not against it */ mouth: { dx: 285, up: 235 } } as const;
/** the sketch's trees, the ground up */
export function bentLevelTrees(): BentTreeRow[] {
  const L = LEVEL, rows: BentTreeRow[] = [{ x: L.start, floor: L.foot, far: L.far, ledge: { x0: L.start - 200, x1: L.start + 80 } }];
  for (const s of STEPS) { const b = rows[rows.length - 1], x = b.x + s.dx; rows.push({ x, floor: b.floor - s.up, far: L.far, ledge: { x0: x - ('back' in s ? s.back : LEDGE.back), x1: x + ('front' in s ? s.front : LEDGE.front) }, ...('breath' in s ? { breath: true as const } : {}), ...('old' in s ? { old: true as const } : {}) }); }
  const e = rows[rows.length - 1];
  e.day = true;
  e.mouth = { x: e.x + L.mouth.dx, y: e.floor - L.mouth.up };
  return rows;
}
export function bentToyLayout(_s: Setting, way: string = 'level'): DirectLayout {
  if (way === 'level') {
    const rows = bentLevelTrees(), e = rows[rows.length - 1], width = e.mouth!.x + 700, stone = (x0: number, x1: number, y: number) => ({ x0, x1, y, thin: 44, style: 'moss_stone' as const });
    return {
      width, height: LEVEL.foot + 500, spawn: { x: LEVEL.start - 260, floor: LEVEL.foot }, exit: { x: width - 60, floor: e.floor }, gray: true, endsSelf: true,
      beats: [{
        name: 'from tree to tree', x0: 0, x1: width,
        floors: [{ x0: 0, x1: rows[0].ledge!.x1, y: LEVEL.foot, style: 'moss_stone' }, ...rows.slice(1).map((r) => stone(r.ledge!.x0, r.ledge!.x1, r.floor)), stone(width - 160, width, e.floor)],
        bentTrees: rows,
      }],
    };
  }
  const T = BENT_ROW, ledge = (q: { at: number; w: number }) => ({ x0: T.tree + q.at - q.w / 2, x1: T.tree + q.at + q.w / 2, y: F, thin: 40, style: 'moss_stone' as const });
  return {
    width: 1700, height: 1400, spawn: { x: 330, floor: F }, exit: { x: 1640, floor: F }, gray: true, endsSelf: true,
    beats: [{
      name: 'one tree, two ledges', x0: 0, x1: 1700,
      floors: [{ x0: 0, x1: T.tree + 60, y: F, style: 'moss_stone' }, ledge(T.near), ledge(T.door), { x0: 1560, x1: 1700, y: F, style: 'moss_stone' }],
      bentTrees: [{ x: T.tree, floor: F, far: T.far, ledge: { x0: T.tree - 170, x1: T.tree + 60 }, goal: { x0: T.tree + T.door.at - T.door.w / 2 - 20, x1: T.tree + T.door.at + T.door.w / 2 + 20, floor: F } }],
    }],
  };
}

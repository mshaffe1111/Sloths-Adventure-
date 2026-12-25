/** THE BENT TREE on ten seconds of gray ground (ENG-STEPFOOT; bentTree.ts): one tree, two ledges, a drop between. `?fixture=bent`, and the toy's page. In no world's list */
import type { DirectLayout, Setting } from './lay.ts';

export const BENT_TOY = '9-81', BENT_WORDS = { name: 'The Bent Tree', description: 'Pull, and let go.' } as const;
const F = 900;
export const BENT_ROW = { floor: F, tree: 520, far: 580, near: { at: 215, w: 100 }, door: { at: 470, w: 130 } } as const;
export function bentToyLayout(_s: Setting, way: string = 'leaf'): DirectLayout {
  const T = BENT_ROW, ledge = (q: { at: number; w: number }) => ({ x0: T.tree + q.at - q.w / 2, x1: T.tree + q.at + q.w / 2, y: F, thin: 40, style: 'moss_stone' as const });
  return {
    width: 1700, height: 1400, spawn: { x: 330, floor: F }, exit: { x: 1640, floor: F }, gray: true, endsSelf: true,
    beats: [{
      name: 'one tree, two ledges', x0: 0, x1: 1700,
      floors: [{ x0: 0, x1: T.tree + 60, y: F, style: 'moss_stone' }, ledge(T.near), ledge(T.door), { x0: 1560, x1: 1700, y: F, style: 'moss_stone' }],
      bentTrees: [{ x: T.tree, floor: F, far: T.far, way: way === 'aim' ? 'aim' : 'far', goal: { x0: T.door.at - T.door.w / 2 - 20, x1: T.door.at + T.door.w / 2 + 20 }, ...(way === 'leaf' ? { leaf: true as const } : {}) }],
    }],
  };
}

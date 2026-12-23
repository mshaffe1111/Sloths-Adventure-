/**
 * THE SLEEPWALK, GRAY (8-1's walk before the level: reference/design/v2/w8-1-plan.md; sleepWalk.ts, pieces/sleepPiece.ts): `window.__play('1-94')` or
 * `?fixture=walk`, DEV only; in no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. By its number he has his leaf.
 *
 *   THE TALL TREE   the crux of 8-1, first because it can fail: a bloom on the limb, and a road that winds up round the tree, four storeys of 320 by
 *                   110, five holes; all of it in an upright picture. A miss sets him on the soft branch under it, two low steps from the bloom
 */
import type { DirectLayout, Floor, Setting } from './lay.ts';

export const WALK_TOY = '1-94';
const F = 1000;
export const TREE = { width: 1500, height: 1500, spawn: 200, bloom: 570, edge: 620, x0: 640, x1: 960, rise: 110, soft: 150, step: 75, far: 1130, top: [380, 640], exit: 520, hole: 60 } as const;
const T = TREE;
const solid = (x0: number, x1: number, y: number): Floor => ({ x0, x1, y, style: 'moss_stone' });
/** the same row in World 8's own paint, under two skies: `?fixture=skies`, for measuring them on a slow phone and looking at them */
export const SKIES_TOY = '8-94';
export const skiesToyLayout = (s: Setting): DirectLayout => { const { gray: _g, ...L } = walkToyLayout(s); return { ...L, skies: ['w8sunset', 'w8night'] }; };
export function walkToyLayout(_s: Setting): DirectLayout {
  const at = (k: number) => F - k * T.rise, w = T.hole;
  return {
    width: T.width, height: T.height, spawn: { x: T.spawn, floor: F }, exit: { x: T.exit, floor: at(3) }, gray: 'night', endsSelf: true,
    beats: [{
      name: 'the tall tree', x0: 0, x1: T.width,
      floors: [solid(0, T.edge, F), solid(T.edge, T.edge + T.step, F + T.step), solid(T.edge + T.step, T.far, F + T.soft), solid(T.far, T.width, F - 60), { x0: T.top[0], x1: T.top[1], y: at(3), thin: 26, style: 'moss_stone' }],
      nightBlooms: [{
        x: T.bloom, floor: F, gap: [T.edge, T.far], light: { x: T.top[1] - 24, y: at(3) - 70 },
        walk: {
          soft: F + T.soft, waits: 1, stays: true, closing: [['Dot', 'Have you been standing here long?'], ['Pokey', 'I walked.']], round: { x: 800, w: 150, top: at(3) - 190 }, talk: { x: 1030, y: at(2) + 8 },
          storeys: [
            { x0: T.bloom + 30, x1: T.x1, y: F, holes: [{ x: 800, w }] },
            { x0: T.x1, x1: T.x0, y: at(1), holes: [{ x: 800, w }] },
            { x0: T.x0, x1: T.x1, y: at(2), holes: [{ x: 712, w }, { x: 890, w }] },
            { x0: T.x1, x1: T.top[1] - 60, y: at(3), holes: [{ x: 790, w }] },
          ],
        },
      }],
    }],
  };
}

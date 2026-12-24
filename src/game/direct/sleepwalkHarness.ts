/**
 * SLEEPWALKERS, a gray toy (8-7 "Lemmings"; ENG-W6HERD; sleepwalk.ts, pieces/sleepwalkPiece.ts, direct/lay.ts DirectLayout.sleepwalk): `?fixture=sleepwalk`, or its own page,
 * python3 tools/testlink/build.py --toy w87. DEV only; in no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id.
 *   tree     the toy: seven floors, one screen wide. The ground, a gap; an open end where only a wall helps; then on every floor a gap on either side, and two bunches, three and four: in to the
 *            middle, up, out to the sides, up. From one bridge to the other is one hop, to the one above one spring. A bed at the top, and one more who comes by herself
 *   bridge   the bridge alone: four little ones, two gaps, a bed. He hangs in the first till they are over, and runs ahead of them to the second
 */
import type { DirectLayout, Floor, Setting } from './lay.ts';
import type { Box, SleepRow } from '../sleepwalk.ts';

export const SLEEP_TOY = '8-70';
export type SleepWay = 'tree' | 'bridge';
/** the tree: its left side; how wide its two ledges, its two gaps and the middle are; floor to floor; the ground; how many floors. From the middle of one gap to the middle of the other is one hop of his */
export const TREE = { x: 200, ledge: 84, gap: 116, mid: 130, storey: 150, foot: 1500, floors: 7 } as const;
const stone = (x0: number, x1: number, y: number, thin?: number): Floor => ({ x0, x1, y, style: 'moss_stone', ...(thin ? { thin } : {}) });
/** so long after the first of one bunch is over him does the other come out (s) */
const LATER = +((globalThis as any).process?.env.LATER || 1.0);
const F = 1000, GAP = 116;
const boxes = (floors: readonly Floor[], height: number): Box[] => floors.map((f) => ({ x0: f.x0, x1: f.x1, y: f.y, bottom: f.y + (f.thin ?? height - f.y) }));
export function sleepLayout(way: SleepWay = 'tree', _s: Setting = 'normal'): DirectLayout {
  if (way === 'tree') return treeLayout();
  const width = 1500, height = 1500, a = 420, b = a + GAP + 290, floors: Floor[] = [[0, a], [a + GAP, b], [b + GAP, width]].map(([x0, x1]) => ({ x0, x1, y: F, style: 'moss_stone', thin: 60 }));
  const sleepwalk: SleepRow = { boxes: boxes(floors, height), gaps: [{ x0: a, x1: a + GAP, y: F }, { x0: b, x1: b + GAP, y: F }], dens: [{ x: 190, y: F, dir: 1, n: 4, wait: 0.2 }], nest: { x: b + GAP + 260, y: F }, enough: 4 };
  return { width, height, spawn: { x: 60, floor: F }, exit: { x: width - 60, floor: F }, gray: true, endsSelf: true, sleepwalk, beats: [{ name: 'the bridge', x0: 0, x1: width, floors }] };
}

function treeLayout(): DirectLayout {
  const { x: X, ledge: E, gap: G, mid: M, storey: H, foot, floors: N } = TREE, W = 2 * (E + G) + M, width = W + 2 * X, height = foot + 500, y = (k: number) => foot - k * H, top = y(N - 1), WALL = 24;
  const l0 = X + E, l1 = l0 + G, r0 = l1 + M, r1 = r0 + G, left = X + 30, right = X + W - 30, mid = (l1 + r0) / 2;
  // the ground: one gap, on the left. The first floor: none, and it ends in the open on the right. Every other: a gap on either side of the middle
  const floors: Floor[] = [stone(0, l0, y(0)), stone(l1, width, y(0)), stone(X, X + W + 60, y(1), 24)];
  for (let k = 2; k < N; k++) floors.push(stone(X, l0, y(k), 24), stone(l1, r0, y(k), 24), stone(r1, X + W, y(k), 24));
  floors.push(stone(X - WALL, X, top - 260, y(1) + 24 - top + 260), stone(X + W, X + W + WALL, top - 260, y(2) + 24 - top + 260));
  const ladders: Array<NonNullable<SleepRow['ladders']>[number]> = [{ x: mid, y0: y(0), y1: y(1), dir: 1 }, { x: left, y0: y(1), y1: y(2), dir: 1 }];
  // from the second floor on: in to the middle, up, out to the sides, up, in again; two bunches, one on either side
  for (let k = 2; k < N - 1; k++) if (k % 2) ladders.push({ x: left, y0: y(k), y1: y(k + 1), dir: 1 }, { x: right, y0: y(k), y1: y(k + 1), dir: -1 }); else ladders.push({ x: mid, y0: y(k), y1: y(k + 1), dir: 0 });
  const gaps = [{ x0: l0, x1: l1, y: y(0) }, ...Array.from({ length: N - 2 }, (_, i) => [{ x0: l0, x1: l1, y: y(i + 2) }, { x0: r0, x1: r1, y: y(i + 2) }]).flat()];
  const sleepwalk: SleepRow = {
    boxes: boxes(floors, height), gaps, ladders, tree: { x0: X - WALL, x1: X + W + WALL },
    // (the second bunch comes out while he still holds the first)
    dens: [{ x: X - 60, y: y(0), dir: 1, n: 3, wait: 0.4 }, { x: X + W - 16, y: y(2), dir: -1, n: 4, wait: LATER, after: { gap: 1, n: 1 } }],
    nest: { x: mid, y: top }, enough: 5, last: { x: left, y: top, dir: 1, n: 1 },
  };
  return { width, height, spawn: { x: X - 150, floor: foot }, exit: { x: X + W - 60, floor: top }, gray: true, endsSelf: true, sleepwalk,
    beats: [{ name: 'the tallest tree', x0: 0, x1: width, floors }] };
}

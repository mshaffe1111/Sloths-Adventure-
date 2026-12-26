/**
 * 9-3 "EMBER CANOPY", the gray sketch, both halves (ENG-W9FIRE; w9-picks.md, CORRECTED; Matt's pick: Ninja Gaiden Shadow). A toy till it is judged: `window.__play('9-53')` or `?fixture=level93`, DEV only; its page: build.py --toy w93.
 *   1 one ember on top: tap, he is under it     2 on top, below, on top     3 THE FORK: from the top he hops to the higher branch, from below he drops to the lower
 *   4 THE STUMP: it stands across the top, and below a spark comes: he waits a moment on black bark, and it ticks     5 over, under, over, over, under
 *   6 THE BRANCH HAS KNEES: it is a stick insect, stiff with fright; an ember that runs past him to its tail tickles it, and it takes a step over the fire with him     7 a longer one, with a leaf on its head: over, under, over, over, under     8 a small flame hangs over his way and drips; he holds the pot up under it: hiss. Behind the
 *   flame there is no way to the door. It hisses out, and down from the leaves comes the one with the leaf, lies down across the fire, and looks at him. (Whom he grows fond of; the answer)
 * A roof of leaves lies low over every stretch where they roll on top: a hop does not clear them, only the other side does.
 */
import type { Beat, DirectLayout, Floor, Setting } from './lay.ts';
import type { ClawRootRow } from '../clawRoot.ts';
import { BRANCH, type EmberRow } from '../emberBranch.ts';
import { BRANCH_MOMENTS } from '../pieces/emberBranchPiece.ts';

export const LEVEL_93 = '9-53';
export const WORDS_93 = { name: 'Ember Canopy', description: 'Tap! Over it, or under it!' } as const;
export const S93 = {
  /** the branches' tops; the higher one and the lower one of the fork; the lava */
  y: 760, high: 664, low: 916, lava: 1080,
  /** the roof's underside is this far over a branch's top (px): his drawn head is 89 */
  roof: 112,
  /** ... and the leaves are this deep (px): a double hop (186) never puts him on top of them, where he would walk over every ember, and over the stump */
  leaves: 420,
  /** he sees each ember come from this far (px) */
  ahead: 470,
  b1: [640, 1500], b2: [1546, 2640], hi: [2690, 3330], lo: [2600, 3380], /** a stub of a branch, half way up from the lower one */ stub: [3404, 3476, 838], b3: [3520, 4460], stump: [4150, 4206], b4: [4506, 6176], end: 6196,
  /** THE SECOND HALF: rock, a stick insect over the fire, rock, a longer one, rock with the flame, the fire, rock with the door */
  r1: [6196, 6500], sA: [6518, 6868], r2: [7222, 7560], sB: [7578, 7958], r3: [8536, 9100], sC: [9118, 9542], r4: [9560, 10100], flame: 8950, door: 9780, width: 10060,
} as const;
const T = S93;
const branch = ([x0, x1]: readonly [number, number] | readonly number[], y: number): ClawRootRow => ({ x0, x1, y, roll: true, catch: true, tap: true, slice: BRANCH.slice, speed: 215, grows: 'both' });
/** a branch that is somebody (stickInsect.ts) */
const alive = ([x0, x1]: readonly [number, number] | readonly number[]): ClawRootRow => ({ x0, x1, y: T.y, roll: true, catch: true, tap: true, speed: 215, alive: true });
/** where each ember meets him, if he runs: it comes out `ahead` past where he is then */
const ember = (branchNo: number, side: 1 | -1, at: number, to: number): EmberRow['embers'][number] => ({ branch: branchNo, side, from: at + T.ahead, to, ahead: T.ahead });
export function level93Layout(_s: Setting): DirectLayout {
  const rock = (x0: number, x1: number, y: number = T.y): Floor => ({ x0, x1, y, style: 'moss_stone' }), leaves = (x0: number, x1: number, y: number): Floor => ({ x0, x1, y: y - T.roof - T.leaves, thin: T.leaves, style: 'moss_stone', roof: true });
  const flag = (x: number, floor: number) => ({ x, floor }), beat = (name: string, x0: number, x1: number, b: Omit<Beat, 'name' | 'x0' | 'x1'>): Beat => ({ name, x0, x1, ...b }) as Beat;
  // (what holds the branches: great trunks behind them, up out of the picture)
  const trunks = [T.b1[0] - 14, T.b1[1] + 22, T.lo[0] - 14, T.hi[0] - 24, T.hi[1] + 14, T.b3[0] - 26, T.b3[1] + 23, T.b4[1] + 20].map((x) => ({ x, w: 60 }));
  return {
    width: T.width, height: 1400, spawn: { x: 160, floor: T.y }, exit: { x: T.door, floor: T.y }, gray: 'night', fall: 'heart',
    beats: [
      beat('1 one ember', 0, 1520, {
        floors: [rock(0, 610, T.y), leaves(900, 1440, T.y)], flags: [flag(420, T.y)], clawRoots: [branch(T.b1, T.y)], stiltRoots: trunks,
        emberBranch: {
          // (one rolls down to the branch's very end as he comes, and there the first piece of bark turns black, ticks, and falls: he sees what black is before he stands on it)
          falls: { branch: 0, piece: 0, near: 300 },
          lava: T.lava, flame: { x: T.flame, floor: T.y, up: 236 },
          embers: [
            { branch: 0, side: 1, from: 860, to: 640, ahead: 690 }, ember(0, 1, 1010, 760),
            ember(1, 1, 1640, 1560), ember(1, -1, 1960, 1560), ember(1, 1, 2180, 1560),
            // (the fork: over the higher branch they roll on top, along the lower one from below)
            ember(2, 1, 2790, 2700), ember(3, -1, 2790, 2610),
            // (the stump: one out of it along the top; then one from below, there about as long after him as black bark holds)
            { branch: 4, side: 1, from: T.stump[0] - 20, to: 3530, ahead: 470 }, { branch: 4, side: -1, from: 4410, to: 3530, ahead: 610 },
            ember(5, 1, 4590, 4516), ember(5, -1, 4870, 4516), ember(5, 1, 5140, 4516), ember(5, 1, 5380, 4516), ember(5, -1, 5630, 4516),
          ],
        },
      }),
      beat('2 below as well', 1520, 2640, { floors: [leaves(1660, 2540, T.y)], clawRoots: [branch(T.b2, T.y)], petals: [] }),
      beat('3 the fork', 2640, 3500, { floors: [leaves(2860, 3260, T.high), { x0: T.stub[0], x1: T.stub[1], y: T.stub[2], thin: 26, style: 'moss_stone' }], clawRoots: [branch(T.hi, T.high), branch(T.lo, T.low)], petals: [{ x: 2980, floor: T.high, n: 1 }, { x: 3060, floor: T.high, n: 1 }, { x: 2980, floor: T.low, n: 1 }, { x: 3060, floor: T.low, n: 1 }] }),
      beat('4 the stump', 3500, 4480, { floors: [leaves(3680, 4110, T.y)], clawRoots: [{ ...branch(T.b3, T.y), stumps: [{ x0: T.stump[0], x1: T.stump[1], up: 190 }] }] }),
      beat('5 over, under, over, over, under', 4480, 6176, { floors: [leaves(4666, 6046, T.y)], clawRoots: [branch(T.b4, T.y)] }),
      beat('6 it has knees', 6176, 7440, { floors: [rock(...T.r1), rock(...T.r2), leaves(6560, 7190, T.y)], flags: [flag(6290, T.y), flag(7330, T.y)], clawRoots: [alive(T.sA)], sticks: [{ branch: 6, steps: ['under', 'over', 'over'] }] }),
      beat('7 all the way over', 7440, 8660, { floors: [rock(...T.r3), leaves(7620, 8600, T.y)], flags: [flag(8640, T.y)], clawRoots: [alive(T.sB)], sticks: [{ branch: 7, steps: ['over', 'under', 'over', 'over', 'under'], leaf: true }] }),
      beat('8 the pot, and who comes', 8660, T.width, { floors: [rock(...T.r4), leaves(9105, 9625, T.y)], flags: [flag(9640, T.y)], clawRoots: [alive(T.sC)], sticks: [{ branch: 8, steps: [], leaf: true, comes: { on: BRANCH_MOMENTS.hiss, was: 1 } }] }),
    ],
  };
}

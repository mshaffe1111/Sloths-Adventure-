/**
 * 9-3 "EMBER CANOPY", the whole level in gray (ENG-W9FIRE; w9-picks.md, CORRECTED; Matt's pick: Ninja Gaiden Shadow). A toy till it is judged: `window.__play('9-53')` or `?fixture=level93`, DEV only; its page: build.py --toy w93.
 *   1 one ember on top: tap, he is under it     2 on top, below     3 THE FORK, his choice: from the top he hops to the higher branch, short and hot, from below he drops to the lower, long and quiet
 *   4 THE STUMP: it stands across the top, and below a spark comes: he waits a moment on black bark, and it ticks     5 over, under, over, over, under
 *   6 THE BRANCH HAS KNEES: it is a stick insect, stiff with fright; an ember that runs past him to its tail tickles it, and it takes a step over the fire with him
 *   7 a longer one, with a leaf on its head. Sparks rain out of the high leaves: it opens the leaf over the end of its back, and there he is dry; and embers as before     8 the next branch burns, and it is too afraid: eyes shut. He goes
 *   first, alone; once he is past the first ember it creeps after him, pulls itself up when he goes under, and stays close behind     9 on the ground beyond it climbs over his head to the front, lies down, and carries him on
 *   10 a small flame hangs over his way and drips; he holds the pot up under it: hiss. Behind the flame there is no way to the door; and down from the leaves comes the one with the leaf, face first, lies down across the fire and
 *   looks at him. (Whom he grows fond of, and the answer: it comes for him as he went first for it)
 * A roof of leaves lies low over every stretch where they roll on top: a hop does not clear them, only the other side does.
 */
import type { Beat, DirectLayout, DirectLevel, Floor, Setting } from './lay.ts';
import type { ClawRootRow } from '../clawRoot.ts';
import { BRANCH, type EmberRow } from '../emberBranch.ts';
import { BRANCH_MOMENTS } from '../pieces/emberBranchPiece.ts';

export const LEVEL_93 = '9-53';
export const WORDS_93 = { name: 'Ember Canopy', description: 'Tap! Over it, or under it!' } as const;
export const S93 = {
  /** the first rock ends here */ r0: 610,
  /** the branches' tops; the higher one and the lower one of the fork; the lava */
  y: 760, high: 664, low: 916, lava: 1080,
  /** the roof's underside is this far over a branch's top (px): his drawn head is 89 */
  roof: 112, /** ... and high ones, where sparks rain: he sees them fall */ rains: 250,
  /** ... and the leaves are this deep (px): a double hop (186) never puts him on top of them, where he would walk over every ember, and over the stump */
  leaves: 420,
  /** he sees each ember come from this far (px) */
  ahead: 470, /** ... and it glows from so much further on (px): 0.9 s and more before it is at him, however he comes */ glows: 40,
  /** (where two meet in one trunk he walks on over it, and may stop on it, 14 px apart, as from rock to branch, never over 20: the wood is drawn whole there; READ-2 sank through it, 12-27) */ /** (and three columns of rock between the branches, each with a flag: no flag stands on a branch, for Down means something else at a flag. The lead, 12-27: no more than 2,300 px between two) */ k1: [1414, 1516], k2: [3520, 3626], k3: [4434, 4546],
  /** (THE LAVA BEGINS BEYOND THE FIRST COLUMN, over 1,300 px from where he starts: till there low ground lies under the first branch, so far down that he hangs and walks between them, and comes up again with a hop: the first tap, over and under, is learned with ground beneath him; the lead, 12-28) */ low1: [610, 1414, 984],
  b1: [610, 1414], b2: [1530, 2640], hi: [2690, 3330], lo: [2600, 3388], /** a stub of a branch, half way up from the lower one: at the end of that he is stopped, and a tap or a flick is a hop up it */ stub: [3404, 3510, 838], b3: [3640, 4420], stump: [4150, 4206], b4: [4560, 6176], end: 6196,
  /** the snail lies on the lower way of the fork: seen from the higher one, his who takes the lower; the fire there runs along the underside, never where it is (the lead, 12-28: that way asked nothing); so near its beginning that both roads show what lies on them before he takes one */ snail: 2810, /** ... from here on the picture holds both, about two seconds before the end of this branch */ looks: [1960, 2690, 2980],
  /** THE SECOND HALF: rock, a stick insect over the fire, rock, the one with the leaf, rock, the burning branch, rock, the one with the leaf again (`sB2`: its tail), rock with the flame, the fire, rock with the door */
  r1: [6196, 6500], sA: [6518, 6868], r2: [7446, 7772], sB: [7790, 8170], r3: [9644, 10008], b5: [10022, 11968], r4: [11988, 12408], sB2: 12426, r5: [13944, 14508], sC: [14526, 14906], r6: [14924, 15714], flame: 14452, door: 15188, width: 15664,
  /** WHERE DO I WAIT: a stump across the top of the burning branch, half way */ stump5: [11400, 11456], /** the hole in the rock at its end */ hole5: 12100,
} as const;
const T = S93;
const branch = ([x0, x1]: readonly [number, number] | readonly number[], y: number): ClawRootRow => ({ x0, x1, y, roll: true, catch: true, tap: true, slice: BRANCH.slice, speed: 215, grows: 'both' });
/** a branch that is somebody (stickInsect.ts) */
const alive = ([x0, x1]: readonly [number, number] | readonly number[]): ClawRootRow => ({ x0, x1, y: T.y, roll: true, catch: true, tap: true, speed: 215, alive: true });
/** where each ember meets him, if he runs: it comes out `ahead` past where he is then */
const ember = (branchNo: number, side: 1 | -1, at: number, to: number): EmberRow['embers'][number] => ({ branch: branchNo, side, from: at + T.ahead, to, ahead: T.ahead + T.glows });
/** one after the other, by where he is as each sets off: on top (1), or along the underside (-1) */
type Come = readonly [side: 1 | -1, at: number];
/** BEAT 5 AND BEAT 8, on Easy one at a time, about a second apart. On Normal beat 5 is IN TWOS (he has had each alone before): over, and at once under, and the other way round; and last of all three (the lead, 12-27). Beat 8 is the black branch: one of each, the stump, one of each. `TWO`: he is so far on as the second sets off (px) */
export const TWO = 152;
export const comes93 = (s: Setting): { five: readonly Come[]; alone: readonly Come[] } => (s === 'easy'
  ? { five: [[1, 4590], [-1, 4870], [1, 5140], [1, 5380], [-1, 5630]], alone: [[1, 10208], [-1, 10442], [1, 11466], [-1, 11686]] }
  : { five: [[1, 4590], [-1, 4590 + TWO], [-1, 5040], [1, 5040 + TWO], [-1, 5480], [1, 5480 + TWO], [-1, 5480 + 2 * TWO]], alone: [[1, 10208], [-1, 10442], [1, 11490], [-1, 11686]] });
/** at the black branch the second from below is so much later than the first (s): the two last longer than black bark holds, and the second meets him past the trunk, not under it (READ-1, three reads running at x 11,445) */
export const BLACK93 = 1.7;
export function level93Layout(s: Setting): DirectLayout {
  const rock = (x0: number, x1: number, y: number = T.y): Floor => ({ x0, x1, y, style: 'moss_stone' }), leaves = (x0: number, x1: number, y: number, up: number = T.roof): Floor => ({ x0, x1, y: y - up - T.leaves, thin: T.leaves, style: 'moss_stone', roof: true });
  /** a petal on the way, at the height of the branches */
  const petals = (...x: number[]) => x.map((q) => ({ x: q, floor: T.y as number, n: 1 }));
  const flag = (x: number, floor: number) => ({ x, floor }), beat = (name: string, x0: number, x1: number, b: Omit<Beat, 'name' | 'x0' | 'x1'>): Beat => ({ name, x0, x1, ...b }) as Beat;
  // (THREE PLACES ON EASY'S FIRST ROAD THAT ASK, each on a branch of its own: nobody runs by there with his thumb down; the lead, 12-27)
  const asks = (q: EmberRow['embers'][number]): EmberRow['embers'][number] => (s === 'easy' ? { ...q, again: true, sits: true } : q);
  // (what holds the branches: great trunks behind them, up out of the picture)
  const trunks = [T.b1[0] - 14, T.lo[0] - 14, T.hi[0] - 24, T.hi[1] + 14, T.b4[1] + 20, T.b5[0] - 14, T.b5[1] + 10].map((x) => ({ x, w: 60 }));
  return {
    width: T.width, height: 1400, spawn: { x: 160, floor: T.y }, exit: { x: T.door, floor: T.y }, gray: 'night', fall: 'heart',
    beats: [
      beat('1 one ember', 0, 1520, {
        floors: [rock(0, T.r0, T.y), rock(...T.low1), leaves(900, 1380, T.y), rock(...T.k1)], petals: petals(1090), flags: [flag(420, T.y), flag(1465, T.y)], clawRoots: [branch(T.b1, T.y)], stiltRoots: trunks,
        emberBranch: {
          // (one rolls down to the branch's very end as he comes, and there the first piece of bark turns black, ticks, and falls: he sees what black is before he stands on it)
          falls: { branch: 0, piece: 0, near: 300 },
          tells: WORDS_93.description, lava: T.lava, looks: { from: T.looks[0], to: T.looks[1], x1: T.looks[2], y0: T.high - 150, y1: T.low + 130 }, flame: { x: T.flame, floor: T.y, up: 236, edge: T.r5[1] },
          embers: [
            { branch: 0, side: 1, from: 860, to: 640, ahead: 690 }, asks(ember(0, 1, 910, 760)),
            // (none in the last second and a half before the fork: HE chooses, not the last ember; READ-1 and the lead, 12-28)
            asks(ember(1, 1, 1640, 1560)), ember(1, -1, 1960, 1560),
            // (THE FORK IS A CHOICE: the higher road is short and hot, over and at once under, with five petals; the lower one longer and quiet, one from below that asks nothing of who runs, and the snail)
            ember(2, 1, 2700, 2700), ...(s === 'easy' ? [] : [ember(2, -1, 2700 + TWO, 2700)]), ember(3, -1, 2790, 2610),
            // (the stump: one out of it along the top; then one from below, there about as long after him as black bark holds)
            { branch: 4, side: 1, from: T.stump[0] - 20, to: 3660, ahead: 470 }, { branch: 4, side: -1, from: 4410, to: 3660, ahead: 610 },
            ...comes93(s).five.map(([side, at], i) => (i ? ember(5, side, at, 4580) : asks(ember(5, side, at, 4580)))),
            // (alone: it looks after him)
            // (on Easy the first one asks till he has let it by: nobody crosses this branch with his thumb down)
            // (the last one comes out of a hole in the rock where the branch ends, not far behind its edge)
            ...comes93(s).alone.map(([side, at], i) => ({ ...ember(8, side, at, at < T.stump5[0] ? 10052 : T.stump5[1] + 24), ...(i === 3 ? { from: T.hole5, ahead: T.hole5 - at } : {}), ...(s === 'easy' && !i ? { again: true as const } : {}) })),
            // (WHERE DO I WAIT: one out of the stump, and it burns out half way: near the stump the bark is black, further back it is pale. Then from below, out of one place, one and a second later another: longer than black bark holds)
            { branch: 8, side: 1, from: T.stump5[0] - 20, to: T.stump5[0] - 266, ahead: 430, once: true }, { branch: 8, side: -1, from: T.stump5[1] + 320, to: 10700, ahead: 570, once: true }, ...(s === 'easy' ? [] : [{ branch: 8, side: -1 as const, from: T.stump5[1] + 320, to: 10700, ahead: 570, wait: BLACK93, once: true as const }]),
          ],
        },
      }),
      beat('2 below as well', 1520, 2640, { floors: [leaves(1660, 2540, T.y)], clawRoots: [branch(T.b2, T.y)], petals: petals(2090) }),
      beat('3 the fork', 2640, 3500, { floors: [leaves(2860, 3260, T.high), { x0: T.stub[0], x1: T.stub[1], y: T.stub[2], thin: 26, style: 'moss_stone' }], clawRoots: [branch(T.hi, T.high), branch(T.lo, T.low)], petals: [2860, 2920, 2980, 3135, 3290].map((x) => ({ x, floor: T.high as number, n: 1 })).concat([{ x: 3080, floor: T.low, n: 1 }]), finds: [{ x: T.snail, floor: T.low, id: 'w9_snail' }] }),
      beat('4 the stump', 3500, 4480, { flags: [flag(3573, T.y), flag(4490, T.y)], floors: [leaves(3700, 4110, T.y), rock(...T.k2), rock(...T.k3)], clawRoots: [{ ...branch(T.b3, T.y), stumps: [{ x0: T.stump[0], x1: T.stump[1], up: 190 }] }], petals: petals(4330) }),
      beat('5 over, under, over, over, under', 4480, 6176, { floors: [leaves(4666, 6046, T.y)], clawRoots: [branch(T.b4, T.y)], petals: petals(6090) }),
      beat('6 it has knees', 6176, 7680, { petals: petals(7650), floors: [rock(...T.r1), rock(...T.r2), leaves(6560, 7412, T.y)], flags: [flag(6290, T.y), flag(7542, T.y)], clawRoots: [alive(T.sA)], sticks: [{ branch: 6, alone: true, tells: WORDS_93.description, steps: ['under', 'over', 'under', 'over', 'under'] /* (one tap for each: two on one side come on the second ride. Here his thumb lay still for 4.3 s over them, 12-28) */ }] }),
      // (the one with the leaf, from here to the door: it shares its leaf with him; it is afraid of the burning branch, and dares since he went first; it carries him on)
      beat('7 it shares its leaf', 7680, 10008, {
        petals: petals(9700, 9900), hearts: [{ x: 9960, floor: T.y }],
        floors: [rock(...T.r3), leaves(7832, 8000, T.y), leaves(8000, 9732, T.y, T.rains)], flags: [flag(9760, T.y)], clawRoots: [alive(T.sB)],
        sticks: [{ branch: 7, leaf: true, tells: WORDS_93.description, steps: ['under', 'over', 'hat', 'under', 'tail', 'three', 'both', 'under', 'under', 'tail', 'three', 'under', 'three'] /* (the leaf at her head, then at her tail: he runs back to it between two embers. Ten taps on one spot were the dullest twenty seconds; READ-1 and the lead, 12-28) */, next: { dares: T.b5[0] + 200, lands: T.r4, x: T.sB2, steps: ['under', 'both', 'three', 'tail', 'under', 'three', 'both', 'under', 'tail', 'four'] } }],
      }),
      beat('8 he goes first', 10008, 11978, { petals: petals(11920), floors: [leaves(10208, 11100, T.y), leaves(11100, 13984, T.y, T.rains)], clawRoots: [{ ...branch(T.b5, T.y), stumps: [{ x0: T.stump5[0], x1: T.stump5[1], up: 190 }] }] }),
      beat('9 it dares', 11978, 13934, { petals: petals(12330), floors: [rock(...T.r4)], flags: [flag(12040, T.y)] }),
      beat('10 the pot, and who comes', 13934, T.width, { petals: petals(14160), floors: [rock(...T.r5), rock(...T.r6), leaves(T.r5[1] + 5, T.r6[0] + 65, T.y)], flags: [flag(T.r5[0] + 110, T.y)] /* (none by the door: its word stood on the door's; the lead, 12-27) */, clawRoots: [alive(T.sC)], sticks: [{ branch: 9, steps: [], leaf: true, comes: { on: BRANCH_MOMENTS.sure, was: 1 } /* (she sets off as the drop falls that he will catch: after the hiss nobody waits for her long) */ }] }),
    ],
  };
}
/** 9-3 IN ITS PAINT (ART-W6; canopyPaint.ts): the same level, the morning deep under the leaves; its roof and the stub of a branch are drawn by their piece */
export const LEVEL_93_PAINT = '9-58';
export const level93PaintLayout = (s: Setting): DirectLayout => { const { gray: _gray, ...l } = level93Layout(s); return { ...l, lean: true as const, bareAir: true as const, clearNight: true as const, beats: l.beats.map((b) => ({ ...b, floors: b.floors?.map((f) => (f.roof || f.thin === 26 ? { ...f, kit: true as const } : f)) })) }; };
/** 9-3 in its place (world9.ts): the painted one */
export const LEVEL_93_REAL: DirectLevel = { id: '9-3', layouts: [{ normal: level93PaintLayout('normal'), easy: level93PaintLayout('easy') }] };

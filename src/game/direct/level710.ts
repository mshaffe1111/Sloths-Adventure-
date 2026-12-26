/**
 * 7-10, the Golem, World 7's guardian: HE DOES WHAT I DID, ONLY LATER (DIRECT-65; SCOUT-W7's pages, reference/design/v2/w7-10-minutes.md; the room is ENG-W7DIG's, turned round). Nobody is
 * beaten in it: he has an itch he cannot reach, and Pokey finds that out. One room, the length of the whole fight; what happens in it is golemFight.ts, golemHoles.ts and golemSentence.ts, run by
 * pieces/golemPiece.ts, which says when it is won (StagePiece host `wins`). The level opens on him, asleep: no scene comes before it (storyBosses.ts bossSpeaksFirst).
 */
import { SAID } from '../golemSentence.ts';
import type { DirectLayout, DirectLevel, Floor, Setting } from './lay.ts';

const F = 1250;
export const RING_ROW = { x0: 370, x1: 810, floor: F, width: 1180, /** (deep under the lower floor: on the buttons the view stands that much higher) */ height: 2060, spawn: 520, slab: { x: 640, w: 148, /** over the wave (22), and under a fall the hand takes for a hop (COPY.drop, 30): he may walk off it, and lose it under him, and has done nothing */ h: 28 }, vine: { x: 776, high: 200 }, lies: 446, rune: 62,
  /** the second ring: five slabs, the lower floor so far down; the heap the big wave leaves, and room for him between it and the wall */
  under: { x: 376, w: 68, deep: 274, heap: { x0: 718, x1: 766, h: 40 } } } as const;
export function layout710(_s: Setting): DirectLayout {
  const R = RING_ROW, S = R.slab, U = R.under, L = F + U.deep, last = U.x + 5 * U.w, block = (x0: number, x1: number, y: number, thin?: number): Floor => ({ x0, x1, y, style: 'moss_stone', ...(thin ? { thin } : {}) });
  return {
    width: R.width, height: R.height, spawn: { x: R.spawn, floor: F }, exit: { x: 1080, floor: F }, ownLight: true, room: { x0: R.x0, x1: R.x1 },
    beats: [{
      name: 'he finishes what I began', x0: 0, x1: R.width,
      floors: [
        block(0, U.x, F, 34), ...[0, 1, 2, 3, 4].map((i) => block(U.x + i * U.w, U.x + (i + 1) * U.w, F, 34)), block(last, R.width, F, 34),
        block(0, R.width, L), block(0, R.x0, 100, L - 100), block(R.x1, R.x1 + 200, 100, L - 100),
        // (what lies below of each slab once it has fallen: low tiers, as the slab's; and the heap)
        ...[0, 1, 2, 3, 4].flatMap((i) => [0, 1, 2].map((k) => block(U.x + i * U.w + 4 + k * 5, U.x + (i + 1) * U.w - 4 - k * 5, L - (S.h / 3) * (k + 1), S.h / 3))),
        block(U.heap.x0, U.heap.x1, F - U.heap.h, U.heap.h),
        // (the third ring's: its stairs, and the plain stone in the middle, in low tiers)
        ...SAID.steps.map(([a, b, up]) => block(R.x0 + a, R.x0 + b, F - up, 20)),
        ...[0, 1, 2].map((k) => block(R.x0 + SAID.stone.x0 + k * 7, R.x0 + SAID.stone.x1 - k * 7, F - (SAID.stone.h / 3) * (k + 1), SAID.stone.h / 3)),
        ...[0, 1, 2].map((k) => block(S.x - S.w / 2 + k * 12, S.x + S.w / 2 - k * 12, F - (S.h / 3) * (k + 1), S.h / 3)),
      ],
      climbs: [{ x: R.vine.x, top: F - R.vine.high, bottom: F }],
      flags: [{ x: U.heap.x1 + 22, floor: F, own: true }] /* (golemPiece.ts draws it, in round two) */,
      copies: { x0: R.x0, x1: R.x1, floor: F, lies: R.lies, vine: { x: R.vine.x, high: R.vine.high } },
      fight: { side: -1, high: R.rune, slab: { x0: S.x - S.w / 2, x1: S.x + S.w / 2 }, under: { ...U } },
    }],
  };
}

export const LEVEL_710: DirectLevel = { id: '7-10', layouts: [{ normal: layout710('normal'), easy: layout710('easy') }] };

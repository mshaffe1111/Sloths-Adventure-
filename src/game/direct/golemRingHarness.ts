/**
 * THE GOLEM'S FIRST RING (7-10; reference/design/v2/w7-10-minutes.md; DIRECT-65), one room: `window.__play('7-76')` or `?fixture=golemring`, DEV only; in no world's list. A toy HARNESS
 * (generalitycheck.ts exempts *Harness.ts): it names its id. The minute that hurts nobody, and round 1. The room is ENG-W7DIG's (golemHarness.ts), turned round: the rune is in the left-hand
 * wall, for the vine hangs on the right-hand one; the slab stands between them.
 */
import type { DirectLayout, Floor, Setting } from './lay.ts';

export const GOLEM_RING_TOY = '7-76';
const F = 1250;
export const RING_ROW = { x0: 370, x1: 810, floor: F, width: 1180, height: 1300, spawn: 520, slab: { x: 640, w: 148, /** over the wave (22), and under a fall the hand takes for a hop (COPY.drop, 30): he may walk off it, and lose it under him, and has done nothing */ h: 28 }, vine: { x: 776, high: 200 }, lies: 446, rune: 62 } as const;
export function golemRingLayout(_s: Setting): DirectLayout {
  const R = RING_ROW, S = R.slab, block = (x0: number, x1: number, y: number, thin?: number): Floor => ({ x0, x1, y, style: 'moss_stone', ...(thin ? { thin } : {}) });
  return {
    width: R.width, height: R.height, spawn: { x: R.spawn, floor: F }, exit: { x: 1080, floor: F }, gray: true, room: { x0: R.x0, x1: R.x1 },
    beats: [{
      name: 'he finishes what I began', x0: 0, x1: R.width,
      floors: [
        block(0, R.width, F), block(0, R.x0, 100, F - 100), block(R.x1, R.x1 + 200, 100, F - 100),
        ...[0, 1, 2].map((k) => block(S.x - S.w / 2 + k * 12, S.x + S.w / 2 - k * 12, F - (S.h / 3) * (k + 1), S.h / 3)),
      ],
      climbs: [{ x: R.vine.x, top: F - R.vine.high, bottom: F }],
      copies: { x0: R.x0, x1: R.x1, floor: F, lies: R.lies, vine: { x: R.vine.x, high: R.vine.high } },
      fight: { side: -1, high: R.rune, slab: { x0: S.x - S.w / 2, x1: S.x + S.w / 2 } },
    }],
  };
}

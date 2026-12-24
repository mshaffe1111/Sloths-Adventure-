/**
 * THE MINUTE BEFORE THE FIGHT (7-10, the Golem; SCOUT-W7's w7-10-minute.txt; ENG-W7DIG), one room: `window.__play('7-87')` or `?fixture=golem`, DEV only; in no world's list. A toy HARNESS
 * (generalitycheck.ts exempts *Harness.ts): it names its id. 440 wide, a wall at each side, a fallen slab he can walk up on, a vine up the right-hand wall, the giant behind it all. Nothing hurts,
 * nothing is won, there is no way out.
 */
import type { DirectLayout, Floor, Setting } from './lay.ts';

export const GOLEM_TOY = '7-87';
const F = 1250;
export const GOLEM_ROW = { x0: 370, x1: 810, floor: F, width: 1180, height: 1300, spawn: 520, slab: { x: 470, w: 148, h: 28 }, vine: { x: 776, high: 200 }, lies: 690 } as const;
export function golemToyLayout(_s: Setting): DirectLayout {
  const R = GOLEM_ROW, S = R.slab, block = (x0: number, x1: number, y: number, thin?: number): Floor => ({ x0, x1, y, style: 'moss_stone', ...(thin ? { thin } : {}) });
  return {
    width: R.width, height: R.height, spawn: { x: R.spawn + 80, floor: F }, exit: { x: 1080, floor: F }, gray: true, room: { x0: R.x0, x1: R.x1 },
    beats: [{
      name: 'he does what I did', x0: 0, x1: R.width,
      floors: [
        block(0, R.width, F), block(0, R.x0, 100, F - 100), block(R.x1, R.x1 + 200, 100, F - 100),
        // (a slab he walks up on: three low steps, lower than a fall that counts for a hop, COPY.drop)
        ...[0, 1, 2].map((k) => block(S.x - S.w / 2 + k * 12, S.x + S.w / 2 - k * 12, F - (S.h / 3) * (k + 1), S.h / 3)),
      ],
      climbs: [{ x: R.vine.x, top: F - R.vine.high, bottom: F }],
      copies: { x0: R.x0, x1: R.x1, floor: F, lies: R.lies, vine: { x: R.vine.x, high: R.vine.high } },
    }],
  };
}

/**
 * GREEN WATER INSIDE AN OLD WALL, a toy to look at (ENG-W6LEAF; wallWater.ts, pieces/wallWaterPiece.ts, direct/lay.ts Beat.wallWater): `window.__play('7-87')`
 * or `?fixture=wall-water`, DEV only; in no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. On 7-2's own config, painted.
 * An old wall right across, three runs of water down it, 100, 70 and 300 wide, and a zigzag of small stone ledges in front of it and beside it; one of
 * them cracked, so that the water runs on when it has gone. Ground under all of it.
 */
import type { DirectLayout, Floor, Setting } from './lay.ts';

export const WALL_WATER_TOY = '7-87';
const F = 1560;
export const WATER_ROW = { width: 2230, height: 1760, floor: F, spawn: 150, top: 0, a: [440, 540], b: [980, 1050], great: [1490, 1790], ledge: 120, up: 130 } as const;
/** the ledges' middles, from the ground up; the one that is cracked */
const LEDGES = [340, 490, 650, 820, 1010, 860, 690, 560, 390, 340] as const, CRACKED = 4;
export function wallWaterLayout(_s: Setting): DirectLayout {
  const T = WATER_ROW, ledge = (x: number, k: number): Floor => ({ x0: x - T.ledge / 2, x1: x + T.ledge / 2, y: F - T.up * (k + 1), thin: 30, style: 'moss_stone', ...(k === CRACKED ? { crumble: true, crumbleAfter: 2 } : {}) });
  const ledgeAt = (x: number, k: number): Floor => ({ ...ledge(x, 0), y: F - T.up * k });
  const top = F - T.up * LEDGES.length;
  return {
    width: T.width, height: T.height, spawn: { x: T.spawn, floor: F }, exit: { x: 130, floor: top },
    beats: [{
      name: 'the old wall', x0: 0, x1: T.width,
      floors: [{ x0: 0, x1: T.width, y: F, style: 'moss_stone' }, ...LEDGES.map(ledge), ledgeAt(1600, 2), ledgeAt(1500, 4), ledgeAt(1720, 5), ledgeAt(1610, 7), { x0: 0, x1: 260, y: top, thin: 40, style: 'moss_stone' }],
      wallWater: [
        { x0: T.a[0], x1: T.a[1], top: T.top, bottom: F, foot: 'pool', stone: [T.a[0], 220] },
        { x0: T.b[0], x1: T.b[1], top: T.top, bottom: F, foot: 'pool', stone: [220, 220] },
        { x0: T.great[0], x1: T.great[1], top: T.top, bottom: F, foot: 'pool', stone: [220, 440] },
      ],
    }],
  };
}

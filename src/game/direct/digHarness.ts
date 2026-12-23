/**
 * THE CARVED WALL THAT IS DUG, on one toy row (ENG-W7DIG; pictures/, pieces/picturePiece.ts, direct/lay.ts Beat.pictures):
 * `window.__play('7-81')` or `?fixture=dig`, DEV only; in no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names
 * its id. A gray hall on World 7's config: he walks up to the carving, stands, and is in it. Done, the round stone that hangs before the
 * high ledge comes down as his stones did, and is the step up to the way out (the ledge is 280: over his double jump, under it off the stone).
 */
import type { DirectLayout, Setting } from './lay.ts';
import type { MaterialId } from '../pictures/materials.ts';

export const DIG_TOY = '7-81';
const F = 1000;
export const DIG_ROW = { width: 1600, height: 1400, spawn: 200, floor: F, wall: 420, stone: 780, hang: 330, ledge: 850, rise: 280, exit: 1380 } as const;

export function digToyLayout(_s: Setting, kind = 'dig-small', seed = 1, material: MaterialId = 'stone'): DirectLayout {
  const T = DIG_ROW;
  return {
    width: T.width, height: T.height, spawn: { x: T.spawn, floor: F }, exit: { x: T.exit, floor: F - T.rise }, gray: true,
    beats: [{
      name: 'the carved wall', x0: 0, x1: T.width,
      floors: [{ x0: 0, x1: T.width, y: F, style: 'moss_stone' }, { x0: T.ledge, x1: T.width, y: F - T.rise, thin: T.rise, style: 'moss_stone' }],
      pictures: [{ x: T.wall, floor: F, kind, seed, material, stone: { x: T.stone, floor: F, up: T.hang } }],
    }],
  };
}

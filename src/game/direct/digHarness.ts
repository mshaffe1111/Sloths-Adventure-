/**
 * THE CARVED WALL THAT IS DUG, on one toy row (ENG-W7DIG; pictures/, pieces/picturePiece.ts, direct/lay.ts Beat.pictures):
 * `window.__play('7-81')` or `?fixture=dig`, DEV only; in no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names
 * its id. A gray hall on World 7's config: he walks up to the carving, stands, and is in it. Done, the round stone that hangs before the
 * high ledge comes down as his stones did, and is the step up to the way out (the ledge is 280: over his double jump, under it off the stone).
 */
import type { DirectLayout, Setting } from './lay.ts';
import { DEEP_FALLS, DUG_ROW, fallLayout } from './dugHarness.ts';
import { BAY } from '../dugHall.ts';
import { DIG_DEEP, DIG_FIRST, DIG_SECOND, DigGame, type DigSpec } from '../pictures/dig.ts';
import type { Stand } from '../pictures/picture.ts';
import type { MaterialId } from '../pictures/materials.ts';

export const DIG_TOY = '7-81';
const F = 1000;
export const DIG_ROW = { width: 1600, height: 1400, spawn: 200, floor: F, wall: 420, stone: 780, hang: 330, ledge: 850, rise: 280, exit: 1380 } as const;

export function digToyLayout(_s: Setting, kind = 'dig', seed = 1, material: MaterialId = 'stone'): DirectLayout {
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

/** the three digs, what stands on the third's hall, whether the floors between his own tunnels crack (he rides them down), and the square beside the face, where each hall's way out begins (the first ends without him in it: H6) */
const DIGS: Readonly<Record<string, { spec: DigSpec; door: { c: number; r: number }; stands?: readonly Stand[]; cracks?: boolean }>> = { dig: { spec: DIG_FIRST, door: { c: 7, r: 6 }, cracks: true }, 'dig-second': { spec: DIG_SECOND, door: { c: 7, r: 7 }, cracks: true }, 'dig-deep': { spec: DIG_DEEP, door: { c: 7, r: 2 }, stands: DEEP_FALLS.stands } };
export const isDig = (kind: string): boolean => kind in DIGS;
/**
 * HE DIGS, AND IT FALLS (7-6; the join with ENG-W6LIGHTS's hall, dugHall.ts): the carving hangs in the hall's first bay, over the sill, and the hall behind it stands
 * whole. When the picture is done its squares are the hall's, and it falls out where he dug.
 */
export function digHallLayout(_s: Setting, kind = 'dig', seed = 1, material: MaterialId = 'stone'): DirectLayout {
  const { spec, door, stands, cracks } = DIGS[kind], g = new DigGame(spec), L = fallLayout({ door, stands, cracks, rock: spec.rows.flatMap((_, y) => (y ? [...Array(g.cols)].flatMap((_q, x) => (g.rock[g.at(x, y)] ? [{ x, y }] : [])) : [])) });
  return { ...L, gray: true, spawn: { x: DUG_ROW.x0 - 240, floor: DUG_ROW.y }, beats: L.beats.map((b) => ({ ...b, pictures: [{ x: DUG_ROW.x0 + BAY.w / 2, floor: DUG_ROW.y, kind, seed, material, stands }] })) };
}

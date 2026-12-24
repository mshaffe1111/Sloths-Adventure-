/**
 * THE CARVED WALL THAT IS DUG, on one toy row (ENG-W7DIG; pictures/, pieces/picturePiece.ts, direct/lay.ts Beat.pictures):
 * `window.__play('7-81')` or `?fixture=dig`, DEV only; in no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names
 * its id. A gray hall on World 7's config: he walks up to the carving, stands, and is in it. Done, the round stone that hangs before the
 * high ledge comes down as his stones did, and is the step up to the way out (the ledge is 280: over his double jump, under it off the stone).
 */
import type { DirectLayout, Setting } from './lay.ts';
import { DEEP_FALLS, DUG_ROW, fallLayout } from './dugHarness.ts';
import { BAY, topOf } from '../dugHall.ts';
import { DIG_DEEP, DIG_FIRST, DIG_SECOND, DIG_SHORT, DigGame, type DigSpec } from '../pictures/dig.ts';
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
const DIGS: Readonly<Record<string, { spec: DigSpec; door: { c: number; r: number }; stands?: readonly Stand[]; cracks?: boolean; finds?: number; prize?: string }>> = { dig: { spec: DIG_FIRST, door: { c: 7, r: 6 }, cracks: true }, 'dig-short': { spec: DIG_SHORT, door: { c: 7, r: 4 }, cracks: true }, 'dig-second': { spec: DIG_SECOND, door: { c: 7, r: 7 }, cracks: true, finds: 3, prize: 'w7_pocket' }, 'dig-deep': { spec: DIG_DEEP, door: { c: 7, r: 2 }, stands: DEEP_FALLS.stands } };
export const isDig = (kind: string): boolean => kind in DIGS || kind === THREE;
/** the three of them on one road, each hall where the way out of the last one comes out */
const THREE = 'dig-three';
export const THREE_GAP = 900;
/**
 * HE DIGS, AND IT FALLS (7-6; the join with ENG-W6LIGHTS's hall, dugHall.ts): the carving hangs in the hall's first bay, over the sill, and the hall behind it stands
 * whole. When the picture is done its squares are the hall's, and it falls out where he dug.
 */
export function digHallLayout(_s: Setting, kind = 'dig', seed = 1, material: MaterialId = 'stone'): DirectLayout {
  if (kind === THREE) return threeDigsLayout(_s, seed, material);
  const { spec, door, stands, cracks, finds, prize } = DIGS[kind], g = new DigGame(spec), at = (prize: boolean) => g.seeds.filter((q) => !!q.prize === prize).map((q) => ({ x: q.x, y: q.y })), seedsAt = at(false), prizeAt = at(true)[0], L = fallLayout({ door, stands, cracks, ...(seedsAt.length ? { seeds: seedsAt.length, seedsAt } : {}), ...(finds ? { finds } : {}), ...(prize ? { prize, prizeAt } : {}), shut: true, rock: spec.rows.flatMap((_, y) => (y ? [...Array(g.cols)].flatMap((_q, x) => (g.rock[g.at(x, y)] ? [{ x, y }] : [])) : [])) }, spec.rows.length - 1);
  return { ...L, gray: true, spawn: { x: DUG_ROW.x0 - 240, floor: DUG_ROW.y }, beats: L.beats.map((b) => ({ ...b, pictures: [{ x: DUG_ROW.x0 + BAY.w / 2, floor: DUG_ROW.y, kind, seed, material, stands }] })) };
}

/** 7-6's three digs on one road, the first of them four rows deep (ENG-W7DIG): what a level's layer may take as it is. Each hall's floor is where the last one's way out comes through; over that way lies the last one's own rock */
export function threeDigsLayout(s: Setting, seed = 1, material: MaterialId = 'stone'): DirectLayout {
  const kinds = ['dig-short', 'dig-second', 'dig-deep'], one = kinds.map((k, i) => digHallLayout(s, k, seed + i, material).beats[0]), wide = 9 * BAY.w, beats: DirectLayout['beats'][number][] = [];
  let x: number = DUG_ROW.x0, y: number = DUG_ROW.y, foot = 0;
  one.forEach((b, i) => {
    const h = { ...b.dug!, x0: x, y }, dx = x - DUG_ROW.x0, x1 = x + wide, next = i + 1 < one.length ? x1 + THREE_GAP : x1 + DUG_ROW.after, over = topOf(h, h.falls!.door.r), out = topOf(h, h.falls!.door.r + 1);
    foot = Math.max(foot, topOf(h, h.rows.length));
    beats.push({
      name: `dig ${i + 1}`, x0: i ? x : 0, x1: next,
      floors: [...(i ? [] : [{ x0: 0, x1: x, y, style: 'moss_stone' as const }]), { x0: x1, x1: x1 + 200, y, thin: over - y, style: 'moss_stone' }, { x0: x1, x1: next, y: out, style: 'moss_stone' }],
      flags: [{ x: x - 90, floor: y }],
      dug: h, pictures: b.pictures!.map((q) => ({ ...q, x: q.x + dx, floor: y })),
    });
    x = next; y = out;
  });
  return { width: x, height: foot + 300, gray: true, spawn: { x: DUG_ROW.x0 - 240, floor: DUG_ROW.y }, exit: { x: x - 340, floor: y }, beats };
}

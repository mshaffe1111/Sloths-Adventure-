/**
 * backdrop — a direct level's painted BACKDROP row (direct/lay.ts `backdrops`; pieces/backdropPiece.ts draws it): a tall painted scene
 * stood in the world behind everything he touches. Three kinds: the GROTTO (humArtData.ts GROTTO_ART: the fall home's shaft, drawn
 * 1670.4 x 2995.2 world px whatever its picture's pixels), its walls at both sides, the open dark middle he falls down (OPEN: the
 * middle share of its width) and a pool at its foot, whose front water (POOL_ROW of its height) stands on the floor line the row names;
 * the ROOT KNOT (rootArt.ts KNOT_SIZE, 3-7's hub landmark, ENG-37A), a great knot of roots whose foot (KNOT_FOOT of its height)
 * stands on the floor line; and the SHAFT (SHAFT_PLACE, 3-8's glow-bead climb, ENG-38B), a tall wall of grotto rock, all of it open.
 *
 * Each row has its check, in lay.ts's style: what is wrong, in words, and the level is not laid. Pure (no canvas, no engine, no stage ids).
 */
import { GROTTO_ART } from './humArtData.ts';
import { KNOT_FOOT, KNOT_SIZE } from './rootArt.ts';
import type { Platform } from './types.ts';

/** (ENG-W5C) the GREAT TREE: one huge trunk from its roots (on the floor line) to its top, its boughs out either side, drawn this big (its row's `tall`: another
 *  height, up to `stretch` either way, so a level may still move its storeys; its width stays); and the
 *  HOLLOW ARCH, a trunk that is SOLID (lay.ts lays it) from its top down `solid` px, over an opening `high` px he walks through */
export const GREAT_TREE = { w: 1760, h: 5150, stretch: 0.1 } as const;
export const TREE_ARCH = { w: 170, solid: 565, high: 190 } as const;
/** the worlds that have crown strips (assets/backdrops/w<world>crown-mid and -near.webp), and what is wrong with a level's `crown` row */
export const CROWN_WORLDS: readonly number[] = [5];
export function crownFaults(c: { from: number; over: number } | undefined, world: number): string[] {
  if (!c) return [];
  const out: string[] = [];
  if (!CROWN_WORLDS.includes(world)) out.push(`the crown: world ${world} has no crown strips`);
  if (!(c.from >= 0 && c.over >= 60)) out.push(`the crown: from ${c.from} over ${c.over} px (it fades from the spawn's height or over it, over 60 px or more)`);
  return out;
}
export type BackdropKind = 'grotto' | 'rootKnot' | 'shaft' | 'greatTree' | 'treeArch';
/** each kind's world size and the row of its height that stands on the floor line (the shaft has its own box: SHAFT_PLACE, backdropBox) */
const KINDS: Record<Exclude<BackdropKind, 'shaft'>, { w: number; h: number; foot: number }> = {
  grotto: { w: GROTTO_ART.w, h: GROTTO_ART.h, foot: 0.86 },
  rootKnot: { w: KNOT_SIZE.w, h: KNOT_SIZE.h, foot: KNOT_FOOT },
  greatTree: { w: GREAT_TREE.w, h: GREAT_TREE.h, foot: 1 },
  treeArch: { w: TREE_ARCH.w, h: TREE_ARCH.solid + TREE_ARCH.high, foot: 1 },
};
/** a backdrop: its kind, the x of its middle and the floor line its foot stands on (a floor's top) */
export interface Backdrop { kind: BackdropKind; x: number; floor: number; /** the great tree's height, foot to top (GREAT_TREE) */ tall?: number }

/** the grotto's open middle (a share of its width, from its left: the dark he falls down, clear of the walls) and the row of its height
 *  where its pool's front water is (that row stands on the floor line) */
export const GROTTO_PLACE = { open: [0.3, 0.72] as const, poolRow: 0.86 } as const;
/** THE SHAFT (3-8, ENG-38B; beadRoomArt.ts, w3-38#shaft): the back wall of a glow-bead climb, a tall wall of grotto rock drawn this wide
 *  (world px, a little over its 522 painted px: never shrunk) at its own aspect, its foot on the floor line; all of it open (no walls) */
export const SHAFT_PLACE = { w: 600, aspect: 1344 / 522 } as const;

/** where a backdrop draws (world px): its box, and its open middle (x) */
export function backdropBox(b: Backdrop): { x: number; y: number; w: number; h: number; open: [number, number] } {
  if (b.kind === 'shaft') {
    const sw = SHAFT_PLACE.w, sh = SHAFT_PLACE.w * SHAFT_PLACE.aspect, sx = b.x - sw / 2;
    return { x: sx, y: b.floor - sh, w: sw, h: sh, open: [sx, sx + sw] };
  }
  const K = KINDS[b.kind] ?? KINDS.grotto;
  const w = K.w, h = b.kind === 'greatTree' && b.tall ? b.tall : K.h;
  const x = b.x - w / 2, y = b.floor - h * (b.kind === 'grotto' ? GROTTO_PLACE.poolRow : K.foot);
  return { x, y, w, h, open: [x + w * GROTTO_PLACE.open[0], x + w * GROTTO_PLACE.open[1]] };
}

/**
 * What is wrong with a level's backdrops, in words (none: they may be laid): a kind there is a painting of; its whole width inside the
 * world; its top in the world (the camera never looks over the world's top, so a top over it is never seen); a floor laid on its floor
 * line under its middle (the pool's foot stands on it); and no two overlapping (one shaft behind one fall).
 */
export function backdropFaults(rows: readonly Backdrop[], platforms: readonly Pick<Platform, 'x' | 'y' | 'width'>[], world: { width: number; height: number }): string[] {
  const out: string[] = [];
  rows.forEach((b, i) => {
    const at = `the ${b.kind} backdrop at x ${Math.round(b.x)}`;
    if (!(b.kind in KINDS) && b.kind !== 'shaft') { out.push(`${at}: no painting of that kind`); return; }
    if (b.tall !== undefined && (b.kind !== 'greatTree' || Math.abs(b.tall / GREAT_TREE.h - 1) > GREAT_TREE.stretch)) out.push(`${at}: tall ${b.tall} (only a great tree takes a height, ${Math.round(GREAT_TREE.h * (1 - GREAT_TREE.stretch))} to ${Math.round(GREAT_TREE.h * (1 + GREAT_TREE.stretch))})`);
    const box = backdropBox(b);
    if (box.x < 0 || box.x + box.w > world.width) out.push(`${at}: it is ${Math.round(box.w)} px wide and runs past the world (x ${Math.round(box.x)} to ${Math.round(box.x + box.w)}, the world 0 to ${world.width})`);
    if (box.y < 0) out.push(`${at}: its top stands at y ${Math.round(box.y)}, over the world's top (its foot on y ${Math.round(b.floor)} needs ${Math.round(b.floor - box.y)} px of world over it)`);
    if (!platforms.some((q) => Math.abs(q.y - b.floor) <= 0.5 && b.x >= q.x && b.x <= q.x + q.width)) out.push(`${at}: no floor laid at y ${Math.round(b.floor)} under its middle for its ${b.kind === 'grotto' ? 'pool' : 'foot'} to stand on`);
    for (const q of rows.slice(0, i)) {
      // (an arch is a part of the great tree, in front of it)
      if ((b.kind === 'treeArch') !== (q.kind === 'treeArch') && (b.kind === 'greatTree' || q.kind === 'greatTree')) continue;
      const o = backdropBox(q);
      if (o.x < box.x + box.w && box.x < o.x + o.w && o.y < box.y + box.h && box.y < o.y + o.h) out.push(`${at}: it overlaps the ${q.kind} backdrop at x ${Math.round(q.x)}`);
    }
  });
  return out;
}

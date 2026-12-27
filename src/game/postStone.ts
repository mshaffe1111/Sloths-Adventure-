/**
 * postStone — THE OLD POSTS UNDER 7-2's SILLS (ART-W6; post.webp, how it is made: reference/art/w7-post/post.py on t-art-w6): the stone birds sleep on small sills over a garden, and a small stone in the open air
 * hangs on something (Matt, 11-07). A post goes from under each sill down to the ground below it. Pictures only: he walks past in front of them.
 */
import AT from '../assets/w7/post.json' with { type: 'json' };
import { PartSheet, type Part } from './partSheet.ts';
import type { Platform } from './types.ts';

const S = new PartSheet(new URL('../assets/w7/post.webp', import.meta.url).href, AT as unknown as Record<string, Part>, 'post');
/** a sill's middle and underside, and the ground it stands on */
export interface Post { x: number; y: number; ground: number }
/** `most`: a sill higher than this over the ground has none (its picture is 330 long); `small`: what is wider is a floor, not a sill */
export const POST = { most: 330, least: 60, small: 130, thick: 40 } as const;
/** a post for each place that is a small sill with ground under it */
export function postsOf(on: ReadonlyArray<{ x0: number; x1: number; y: number }>, platforms: readonly Platform[]): Post[] {
  const solid = platforms.filter((p) => p.type === 'solid');
  return on.flatMap((q) => {
    const sill = solid.find((p) => Math.abs(p.y - q.y) < 2 && Math.abs(p.x - q.x0) < 2 && p.width <= POST.small && p.height <= POST.thick); if (!sill) return [];
    const x = sill.x + sill.width / 2, y = sill.y + sill.height, under = solid.filter((p) => p.x <= x - 30 && p.x + p.width >= x + 30 && p.y > y).sort((a, b) => a.y - b.y)[0];
    return under && under.y - y >= POST.least && under.y - y <= POST.most ? [{ x, y, ground: under.y }] : [];
  });
}
export function drawPost(g: CanvasRenderingContext2D, q: Post, i: number, v: { x: number; y: number; w: number; h: number }): void {
  if (q.x + 60 < v.x || q.x - 60 > v.x + v.w || q.ground + 10 < v.y || q.y - 10 > v.y + v.h || !S.load()) return;
  S.putDown(g, `post${i % 3}`, q.x, q.y, 1, -6, q.ground - q.y);
  S.put(g, 'foot', q.x, q.ground);
}

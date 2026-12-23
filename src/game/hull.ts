/**
 * hull — A WRECK'S WOOD (World 6, ENG-W6TIDE; the lead for 6-4, 12-23: "the wreck is brown earth with sand on top and nobody sees a ship"). `hull: true` on a
 * solid piece (direct/lay.ts): it is drawn as a ship's side, never as earth. Pieces that touch are ONE ship: its planks run on through them, bent as a hull
 * is, with a hole here and there and the ribs in it, its open ends broken off, a rail along each top he walks on, and bent ribs standing up behind him.
 * DRAWN ONLY: a floor like any other; no sand lies on it. Drawing: hullArt.ts, run by pieces/hullPiece.ts. Pure. No stage id, world number or x of its own.
 */
import type { Platform } from './types.ts';

export interface HullPart { x0: number; x1: number; y0: number; y1: number }
export interface Hull { parts: HullPart[]; x0: number; x1: number; y0: number; y1: number; /** the sea's own mark on it: weed and shells along that height, the wood under it wet */ mark?: number; /** it stands on the ground; else it hangs, and its foot is broken off */ stands?: true }
export const HULL = { /** a plank is this high (px) */ plank: 27, /** a piece is this deep at the least */ least: 90, /** the ship's ribs stand up over it by at most this (px) */ ribs: 150, /** a piece this much taller than it is wide (and this tall, px) is a ship's bow or stern on end: two great bent timbers with her planks between them */ tall: 1.7, high: 260, /** a loose end may hang out of the wood he stands on by this much and no more (px) */ out: 14 } as const;
/** a piece on end */
export const onEnd = (p: HullPart): boolean => p.y1 - p.y0 >= HULL.high && p.y1 - p.y0 >= HULL.tall * (p.x1 - p.x0) && p.x1 - p.x0 >= 140;

/** the pieces that touch, each lot one ship */
export function hullsOf(own: readonly Pick<Platform, 'x' | 'y' | 'width' | 'height'>[], ground: readonly Platform[] = [], seas: ReadonlyArray<{ x0: number; x1: number; y: number }> = []): Hull[] {
  const parts = own.map((p): HullPart => ({ x0: p.x, x1: p.x + p.width, y0: p.y, y1: p.y + p.height })), lots: HullPart[][] = [];
  const meet = (a: HullPart, b: HullPart) => a.x0 <= b.x1 + 2 && a.x1 >= b.x0 - 2 && a.y0 <= b.y1 + 2 && a.y1 >= b.y0 - 2;
  for (const p of parts) {
    const mine = lots.filter((l) => l.some((q) => meet(p, q)));
    for (const l of mine) lots.splice(lots.indexOf(l), 1);
    lots.push([p, ...mine.flat()]);
  }
  return lots.map((l): Hull => {
    const h = { parts: l, x0: Math.min(...l.map((q) => q.x0)), x1: Math.max(...l.map((q) => q.x1)), y0: Math.min(...l.map((q) => q.y0)), y1: Math.max(...l.map((q) => q.y1)) };
    const sea = seas.find((s) => s.x0 < h.x1 && s.x1 > h.x0 && s.y > h.y0 + 12 && s.y < h.y1 - 12);
    const stands = ground.some((q) => !q.hull && !q.mud && q.type === 'solid' && l.some((p) => p.y1 === h.y1 && q.x < p.x1 - 4 && q.x + q.width > p.x0 + 4) && q.y <= h.y1 + 3 && q.y + q.height > h.y1 + 3);
    return { ...h, ...(sea ? { mark: sea.y } : {}), ...(stands ? { stands: true } : {}) };
  });
}
/** what of [a, b] at height y is wood */
export function woodAt(h: Hull, y: number): Array<[number, number]> {
  const out: Array<[number, number]> = [];
  for (const p of [...h.parts].filter((q) => y >= q.y0 && y < q.y1).sort((a, b) => a.x0 - b.x0)) {
    const last = out[out.length - 1];
    if (last && p.x0 <= last[1] + 2) last[1] = Math.max(last[1], p.x1); else out.push([p.x0, p.x1]);
  }
  return out;
}
/** the tops he can walk on: where no wood lies over them */
export function topsOf(h: Hull): Array<{ x0: number; x1: number; y: number }> {
  const out: Array<{ x0: number; x1: number; y: number }> = [];
  for (const p of h.parts) {
    let runs: Array<[number, number]> = [[p.x0, p.x1]];
    for (const q of h.parts) if (q !== p && q.y0 < p.y0 - 1 && q.y1 >= p.y0 - 2) runs = runs.flatMap(([a, b]): Array<[number, number]> => (q.x1 <= a || q.x0 >= b ? [[a, b]] : ([[a, q.x0], [q.x1, b]] as Array<[number, number]>).filter(([l, r]) => r - l > 4)));
    for (const [a, b] of runs) out.push({ x0: a, x1: b, y: p.y0 });
  }
  return out.sort((a, b) => a.x0 - b.x0);
}
/** what is wrong with a row's hull, in words; null: nothing (direct/lay.ts throws it) */
export function hullFault(f: { x0: number; x1: number; thin?: number; crumble?: unknown; planks?: unknown; hung?: unknown; stumps?: unknown; limb?: unknown; style?: unknown; boards?: unknown }): string | null {
  if (f.crumble || f.planks || f.hung || f.stumps || f.limb || f.style || f.boards) return 'hull on a floor that has a picture of its own already, or breaks';
  if (!(f.thin !== undefined && f.thin >= HULL.least)) return `hull on a floor with no foot of its own: \`thin\` ${HULL.least} or more`;
  return null;
}

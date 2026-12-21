/**
 * pieces/nookPiece — THE REST NOOK (ENG-46C; the lead's ruling 12-17: drawn ONLY under a roof over a story panel, no rule that restyles
 * other shelves). A story panel (stagePanel.ts) is where play holds for a moment; where the stage lays a ROOF over it (a thin shelf, its
 * top NOOK.up over the panel's floor, spanning the panel), the painted nook (nookArt.ts) is drawn behind the platforms from the roof
 * down to the floor: a rock overhang with a sheltered hollow behind it. Before it, 4-6's rest read as a slab over a wall of falls.
 * Nothing else changes: no platform, no hold, no reach. No stage id, world number, seed or x of its own: all of it from the stage's data.
 */
import type { PieceKind, PieceHost, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import type { Platform } from '../types.ts';
import { NOOK_ART, nookPic, warmNookArt } from '../nookArt.ts';

/** a roof: a shelf no deeper than `thin`, its top between up[0] and up[1] over the panel's floor, reaching at least `over` past the panel
 *  both ways (px): shelter over him, not a ledge he hops up to (4-2's shelf over its panel is one of those: 375 px, the panel near one end) */
export const NOOK = { thin: 60, up: [140, 320] as const, over: 240 } as const;

/** a nook: its box in the world (the roof's span, from the roof's top down to the floor) and the roof's underside */
export interface Nook { x0: number; x1: number; top: number; under: number; floor: number }

/** the nooks a stage lays: one under each roof over a story panel (pure; the manifest asks it too) */
export function findNooks(panels: ReadonlyArray<{ x: number; y: number }> | undefined, platforms: readonly Platform[]): Nook[] {
  const out: Nook[] = [];
  for (const q of panels ?? []) {
    const roof = platforms.find((p) => p.height <= NOOK.thin && q.x - p.x >= NOOK.over && p.x + p.width - q.x >= NOOK.over && q.y - p.y >= NOOK.up[0] && q.y - p.y <= NOOK.up[1]);
    if (roof && !out.some((n) => n.x0 === roof.x && n.top === roof.y)) out.push({ x0: roof.x, x1: roof.x + roof.width, top: roof.y, under: roof.y + roof.height, floor: q.y });
  }
  return out;
}

export class NookPiece implements StagePiece {
  readonly kind = 'nook';
  readonly layers: readonly PieceLayer[] = ['back'];

  constructor(readonly nooks: readonly Nook[]) {
    warmNookArt();
  }

  step(): void {}

  draw(ctx: CanvasRenderingContext2D, _layer: PieceLayer, host: PieceHost): void {
    const pic = nookPic();
    if (!pic) return;
    const v = host.view, vx0 = v.x, vx1 = v.x + v.w / v.zoom, vy0 = v.y, vy1 = v.y + v.h / v.zoom;
    for (const n of this.nooks) {
      // (at its own shape, sized so its sandy floor is the ground he stands on and its overhang's underside is the roof's underside:
      //  the roof's slab is drawn in front of the painted ledge, inside it; centred on the roof)
      const h = (n.floor - n.under) / (NOOK_ART.floor - NOOK_ART.under), w = (h * NOOK_ART.w) / NOOK_ART.h, cx = (n.x0 + n.x1) / 2, y = n.floor - NOOK_ART.floor * h;
      if (cx + w / 2 < vx0 || cx - w / 2 > vx1 || n.floor < vy0 || y > vy1) continue;
      ctx.drawImage(pic, cx - w / 2, y, w, h);
    }
  }
}

/** the stage's nook piece, if it lays a roof over a story panel */
export const NOOK_PIECE: PieceKind = {
  id: 'nook',
  start(stage: GeneratedStage): StagePiece | null {
    const nooks = findNooks((stage as { panels?: Array<{ x: number; y: number }> }).panels, stage.platforms);
    return nooks.length ? new NookPiece(nooks) : null;
  },
  /** each roof: the painted nook draws its overhang's rock and its floor under it (the lead, 12-19: an opaque shelf body there read as a
   *  slab pasted over the nook, ENG-47B's 4-6 still) */
  paintsUnder(stage: GeneratedStage): readonly Platform[] {
    const nooks = findNooks((stage as { panels?: Array<{ x: number; y: number }> }).panels, stage.platforms);
    return stage.platforms.filter((p) => nooks.some((n) => n.x0 === p.x && n.top === p.y));
  },
};

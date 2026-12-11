/**
 * pieces/riverDoorPiece — a direct level's HIDDEN DOOR to the glowing river, painted (direct/lay.ts beat row `riverDoors`;
 * GeneratedStage.riverDoors; doorArt.ts): the river's mouth (an arch, its foot on the floor line at the door's x), the tunnel's back
 * wall from the mouth on to the tunnel's end (tiled, never stretched), and the glowing river behind the ground past it.
 *
 * Drawn on 'under' (behind the ground's earth and every platform, as backdropPiece.ts): river first, then the tunnel wall, then the
 * mouth, so the arch frames the tunnel's start. The band's top and its first tile's left side are feathered at the bake (doorArt.ts
 * TUNNEL_FADE), so it has no hard edge against the cave. The tunnel lies in the level's dark (the glowworms' zone): the veil hides the wall until
 * the lights wake along its row of specks (P4: zones.ts glowReaches, engine.ts stepGlowworms), each lit hole showing the wall around it.
 * No shape, no tint, nothing drawn that the picture does not carry. Nothing here names a stage.
 */
import type { GeneratedStage } from '../stageGenerator.ts';
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import { doorArt, warmDoorArt, MOUTH, RIVER, TUNNEL } from '../doorArt.ts';

/** a hidden door: the mouth's middle (x) and its floor line, where its tunnel wall ends (x), and the river's middle (x), if it has one */
export interface RiverDoor { x: number; floor: number; tunnel: number; river?: number }

/** the boxes it draws (world px), for the stills and the lay check */
export function riverDoorBoxes(d: RiverDoor): { mouth: Box; tunnel: Box; river: Box | null } {
  return {
    mouth: { x: d.x - MOUTH.w / 2, y: d.floor - MOUTH.h * MOUTH.foot, w: MOUTH.w, h: MOUTH.h },
    tunnel: { x: d.x, y: d.floor - TUNNEL.h * TUNNEL.foot, w: Math.max(0, d.tunnel - d.x), h: TUNNEL.h },
    river: d.river === undefined ? null : { x: d.river - RIVER.w / 2, y: d.floor + RIVER.under - RIVER.h, w: RIVER.w, h: RIVER.h },
  };
}
interface Box { x: number; y: number; w: number; h: number }

const cuts = (b: Box, x0: number, x1: number, y0: number, y1: number) => b.x + b.w >= x0 && b.x <= x1 && b.y + b.h >= y0 && b.y <= y1;

class RiverDoorPiece implements StagePiece {
  readonly kind = 'riverDoor';
  readonly layers: readonly PieceLayer[] = ['under'];
  private readonly boxes: ReturnType<typeof riverDoorBoxes>[];
  constructor(rows: readonly RiverDoor[]) {
    this.boxes = rows.map(riverDoorBoxes);
  }

  step() {}

  draw(ctx: CanvasRenderingContext2D, _layer: PieceLayer, host: PieceHost) {
    const v = host.view, x0 = v.x, x1 = v.x + v.w / v.zoom, y0 = v.y, y1 = v.y + v.h / v.zoom;
    const river = doorArt('river'), tunnel = doorArt('tunnel'), cap = doorArt('tunnelCap'), mouth = doorArt('mouth');
    for (const b of this.boxes) {
      if (river && b.river && cuts(b.river, x0, x1, y0, y1)) ctx.drawImage(river, b.river.x, b.river.y, b.river.w, b.river.h);
      const t = b.tunnel;
      if (tunnel && t.w > 0 && cuts(t, x0, x1, y0, y1)) {
        // (tiled: whole tiles, the last one cut at the tunnel's end from its picture's left, never squeezed; only the tiles in view)
        const sw = tunnel.width / TUNNEL.w;
        const first = Math.max(0, Math.floor((x0 - t.x) / TUNNEL.w));
        for (let i = first, x = t.x + first * TUNNEL.w; x < t.x + t.w && x <= x1; i++, x += TUNNEL.w) {
          const w = Math.min(TUNNEL.w, t.x + t.w - x);
          // (the first tile is the cap, faded in from the left: the band comes out of the dark behind the mouth, no hard edge)
          ctx.drawImage(i === 0 && cap ? cap : tunnel, 0, 0, w * sw, tunnel.height, x, t.y, w, t.h);
        }
      }
      if (mouth && cuts(b.mouth, x0, x1, y0, y1)) ctx.drawImage(mouth, b.mouth.x, b.mouth.y, b.mouth.w, b.mouth.h);
    }
  }
}

export const RIVER_DOOR_PIECE: PieceKind = {
  id: 'riverDoor',
  start(stage: GeneratedStage) {
    if (!stage.riverDoors?.length) return null;
    warmDoorArt();
    return new RiverDoorPiece(stage.riverDoors);
  },
};

/**
 * pieces/backdropPiece — a direct level's painted BACKDROPS (direct/lay.ts `backdrops` rows; GeneratedStage.backdrops): a tall painted
 * scene stood in the world behind everything he touches: the GROTTO (humArtData.ts: grotto-shaft, drawn 1670 x 3000 world px), the fall
 * home's shaft, its walls at both sides, the open dark middle he falls down and a pool at its foot on the floor line; and 3-7's ROOT KNOT
 * (rootArt.ts), the hub's landmark, its foot on the floor line.
 *
 * In the WORLD, not the far layer: it stands where the level puts it and moves with the ground, so as he falls the walls pass him at his
 * own speed and the pool is under him when he lands (a far layer's parallax would slide the pool off his landing). Drawn on 'under':
 * behind the ground's earth and every platform, so every floor, thread and creature is in front of it. One picture a frame, drawn bigger
 * than painted (never shrunk), no shape, no tint. Nothing here names a stage.
 */
import type { GeneratedStage } from '../stageGenerator.ts';
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import { grottoPic, humArtReady } from '../humArt.ts';
import { backdropBox, type Backdrop } from '../backdrop.ts';
import { rootArt, warmRootArt } from '../rootArt.ts';
import { drawShaftArt, warmBeadRoomArt } from '../beadRoomArt.ts';
import { ARCH_TOP, drawTreeArt, warmTreeArt } from '../greatTreeArt.ts'; // ENG-W5C

class BackdropPiece implements StagePiece {
  readonly kind = 'backdrop';
  readonly layers: readonly PieceLayer[] = ['under'];
  constructor(private readonly rows: readonly Backdrop[]) {}

  step() {}

  draw(ctx: CanvasRenderingContext2D, _layer: PieceLayer, host: PieceHost) {
    const v = host.view, x0 = v.x, x1 = v.x + v.w / v.zoom, y0 = v.y, y1 = v.y + v.h / v.zoom;
    for (const b of this.rows) {
      const box = backdropBox(b);
      if (b.kind === 'treeArch') { // (its broken top stands past its box; the trunk itself keeps to the box it is solid in)
        const t = { x: box.x - ARCH_TOP.over, y: box.y - ARCH_TOP.up, w: box.w + 2 * ARCH_TOP.over, h: ARCH_TOP.up + ARCH_TOP.down };
        if (box.x + box.w >= x0 && box.x <= x1 && box.y + box.h >= y0 && box.y <= y1) drawTreeArt(ctx, 'treeArch', box, { x0, x1, y0, y1 });
        if (t.x + t.w >= x0 && t.x <= x1 && t.y + t.h >= y0 && t.y <= y1) drawTreeArt(ctx, 'archTop', t, { x0, x1, y0, y1 });
        continue;
      }
      if (box.x + box.w < x0 || box.x > x1 || box.y + box.h < y0 || box.y > y1) continue;
      // (3-8's shaft, ENG-38B: the lead's painted rock wall, baked once, beadRoomArt.ts)
      if (b.kind === 'shaft') { drawShaftArt(ctx, box.x, box.y, box.w, box.h); continue; }
      if (b.kind === 'greatTree') { drawTreeArt(ctx, b.kind, box, { x0, x1, y0, y1 }); continue; } // ENG-W5C
      const pic = b.kind === 'rootKnot' ? rootArt('knot') : grottoPic();
      if (!pic) continue;
      ctx.drawImage(pic, box.x, box.y, box.w, box.h);
    }
  }
}

export const BACKDROP_PIECE: PieceKind = {
  id: 'backdrop',
  start(stage: GeneratedStage) {
    if (!stage.backdrops?.length) return null;
    if (stage.backdrops.some((b) => b.kind === 'grotto')) humArtReady(['grotto']);
    if (stage.backdrops.some((b) => b.kind === 'rootKnot')) warmRootArt();
    if (stage.backdrops.some((b) => b.kind === 'shaft')) warmBeadRoomArt();
    for (const b of stage.backdrops) if (b.kind === 'greatTree' || b.kind === 'treeArch') warmTreeArt(b.kind); // ENG-W5C
    if (stage.backdrops.some((b) => b.kind === 'treeArch')) warmTreeArt('archTop');
    return new BackdropPiece(stage.backdrops);
  },
};
